import assert from "node:assert/strict";
import { test } from "node:test";
import { create, action, step, addPlayer, context } from "../src/game.js";
import { initTasks, canAdvance, checked, tickEmpire } from "../src/empire.js";
import { routes, guests, badgeDefs } from "../config/empire.js";
import { collect, spawn } from "../src/traffic.js";
import roomCode from "../src/room.js";
import { Saves } from "../src/saves.js";
function start(mode = "empire") {
  const s = create(mode);
  addPlayer(s, "solo", "You");
  action(s, s.players[0], { a: "use" });
  return s;
}
const send = (s, a, id) => action(s, s.players[0], { a, id });
test("Empire slots retain a pending raid separately from the Classic run", async () => {
  const m = new Map(),
    disk = { getItem: (k) => m.get(k), setItem: (k, v) => m.set(k, v) };
  const a = new Saves(null, disk);
  await a.ready;
  const classic = start("classic"),
    s = start();
  s.next = 0;
  step(s, 0.1);
  a.save(s);
  classic.cash = 20;
  a.save(classic);
  const b = new Saves(null, disk);
  await b.ready;
  const restored = b.resume("empire");
  assert.equal(restored.raid.id, s.raid.id);
  assert.equal(b.resume("classic").cash, 20);
  assert.equal(restored.cash, 0);
  for (let t = 0; t < 450; t++) step(restored, 1 / 30);
  assert.equal(restored.emp.losses, 1);
  assert.equal(restored.raid, null);
});
test("promotion gates, prestige, six routes, full album and endless", () => {
  const s = start(),
    e = s.emp;
  s.cash = 15000;
  s.earned = 15000;
  send(s, "buy", "gold");
  assert.equal(s.won, 0);
  assert.ok(s.own.gold);
  for (let i = 0; i < routes.length; i++) {
    const [, target, checks, hits] = routes[i];
    s.earned = target;
    e.localChecks = checks;
    e.hits = hits - 1;
    send(s, "route");
    assert.equal(e.world, i);
    assert.ok(!canAdvance(s));
    e.hits++;
    assert.ok(canAdvance(s));
    send(s, "route");
  }
  assert.ok(e.finished && s.won);
  send(s, "endless");
  assert.ok(s.endless);
  e.points = 8;
  send(s, "skill", 1);
  for (let i = 0; i < guests.length; i++) {
    const c = spawn(s, 0, guests[i][1]);
    c.mode = "wait";
    c.asked = true;
    c.guest = i;
    collect(s, c, s.players[0]);
    c.live = false;
  }
  tickEmpire(s, 1);
  assert.equal(Object.keys(e.seen).length, 32);
  assert.ok(badgeDefs.length >= 50);
  send(s, "prestige");
  assert.equal(s.emp.prestige, 1);
  assert.equal(s.emp.skill[1], 1);
  assert.equal(s.emp.world, 0);
  assert.equal(s.started, false);
  assert.equal(s.cash, 0);
  assert.equal(Object.keys(s.emp.seen).length, 32);
});
test("weekly resets once and max-level upgrades cannot spend twice", () => {
  const s = start(),
    e = s.emp;
  s.cash = 9500000;
  send(s, "firms", 6);
  assert.equal(e.firms[6], undefined);
  for (let i = 0; i < 3; i++) send(s, "crew", 0);
  const before = s.cash;
  send(s, "crew", 0);
  assert.equal(before, s.cash);
  const week = e.tasks[1];
  week.done = week.target;
  send(s, "claim", 1);
  send(s, "claim", 1);
  assert.equal(e.points, 4);
  initTasks(e, Date.now() + 7 * 86400000);
  assert.equal(e.tasks[1].done, 0);
  send(s, "firms", 0);
  s.t = 10;
  const amount = s.cash;
  tickEmpire(s, 1);
  assert.ok(s.cash > amount);
});
test("detective and SWAT require an extra action after the lever; manual fares outrank the lever in peacetime", () => {
  for (const kind of [4, 5])
    for (const ok of [true, false]) {
      const s = start(),
        p = s.players[0];
      p.x = 3.02;
      p.z = 1.65;
      const c = s.cars[0];
      c.z = -1.85;
      c.mode = "wait";
      assert.equal(context(s, p).id, "pay");
      s.next = 0;
      step(s, 0.01);
      s.raid.kind = kind;
      assert.equal(context(s, p).id, "lever");
      send(s, "use");
      if (ok) {
        if (kind === 4) action(s, p, { a: "use", target: "shred" });
        else send(s, "answer", 0);
      }
      for (let i = 0; i < 200; i++) step(s, 1 / 30);
      assert.equal(s.fooled, Number(ok));
    }
});
test("bankruptcy and inspector rules", () => {
  const s = start("bankrupt");
  for (let i = 0; i < 3; i++) checked(s, false);
  assert.match(s.result, /Bankrupt/);
  send(s, "endless");
  assert.equal(s.endless, false);
  const r = room("cops");
  const state = r.memory.s;
  roomCode.message(r, r.players[0], { a: "use" });
  assert.equal(state.started, false);
  roomCode.message(r, r.players[1], { a: "use" });
  state.t = 20;
  roomCode.message(r, r.players[0], { a: "use", target: "inspect" });
  roomCode.tick(r);
  assert.ok(state.raid);
  for (let i = 0; i < 5; i++) checked(state, true);
  assert.equal(state.result, "Scammers win!");
});
function room(mode) {
  const r = {
    data: { mode },
    players: [
      { id: "a", name: "A" },
      { id: "b", name: "B" },
    ],
    host: "a",
    memory: {},
    send: () => {},
  };
  for (const p of r.players) roomCode.join(r, p);
  return r;
}
test("a Tycoon race records personal totals exactly once from the server", async () => {
  const r = room("wars"),
    s = r.memory.s;
  let calls = 0;
  r.shared = {
    update: async (k, fn, options) => {
      calls++;
      assert.equal(options.public, true);
      assert.equal(fn([])[0].score, 156);
    },
  };
  s.t = 899.99;
  s.started = true;
  s.players[1].score = 156;
  await roomCode.tick(r);
  await roomCode.tick(r);
  assert.ok(s.won);
  assert.equal(calls, 1);
  assert.match(s.result, /B win/);
});
test("a new co-op franchise restores state without old seats and supersedes stale room writes", async () => {
  let value;
  const shared = {
    update: async (k, fn) => {
      value = fn(value) ?? value;
      return structuredClone(value);
    },
  };
  const player = { id: "tester", name: "Test", handle: "test" };
  const make = async (code) => {
    const r = {
      code,
      now: () => 100,
      data: { mode: "empire" },
      memory: {},
      shared,
    };
    await roomCode.join(r, player);
    return r;
  };
  const a = await make("a");
  Object.assign(a.memory.s, { cash: 200, started: true });
  await roomCode.leave(a, player);
  const b = await make("b");
  assert.equal(b.memory.s.cash, 200);
  assert.equal(b.memory.s.players.length, 1);
  a.memory.s.cash = 4;
  await roomCode.leave(a, player);
  assert.equal(value.state.cash, 200);
});
