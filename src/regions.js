import {
  T,
  ink,
  cream,
  yellow,
  red,
  group,
  box,
  cyl,
  orb,
  bake,
  panel,
  lettering,
} from "./art.js";
import { firms } from "../config/empire.js";
// Keep landmarks well behind the lanes. Static geometry is baked once per route.
function build(parent, id) {
  const root = group(parent),
    neon = id === 5;
  box(
    root,
    [0, 0x91b4b9, 0xe2f6ff, 0x38badd, 0x87bb77, 0x40386d][id],
    410,
    0.16,
    410,
    0,
    -0.1,
    0,
  );
  if (id === 3) box(root, 0xffdc8b, 36, 0.14, 270, -4, -0.08, -30);
  if (id === 1 || neon) {
    for (let i = 0; i < 38; i++) {
      const x = (i % 2 ? 1 : -1) * (19 + (i % 5) * 4) - (i % 2 ? 0 : 6),
        z = 25 - 6 * Math.floor(i / 2),
        h = 6 + ((i * 23) % 17);
      box(
        root,
        (neon
          ? [0x4b457d, 0x37295f, 0x574392]
          : [0xf18476, 0x4883a5, 0xffce83, 0x82c9d1])[i % (neon ? 3 : 4)],
        7,
        h,
        7,
        x,
        h / 2,
        z,
      );
      box(root, neon ? 0x3ae3fc : cream, 7.35, 0.35, 7.35, x, h, z);
      for (let y = 2; y < h - 1; y += 2.5)
        for (let k = -1; k <= 1; k++) {
          const c = neon ? (i % 2 ? 0xff4ace : 0x3dfafb) : 0x305582;
          box(root, c, 1.23, 1.3, 0.08, x + k * 1.91, y, z + 3.51);
          box(
            root,
            c,
            0.08,
            1.3,
            1.23,
            x - Math.sign(x) * 3.51,
            y,
            z + k * 1.91,
          );
        }
    }
  }
  if (id === 2) {
    for (let i = 0; i < 26; i++) {
      const x = (i % 2 ? 1 : -1) * (31 + (i % 4) * 4),
        z = 25 - Math.floor(i / 2) * 9,
        h = 16 + ((i * 11) % 18);
      cyl(root, 0x7498b7, 0, 15, h, x, h / 2, z, 6);
      cyl(root, 0xfcffff, 0, 5.4, h * 0.35, x, h * 0.825, z, 6);
    }
    for (let i = 0; i < 35; i++) {
      const x = (i % 2 ? 1 : -1) * (13 + (i % 5) * 2.3) - (i % 2 ? 0 : 7),
        z = 19 - i * 2.1;
      cyl(root, 0x593d39, 0.22, 0.3, 2, x, 1, z);
      for (let j = 0; j < 3; j++) {
        cyl(root, 0x176068, 0, 1.65 - j * 0.23, 2.9, x, 2.7 + j * 1.1, z, 8);
        cyl(root, 0xffffff, 0, 1.4 - j * 0.2, 2.4, x, 3 + j * 1.1, z, 8);
      }
    }
  }
  if (id === 3)
    for (let i = 0; i < 20; i++) {
      const x = i % 2 ? 11.7 : -19,
        z = 16 - 7.8 * Math.floor(i / 2),
        h = 4 + ((i * 3) % 4);
      cyl(root, 0xb96f45, 0.22, 0.39, h, x, h / 2, z, 7);
      for (let j = 0; j < 7; j++) {
        const a = (j * Math.PI * 2) / 7;
        const leaf = orb(
          root,
          j % 2 ? 0x16905a : 0x65bc3b,
          2,
          0.31,
          0.72,
          x + 1.6 * Math.cos(a),
          h,
          z - 1.6 * Math.sin(a),
        );
        leaf.rotation.order = "YXZ";
        leaf.rotation.y = a;
        leaf.rotation.z = -0.24;
      }
      orb(root, 0x924226, 0.53, 0.55, 0.53, x, h - 0.5, z + 0.5);
    }
  if (id === 4) {
    for (const side of [-1, 1]) {
      const x = side * 24;
      cyl(root, cream, 1.3, 2, 13, x, 6.5, -29);
      cyl(root, 0x204671, 3.8, 2.6, 3, x, 14, -29, 8);
      cyl(root, cream, 3.9, 3.9, 0.75, x, 15.7, -29, 8);
      cyl(root, red, 0.1, 0.13, 4, x, 17, -29);
      box(root, 0xa6bada, 15, 5, 20, x, 2.5, -7);
      box(root, 0x276192, 15.1, 2, 20.1, x, 3, -7);
      box(root, cream, 16, 0.55, 21, x, 5.1, -7);
    }
  }
  bake(root, false);
  return root;
}
function aircraft(parent, rotor) {
  const g = group(parent);
  orb(g, rotor ? ink : cream, rotor ? 1.75 : 5.4, 1, 1.1, 0, 0, 0);
  orb(g, 0x439ec6, 1, 0.66, 0.89, rotor ? 1 : 3.6, 0.2, 0);
  box(
    g,
    rotor ? ink : red,
    1.6,
    2.2,
    0.3,
    rotor ? -2.8 : -4.5,
    0.81,
    0,
  ).rotation.z = 0.32;
  box(
    g,
    rotor ? ink : 0x3378cc,
    rotor ? 3.6 : 2,
    0.38,
    rotor ? 0.44 : 12,
    rotor ? -2 : -0.45,
    0,
    0,
  );
  bake(g, false);
  if (rotor) {
    g.blade = box(g, ink, 7, 0.09, 0.37, 0, 1.22, 0);
    cyl(
      g,
      new T.MeshBasicMaterial({
        color: 0xfff19c,
        transparent: true,
        opacity: 0.16,
        depthWrite: false,
      }),
      0.15,
      2.5,
      6,
      0,
      -3.5,
      0,
    );
  }
  return g;
}
export function regions(parent) {
  const zones = {},
    jet = aircraft(parent, false),
    chopper = aircraft(parent, true);
  const businesses = firms.map((f, i) => {
    const building = group(
      parent,
      i % 2 ? -20 : 13,
      0,
      -11 - 12 * Math.floor(i / 2),
    );
    const h = 3 + Math.floor(i * 0.78);
    box(building, cream, 5, h, 5, 0, h / 2, 0);
    box(building, 0x346586, 5.1, h * 0.48, 5.1, 0, h / 2, 0);
    box(building, [red, yellow, 0x14b5c8][i % 3], 5.7, 0.5, 5.7, 0, h, 0);
    panel(
      building,
      4.3,
      1.16,
      0,
      h - 0.23,
      2.88,
      lettering(f[4], "#1b3052", "#ffdf48"),
      256,
    );
    bake(building, false);
    return building;
  });
  const particles = new T.BufferGeometry(),
    pos = new Float32Array(210 * 3);
  for (let i = 0; i < pos.length; i += 3) {
    pos[i] = Math.random() * 46 - 23;
    pos[i + 1] = Math.random() * 17;
    pos[i + 2] = Math.random() * 38 - 25;
  }
  const points = new T.BufferAttribute(pos, 3);
  particles.setAttribute("position", points);
  const rain = new T.Points(
    particles,
    new T.PointsMaterial({
      color: 0xffffff,
      size: 0.08,
      transparent: true,
      opacity: 0.76,
      depthWrite: false,
    }),
  );
  rain.frustumCulled = false;
  parent.add(rain);
  return (s, t, dt) => {
    const e = s.emp,
      id = e?.world || 0;
    if (id && !zones[id]) zones[id] = build(parent, id);
    for (const i in zones) zones[i].visible = +i === id;
    jet.visible = id === 4 || id === 5;
    jet.position.set(((t * 9) % 160) - 80, 14 + Math.sin(t * 0.5), -53);
    chopper.visible = s.raid?.kind === 3;
    if (chopper.visible) {
      chopper.position.set(
        1.8 * Math.sin(t),
        6.2 + 0.25 * Math.sin(t * 4),
        Math.max(
          -48,
          -2.6 - (s.raid.phase === "warning" ? s.raid.left * 4 : 0),
        ),
      );
      chopper.blade.rotation.y = t * 21;
    }
    businesses.forEach((b, i) => {
      b.visible = !!e?.firms[i];
      if (b.visible)
        b.scale.y = 1 + (e.firms[i] - 1) * 0.2 + 0.016 * Math.sin(t * 2 + i);
    });
    rain.visible = id === 2 || e?.event === 1;
    if (rain.visible) {
      rain.material.size = id === 2 ? 0.107 : 0.062;
      for (let i = 1; i < pos.length; i += 3)
        pos[i] = (pos[i] + 17 - dt * (id === 2 ? 2.5 : 15)) % 17;
      points.needsUpdate = true;
    }
  };
}
export function hat(head) {
  const hats = [null];
  for (let i = 1; i <= 6; i++) {
    const h = group(head, 0, 0.52, 0),
      col = [0, 0xffa71b, 0x1683dc, 0xffdc65, ink, 0xf946d4, yellow][i];
    cyl(h, col, 0.38, 0.48, 0.24, 0, 0.085, 0);
    if (i === 6)
      for (let k = 0; k < 6; k++)
        cyl(
          h,
          col,
          0,
          0.17,
          0.37,
          0.31 * Math.sin(k * 1.047),
          0.31,
          0.31 * Math.cos(k * 1.047),
          4,
        );
    if (i === 2) orb(h, cream, 0.18, 0.2, 0.18, 0, 0.27, 0);
    if (i === 1) box(h, 0x4ba325, 0.98, 0.073, 0.9, 0, 0.04, 0);
    if (i === 3 || i === 4)
      cyl(h, col, i === 3 ? 0.72 : 0.52, i === 3 ? 0.72 : 0.52, 0.074);
    if (i === 5) box(h, 0x4cffff, 0.96, 0.145, 0.91, 0, -0.49, 0);
    bake(h);
    h.visible = false;
    hats.push(h);
  }
  return (suit) =>
    hats.forEach((h, i) => {
      if (h) h.visible = i === suit;
    });
}
