import test from "node:test";
import assert from "node:assert/strict";
import {
  create,
  addPlayer,
  step,
  action,
  context,
  lever,
  switchPos,
} from "../src/game.js";
import { spawn } from "../src/traffic.js";
import { lanes, upgrades } from "../config/upgrades.js";
import server from "../src/room.js";

function fixture() {
  const s = create();
  addPlayer(s, "A", "A");
  const p = s.players[0];
  function send(a, id) {
    action(s, p, { a, id });
  }
  function next(t) {
    for (let i = 0; i < Math.round(t * 30); i++) step(s, 1 / 30);
  }
  function at([x, z]) {
    Object.assign(p, { x, z, stun: 0 });
  }
  function buy(id) {
    send("buy", id);
  }
  function use() {
    send("use");
  }
  use();
  return { s, p, use, at, next, buy };
}
test("The first car stops immediately. The player can collect once after walking forward.", () => {
  const { s, p, use, next } = fixture();
  next(0.9);
  assert.equal(s.cars[0].mode, "wait");
  action(s, p, { a: "move", x: 0, z: -1 });
  next(0.31);
  assert.equal(context(s, p)?.id, "pay");
  use();
  assert.equal(s.paid, 1);
  assert.equal(s.cash, 1);
});
for (const [type, barrier, stops, payout] of [
  [0, null, true, 1],
  [1, null, false, 0],
  [1, "bump", true, 3],
  [1, "boom", true, 3],
  [2, null, true, 2],
  [3, "boom", false, 0],
  [3, "spikes", true, 10],
  [3, "heavy", true, 10],
]) {
  test("Vehicle " + type + " vs " + (barrier || "cone"), () => {
    const { s, at, use, next, buy } = fixture();
    s.cash = 2000;
    if (barrier) buy(barrier);
    s.cash = 0;
    s.cars.forEach((c) => (c.live = false));
    const c = spawn(s, 0, type, -6);
    next(0.8);
    at([1.6, 0]);
    assert.equal(c.mode === "wait", stops);
    if (stops) {
      use();
      if (type === 2) {
        assert.ok(c.asked);
        assert.equal(s.cash, 0);
        use();
      }
      assert.equal(s.cash, payout);
    }
  });
}
test("Impatient sedan smashes a cone, bumps the player and allows free replacement", () => {
  const { s, p, at, use, next } = fixture();
  next(0.9);
  at([0, 1]);
  s.cars[0].wait = 0.02;
  next(0.14);
  assert.ok(p.stun > 0);
  assert.equal(s.cones[0], false);
  at([1, 1]);
  use();
  assert.ok(s.cones[0]);
  assert.equal(s.cash, 0);
});
test("Hydraulics, radar, separate spike switch and disguise earn a tip", () => {
  const { s, use, next, at, buy } = fixture();
  s.cash = 1450;
  buy("hydro");
  buy("radar");
  buy("spikes");
  s.next = 0;
  next(0.1);
  assert.ok(s.raid.left > 10);
  at(lever);
  use();
  next(0.53);
  assert.equal(s.flip, 1);
  assert.ok(s.spikes);
  at(switchPos);
  use();
  assert.ok(!s.spikes);
  next(10.5);
  assert.equal(s.fooled, 1);
  assert.equal(s.cash, 5);
  next(5);
  at(lever);
  use();
  next(0.6);
  assert.equal(s.flip, 0);
});
test("Visible spikes fail the inspection and the bribe is single use", () => {
  const { s, use, next, at, buy } = fixture();
  s.cash = 3000;
  buy("spikes");
  buy("bribe");
  s.next = 0;
  at(lever);
  use();
  next(6.2);
  assert.equal(s.cash, 100);
  assert.equal(s.fooled, 0);
  assert.ok(!s.own.bribe);
  next(5);
  s.next = 0;
  next(6.2);
  assert.equal(s.cash, 65);
  assert.ok(!s.own.spikes || !s.cones[0]);
});
test("Boom patience, megaphone, coffee, dial and auto-guard stack", () => {
  const { s, buy, next } = fixture();
  s.cash = 15000;
  for (const id of [
    "boom",
    "mega",
    "coffee",
    "guard",
    "dial",
    "dial",
    "dial",
    "dial",
  ])
    buy(id);
  s.cars.forEach((c) => (c.live = false));
  const c = spawn(s, 0, 2, -5);
  s.cash = 0;
  next(0.3);
  assert.ok(c.max > 13);
  next(0.3);
  assert.equal(s.cash, 210);
  assert.equal(s.paid, 1);
});
test("Golden plaza freezes completion time and continues into four lanes", () => {
  const { s, buy, next, p } = fixture();
  s.cash = 14999;
  next(2);
  buy("gold");
  assert.equal(s.won, 0);
  s.cash++;
  buy("gold");
  assert.equal(lanes(s), 4);
  const won = s.won;
  next(4);
  assert.equal(s.t, won);
  action(s, p, { a: "endless" });
  next(1);
  assert.ok(s.t > won);
  assert.ok(s.cars.some((c) => c.live && c.l === 3));
});
test("Four seats, bounded inputs, host-only reset, finite snapshots and vehicle cap", () => {
  const room = {
    host: "0",
    players: [],
    memory: {},
    send(m) {
      assert.ok(JSON.stringify(m).length < 16000);
      m.state.events.length = 0;
    },
  };
  for (let i = 0; i < 4; i++) {
    const p = { name: "T" + i, id: String(i) };
    room.players.push(p);
    server.join(room, p);
  }
  const s = room.memory.s;
  assert.equal(new Set(s.players.map((p) => p.slot)).size, 4);
  server.message(room, room.players[1], { a: "use" });
  server.message(room, room.players[1], { a: "reset" });
  assert.ok(s.started);
  server.stream(room, room.players[0], new Uint8Array([255, 255]));
  assert.ok(Math.hypot(s.players[0].dx, s.players[0].dz) <= 1.001);
  for (let i = 0; i < 10000; i++) {
    server.tick(room);
    assert.equal(s.cars.length, 12);
  }
  server.leave(room, room.players.pop());
  assert.equal(s.players.length, 3);
  server.message(room, room.players[0], { a: "reset" });
  assert.equal(room.memory.s.started, false);
  assert.equal(Object.keys(room.memory.s.own).length, 1);
  assert.equal(upgrades.length, 16);
});
