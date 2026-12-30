import {
  group,
  box,
  orb,
  cyl,
  bake,
  blob,
  ink,
  cream,
  yellow,
  orange,
  red,
} from "./art.js";
import { assignedCashiers, cashiersWorking, onBreak } from "./empire.js";

const uniforms = [0x009f73, 0x2555bd, 0xff8b14, 0x008687, 0xb744de, 0x263055];
const skins = [0xffb457, 0xbb6335, 0xf78e48, 0x9c512b, 0xffb457, 0xe48248];

// The crew are scenery driven by the shared simulation, never player slots.
// Rigid parts are batched separately at the neck and shoulders.
function worker(parent, job) {
  const root = group(parent),
    body = group(root),
    head = group(body, 0, 1.56, 0);
  const suit = uniforms[job],
    skin = skins[job];
  for (const side of [-1, 1]) {
    box(body, ink, 0.3, 0.65, 0.34, side * 0.18, 0.36, 0);
    box(body, 0x302842, 0.34, 0.18, 0.47, side * 0.18, 0.1, 0.05, 0.035);
  }
  box(body, suit, 0.74, 0.68, 0.45, 0, 0.91, 0, 0.065);
  box(body, ink, 0.75, 0.1, 0.46, 0, 0.63, 0);
  box(body, cream, 0.25, 0.12, 0.025, -0.17, 1.04, 0.23);
  if (job === 5) {
    box(body, cream, 0.19, 0.53, 0.03, 0, 0.97, 0.23);
    box(body, red, 0.1, 0.38, 0.045, 0, 1, 0.25);
  } else if (job === 2) {
    box(body, yellow, 0.755, 0.09, 0.47, 0, 0.83, 0);
  } else if (job === 3) {
    box(body, cream, 0.53, 0.46, 0.04, 0, 0.88, 0.23);
    orb(body, suit, 0.12, 0.12, 0.025, 0, 0.92, 0.25);
  }
  bake(body);
  box(head, skin, 0.84, 0.76, 0.76, 0, 0, 0, 0.1);
  box(head, 0x492636, 0.865, 0.52, 0.56, 0, 0.1, -0.13, 0.07);
  const specs = job === 1 || job === 4 || job === 5;
  for (const side of [-1, 1]) {
    const x = side * 0.187;
    if (specs) {
      box(head, ink, 0.325, 0.225, 0.058, x, 0.006, 0.387, 0.046);
      box(
        head,
        job === 1 ? 0x4179b2 : cream,
        0.227,
        0.145,
        0.025,
        x,
        0.015,
        0.411,
      );
    }
    if (job !== 1) {
      box(head, ink, 0.083, 0.14, 0.02, x, 0.005, 0.424, 0.01);
      box(head, cream, 0.03, 0.038, 0.01, x - 0.01, 0.038, 0.438);
    }
    box(
      head,
      0x702638,
      0.16,
      0.041,
      0.04,
      side * 0.071,
      -0.174,
      0.384,
    ).rotation.z = side * 0.34;
    if (job === 4)
      orb(
        head,
        ink,
        0.18,
        0.069,
        0.065,
        side * 0.146,
        -0.124,
        0.42,
      ).rotation.z = side * 0.29;
  }
  if (specs) box(head, ink, 0.12, 0.053, 0.035, 0, 0, 0.401);
  if (job === 4) {
    orb(head, red, 0.106, 0.104, 0.104, 0, -0.032, 0.445);
    orb(head, suit, 0.57, 0.19, 0.48, 0.06, 0.37, -0.03).rotation.z = 0.22;
  } else if (job === 5) {
    box(head, ink, 0.94, 0.23, 0.8, 0, 0.33, -0.04, 0.07);
    box(head, ink, 0.41, 0.21, 0.46, 0.22, 0.43, 0.16, 0.07).rotation.z = -0.21;
  } else {
    box(head, suit, 0.97, 0.33, 0.9, 0, 0.326, 0, 0.095);
    box(
      head,
      job === 1 ? ink : job === 2 ? orange : cream,
      1,
      0.073,
      0.47,
      0,
      0.19,
      0.425,
      0.03,
    );
    box(head, yellow, 0.212, 0.145, 0.039, 0, 0.34, 0.45, 0.018);
    if (job === 2) box(head, yellow, 0.17, 0.08, 0.71, 0, 0.492, 0);
    if (job === 3) orb(head, 0x522934, 0.3, 0.29, 0.25, 0.03, 0.41, -0.43);
  }
  bake(head);
  const arms = [-1, 1].map((side) => {
    const a = group(body, side * 0.48, 1.12, 0);
    box(a, suit, 0.27, 0.34, 0.35, 0, -0.074, 0, 0.042);
    box(a, skin, 0.27, 0.32, 0.32, 0, -0.377, 0, 0.041);
    if (side === -1) {
      if (job === 0) {
        box(a, 0x159343, 0.54, 0.055, 0.295, 0, -0.563, 0.136);
        box(a, 0x92ff60, 0.474, 0.061, 0.24, 0, -0.563, 0.136);
        cyl(a, 0x159343, 0.076, 0.076, 0.071, 0, -0.563, 0.136);
      } else if (job === 1) {
        box(a, ink, 0.195, 0.22, 0.445, 0, -0.46, 0.22);
        box(a, red, 0.1, 0.08, 0.1, 0, -0.58, 0.29);
        box(a, ink, 0.04, 0.04, 0.29, -0.056, -0.46, 0.55);
      } else if (job === 2) {
        const steel = 0xb6d7ed;
        box(a, steel, 0.096, 0.104, 0.885, 0, -0.422, 0.19);
        box(a, steel, 0.359, 0.116, 0.098, 0, -0.422, 0.57);
        for (const sign of [-1, 1])
          box(a, steel, 0.107, 0.116, 0.23, sign * 0.142, -0.422, 0.66);
      } else if (job === 3) {
        for (const [c, radius, z, h] of [
          [cream, 0.14, 0.3, 0.36],
          [suit, 0.15, 0.3, 0.14],
          [ink, 0.17, 0.49, 0.052],
        ])
          cyl(a, c, radius, radius * 0.94, h, 0, -0.446, z).rotation.x =
            Math.PI / 2;
      } else if (job === 4) {
        box(a, yellow, 0.066, 0.066, 0.64, 0, -0.41, 0.19);
        orb(a, 0xff69ac, 0.127, 0.103, 0.21, 0, -0.41, 0.6);
      } else {
        box(a, 0x944e25, 0.51, 0.068, 0.64, 0.13, -0.448, 0.129);
        box(a, cream, 0.421, 0.03, 0.56, 0.13, -0.49, 0.129);
        box(a, ink, 0.19, 0.041, 0.069, 0.13, -0.508, 0.377);
      }
    }
    bake(a);
    return a;
  });
  if (job === 0) {
    // Small change counter around the gate's pivot, outside both traffic lanes.
    box(root, ink, 1.33, 0.14, 1.29, 0, 0.079, 0, 0.05);
    box(root, suit, 1.24, 0.74, 0.32, 0, 0.46, 0.51, 0.05);
    box(root, yellow, 1.31, 0.087, 0.38, 0, 0.86, 0.51);
    box(root, cream, 0.52, 0.084, 0.026, 0, 0.53, 0.676);
    bake(root);
    body.position.y = 0.15;
  }
  if (job !== 3 && job !== 4) blob(root, 0, 0, 2.1, 1.6);
  const doze = group(root, 0.43, 2.32, 0);
  if (job === 0 || job === 2) {
    for (const y of [-0.118, 0.118]) box(doze, cream, 0.27, 0.067, 0.065, 0, y);
    box(doze, cream, 0.067, 0.32, 0.065).rotation.z = -0.72;
    bake(doze, false);
  }
  return { root, body, head, arms, doze };
}

// Index 0 is the cashier on lane 2. The two extra cashiers occupy slots 6–7.
const stations = [
  [-2, 0, 1.65, -0.29],
  [2.48, 0, -5.2, -0.76],
  [-6.18, 0, 1.74, 0.56],
  [4.54, 0.84, 0.65, -0.18],
  [3.47, 0.84, 0.66, 0.2],
  [7.95, 0, 1.45, -0.55],
  [-6, 0, 1.65, -0.29],
  [-10, 0, 1.65, -0.29],
];

export function crew(parent, booth) {
  const workers = [],
    floor = group(parent);
  return (s, blocked, dt) => {
    const e = s.emp;
    floor.visible = !!e && !s.hide;
    // The two window workers move with the booth when it folds up.
    if (!e) {
      if (workers[3]) workers[3].root.visible = false;
      if (workers[4]) workers[4].root.visible = false;
      return;
    }
    const assigned = assignedCashiers(s),
      working = cashiersWorking(s);
    for (let i = 0; i < stations.length; i++) {
      const job = i >= 6 ? 0 : i,
        lane = i >= 6 ? i - 4 : 1;
      let m = workers[i];
      if (
        !e.crew[job] ||
        (i >= 6 && lane > assigned) ||
        (s.hide && job !== 4)
      ) {
        if (m) m.root.visible = false;
        continue;
      }
      const inside = job === 3 || job === 4;
      if (!m) {
        workers[i] = m = worker(inside ? booth : floor, job);
        m.root.scale.setScalar(inside ? 0.805 : 0.91);
      }
      const [base, y, z, angle] = stations[i];
      const x = job === 2 && s.own.gold ? -14.26 : base;
      m.root.visible = inside || !blocked(x, z, 0.77, 2.1);
      if (!m.root.visible) continue;
      m.root.position.set(inside ? x - 4 : x, y, z);
      const t = s.t,
        beat = Math.sin(2.8 * t + i * 2.4);
      const nap = (job === 0 || job === 2) && onBreak(s);
      let reach = -0.92,
        wave = -0.17,
        look = beat * 0.22,
        turn = angle;
      if (job === 0) {
        let waiting = false,
          passing = false;
        if (lane <= working) {
          for (const c of s.cars) {
            if (!c.live || c.l !== lane) continue;
            if (c.mode === "wait") waiting = true;
            if (c.mode === "paid" && c.z < 6 && c.z > -2) passing = true;
          }
        }
        reach = passing ? -2.55 : waiting ? -1.51 : -0.52;
        turn -= waiting ? 0.84 : 0;
        wave = passing ? -1.72 : -0.12;
        look = waiting ? -0.73 : look;
      } else if (job === 1) {
        reach = s.raid ? -2.32 : -1.2;
        wave = s.raid ? -2.48 + beat * 0.52 : -0.32;
        look = s.raid ? -0.67 : 0.71 * Math.sin(t * 1.6);
      } else if (job === 2) {
        const fixing = t - e.lastPay < 1.2 && e.lastPay > 0;
        reach = fixing ? -1 + 0.71 * Math.sin(t * 18) : -1.15 + beat * 0.25;
        look = 0.54;
      } else if (job === 3) {
        reach = -1.32 - 0.48 * Math.max(0, beat);
      } else if (job === 4) {
        reach = -1.62 + (s.hide || s.flip > 0 ? 0.74 : 0.22) * Math.sin(t * 9);
      } else {
        reach = -1.17;
        wave = -1.3 + 0.19 * Math.sin(t * 8);
      }
      m.doze.visible = nap;
      if (nap) m.doze.position.y = 2.32 + beat * 0.105;
      const blend = 1 - Math.exp(-dt * 18);
      m.body.rotation.y += ((nap ? 0 : turn) - m.body.rotation.y) * blend;
      m.head.rotation.set(
        nap ? 0.68 : job === 5 ? 0.32 : beat * 0.085,
        nap ? 0 : look,
        nap ? 0.28 : 0.04 * beat,
      );
      const [left, right] = m.arms;
      left.rotation.x +=
        ((nap ? -0.12 : reach + 0.045 * beat) - left.rotation.x) * blend;
      right.rotation.x +=
        ((nap ? -0.12 : wave - 0.068 * beat) - right.rotation.x) * blend;
    }
  };
}
