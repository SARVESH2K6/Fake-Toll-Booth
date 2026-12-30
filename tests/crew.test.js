import { test } from "node:test";
import assert from "node:assert/strict";
import { create, addPlayer, action, step } from "../src/game.js";
import {
  assignedCashiers,
  cashiersWorking,
  tickEmpire,
} from "../src/empire.js";
import { spawn, traffic } from "../src/traffic.js";
import { fare } from "../config/upgrades.js";
import { career } from "../src/career.js";
import { Saves } from "../src/saves.js";
import roomCode from "../src/room.js";

const act = (s, a, id) => action(s, s.players[0], { a, id });
function start() {
  const s = create("empire");
  addPlayer(s, "solo", "You");
  act(s, "use");
  s.cash = s.earned = 100000;
  s.t = 330;
  s.emp.nextEvent = 500;
  s.spawn.fill(90);
  for (const c of s.cars) c.live = false;
  return s;
}
function cars(s) {
  for (let i = 0; i < 4; i++) spawn(s, i, 0, -2);
}
function runTraffic(s) {
  for (let i = 0; i < 120; i++) traffic(s, 1 / 30);
}

test("Late first hire starts a full shift, waits for lane 2, and expands with raises", () => {
  const s = start();
  act(s, "crew", 0);
  step(s, 1 / 30);
  assert.equal(s.emp.nap, 0);
  assert.ok(s.emp.staffTime > s.t);
  assert.equal(assignedCashiers(s), 0);
  assert.match(career(s, "Crew"), /Waiting for Lane 2/);
  act(s, "buy", "lane");
  assert.equal(cashiersWorking(s), 1);
  act(s, "crew", 0);
  assert.equal(cashiersWorking(s), 1);
  act(s, "buy", "gold");
  assert.equal(cashiersWorking(s), 2);
  act(s, "crew", 0);
  assert.equal(cashiersWorking(s), 3);
  assert.match(career(s, "Crew"), /Lanes 2–4 · on duty/);
});

test("Each cashier covers exactly one extra lane, leaving lane 1 to the player", () => {
  for (let n = 0; n <= 3; n++) {
    const s = start();
    act(s, "buy", "gold");
    for (let i = 0; i < n; i++) act(s, "crew", 0);
    const before = s.cash;
    cars(s);
    runTraffic(s);
    assert.equal(s.paid, n);
    assert.equal(s.cash, before + n);
    assert.equal(s.emp.hits, 0);
    for (let l = 0; l < 4; l++)
      assert.equal(s.cars[l].mode, l && l <= n ? "paid" : "wait");
  }
});

test("Blackouts, naps and disguise pause collections without losing the crew", () => {
  const s = start();
  act(s, "buy", "gold");
  act(s, "crew", 0);
  s.hide = true;
  assert.equal(cashiersWorking(s), 0);
  s.hide = false;
  cars(s);
  s.emp.event = 5;
  runTraffic(s);
  assert.equal(s.paid, 0);
  assert.match(career(s, "Crew"), /Blackout/);
  s.emp.event = -1;
  s.emp.nap = s.t + 6;
  runTraffic(s);
  assert.equal(s.paid, 0);
  assert.match(career(s, "Crew"), /On break/);
  s.t += 7;
  runTraffic(s);
  assert.equal(s.paid, 1);
});

test("Support staff extend warnings, fix cones, boost fares, speed cover and manage businesses", () => {
  const s = start();
  for (const i of [1, 2, 3, 4, 5]) act(s, "crew", i);
  act(s, "buy", "gold");
  act(s, "firms", 0);
  s.level = 4;
  s.cones[3] = false;
  const before = s.cash;
  tickEmpire(s, 1);
  assert.equal(s.cones[3], true);
  assert.equal(s.cash - before, 11);
  assert.equal(fare(s, { type: 0 }), 108);
  s.next = 0;
  s.hide = true;
  step(s, 0.5);
  assert.equal(s.raid.left, 8);
  assert.equal(s.flip, 0.5);
  s.emp.staffTime = s.t;
  tickEmpire(s, 1);
  assert.equal(s.emp.nap - s.t, 9);
});

test("A saved payroll resumes on another highway and cannot leak to Classic", async () => {
  const s = start();
  act(s, "buy", "gold");
  for (const i of [0, 0, 0, 1, 2, 3, 4, 5]) act(s, "crew", i);
  const data = new Map();
  const disk = {
    getItem: (k) => data.get(k),
    setItem: (k, v) => data.set(k, v),
  };
  const a = new Saves(null, disk);
  await a.ready;
  a.save(s);
  const b = new Saves(null, disk);
  await b.ready;
  const r = b.resume("empire");
  assert.equal(r.cash, s.cash);
  Object.assign(r.emp, { localChecks: 3, hits: 40 });
  act(r, "route");
  assert.equal(r.emp.world, 1);
  assert.deepEqual(r.emp.crew, s.emp.crew);
  assert.equal(cashiersWorking(r), 3);
  assert.equal(cashiersWorking(create()), 0);
});

test("Both players receive the same payroll and the room collects only once", () => {
  const s = start();
  addPlayer(s, "friend", "Friend");
  const frames = [];
  const room = {
    memory: { s },
    players: s.players,
    send: ({ state }) => frames.push(structuredClone(state)),
  };
  roomCode.message(room, s.players[0], { a: "buy", id: "gold" });
  roomCode.message(room, s.players[1], { a: "crew", id: 0 });
  const before = s.cash;
  cars(s);
  for (let i = 0; i < 90; i++) roomCode.tick(room);
  const last = frames.at(-1);
  assert.equal(last.players.length, 2);
  assert.equal(last.emp.crew[0], 1);
  assert.equal(last.paid, 1);
  assert.equal(last.cash, before + 1);
});
