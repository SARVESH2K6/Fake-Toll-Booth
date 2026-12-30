import { lanes, fare } from "../config/upgrades.js";
import { guests } from "../config/empire.js";
import { onFare, escaped, visitor, cashiersWorking } from "./empire.js";
export const clamp = (n, a, b) => Math.max(a, Math.min(b, n));
export const emit = (s, k, x = 0, z = 0, v = 0) =>
  s.events.push({ k, x, z, v });
export const speeds = [13, 24, 12, 10, 20];
export function spawn(s, l, type, z = -98) {
  const c = s.cars.find((c) => !c.live);
  if (!c) return;
  Object.assign(c, {
    live: true,
    id: ++s.serial,
    l,
    type,
    guest: -1,
    groups: 1,
    x: -4 * l,
    z,
    v: speeds[type],
    mode: "go",
    wait: 0,
    max: 0,
    asked: false,
    talk: 0,
    hit: false,
  });
  return c;
}
export function queue(s) {
  for (let i = 0; i < 2; i++)
    for (let j = 0; j < 3; j++)
      spawn(s, i, i === 0 && j === 0 ? 0 : (i + j) % 3, -11 - j * 30 - i * 8);
}
export function collect(s, c, p = null) {
  if (c.mode !== "wait") return;
  if (c.type === 2 && !c.asked && !s.own.mega) {
    c.asked = true;
    c.talk = 2;
    emit(s, "horn", c.x, c.z, 2);
    return;
  }
  const amount = fare(s, c) * (s.own.jar && Math.random() < 0.25 ? 2 : 1);
  if (c.groups > 1) {
    c.groups--;
    s.cash += amount;
    s.earned += amount;
    if (p) p.score += amount;
    emit(s, "cash", c.x, c.z, amount);
    return;
  }
  s.cash += amount;
  s.earned += amount;
  s.paid++;
  onFare(s, c, p, amount);
  emit(s, c.type === 3 ? "gold" : "cash", c.x, c.z, amount);
  c.mode = "paid";
  c.talk = 0;
}
function catches(s, c) {
  if (c.l >= lanes(s) || s.hide || !s.started) return false;
  const o = s.own;
  return (
    s.spikes ||
    o.heavy ||
    (c.type !== 3 && (o.boom || (s.cones[c.l] && (c.type !== 1 || o.bump))))
  );
}
export function traffic(s, dt) {
  const e = s.emp;
  const n = lanes(s),
    cashiers = cashiersWorking(s),
    warning = s.raid?.phase === "warning";
  for (let l = 0; l < Math.max(2, n); l++) {
    s.spawn[l] -= dt;
    if (
      s.spawn[l] <= 0 &&
      !warning &&
      s.cars.filter((c) => c.live).length < 11 &&
      !s.cars.some((c) => c.live && c.l === l && c.z < -77)
    ) {
      const r = Math.random();
      const guest = visitor(s, l);
      const type =
        guests[guest]?.[1] ??
        (r < 0.53
          ? 0
          : r < 0.73
            ? 1
            : r < (e?.world === 2 ? 0.81 : 0.93)
              ? 2
              : 3);
      const car = spawn(s, l, type);
      if (car) {
        car.guest = guest;
        if ([2, 15, 16].includes(guest)) car.groups = 3;
      }
      s.spawn[l] =
        ((l < n ? 2.55 : 3.6) + Math.random() * 1.3) *
        (e && (e.event === 0 || e.festival > s.t || e.world === 1) ? 0.68 : 1) *
        (s.mode === "rush"
          ? Math.max(0.45, 1 - Math.floor(s.t / 120) * 0.06)
          : 1);
    }
  }
  s.guard -= dt;
  const last = [99, 99, 99, 99];
  for (const c of s.cars
    .filter((c) => c.live && c.type !== 4)
    .sort((a, b) => b.z - a.z)) {
    c.talk = Math.max(0, c.talk - dt);
    if (warning && c.l === 0) {
      c.mode = "yield";
      c.talk = 0;
    }
    if (c.mode === "wait") {
      const old = c.wait;
      c.wait -= dt;
      if (
        (old > c.max * 0.5 && c.wait <= c.max * 0.5) ||
        (old > c.max * 0.2 && c.wait <= c.max * 0.2)
      )
        emit(s, "horn", c.x, c.z, c.type);
      if (s.hide || !catches(s, c)) c.mode = "paid";
      else if (
        e?.event !== 5 &&
        s.guard <= 0 &&
        (!e || c.wait < c.max - (c.guest >= 0 ? 2.6 : 1.6)) &&
        ((s.own.guard && c.l === 0) || (c.l > 0 && c.l <= cashiers))
      ) {
        collect(s, c);
        s.guard = e?.crew[0] ? 0.55 : 2;
      } else if (c.wait <= 0) {
        c.mode = "ram";
        escaped(s, c);
        c.talk = 0;
        emit(s, "ram", c.x, c.z);
      }
    }
    const goal = -1.85,
      stop = c.mode === "go" && catches(s, c) && c.z <= goal + 0.02;
    if (c.mode !== "wait") {
      const target = stop ? goal : 999;
      let speed =
        c.mode === "yield" ? 25 : c.mode === "ram" ? 26 : speeds[c.type];
      if (stop && c.type === 1 && s.own.bump && c.z > -15) speed = 9;
      if (e?.event === 1 && c.mode === "go") speed *= 0.8;
      const next = Math.min(c.z + dt * speed, last[c.l] - 5.6, target);
      c.v = Math.max(0, (next - c.z) / dt);
      c.z += c.v * dt;
      if (stop && c.z >= goal - 0.01) {
        c.mode = "wait";
        c.v = 0;
        c.max = c.wait =
          [15, 8, 13, 19][c.type] *
          (s.own.boom ? 1.5 : 1) *
          (1 - 0.065 * s.level) *
          (guests[c.guest]?.[4] ?? 1) *
          (1 + 0.1 * (e?.skill[1] || 0)) *
          (s.mode === "rush"
            ? Math.max(0.32, 1 - 0.05 * Math.floor(s.t / 120))
            : 1);
        emit(s, s.spikes ? "pop" : "brake", c.x, c.z);
      }
      if (c.mode === "ram" && !c.hit && c.z >= -0.55) {
        c.hit = true;
        if (!s.own.boom && !s.own.heavy && !s.spikes) {
          s.cones[c.l] = false;
          emit(s, "break", c.x, 1);
        }
      }
      if (c.mode === "ram" || (c.mode === "go" && c.v > 5)) {
        for (const p of s.players)
          if (
            p.y < 0.8 &&
            p.stun <= 0 &&
            Math.abs(p.x - c.x) < 1.42 &&
            Math.abs(p.z - c.z) < 2.2
          ) {
            p.stun = 0.65;
            p.vy = 5;
            p.kx = p.x < c.x ? -7 : 7;
            p.kz = 7;
            emit(s, "bump", p.x, p.z);
          }
      }
    }
    last[c.l] = c.z;
    if (c.z > 35) c.live = false;
  }
}
