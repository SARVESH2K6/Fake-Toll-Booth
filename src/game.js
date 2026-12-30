import { upgrades, price, lanes } from "../config/upgrades.js";
import { clamp, collect, traffic, spawn, queue, emit } from "./traffic.js";
import { routes, modes } from "../config/empire.js";
import {
  newEmpire,
  initTasks,
  tickEmpire,
  empireAction,
  patrol,
  checked,
  prestige,
} from "./empire.js";
export const lever = [3.54, 1.83],
  switchPos = [5.09, 1.8],
  kiosk = [6.7, 1.1];
export const distance = (p, x, z) => Math.hypot(p.x - x, p.z - z);
export function create(mode = "classic") {
  const s = {
    mode,
    cash: 0,
    earned: 0,
    paid: 0,
    fooled: 0,
    t: 0,
    level: 0,
    serial: 0,
    started: false,
    own: { sign: true },
    cones: [false, false, false, false],
    players: [],
    cars: Array.from({ length: 12 }, () => ({ live: false })),
    spawn: [1, 2, 0, 0.51],
    events: [],
    guard: 0,
    raid: null,
    next: 55,
    hide: false,
    flip: 0,
    spikes: false,
    won: 0,
    endless: false,
  };
  if (mode !== "classic" && Object.hasOwn(modes, mode)) {
    s.emp = newEmpire();
    initTasks(s.emp);
  }
  queue(s);
  return s;
}
export function addPlayer(s, id, name) {
  if (s.players.some((p) => p.id === id) || s.players.length >= 4) return;
  const slot = [0, 1, 2, 3].find((i) => !s.players.some((p) => p.slot === i));
  s.players.push({
    id,
    name: String(name || "Player").slice(0, 18),
    slot,
    score: 0,
    x: 2.28 + slot * 0.76,
    z: 4,
    y: 0,
    vy: 0,
    kx: 0,
    kz: 0,
    stun: 0,
    angle: Math.PI,
    dx: 0,
    dz: 0,
    rest: 0,
    boost: 0,
    ttl: 0,
  });
}
export function context(s, p) {
  if (!p || p.stun > 0) return null;
  if (s.emp?.inspector === p.id)
    return s.started && !s.raid && s.t >= s.emp.call ? { id: "inspect" } : null;
  if (!s.started)
    return distance(p, 0.52, 1.65) < 5.7 ? { id: "place", l: 0 } : null;
  const options = [];
  function offer(id, x, z, r, extra = {}, priority = 0) {
    const d = distance(p, x, z);
    if (d < r) options.push({ id, d: d + priority, ...extra });
  }
  const danger = s.raid?.phase === "warning";
  if (
    danger &&
    s.hide &&
    s.raid.kind === 4 &&
    !s.raid.shredded &&
    distance(p, ...lever) < 2.2
  )
    return { id: "shred" };
  if (s.raid?.phase !== "inspection")
    offer(
      "lever",
      ...lever,
      1.95,
      {},
      danger && !s.hide ? -8 : s.hide && danger ? 2 : 0,
    );
  if (s.own.spikes)
    offer("spikes", ...switchPos, 1.6, {}, danger && s.spikes ? -7 : 0);
  if (!s.hide) {
    for (let l = 0; l < lanes(s); l++)
      if (!s.cones[l] && !s.own.boom && !s.own.heavy && !s.spikes)
        offer("place", -4 * l, 1, 3.65, { l }, -0.55);
    for (const c of s.cars)
      if (c.live && c.mode === "wait")
        offer("pay", c.x, c.z, 4.81, { car: c }, -5);
  }
  offer("shop", ...kiosk, 1.85);
  return options.sort((a, b) => a.d - b.d)[0] || null;
}
function buy(s, id) {
  const u = upgrades.find((u) => u.id === id);
  if (
    !u ||
    s.own[id] ||
    s.cash < price(s, u) ||
    !s.started ||
    s.raid?.phase === "inspection"
  )
    return;
  s.cash -= price(s, u);
  if (id === "dial") s.level++;
  else s.own[id] = true;
  if (id === "spikes") s.spikes = !s.hide;
  if (id === "lane" || id === "gold")
    for (let i = 0; i < lanes(s); i++) s.cones[i] = true;
  if (id === "gold") {
    if (["empire", "wars", "cops", "rush"].includes(s.mode)) {
      emit(s, "sweep");
      emit(
        s,
        "news",
        0,
        0,
        "Golden Mega-Plaza! Four lanes of plausible deniability.",
      );
      return;
    }
    s.won = s.t;
    emit(s, "win", 0, 0);
    return;
  }
  emit(s, "buy", ...kiosk, id);
}
export function action(s, p, msg) {
  if (!p || !msg || typeof msg !== "object") return;
  if (
    msg.a === "prestige" &&
    s.emp?.finished &&
    s.players.length === 1 &&
    p.id === "solo"
  ) {
    const fresh = create("empire");
    addPlayer(fresh, "solo", "You");
    prestige(s, fresh);
    return;
  }
  if (msg.a === "endless" && s.won && ["classic", "empire"].includes(s.mode)) {
    s.endless = true;
    return;
  }
  if (s.won && !s.endless) return;
  if (msg.a === "use" && ["inspect", "shred"].includes(msg.target) && s.emp) {
    empireAction(s, p, { a: msg.target });
    return;
  }
  if (s.emp && empireAction(s, p, msg)) return;
  if (msg.a === "move") {
    if (!Number.isFinite(msg.x) || !Number.isFinite(msg.z)) return;
    const size = Math.max(1, Math.hypot(msg.x, msg.z));
    p.dx = msg.x / size;
    p.dz = msg.z / size;
    p.ttl = 0.35;
    return;
  }
  if (msg.a === "jump" && p.y <= 0) {
    p.vy = 7;
    emit(s, "jump", p.x, p.z);
  }
  if (msg.a === "buy") buy(s, msg.id);
  if (msg.a !== "use") return;
  const a = context(s, p);
  if (!a || (msg.target && msg.target !== a.id)) return;
  if (a.id === "place") {
    if (["cops", "wars"].includes(s.mode) && s.players.length < 2) return;
    if (!s.started) {
      s.started = true;
      s.next = 45 + Math.random() * 30;
    }
    s.cones[a.l] = true;
    emit(s, "place", -4 * a.l, 1);
  } else if (a.id === "pay" && (!msg.car || msg.car === a.car.id))
    collect(s, a.car, p);
  else if (a.id === "lever") {
    s.hide = !s.hide;
    emit(s, "flip", ...lever);
  } else if (a.id === "spikes") {
    s.spikes = !s.spikes;
    emit(s, "place", ...switchPos);
  }
}
function inspect(s, c) {
  const r = s.raid;
  r.phase = "inspection";
  r.left = 3;
  c.z = -2.6;
  c.v = 0;
  const passed =
    s.hide &&
    s.flip >= 0.999 &&
    !s.spikes &&
    (r.kind !== 4 || r.shredded) &&
    (r.kind !== 5 || r.answer === s.emp.world);
  if (passed) {
    r.result = s.emp
      ? [
          "Lemonade? Make mine a double.",
          "Nice buns, citizen!",
          "Even my tyres sparkle.",
          "Extra guac. No witnesses.",
          "Udderly convincing.",
          "Finally, a real clown!",
        ][s.emp.world]
      : "Nice lemonade, citizen!";
    s.cash += 5;
    s.earned += 5;
    s.fooled++;
    emit(s, "tip", c.x, c.z, 5);
  } else if (s.own.bribe) {
    delete s.own.bribe;
    r.result = "What toll booth?";
    emit(s, "bribe", c.x, c.z);
  } else {
    const fine = Math.ceil(s.cash * 0.35);
    s.cash -= fine;
    const obstacles = ["boom", "spikes", "bump", "heavy"].filter(
      (k) => s.own[k],
    );
    s.cones.forEach((on, i) => {
      if (on) obstacles.push(i);
    });
    const broken = obstacles[Math.floor(Math.random() * obstacles.length)] ?? 0;
    if (typeof broken === "number") s.cones[broken] = false;
    else {
      delete s.own[broken];
      if (broken === "spikes") s.spikes = false;
    }
    r.result = "Busted! −$" + fine;
    emit(s, "fine", c.x, c.z, [
      fine,
      upgrades.find((u) => u.id === broken)?.name || "Traffic cone",
    ]);
  }
  checked(s, passed);
}
function police(s, dt) {
  if (!s.raid) {
    if ((s.next -= dt) > 0) return;
    const e = s.emp,
      kind = patrol(s);
    const time = Math.max(
      3.5,
      (s.own.radar ? 11 : 6) +
        (e?.crew[1] || 0) * 2 +
        (e?.skill[3] || 0) +
        ([4, 5].includes(kind) ? 4 : kind === 1 ? -1.5 : 0) -
        (s.mode === "rush" ? Math.floor(s.t / 120) * 0.45 : 0),
    );
    const dir = kind === 1 || kind === 6 ? -1 : 1;
    const cop = spawn(s, 0, 4, -2.6 - dir * time * 18);
    if (!cop) return;
    const options = [
      e?.world || 0,
      ((e?.world || 0) + 1 + Math.floor(Math.random() * 5)) % 6,
    ];
    if (Math.random() < 0.5) options.reverse();
    s.raid = {
      phase: "warning",
      left: time,
      id: cop.id,
      kind,
      dir,
      answer: -1,
      options,
      shredded: false,
    };
    emit(s, "alarm");
    return;
  }
  const r = s.raid,
    c = s.cars.find((c) => c.id === r.id);
  r.left -= dt;
  if (r.phase === "warning") {
    c.z = -2.6 - r.dir * 18 * r.left;
    if (r.left <= 0) inspect(s, c);
  } else if (r.phase === "inspection") {
    if (r.left <= 0) {
      r.phase = "depart";
      emit(s, "clear");
    }
  } else {
    c.z += dt * 21 * r.dir;
    c.v = 21;
    if (c.z * r.dir > 28) {
      c.live = false;
      s.raid = null;
      s.next = 45 + Math.random() * Math.max(4, 30 - s.earned / 350);
      if (s.mode === "empire") s.next = 48 + Math.random() * 24;
      if (s.mode === "rush")
        s.next = Math.max(12, s.next - Math.floor(s.t / 120) * 4);
      if (s.mode === "cops") s.next = 75;
    }
  }
}
export function move(s, p, dt) {
  p.ttl -= dt;
  if (p.ttl <= 0) p.dx = p.dz = 0;
  if (s.own.chair && Math.abs(p.dx) + Math.abs(p.dz) < 0.05) {
    p.rest += dt;
    if (p.rest > 0.6) p.boost = 12;
  } else p.rest = 0;
  p.boost = Math.max(0, p.boost - dt);
  const speed = (p.boost ? 7.7 : 6.7) * (1 + 0.05 * (s.emp?.skill[0] || 0));
  if (p.stun > 0) {
    p.stun = Math.max(0, p.stun - dt);
    p.x += p.kx * dt;
    p.z += p.kz * dt;
  } else {
    p.x += p.dx * dt * speed;
    p.z += p.dz * dt * speed;
    if (Math.abs(p.dx) + Math.abs(p.dz) > 0.01)
      p.angle = Math.atan2(p.dx, p.dz);
  }
  p.vy -= 18 * dt;
  p.y = Math.max(0, p.y + p.vy * dt);
  if (!p.y && p.vy < 0) p.vy = 0;
  p.x = clamp(p.x, s.own.gold ? -17 : -9, 11);
  p.z = clamp(p.z, -15, 13);
  for (const [x, z, w, d] of [
    [4, 0, 1.58, 1.39],
    [6.7, 1.1, 0.89, 0.73],
  ]) {
    const a = p.x - x,
      b = p.z - z;
    if (Math.abs(a) < w && Math.abs(b) < d) {
      if (w - Math.abs(a) < d - Math.abs(b)) p.x = x + (a >= 0 ? w : -w);
      else p.z = z + (b >= 0 ? d : -d);
    }
  }
}
export function step(s, dt) {
  if (s.won && !s.endless) return;
  for (const p of s.players) move(s, p, dt);
  if (!s.started) {
    for (const c of s.cars)
      if (c.live && c.l === 1) {
        c.z += dt * 12;
        if (c.z > 25) c.z -= 90;
      }
    return;
  }
  s.t += dt;
  s.flip = clamp(
    s.flip +
      ((s.hide ? 1 : -1) * dt * (1 + 0.2 * (s.emp?.crew[4] || 0))) /
        (s.own.hydro ? 0.5 : 1.2),
    0,
    1,
  );
  if (s.emp) tickEmpire(s, dt);
  police(s, dt);
  traffic(s, dt);
}
