// Seeded simulation. The player reacts three times a second and misses a
// configurable fraction of raid warnings. Run separately from the unit tests.
import { create, addPlayer, step, action, context } from "../src/game.js";
import { canAdvance } from "../src/empire.js";
let seed = 3457;
Math.random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const s = create("empire");
addPlayer(s, "solo", "You");
const p = s.players[0];
const act = (a, id) => action(s, p, { a, id });
act("use");
const path = [
  "dial",
  "dial",
  "jar",
  "bump",
  "boom",
  "dial",
  "mega",
  "coffee",
  "dial",
  "heavy",
  "radar",
  "lane",
  "guard",
  "gold",
];
let n = 0,
  last = 0;
const e = s.emp;
let miss = false,
  raid = 0;
for (let frame = 0; frame < 24000 * 30 && !s.won; frame++) {
  if (frame % 10 === 0) {
    const warn = s.raid?.phase === "warning";
    if (warn && raid !== s.raid.id) {
      raid = s.raid.id;
      miss = Math.random() < +(process.argv[2] ?? 0.15);
    }
    let x = warn || s.hide ? 3.57 : e.world === 0 ? 0.56 : -3.8;
    let z = warn || s.hide ? 1.93 : 1.05;
    if (s.raid?.phase === "inspection") {
      x = p.x;
      z = p.z;
    }
    action(s, p, { a: "move", x: (x - p.x) / 2.3, z: (z - p.z) / 2.3 });
    const a = context(s, p);
    if (warn && !miss && s.hide && s.raid.kind === 5) act("answer", e.world);
    if (
      (warn &&
        !miss &&
        ((!s.hide && a?.id === "lever") || a?.id === "shred")) ||
      (!warn &&
        ((s.hide && a?.id === "lever") || ["place", "pay"].includes(a?.id)))
    )
      action(s, p, { a: "use", target: a.id });
    if (n < path.length && s.own[path[n]]) {
      n++;
      continue;
    }
    if (n < path.length) {
      let cash = s.cash;
      act("buy", path[n]);
      if (s.cash < cash) {
        console.log("buy", path[n], Math.floor(s.t));
        n++;
      }
    }
    if (!s.own.heavy && n > 10) act("buy", "heavy");
    if (n >= path.length)
      for (let i = 0; i < 6; i++) {
        if ((e.crew[i] || 0) < (i === 0 ? 3 : 1)) act("crew", i);
      }
    if (canAdvance(s) && !s.raid) {
      console.log(
        "map",
        e.world,
        "minutes",
        Math.round(s.t / 60),
        "tolls",
        s.paid,
        "cash",
        s.earned,
        "checks",
        e.localChecks,
        "hands",
        e.hits,
        "fails",
        e.losses,
      );
      act("route");
    }
    if (s.t - last >= 3600) {
      console.log(
        "hour mark",
        Math.floor(s.t),
        e.world,
        s.earned,
        e.hits,
        e.localChecks,
        p.x,
        p.z,
        s.hide,
        a?.id,
        e.losses,
      );
      last = s.t;
    }
  }
  step(s, 1 / 30);
  s.events.length = 0;
}
console.log(
  "completed",
  s.won / 3600,
  "hours",
  "contracts",
  e.contracts,
  "badges",
  Object.keys(e.badges).length,
  "save bytes",
  JSON.stringify(s).length,
);
if (!s.won) process.exitCode = 1;
