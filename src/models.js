import {
  T,
  paint,
  group,
  box,
  cyl,
  mesh,
  orb,
  bake,
  panel,
  lettering,
  blob,
  ink,
  cream,
  red,
  yellow,
  orange,
  cone,
  person,
} from "./art.js";
import { routes } from "../config/empire.js";
export const palette = [
  0xffb400, 0x11c9c4, 0xff475c, 0x698199, 0xffffff, 0x4998ff, 0xacf24d,
  0xcc61ff,
];
export function car(g, type, color = palette[type]) {
  const van = type === 3,
    cop = type === 4,
    suv = type === 2,
    racer = type === 1;
  const root = group(g),
    h = van ? 1.32 : suv ? 1.08 : racer ? 0.77 : 0.94,
    w = van ? 2.05 : 1.94;
  const frame = group(root),
    top = van ? 2.48 : suv ? 1.99 : racer ? 1.28 : 1.7;
  const roof = cop ? ink : color;
  box(frame, ink, w - 0.08, 0.25, 3.73, 0, 0.419, 0, 0.062);
  box(frame, color, w, h - 0.41, 3.96, 0, 0.418 + (h - 0.41) / 2, 0, 0.092);
  box(frame, color, w - 0.09, 0.132, 3.71, 0, h - 0.01, 0, 0.055);
  box(frame, ink, w + 0.018, 0.183, 0.149, 0, 0.47, 1.95, 0.029);
  box(frame, ink, 1.04, 0.233, 0.12, 0, h - 0.171, 1.949, 0.022);
  for (let j = 0; j < 3; j++)
    box(frame, 0x52637b, 0.86, 0.019, 0.025, 0, h - 0.245 + j * 0.07, 2.013);
  box(frame, 0xfff2ca, 0.413, 0.136, 0.022, 0, 0.486, 2.035);
  box(frame, 0xf1f2fa, w - 0.02, 0.085, 0.083, 0, 0.4, 2.004);
  const front = van ? 1.32 : racer ? 0.4 : 0.713,
    back = van || suv ? -1.72 : -1.31;
  const glass = 0x20446a;
  box(
    frame,
    glass,
    w - 0.247,
    top - h - 0.045,
    front - back,
    0,
    (top + h) / 2,
    (front + back) / 2,
    0.068,
  );
  box(
    frame,
    roof,
    w - 0.143,
    0.143,
    front - back + 0.09,
    0,
    top,
    (front + back) / 2,
    0.055,
  );
  for (const i of [-1, 1]) {
    box(
      frame,
      0xfffadd,
      0.35,
      0.208,
      0.092,
      i * 0.742,
      h - 0.154,
      1.973,
      0.042,
    );
    box(frame, yellow, 0.099, 0.072, 0.105, i * 0.865, h - 0.247, 1.967);
    box(frame, red, 0.4, 0.184, 0.086, i * 0.674, h - 0.16, -1.97);
    box(
      frame,
      ink,
      0.225,
      0.146,
      0.25,
      i * (w / 2 + 0.036),
      h + 0.097,
      front - 0.044,
      0.04,
    );
    box(
      frame,
      color,
      0.231,
      0.111,
      0.251,
      i * (w / 2 + 0.038),
      h + 0.147,
      front - 0.044,
      0.04,
    );
    for (const z of [front - 0.036, (front + back) / 2, back + 0.045])
      box(
        frame,
        roof,
        0.094,
        top - h,
        0.116,
        i * (w / 2 - 0.118),
        (top + h) / 2,
        z,
      );
    for (const z of [-1.21, 1.21]) {
      for (const [c, r, offset] of [
        [0x151c30, 0.363, -0.041],
        [0x647490, 0.229, 0.091],
        [0xc8d7e2, 0.154, 0.099],
        [ink, 0.073, 0.109],
      ]) {
        cyl(
          frame,
          c,
          r,
          r,
          offset < 0 ? 0.278 : 0.027,
          i * (w / 2 + offset),
          0.363,
          z,
          14,
        ).rotation.z = Math.PI / 2;
      }
    }
    if (cop || racer)
      box(
        frame,
        cop ? ink : cream,
        0.205,
        0.014,
        1.138,
        i * 0.294,
        h + 0.064,
        1.268,
      );
    if (cop) box(frame, ink, 0.02, 0.323, 1.65, (i * w) / 2, h - 0.186, -0.274);
    if (suv) box(frame, ink, 0.081, 0.078, 2.2, i * 0.65, top + 0.096, -0.523);
  }
  // Recessed driver compartment and a sliding pane on the toll side.
  const seat = group(root, 0.433, h + 0.015, front - 0.356),
    dh = (top - h) / 0.76;
  seat.scale.y = dh;
  box(seat, 0x193052, 0.85, 0.657, 0.058, 0, 0.349, 0.371);
  box(seat, 0xffb151, 0.414, 0.416, 0.268, 0.005, 0.343, 0.434, 0.049);
  box(seat, ink, 0.434, 0.117, 0.28, 0, 0.518, 0.437, 0.025);
  for (const i of [-1, 1])
    box(seat, ink, 0.039, 0.069, 0.036, i * 0.088, 0.358, 0.565);
  box(seat, ink, 0.166, 0.025, 0.018, 0, 0.21, 0.568);
  const hand = group(seat, 0.23, 0.167, 0.616);
  box(hand, 0xffad3e, 0.136, 0.302, 0.13, 0, 0.131, 0, 0.032);
  bake(seat, false);
  const pane = box(seat, 0x386594, 0.84, 0.615, 0.035, 0, 0.344, 0.614);
  box(
    frame,
    0x386594,
    0.828,
    top - h - 0.17,
    0.029,
    -0.429,
    (top + h) / 2,
    front + 0.004,
  );
  for (const i of [-0.52, -0.33])
    box(
      frame,
      0x6194b4,
      0.096,
      top - h - 0.232,
      0.022,
      i,
      (top + h) / 2,
      front + 0.022,
    ).rotation.z = -0.42;
  box(frame, ink, 0.105, top - h, 0.062, 0, (top + h) / 2, front + 0.034);
  if (van) {
    box(frame, 0x465975, 2.05, 1.69, 2.35, 0, 1.711, -0.778, 0.063);
    for (const i of [-1, 1]) {
      box(frame, yellow, 0.014, 0.149, 2.323, i * 1.029, 1.16, -0.78);
      const p = panel(
        frame,
        0.95,
        0.751,
        i * 1.035,
        1.932,
        -0.84,
        lettering("$", "#27405e", "#ffd435", 0.87),
      );
      p.rotation.y = (i * Math.PI) / 2;
    }
  }
  if (racer) box(frame, ink, 1.95, 0.094, 0.31, 0, h + 0.255, -1.771);
  let lights = [];
  if (cop) {
    box(frame, ink, 1.42, 0.105, 0.32, 0, top + 0.103, -0.3);
    lights = [0xff1634, 0x114aff].map((c, i) => {
      const x = i ? 0.394 : -0.394;
      const lamp = box(
        root,
        new T.MeshStandardMaterial({
          color: c,
          emissive: c,
          emissiveIntensity: 1.4,
        }),
        0.656,
        0.213,
        0.298,
        x,
        top + 0.238,
        -0.3,
        0.039,
      );
      const light = new T.PointLight(c, 0, 6);
      root.add(light);
      light.position.set(x * 2, top + 0.5, 0.26);
      return { lamp, light };
    });
    panel(
      frame,
      1,
      0.23,
      0,
      h - 0.158,
      2.033,
      lettering("POLICE", "#162239", "#fff"),
    );
  }
  bake(frame);
  const brows = group(seat);
  for (const i of [-1, 1])
    box(brows, ink, 0.119, 0.035, 0.038, i * 0.092, 0.428, 0.58).rotation.z =
      i * 0.42;
  bake(brows, false);
  const accent = group(root, 0, top + 0.16, 0);
  const cap = box(accent, yellow, 1.08, 0.26, 0.47, 0, 0.03, 0, 0.047);
  // Reuse the roof props when a pooled vehicle gets a new passenger.
  const saucer = group(accent),
    medical = group(accent),
    wedding = group(accent),
    ears = group(accent);
  cyl(saucer, 0x7363e2, 0.64, 1.25, 0.34, 0, 0.03, 0, 10);
  orb(saucer, 0x44f6d9, 0.47, 0.38, 0.47, 0, 0.2, 0);
  box(medical, cream, 0.96, 0.62, 0.25, 0, 0.18, 0, 0.05);
  box(medical, red, 0.45, 0.15, 0.26, 0, 0.18, 0);
  box(medical, red, 0.15, 0.45, 0.26, 0, 0.18, 0);
  for (const side of [-1, 1]) {
    box(
      wedding,
      0xff3f68,
      0.4,
      0.62,
      0.22,
      side * 0.12,
      0.19,
      0,
      0.12,
    ).rotation.z = -side * 0.68;
    cyl(ears, cream, 0, 0.155, 0.49, side * 0.56, 0.17, 0, 5).rotation.z =
      -side * 0.41;
  }
  for (const g of [saucer, medical, wedding, ears]) bake(g, false);
  const lamps = group(root),
    rear = group(root);
  for (const i of [-1, 1]) {
    box(
      lamps,
      new T.MeshBasicMaterial({ color: 0xfffbb4 }),
      0.41,
      0.225,
      0.09,
      i * 0.742,
      h - 0.151,
      1.99,
    );
    box(
      rear,
      new T.MeshBasicMaterial({ color: 0xff322b }),
      0.45,
      0.19,
      0.08,
      i * 0.674,
      h - 0.16,
      -1.99,
    );
  }
  blob(root, 0, 0, 3.45, 6, 0.64);
  return {
    root,
    update(c, t, dt, night = 0, kind = 0) {
      const waiting = c.mode === "wait",
        angry = waiting && c.wait < c.max * 0.5;
      pane.scale.y +=
        ((waiting ? 0.03 : 1) - pane.scale.y) * Math.min(1, dt * 7);
      pane.position.y = 0.035 + 0.307 * pane.scale.y;
      hand.visible = angry;
      brows.visible = angry;
      accent.visible = c.guest >= 0 || (cop && kind === 6);
      if (accent.visible) {
        saucer.visible = c.guest === 8;
        medical.visible = c.guest === 3;
        wedding.visible = c.guest === 5;
        ears.visible = [13, 19].includes(c.guest);
        cap.visible =
          !saucer.visible &&
          !medical.visible &&
          !wedding.visible &&
          !ears.visible;
        cap.material = paint(
          cop
            ? 0x33ffff
            : [3, 9].includes(c.guest)
              ? red
              : [8, 28, 29].includes(c.guest)
                ? 0x00e8ff
                : c.guest === 5
                  ? cream
                  : yellow,
        );
        cap.scale.x = [2, 8, 15, 18].includes(c.guest) ? 1.8 : 1;
        accent.rotation.y = c.guest === 8 ? t * 3 : 0;
      }
      lamps.visible = night > 0.25;
      rear.visible = waiting;
      root.position.y =
        0.013 +
        ([8, 29].includes(c.guest) || (cop && kind === 6)
          ? 0.54 + 0.09 * Math.sin(t * 3)
          : 0);
      frame.position.y = waiting ? 0 : 0.02 * Math.sin(t * 16 + c.id);
      root.rotation.y =
        (cop && [1, 6].includes(kind) ? Math.PI : 0) +
        (c.mode === "ram" ? 0.12 * Math.sin(t * 6) : 0);
      hand.rotation.z = Math.sin(t * 15) * 0.75;
      frame.rotation.x =
        waiting && c.max - c.wait < 0.34
          ? 0.057 * Math.sin((c.max - c.wait) * 18)
          : 0;
      lights.forEach(({ lamp, light }, i) => {
        lamp.visible = kind !== 2;
        const on = Math.floor(t * 8) % 2 === i;
        lamp.material.emissiveIntensity = on ? 2 : 0.08;
        light.intensity = on && kind !== 2 ? 14 : 0;
      });
    },
  };
}
function umbrella(g) {
  const u = group(g, 0, 2.97, 0);
  cyl(u, cream, 0.049, 0.049, 0.991, 0, 0.428, 0);
  for (let i = 0; i < 12; i++) {
    const a = (i * Math.PI) / 6;
    const mat = new T.MeshStandardMaterial({
      color: i % 2 ? yellow : cream,
      side: T.DoubleSide,
    });
    mesh(
      u,
      new T.CylinderGeometry(0.063, 1.993, 0.69, 1, 1, true, a, Math.PI / 6),
      mat,
      0,
      0.909,
      0,
    );
    mesh(
      u,
      new T.CylinderGeometry(1.993, 1.993, 0.183, 1, 1, true, a, Math.PI / 6),
      mat,
      0,
      0.487,
      0,
    );
  }
  orb(u, red, 0.111, 0.137, 0.111, 0, 1.3, 0);
  return u;
}
export function booth(g, x, z) {
  const root = group(g, x, 0, z),
    wall = group(root),
    white = 0xfff1cf,
    turq = 0x13969c;
  box(wall, 0x403749, 2.63, 0.21, 2.22, 0, 0.108, 0, 0.041);
  box(wall, turq, 2.39, 1.23, 1.99, 0, 0.792, 0, 0.035);
  for (let i = -5; i <= 5; i++)
    box(wall, 0x0b747f, 0.038, 1.12, 0.045, i * 0.214, 0.759, 1.001);
  box(wall, white, 2.65, 0.114, 2.21, 0, 1.311, 0);
  for (const i of [-1, 1])
    for (const j of [-1, 1])
      box(wall, white, 0.154, 1.451, 0.174, i * 1.085, 2.043, j * 0.896);
  box(wall, 0x234867, 2.107, 1.239, 0.09, 0, 2.038, -0.901);
  box(wall, 0x183353, 1.04, 0.631, 0.423, 0, 1.62, 0.19, 0.043);
  box(wall, 0x629198, 0.88, 0.389, 0.044, 0, 1.661, 0.41);
  box(wall, 0xffc121, 2.86, 0.32, 2.455, 0, 2.764, 0, 0.046);
  box(wall, red, 3.046, 0.132, 2.65, 0, 2.973, 0, 0.042);
  for (let i = -6; i <= 6; i++)
    box(
      wall,
      i % 2 ? red : white,
      0.227,
      0.356,
      0.155,
      i * 0.225,
      2.688,
      1.221,
    );
  box(wall, ink, 0.541, 0.186, 0.48, 1, 3.125, 0);
  cyl(wall, red, 0.148, 0.209, 0.284, 1, 3.346, 0);
  bake(wall);
  blob(root, 0, 0, 4, 3.76);
  const u = umbrella(root),
    badge = group(root, 0, 0.762, 1.049);
  panel(
    badge,
    1.67,
    0.59,
    0,
    0,
    0,
    lettering("TOLL", "#083947", "#ffdb44", 0.79),
  );
  const lemons = panel(
    root,
    2,
    0.636,
    0,
    0.77,
    1.054,
    lettering("LEMONADE", "#ffda37", "#13552e"),
  );
  const covers = routes.map((r, i) =>
    i
      ? panel(
          root,
          2,
          0.636,
          0,
          0.77,
          1.054,
          lettering(
            r[5],
            ["", "#de342b", "#1483bb", "#009361", "#eeeeff", "#9e309a"][i],
            i === 4 ? "#2355a1" : "#ffffff",
          ),
          384,
        )
      : lemons,
  );
  const planks = group(root);
  for (let j = 0; j < 4; j++)
    box(
      planks,
      j % 2 ? 0xc77943 : 0xdd9052,
      2.38,
      0.26,
      0.05,
      0,
      0.391 + j * 0.277,
      1.02,
    );
  bake(planks);
  const coffee = group(root, 1.24, 0, 0.6);
  box(coffee, 0x6e4231, 1.02, 1.27, 0.88, 0.404, 0.65, 0);
  panel(
    coffee,
    1,
    0.41,
    0.4,
    1.46,
    0.46,
    lettering("COFFEE", "#ffeebb", "#422632"),
  );
  for (let i = 0; i < 3; i++)
    cyl(coffee, cream, 0.09, 0.07, 0.27, i * 0.255 + 0.15, 1.41, 0.088);
  const radar = group(root, -0.65, 3.03, 0);
  cyl(radar, ink, 0.05, 0.05, 0.93, 0, 0.449, 0);
  cyl(radar, cream, 0.55, 0.1, 0.3, 0, 0.944, 0).rotation.z = 0.911;
  return {
    root,
    update(s, t) {
      const f = s.flip;
      badge.visible = f < 0.5;
      covers.forEach((item, i) => {
        item.visible = i === (s.emp?.world || 0) && f >= 0.5;
      });
      planks.visible = s.emp?.rank >= 1 && !s.own.gold;
      root.scale.y = 1 - 0.111 * Math.sin(Math.PI * 2 * f);
      root.scale.x = 1 + 0.097 * Math.sin(Math.PI * 2 * f);
      u.visible = f > 0.02;
      u.scale.setScalar(f + 0.21 * Math.sin(Math.PI * f));
      u.rotation.y = f * 3;
      coffee.visible = !!s.own.coffee && !s.hide;
      radar.visible = !!s.own.radar && !s.hide;
      radar.rotation.y = t;
    },
  };
}
export function arm(g, x, z) {
  const root = group(g, x, 0, z),
    pivot = group(root, 0, 1, 0);
  box(root, ink, 0.395, 1.195, 0.49, 0, 0.604, 0, 0.056);
  box(root, yellow, 0.407, 0.89, 0.5, 0, 0.577, 0);
  box(pivot, cream, 3.61, 0.213, 0.144, -1.61, 0, 0, 0.023);
  for (let i = 0; i < 7; i++)
    box(pivot, red, 0.26, 0.22, 0.149, -i * 0.518, 0, 0).rotation.z = 0.0;
  cyl(pivot, ink, 0.195, 0.195, 0.214, 0, 0, 0).rotation.x = Math.PI / 2;
  const stop = group(pivot, -2.374, 0, 0.1);
  cyl(stop, cream, 0.435, 0.435, 0.051, 0, 0, 0, 8).rotation.x = Math.PI / 2;
  cyl(stop, red, 0.395, 0.395, 0.054, 0, 0, 0.006, 8).rotation.x = Math.PI / 2;
  panel(
    stop,
    0.615,
    0.248,
    0,
    0,
    0.037,
    lettering("STOP", "#f73632", "#fff", 0.82),
  );
  bake(pivot);
  return { root, pivot };
}
export function control(g, x, z, violet = false) {
  const root = group(g, x, 0, z),
    color = violet ? 0xa645ff : red;
  box(root, ink, 0.61, 0.12, 0.62, 0, 0.084, 0);
  box(root, 0x35445c, 0.45, 0.792, 0.455, 0, 0.501, 0, 0.054);
  box(root, color, 0.524, 0.163, 0.552, 0, 0.914, 0);
  panel(
    root,
    0.485,
    0.211,
    0,
    0.651,
    0.237,
    lettering(violet ? "SPIKES" : "PANIC", "#131831", "#fff", 0.58),
  );
  const stick = group(root, 0, 0.984, 0);
  cyl(stick, ink, 0.065, 0.065, 0.514, 0, 0.25, 0);
  orb(
    stick,
    new T.MeshStandardMaterial({
      color,
      emissive: color,
      emissiveIntensity: 0.41,
    }),
    0.214,
    0.215,
    0.215,
    0,
    0.492,
    0,
  );
  return { root, stick };
}
export function extras(g) {
  const chair = group(g, 5.84, 0, 3.26);
  chair.rotation.y = -0.51;
  for (const i of [-1, 1])
    for (const j of [-1, 1])
      box(chair, cream, 0.052, 0.869, 0.052, i * 0.34, 0.375, 0).rotation.x =
        j * 0.69;
  box(chair, red, 0.74, 0.066, 0.757, 0, 0.699, 0);
  box(chair, red, 0.74, 0.66, 0.071, 0, 1, -0.369).rotation.x = -0.207;
  const jar = group(g, 3.444, 1.391, 0.932);
  cyl(jar, 0x58dbdf, 0.17, 0.174, 0.365, 0, 0.188, 0);
  cyl(jar, yellow, 0.174, 0.174, 0.045, 0, 0.386, 0);
  panel(
    jar,
    0.254,
    0.185,
    0,
    0.205,
    0.18,
    lettering("TIPS", "#fffabb", "#055431"),
  );
  const guard = person(g, 2);
  guard.root.position.set(1.598, 0, -2.7);
  guard.root.scale.z = 0.19;
  guard.root.rotation.y = -1;
  const k = group(g, 6.7, 0, 1.1);
  k.rotation.y = -0.32;
  box(k, ink, 1.256, 2.08, 0.794, 0, 1.04, 0, 0.086);
  box(k, 0x27c779, 1.144, 1.991, 0.857, 0, 1.045, 0, 0.057);
  box(k, yellow, 1.486, 0.333, 0.948, 0, 2.014, 0, 0.093);
  panel(
    k,
    1.421,
    0.299,
    0,
    2.026,
    0.477,
    lettering("UPGRADES", "#ffc627", "#1c2a3e"),
  );
  panel(
    k,
    0.895,
    0.78,
    0,
    1.286,
    0.443,
    lettering("$", "#0d463e", "#86ff79", 0.84),
  );
  box(k, ink, 0.81, 0.18, 0.073, 0, 0.609, 0.452);
  box(k, yellow, 0.466, 0.052, 0.077, 0, 0.609, 0.496);
  const gold = group(g);
  for (const x of [2, -6, -14]) {
    box(gold, yellow, 0.483, 4.91, 0.583, x, 2.44, 0.25);
    box(gold, orange, 0.67, 0.6, 0.745, x, 0.301, 0.25);
  }
  box(gold, 0xffb109, 17.24, 0.519, 3.11, -6, 4.923, 0.25, 0.113);
  for (let i = 0; i < 4; i++) {
    box(gold, 0xffdb43, 3.74, 0.764, 1, -4 * i, 5.3, 1.3);
    panel(
      gold,
      3.45,
      0.58,
      -4 * i,
      5.321,
      1.814,
      lettering("★  GOLD  ★", "#ffb40c", "#593304"),
    );
  }
  bake(gold);
  return (s) => {
    jar.visible = !!s.own.jar || s.hide;
    chair.visible = !!s.own.chair;
    guard.root.visible = !!s.own.guard && !s.hide;
    gold.visible = !!s.own.gold && !s.hide;
  };
}
