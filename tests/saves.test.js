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
    removeItem: (k) => map.delete(k),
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

test("one unavailable read does not disable cloud saves for the entire run", async () => {
  const store = new Map(),
    api = {
      getPlayer: () => ({ id: "a" }),
      saves: {
        get(k) {
          if (!store.has(k)) {
            store.set(k, null);
            throw Error("offline");
          }
          return store.get(k);
        },
        set(k, v) {
          store.set(k, v);
        },
      },
    };
  const a = new Saves(api, disk());
  await a.ready;
  const s = run("empire");
  s.emp.crew[0] = 2;
  s.emp.skill[1] = 1;
  s.level = 4;
  s.started = true;
  await a.save(s, true);
  assert.equal(a.status, "Saved to Patch");
  const b = new Saves(api, disk());
  await b.ready;
  assert.equal(b.resume("empire").emp.crew[0], 2);
  assert.equal(b.resume("empire").level, 4);
  assert.equal(b.resume("empire").cash, 97);
  assert.equal(b.read("empire").state.emp.skill[1], 1);
});
test("a cloud game discovered on retry never gets replaced by a new run", async () => {
  let online = false;
  const saved = { version: 1, rev: "other", state: run(), time: 5 };
  const api = {
    getPlayer: () => ({ id: "a" }),
    saves: {
      get: (k) => {
        if (!online) throw Error("offline");
        return k.endsWith("classic") ? saved : null;
      },
      set: () => {
        throw Error("should not write");
      },
    },
  };
  const a = new Saves(api, disk());
  await a.ready;
  online = true;
  await a.save(run(), true);
  assert.equal(a.blocked.classic, true);
  assert.equal(a.read("classic"), null);
  const b = new Saves(api, disk());
  await b.ready;
  assert.equal(b.resume("classic").cash, 97);
});
test("guest Patch saves survive blocked browser storage and are isolated by mode", async () => {
  const store = new Map(),
    api = {
      getPlayer: () => null,
      has: (k) => k === "local_saves",
      localSaves: { get: (k) => store.get(k), set: (k, v) => store.set(k, v) },
    };
  const a = new Saves(api, null);
  await a.ready;
  for (const m of ["classic", "empire", "rush", "bankrupt"])
    await a.save(run(m), true);
  assert.equal(a.status, "Saved on this device");
  const b = new Saves(api, null);
  await b.ready;
  for (const m of ["classic", "empire", "rush", "bankrupt"])
    assert.equal(b.resume(m).mode, m);
});
test("account changes never redirect a checkpoint to another player", async () => {
  let id = "a",
    writes = 0;
  const a = new Saves(
    {
      getPlayer: () => ({ id }),
      saves: { get: () => null, set: () => writes++ },
    },
    disk(),
  );
  await a.ready;
  id = "b";
  await a.save(run(), true);
  assert.equal(a.stopped, true);
  assert.equal(writes, 0);
  assert.match(a.status, /Account changed/);
});
test("when device writes and server fail, never claim a save succeeded", async () => {
  const a = new Saves(
    {
      getPlayer: () => ({ id: "b" }),
      saves: {
        get: () => null,
        set: () => {
          throw Error("offline");
        },
      },
    },
    null,
  );
  await a.ready;
  await a.save(run(), true);
  assert.equal(a.status, "Device save unavailable");
});
