import { test } from "node:test";
import assert from "node:assert/strict";
import { Saves } from "../src/saves.js";
import { create, addPlayer } from "../src/game.js";
function run(m = "classic") {
  const s = create(m);
  addPlayer(s, "solo");
  s.cash = 97;
  s.players[0].dx = 1;
  return s;
}
const disk = () => {
  const map = new Map();
  return {
    getItem: (k) => map.get(k) || null,
    setItem: (k, v) => map.set(k, v),
  };
};
test("reload clears inputs and effects and protects the newer tab", async () => {
  const d = disk(),
    a = new Saves(null, d);
  await a.ready;
  a.save(run());
  const b = new Saves(null, d);
  await b.ready;
  const copy = b.resume("classic");
  assert.equal(copy.cash, 97);
  assert.equal(copy.players[0].dx, 0);
  copy.cash = 100;
  b.save(copy);
  a.save(run());
  assert.ok(a.blocked.classic);
  const c = new Saves(null, d);
  await c.ready;
  assert.equal(c.resume("classic").cash, 100);
});
test("signed cloud restore to a different device and guest isolation", async () => {
  const cloud = new Map(),
    api = {
      getPlayer: async () => ({ id: "p" }),
      saves: { get: (k) => cloud.get(k), set: (k, v) => cloud.set(k, v) },
    };
  const d = disk(),
    a = new Saves(api, d);
  await a.ready;
  await a.save(run(), true);
  const b = new Saves(api, disk()),
    c = new Saves(null, d);
  await Promise.all([b.ready, c.ready]);
  assert.equal(b.resume("classic").cash, 97);
  assert.equal(c.resume("classic"), null);
  api.saves.set = () => {
    throw { code: "save_conflict" };
  };
  await a.save(run(), true);
  assert.ok(a.blocked.classic);
});
