import { t } from "./locale.js";
import * as T from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
export { T };
const shapes = new Map(),
  paints = new Map();
export const ink = 0x18223b,
  cream = 0xfff4db,
  red = 0xf73632,
  yellow = 0xffc327,
  orange = 0xff6418;
export const colors = [0xf5272d, 0x2386ff, 0x22ca71, 0xffbc13];
export function group(parent, x = 0, y = 0, z = 0) {
  const g = new T.Group();
  parent.add(g);
  g.position.set(x, y, z);
  return g;
}
export function paint(c) {
  if (c?.isMaterial) return c;
  if (!paints.has(c))
    paints.set(c, new T.MeshStandardMaterial({ color: c, roughness: 0.82 }));
  return paints.get(c);
}
function geom(key, make) {
  if (!shapes.has(key)) shapes.set(key, make());
  return shapes.get(key);
}
export function mesh(g, geo, c, x, y, z) {
  const m = new T.Mesh(geo, paint(c));
  g.add(m);
  m.position.set(x, y, z);
  m.castShadow = true;
  m.receiveShadow = true;
  return m;
}
export function box(g, c, w, h, d, x = 0, y = 0, z = 0, r = 0) {
  const geo = r
    ? geom([w, h, d, r].join(), () => new RoundedBoxGeometry(w, h, d, 1, r))
    : geom("box", () => new T.BoxGeometry());
  const m = mesh(g, geo, c, x, y, z);
  if (!r) m.scale.set(w, h, d);
  return m;
}
export function cyl(g, c, top, bot, h, x = 0, y = 0, z = 0, n = 12) {
  return mesh(
    g,
    geom(
      "c" + [top, bot, h, n].join(),
      () => new T.CylinderGeometry(top, bot, h, n),
    ),
    c,
    x,
    y,
    z,
  );
}
export function orb(g, c, w, h, d, x, y, z) {
  const m = mesh(
    g,
    geom("orb", () => new T.IcosahedronGeometry(1, 1)),
    c,
    x,
    y,
    z,
  );
  m.scale.set(w, h, d);
  return m;
}
// Bake rigid assemblies into a single draw call with flat vertex colors.
const batchPaint = new T.MeshLambertMaterial({
  vertexColors: true,
});
export function bake(g, shadow = true) {
  const geos = [],
    old = [];
  for (const m of g.children) {
    if (
      !m.isMesh ||
      m.material.map ||
      m.material.transparent ||
      m.material.emissiveIntensity !== 1 ||
      m.material.emissive?.getHex() ||
      !m.material.isMeshStandardMaterial
    )
      continue;
    m.updateMatrix();
    const a = m.geometry.index ? m.geometry.toNonIndexed() : m.geometry.clone();
    a.applyMatrix4(m.matrix);
    a.deleteAttribute("uv");
    const count = a.attributes.position.count,
      arr = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) m.material.color.toArray(arr, i * 3);
    a.setAttribute("color", new T.BufferAttribute(arr, 3));
    geos.push(a);
    old.push(m);
  }
  if (!geos.length) return;
  for (const m of old) g.remove(m);
  const b = mesh(g, mergeGeometries(geos), batchPaint, 0, 0, 0);
  b.castShadow = shadow;
  for (const a of geos) a.dispose();
  return b;
}
export function canvasMap(w, h, draw) {
  const a = document.createElement("canvas");
  a.width = w;
  a.height = h;
  draw(a.getContext("2d"), w, h);
  const tex = new T.CanvasTexture(a);
  tex.colorSpace = T.SRGBColorSpace;
  tex.anisotropy = 4;
  tex.userData.repaint = () => {
    const c = a.getContext("2d");
    c.clearRect(0, 0, w, h);
    draw(c, w, h);
    tex.needsUpdate = true;
  };
  return tex;
}
export function panel(g, w, h, x, y, z, draw, res = 768) {
  const map = canvasMap(res, Math.round((res * h) / w), draw);
  const m = mesh(
    g,
    new T.PlaneGeometry(w, h),
    new T.MeshBasicMaterial({ map, transparent: true, alphaTest: 0.15 }),
    x,
    y,
    z,
  );
  m.castShadow = false;
  return m;
}
let shade;
export function blob(g, x, z, w, d, opacity = 0.38) {
  shade ??= canvasMap(64, 64, (c) => {
    const gr = c.createRadialGradient(32, 32, 0, 32, 32, 32);
    gr.addColorStop(0, "#28172f");
    gr.addColorStop(0.48, "#28172fb0");
    gr.addColorStop(1, "#28172f00");
    c.fillStyle = gr;
    c.fillRect(0, 0, 64, 64);
  });
  const m = mesh(
    g,
    geom("shadow", () => new T.PlaneGeometry(1, 1)),
    new T.MeshBasicMaterial({
      map: shade,
      transparent: true,
      opacity,
      depthWrite: false,
    }),
    x,
    0.036,
    z,
  );
  m.rotation.x = -Math.PI / 2;
  m.scale.set(w, d, 1);
  m.castShadow = false;
  return m;
}
export function lettering(text, bg, fg = "#fff", size = 0.71) {
  return (c, w, h) => {
    c.fillStyle = bg;
    c.fillRect(0, 0, w, h);
    c.fillStyle = fg;
    c.textAlign = "center";
    c.textBaseline = "middle";
    c.font = "1000 " + h * size + "px Arial Black, Arial, sans-serif";
    c.fillText(t(text), w / 2, h * 0.5, w * 0.91);
  };
}
function cardboard(c, w, h, fee) {
  c.fillStyle = "#d9954d";
  c.fillRect(0, 0, w, h);
  c.fillStyle = "#eeb66d";
  c.fillRect(6, 5, w - 12, h - 12);
  for (let x = 0; x < w; x += 12) {
    c.fillStyle = "#8c532417";
    c.fillRect(x, 0, 3, h);
  }
  for (let i = 0; i < 270; i++) {
    c.fillStyle = "#8e642830";
    c.fillRect(Math.random() * w, Math.random() * h, Math.random() * 6, 2);
  }
  c.textAlign = "center";
  c.textBaseline = "middle";
  c.fillStyle = "#341e20";
  c.lineJoin = "round";
  function scrawl(s, y, size, width, col) {
    c.save();
    c.translate(w / 2, y * h);
    c.rotate(-0.032);
    c.font = "1000 " + h * size + "px Arial Black, Arial, sans-serif";
    c.scale((w * width) / c.measureText(s).width, 1);
    c.fillStyle = c.strokeStyle = col;
    c.lineWidth = h * 0.014;
    c.strokeText(s, 0, 0);
    c.fillText(s, 0, 0);
    c.restore();
  }
  scrawl(t("TOLL"), 0.295, 0.48, 0.84, "#30222a");
  scrawl("$" + fee, 0.73, 0.55, 0.45 + String(fee).length * 0.09, "#126139");
  c.strokeStyle = "#126139";
  c.lineWidth = 10;
  for (const i of [-1, 1])
    for (const a of [-1, 0, 1]) {
      c.beginPath();
      c.moveTo(w * (0.5 + i * 0.32), h * (0.73 + a * 0.058));
      c.lineTo(w * (0.5 + i * 0.405), h * (0.73 + a * 0.101));
      c.stroke();
    }
}
export function sign(g, x, z, scale = 1) {
  const post = group(g, x, 0, z);
  post.scale.setScalar(scale);
  box(post, 0x90502e, 0.12, 2.96, 0.12, 0, 0.98, 0);
  const pivot = group(post, 0, 1.98, 0.1),
    board = group(pivot);
  board.rotation.z = -0.125;
  box(board, 0xb77439, 1.62, 1.18, 0.09);
  let fee = 1;
  const front = panel(board, 1.62, 1.18, 0, 0, 0.047, (c, w, h) =>
    cardboard(c, w, h, fee),
  );
  let disguise = "LEMONADE";
  const paintCover = (c, w, h) => {
    c.fillStyle = "#fff297";
    c.fillRect(0, 0, w, h);
    for (const [i, s] of ["TOTALLY NORMAL", disguise, "$1"].entries()) {
      c.fillStyle = i === 1 ? "#147b57" : "#402032";
      c.textAlign = "center";
      c.font = "900 " + [70, 138, 196][i] + "px Arial Black, Arial";
      c.fillText(t(s), w / 2, [126, 300, 485][i], w * 0.93);
    }
  };
  const back = panel(board, 1.62, 1.18, 0, 0, -0.047, paintCover);
  back.rotation.y = Math.PI;
  for (const i of [-1, 1]) {
    box(
      board,
      0xfce1aa,
      0.36,
      0.107,
      0.015,
      i * 0.68,
      0.498,
      0.063,
    ).rotation.z = i * -0.55;
    cyl(board, ink, 0.025, 0.025, 0.03, i * 0.59, -0.45, 0.062, 8).rotation.x =
      Math.PI / 2;
  }
  return {
    post,
    update(f, t, cover = "LEMONADE") {
      if (cover !== disguise) {
        disguise = cover;
        const tex = back.material.map;
        paintCover(
          tex.image.getContext("2d"),
          tex.image.width,
          tex.image.height,
        );
        tex.needsUpdate = true;
      }
      pivot.rotation.y = f * Math.PI;
      if (t !== fee) {
        const tex = front.material.map;
        cardboard(
          tex.image.getContext("2d"),
          tex.image.width,
          tex.image.height,
          t,
        );
        tex.needsUpdate = true;
        fee = t;
      }
    },
  };
}
export function cone(g, x, z, scale = 1) {
  const root = group(g, x, 0, z);
  root.scale.setScalar(scale);
  box(root, 0x29243a, 0.85, 0.105, 0.85, 0, 0.068, 0, 0.035);
  box(root, orange, 0.79, 0.105, 0.79, 0, 0.16, 0, 0.036);
  const rad = (y) => 0.332 - y * 0.262;
  for (const [y, b, c] of [
    [0, 0.2, orange],
    [0.2, 0.39, cream],
    [0.39, 0.58, orange],
    [0.58, 0.73, cream],
    [0.73, 0.96, orange],
  ]) {
    cyl(root, c, rad(b), rad(y), b - y, 0, 0.21 + (b + y) / 2, 0, 12);
  }
  cyl(root, 0x763224, 0.044, 0.044, 0.006, 0, 1.172);
  bake(root);
  return root;
}
export function cash(g, x, y, z) {
  const b = group(g, x, y, z);
  box(b, 0x129450, 0.76, 0.39, 0.11);
  box(b, 0x8ef058, 0.7, 0.335, 0.016, 0, 0, 0.061);
  panel(
    b,
    0.65,
    0.3,
    0,
    0,
    0.072,
    (c, w, h) => {
      c.fillStyle = "#63d944";
      c.fillRect(0, 0, w, h);
      c.fillStyle = "#119956";
      c.strokeStyle = c.fillStyle;
      c.lineWidth = 12;
      c.strokeRect(8, 8, w - 16, h - 16);
      for (const f of [0.12, 0.5, 0.88]) {
        c.beginPath();
        c.arc(f * w, h / 2, f === 0.5 ? 140 : 42, 0, 7);
        c.fill();
      }
      c.font = "900 264px Arial";
      c.fillStyle = "#b9ff68";
      c.textAlign = "center";
      c.fillText("$", w / 2, 266);
    },
    768,
  );
  return b;
}
export function person(g, slot = 0, hero = false) {
  const root = group(g),
    body = group(root),
    torso = group(body),
    suit = colors[slot],
    skin = 0xffb457,
    navy = 0x203052,
    lime = 0xf7f540;
  box(torso, navy, 0.67, 0.65, 0.4, 0, 0.893, 0, 0.055);
  box(torso, suit, 0.714, 0.565, 0.443, 0, 0.95, 0, 0.038);
  for (const i of [-1, 1]) {
    box(torso, 0xff8a25, 0.14, 0.56, 0.449, i * 0.216, 0.948, 0);
    box(torso, lime, 0.086, 0.56, 0.456, i * 0.216, 0.948, 0);
  }
  box(torso, lime, 0.733, 0.081, 0.465, 0, 0.845, 0);
  box(torso, navy, 0.124, 0.572, 0.471, 0, 0.944, 0);
  box(torso, ink, 0.735, 0.115, 0.459, 0, 0.624, 0, 0.02);
  box(torso, 0xffbd21, 0.147, 0.097, 0.026, 0, 0.628, 0.238);
  bake(torso);
  const arms = [],
    legs = [];
  for (const i of [-1, 1]) {
    const a = group(body, i * 0.493, 1.116, 0);
    arms.push(a);
    box(a, navy, 0.287, 0.359, 0.373, 0, -0.069, 0, 0.035);
    box(a, suit, 0.29, 0.115, 0.38, 0, -0.175, 0);
    box(a, skin, 0.288, 0.326, 0.348, 0, -0.38, 0, 0.042);
    if (hero) box(a, skin, 0.14, 0.147, 0.19, -i * 0.096, -0.34, 0.147, 0.036);
    bake(a);
    const l = group(body, i * 0.186, 0.592, 0);
    legs.push(l);
    box(l, navy, 0.315, 0.48, 0.36, 0, -0.231, 0, 0.028);
    box(l, ink, 0.335, 0.176, 0.46, 0, -0.49, 0.046, 0.03);
    box(l, 0x37466a, 0.34, 0.043, 0.467, 0, -0.558, 0.046);
    bake(l);
  }
  const head = group(body, 0, 1.58, 0);
  box(head, skin, 0.832, 0.76, 0.746, 0, 0, 0, 0.094);
  box(head, 0x4a2823, 0.856, 0.44, 0.58, 0, 0.095, -0.122, 0.07);
  for (const i of [-1, 1]) {
    box(head, skin, 0.117, 0.19, 0.149, i * 0.411, -0.065, 0, 0.035);
    box(head, 0x302138, 0.077, 0.148, 0.029, i * 0.169, 0.01, 0.38, 0.022);
    box(head, 0xffffff, 0.024, 0.031, 0.01, i * 0.169 - 0.012, 0.047, 0.399);
    box(
      head,
      0x4b2926,
      0.142,
      0.035,
      0.024,
      i * 0.18,
      0.132 + (i > 0 ? 0.03 : 0),
      0.382,
      0.01,
    ).rotation.z = i * 0.21;
    box(head, 0xf68645, 0.119, 0.041, 0.02, i * 0.278, -0.091, 0.37, 0.008);
  }
  panel(
    head,
    0.377,
    0.19,
    0,
    -0.178,
    0.383,
    (c, w, h) => {
      c.scale(w / 400, h / 200);
      c.fillStyle = "#401f27";
      c.beginPath();
      c.moveTo(20, 34);
      c.quadraticCurveTo(200, 79, 380, 4);
      c.bezierCurveTo(339, 221, 84, 252, 20, 34);
      c.fill();
      c.fillStyle = "white";
      c.beginPath();
      c.moveTo(52, 58);
      c.quadraticCurveTo(200, 90, 352, 31);
      c.lineTo(333, 78);
      c.quadraticCurveTo(190, 134, 77, 98);
      c.fill();
    },
    384,
  );
  const cap = group(head, 0, 0.274, -0.018);
  cap.rotation.z = -0.08;
  box(cap, suit, 0.953, 0.38, 0.86, 0, 0.053, 0, 0.125);
  box(cap, suit, 0.99, 0.078, 0.481, 0, -0.073, 0.455, 0.039);
  box(cap, 0xffcf34, 0.236, 0.148, 0.046, 0, 0.092, 0.423, 0.025);
  box(cap, ink, 0.125, 0.035, 0.01, 0, 0.092, 0.448);
  cyl(cap, suit, 0.067, 0.067, 0.07, 0, 0.244);
  bake(cap);
  bake(head);
  if (hero) {
    arms[0].rotation.z = -2.33;
    arms[0].rotation.x = -0.21;
    arms[1].rotation.z = 0.25;
    head.rotation.z = 0.105;
    legs[0].rotation.z = -0.16;
    legs[1].rotation.z = 0.17;
    for (let i = 0; i < 3; i++) {
      const note = cash(
        body,
        -1.01 + i * 0.097,
        1.878 - i * 0.012,
        0.16 + i * 0.073,
      );
      note.rotation.z = 1.87 - i * 0.41;
      note.scale.setScalar(0.96);
    }
  }
  return { root, body, legs, arms, head };
}
