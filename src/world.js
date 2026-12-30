import {
  T,
  ink,
  cream,
  yellow,
  orange,
  group,
  box,
  cyl,
  orb,
  bake,
  blob,
  mesh,
  sign,
  cone,
  person,
  panel,
  lettering,
} from "./art.js";
import { booth, arm, car, control, extras, palette } from "./models.js";
import { lever, switchPos } from "./game.js";
import { rates, lanes, fare } from "../config/upgrades.js";
import { routes } from "../config/empire.js";
import { regions, hat } from "./regions.js";
import { crew } from "./crew.js";

function scenery(g, title) {
  let seed = 769;
  const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const sand = group(g);
  box(sand, 0xf5b558, 410, 0.18, 410, 0, -0.115, 0);
  for (let i = 0; i < 460; i++) {
    const x = (rand() - 0.5) * 97,
      z = rand() * 93 - 65;
    box(
      sand,
      rand() < 0.5 ? 0xffca70 : 0xeba152,
      rand() * 3 + 0.1,
      0.01,
      rand() * 0.67 + 0.07,
      x,
      -0.021,
      z,
    );
  }
  bake(sand, false);
  const clouds = group(g);
  for (let i = 0; i < 30; i++) {
    const a = i * 2.4,
      r = 63 + rand() * 32;
    const x = r * Math.cos(a),
      z = r * Math.sin(a),
      y = 6 + rand() * 20;
    for (let j = 0; j < 6; j++)
      orb(
        clouds,
        0xfffaf1,
        2 + rand() * 3,
        1.3 + rand() * 2,
        3.3,
        x + j * 2.5,
        y + Math.sin(j * 0.64) * 2,
        z,
      );
  }
  bake(clouds, false);
  const mountains = group(g);
  function mesa(x, z, w, h) {
    const tint = [0xf3a055, 0xd96b3b, 0xf69649, 0xc65635, 0xf98544, 0xffb65e];
    for (let j = 0; j < 6; j++) {
      const y = [0, 0.31, 0.4, 0.74, 0.79, 0.94, 1],
        r = [1.29, 0.817, 0.75, 0.61, 0.606, 0.617, 0.62];
      const a = cyl(
        mountains,
        tint[j],
        r[j + 1] * w,
        r[j] * w,
        (y[j + 1] - y[j]) * h,
        x,
        h * (y[j] + y[j + 1]) * 0.5,
        z,
        8,
      );
      a.rotation.y = x;
      a.scale.z = 0.813;
    }
  }
  for (let i = 0; i < 45; i++) {
    const a = i * 2.4,
      r = 35 + rand() * 49;
    const mx = Math.cos(a) * r,
      mw = 3 + rand() * 10,
      mh = 3 + rand() * 14;
    if (mx > mw + 3 || mx < -mw - 9) mesa(mx, Math.sin(a) * r, mw, mh);
  }
  mesa(-13, -26, 4.1, 7.3);
  mesa(-16, -27, 2.41, 9.1);
  mesa(15, -31, 5.24, 7.54);
  mesa(10, -29, 1.6, 6.1);
  bake(mountains, false);
  const props = group(g);
  function cactus(x, z, h) {
    const green = rand() > 0.5 ? 0x229458 : 0x4caa4a;
    function branch(cx, y, height, r) {
      cyl(props, green, r, r * 1.1, height, cx, y + height * 0.5, z, 7);
      orb(props, green, r, r, r, cx, y + height, z);
    }
    branch(x, 0, h, h * 0.084);
    for (const i of [-1, 1]) {
      const y = (i < 0 ? 0.43 : 0.29) * h;
      cyl(
        props,
        green,
        h * 0.055,
        h * 0.055,
        h * 0.235,
        x + i * h * 0.117,
        y,
        z,
        7,
      ).rotation.z = Math.PI / 2;
      branch(x + i * h * 0.225, y, h * (0.14 + rand() * 0.29), h * 0.059);
    }
  }
  for (let i = 0; i < 120; i++) {
    const x =
        (rand() > 0.5 ? 1 : -1) * (title ? 7 + rand() * 21 : 16 + rand() * 21),
      z = rand() * 95 - 64;
    if (i % 4 === 0) cactus(x, z, 1.5 + rand() * 3.61);
    else
      orb(
        props,
        rand() > 0.5 ? 0xd97d43 : 0xc46038,
        0.36 + rand(),
        0.28 + rand() * 0.68,
        rand() + 0.4,
        x,
        0.08,
        z,
      );
  }
  for (let i = 0; i < 115; i++) {
    const x = rand() > 0.5 ? 3.2 + rand() * 10 : -(title ? 6 : 14) - rand() * 7,
      z = rand() * 60 - 48;
    if (Math.abs(z) < 5 && x > 0) continue;
    for (let j = 0; j < 5; j++)
      box(
        props,
        j % 2 ? 0x909539 : 0xc9a327,
        0.076,
        0.29 + rand() * 0.38,
        0.076,
        x,
        0.158,
        z,
      ).rotation.z = (j - 2) * 0.492;
  }
  cactus(6.7, -5, 3.66);
  cactus(9, -9, 2.8);
  cactus(5.67, -13, 3.63);
  cactus(title ? -7.7 : -15.7, -6.2, 3.35);
  cactus(title ? -8.4 : -16.4, -15, 2.44);
  for (const side of [-1, 1]) {
    const x = side === 1 ? 8.6 : title ? -10.35 : -16.6;
    for (let z = 9; z >= -72; z -= 13) {
      if (title && z === 9) continue;
      box(props, 0x874629, 0.175, 5.6, 0.174, x, 2.8, z);
      box(props, 0x804327, 2.05, 0.122, 0.134, x, 5.12, z);
      for (const i of [-1, 1]) {
        box(props, ink, 0.132, 0.281, 0.13, x + i * 0.84, 5.28, z);
        for (let j = 0; j < 9; j++) {
          const y = (k) => 5.371 - 0.84 * Math.sin((k * Math.PI) / 9);
          const seg = box(
            props,
            0x45344a,
            0.03,
            0.03,
            1.49,
            x + i * 0.84,
            (y(j) + y(j + 1)) * 0.5,
            z - ((j + 0.5) * 13) / 9,
          );
          seg.rotation.x = Math.atan2(y(j + 1) - y(j), 13 / 9);
        }
      }
    }
  }
  bake(props);
  const roads = [],
    posts = group(g);
  for (let i = 0; i < 2; i++) {
    const rd = group(g, -i * 8, 0, 0);
    roads.push(rd);
    box(rd, 0x51566b, 8.79, 0.06, 260, -2, -0.03, -30);
    for (let j = 0; j < 33; j++) {
      const z = 69 - 7 * j;
      box(rd, cream, 0.123, 0.009, 3.16, -2, 0.008, z);
      for (const x of [1.899, -5.899]) {
        if (j % 2 === 0 && x < 0) {
          box(i ? rd : posts, cream, 0.134, 0.8, 0.129, x - 0.66, 0.4, z);
          box(i ? rd : posts, ink, 0.136, 0.26, 0.136, x - 0.66, 0.56, z);
          box(i ? rd : posts, orange, 0.14, 0.105, 0.14, x - 0.66, 0.604, z);
        }
      }
      for (let k = 0; k < 4; k++)
        box(
          rd,
          0x5d6074,
          0.042,
          0.004,
          0.34 + rand() * 0.38,
          rand() * 7.7 - 5.87,
          0.005,
          z + rand() * 6,
        );
    }
    for (const x of [1.96, -5.96])
      box(rd, yellow, 0.135, 0.011, 260, x, 0.008, -30);
    bake(rd, false);
  }
  bake(posts, false);
  roads[1].visible = false;
  return (t, gold, id = 0) => {
    sand.visible = mountains.visible = props.visible = !id;
    clouds.position.x = Math.sin(t * 0.036) * 6;
    roads[1].visible = !!gold;
    posts.visible = !gold;
  };
}

function titleScene(g) {
  const env = scenery(g, true);
  const h = person(g, 0, true);
  h.root.position.set(1.79, 0.016, 2.12);
  h.root.scale.setScalar(1.51);
  h.root.rotation.y = -0.265;
  const b = booth(g, 3.458, -1.65);
  b.root.rotation.y = -0.24;
  b.update({ own: {}, flip: 0 }, 0);
  const pole = arm(g, 2.03, -0.78);
  pole.pivot.rotation.z = -0.24;
  const board = sign(g, 3.598, 1.94, 1.153);
  board.post.rotation.y = -0.36;
  const auto = car(g, 0);
  auto.root.position.set(-0.5, 0.01, -3.31);
  auto.root.rotation.y = 0.032;
  const fast = car(g, 1);
  fast.root.position.set(-3.38, 0.01, -10);
  cone(g, 0.429, 2.66, 1.13).rotation.y = 0.247;
  cone(g, 3.345, 2.932, 0.783).rotation.y = -0.18;
  blob(g, 1.7, 2.17, 2.8, 1.59);
  blob(g, 0.43, 2.66, 1.7, 1.45);
  return (t) => {
    env(t, false);
    h.head.rotation.z = 0.09 + 0.041 * Math.sin(t * 2.15);
    h.body.position.y = 0.024 * Math.sin(t * 3);
    fast.root.position.z = -11 + Math.cos(t * 0.49) * 2;
  };
}
function equipment(parent, l) {
  const g = group(parent, -4 * l, 0, 0);
  const c = cone(g, 0, 1),
    bar = arm(g, 1.788, 0.85);
  const bump = group(g, 0, 0, -6.15),
    spikes = group(g, 0, 0, 0.061),
    heavy = group(bar.pivot);
  for (let i = 0; i < 12; i++) {
    box(
      bump,
      i % 2 ? ink : yellow,
      0.315,
      0.143,
      0.6,
      -1.72 + i * 0.314,
      0.072,
      0,
      0.048,
    );
    box(heavy, i % 2 ? ink : yellow, 0.288, 0.265, 0.24, -i * 0.293, -0.253, 0);
    cyl(spikes, 0xe1f2ff, 0.001, 0.126, 0.392, -1.679 + i * 0.306, 0.26, 0, 5);
  }
  box(spikes, ink, 3.77, 0.082, 0.493, 0, 0.042, 0);
  bake(spikes);
  bake(bump);
  bake(heavy);
  const glow = mesh(
    g,
    new T.TorusGeometry(0.665, 0.034, 6, 40),
    new T.MeshBasicMaterial({ color: 0xffef55 }),
    0,
    0.057,
    1,
  );
  glow.rotation.x = Math.PI / 2;
  return (s, t, dt) => {
    const active = l < lanes(s),
      a = s.own;
    const paid = s.cars.some(
      (v) =>
        v.live &&
        v.l === l &&
        (v.mode === "paid" || v.mode === "yield") &&
        v.z < 3 &&
        v.z > -4,
    );
    g.visible = active;
    const f = 1 - s.flip;
    bar.root.visible = !!(a.boom || a.heavy);
    bar.root.scale.y = Math.max(0.001, f);
    bar.root.position.y = -s.flip * 0.13;
    bar.pivot.rotation.z +=
      ((paid ? -1.44 : 0) - bar.pivot.rotation.z) * Math.min(1, dt * 13);
    heavy.visible = !!a.heavy;
    c.visible = !bar.root.visible && (!s.started || s.cones[l]);
    c.position.x = s.started ? 0 : 0.52;
    c.position.z = glow.position.z = s.started ? 1 : 1.65;
    c.position.y = s.started
      ? -1.27 * s.flip - (paid ? 1.28 : 0)
      : 0.122 + 0.066 * Math.sin(t * 4);
    glow.visible =
      !s.started || (!bar.root.visible && !s.cones[l] && !s.hide && !s.spikes);
    glow.position.x = c.position.x;
    glow.scale.setScalar(1 + 0.113 * Math.sin(t * 5));
    bump.visible = !!a.bump;
    bump.position.y = -s.flip * 0.2;
    spikes.position.y +=
      ((s.spikes ? 0 : -0.59) - spikes.position.y) * Math.min(1, dt * 14);
  };
}
export class World {
  constructor(canvas) {
    this.canvas = canvas;
    this.renderer = new T.WebGLRenderer({
      canvas,
      antialias: true,
      alpha: false,
      powerPreference: "high-performance",
    });
    const r = this.renderer;
    r.shadowMap.enabled = window.patch?.quality !== "low";
    r.shadowMap.type = T.PCFSoftShadowMap;
    const scene = (this.scene = new T.Scene());
    scene.fog = new T.FogExp2(0xffebc6, 0.0103);
    this.camera = new T.PerspectiveCamera(45, 1, 0.075, 350);
    this.yaw = 0;
    this.pitch = 0.26;
    const sky = mesh(
      scene,
      new T.SphereGeometry(268, 32, 24),
      new T.ShaderMaterial({
        uniforms: { night: { value: 0 } },
        side: T.BackSide,
        depthWrite: false,
        vertexShader:
          "varying vec3 dir;void main(){dir=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}",
        fragmentShader: `uniform float night;varying vec3 dir;void main(){
    vec3 p=normalize(dir);
    vec3 c=mix(vec3(.98,.856,.608),vec3(.119,.695,1.),smoothstep(-.05,.155,p.y));
    c=mix(c,vec3(.012,.252,.896),smoothstep(.11,.443,p.y));
    c+=vec3(.54,.35,.16)*pow(max(dot(p,normalize(vec3(-.44,.312,-1.))),0.),38.);
    c=mix(c,mix(vec3(.25,.144,.38),vec3(.014,.042,.176),smoothstep(-.03,.28,p.y)),night);
    gl_FragColor=vec4(c,1.);
    #include <colorspace_fragment>
   }`,
      }),
      0,
      0,
      0,
    );
    sky.castShadow = false;
    this.sky = sky;
    scene.add(new T.HemisphereLight(0xfffaff, 0xffcca0, 1.84));
    const sun = (this.sun = new T.DirectionalLight(0xfff1d5, 2.16));
    sun.position.set(-8, 15, 8);
    scene.add(sun, sun.target);
    sun.castShadow = true;
    Object.assign(sun.shadow.camera, {
      left: -14,
      right: 14,
      top: 14,
      bottom: -14,
      near: 0.1,
      far: 55,
    });
    sun.shadow.mapSize.set(1024, 1024);
    sun.shadow.normalBias = 0.018;
    sun.shadow.bias = -0.00016;
    this.title = group(scene);
    this.animateTitle = titleScene(this.title);
    this.stage = group(scene);
    this.stage.visible = false;
    this.players = [];
    this.vehicles = Array(12);
    this.pool = new Map();
    this.bits = [];
    this.shake = 0;
    this.ratio = 1;
    this.smokeGeo = new T.IcosahedronGeometry(0.6, 1);
    this.coinGeo = new T.CylinderGeometry(0.51, 0.51, 0.8, 10);
    this.bitGeo = new T.BoxGeometry();
    this.resize();
  }
  resize() {
    const w = innerWidth,
      h = innerHeight;
    const pixelBudget = Math.sqrt(2100000 / (w * h));
    this.renderer.setPixelRatio(
      Math.min(devicePixelRatio, 1.6, pixelBudget) * this.ratio,
    );
    this.renderer.setSize(w, h, false);
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
  }
  init() {
    if (this.env) return;
    const g = this.stage;
    this.env = scenery(g, false);
    this.region = regions(g);
    this.booth = booth(g, 4, 0);
    this.crew = crew(g, this.booth.root);
    this.sign = sign(g, 2.8, 1.16, 0.86);
    this.sign.post.rotation.y = -0.12;
    this.sign.post.position.y = 0.39;
    this.eq = [0, 1, 2, 3].map((l) => equipment(g, l));
    this.red = control(g, ...lever);
    this.violet = control(g, ...switchPos, true);
    this.more = extras(g);
    for (let i = 0; i < 4; i++) {
      const model = person(g, i);
      model.dress = hat(model.head);
      model.shadow = blob(g, 0, 0, 1.76, 1.265);
      this.players.push(model);
    }
    for (let i = 0; i < 135; i++) {
      const b = box(
        g,
        [0x5ddd39, yellow, cream, 0xfe405c, 0x42d2ff][i % 5],
        1,
        1,
        1,
      );
      b.visible = false;
      b.castShadow = false;
      this.bits.push({ b, base: b.material, life: 0 });
    }
  }
  acquire(c) {
    const k = c.type === 0 ? [0, 5, 6, 7][c.id % 4] : c.type;
    const list = this.pool.get(k) || [];
    this.pool.set(k, list);
    let v = list.find((v) => !v.used);
    if (!v) {
      v = car(this.stage, c.type, palette[k]);
      list.push(v);
    }
    v.used = true;
    v.id = c.id;
    v.root.visible = true;
    v.root.position.set(c.x, 0.013, c.z);
    return v;
  }
  burst(k, x, z) {
    if (!this.bits.length) return;
    if (["fine", "ram", "break", "bump"].includes(k)) this.shake = 0.27;
    const win = k === "win",
      smoke = k === "flip",
      gold = k === "gold" || k === "pop";
    let count = win ? 125 : gold ? 23 : smoke ? 30 : 13;
    for (const a of this.bits) {
      if (a.life > 0 && !win) continue;
      const b = a.b;
      b.visible = true;
      const size = smoke ? 0.27 : win ? 0.18 : 0.218;
      a.smoke = smoke;
      b.geometry = smoke
        ? this.smokeGeo
        : k === "gold"
          ? this.coinGeo
          : this.bitGeo;
      b.scale.set(size, smoke ? size : 0.044, size * 0.58);
      b.material =
        this.bits[
          win ? Math.floor(Math.random() * 5) : smoke ? 2 : gold ? 1 : 0
        ].base;
      b.position.set(
        x + (win ? (Math.random() - 0.5) * 14 : 0),
        win ? 4 + Math.random() * 3 : 1.24,
        z,
      );
      a.vx = (Math.random() - 0.5) * 6;
      a.vz = (Math.random() - 0.5) * 5;
      a.vy = 2 + Math.random() * 5;
      a.life = win ? 1.7 : 0.845;
      if (--count <= 0) break;
    }
  }
  project(x, y, z) {
    const p = new T.Vector3(x, y, z).project(this.camera);
    return p.z > 1 || p.z < -1 || Math.abs(p.x) > 1.1
      ? null
      : [(p.x + 1) * innerWidth * 0.5, (1 - p.y) * innerHeight * 0.5];
  }
  draw(s, me, t, dt) {
    const cam = this.camera;
    const id = s?.emp?.world || 0,
      rain = s?.emp?.event === 1;
    const night = s?.emp
      ? Math.max(
          id === 5 ? 0.84 : 0,
          s.emp.event === 5 ? 0.98 : 0,
          rain ? 0.5 : 0,
          Math.max(0, -Math.cos(s.t * 0.01745)) * 0.89,
        )
      : 0;
    this.sky.material.uniforms.night.value = night;
    this.sun.intensity =
      2.16 - night * 1.36 + (rain && s.t % 9 < 0.16 ? 1.8 : 0);
    this.sun.color.setHex(0xfff1d5).lerp(new T.Color(0x86afff), night);
    this.scene.fog.color
      .setHex(id === 2 ? 0xd9f3ff : 0xffebc6)
      .lerp(new T.Color(0x51477e), night);
    this.scene.fog.density = rain ? 0.028 : id === 2 ? 0.018 : 0.0103;
    this.title.visible = !me;
    this.stage.visible = !!me;
    if (!me) {
      this.animateTitle(t);
      const narrow = cam.aspect <= 1.05;
      cam.fov = narrow ? 54 : 42;
      cam.position.set(
        narrow
          ? 2.06
          : Math.max(-1.7, Math.min(0.01, (1.76 - cam.aspect) * 2.5)),
        narrow ? 2.47 : 2.383,
        narrow
          ? Math.max(10.9, 2.23 + 4.92 / cam.aspect)
          : 9.4 + Math.max(0, 1.77 - cam.aspect) * 4.6,
      );
      cam.rotation.order = "YXZ";
      cam.rotation.set(narrow ? 0.106 : -0.098, 0, 0);
    } else {
      this.init();
      this.env(t, s.own.gold, id);
      this.region(s, t, dt);
      this.booth.update(s, t);
      this.sign.update(
        s.flip,
        s.emp ? fare(s, { type: 0 }) : rates[s.level],
        routes[id][5],
      );
      // Keep the cardboard sign clear of the artist in the left window.
      const hasArtist = s.emp?.crew[4];
      this.sign.post.position.x = hasArtist ? 2.38 : 2.8;
      this.sign.post.scale.setScalar(hasArtist ? 0.74 : 0.86);
      this.sign.post.visible = !(
        me.z < 1.13 &&
        Math.abs(me.x - this.sign.post.position.x) < 1.24 &&
        Math.cos(this.yaw) > 0
      );
      this.more(s);
      for (const update of this.eq) update(s, t, dt);
      this.red.stick.rotation.x = s.flip * 1.32 - 0.55;
      this.violet.root.visible = !!s.own.spikes;
      this.violet.stick.rotation.x = s.spikes ? 0.54 : -0.65;
      for (const m of this.players) m.root.visible = m.shadow.visible = false;
      for (const p of s.players) {
        const m = this.players[p.slot];
        m.dress(s.emp?.suit || 0);
        m.root.visible = m.shadow.visible = true;
        if (m.id !== p.id || Math.abs(p.z - m.root.position.z) > 5) {
          m.root.position.set(p.x, p.y, p.z);
          m.id = p.id;
        }
        m.root.position.lerp(
          new T.Vector3(p.x, p.y, p.z),
          1 - Math.exp(-dt * 19),
        );
        m.shadow.position.set(m.root.position.x, 0.039, m.root.position.z);
        const run = Math.hypot(p.dx, p.dz);
        m.body.rotation.y +=
          Math.atan2(
            Math.sin(p.angle - m.body.rotation.y),
            Math.cos(p.angle - m.body.rotation.y),
          ) *
          (1 - Math.exp(-dt * 20));
        m.body.rotation.z = p.stun * 2;
        m.body.position.y = 0.056 * Math.abs(Math.sin(t * 12)) * run;
        for (let i = 0; i < 2; i++) {
          m.legs[i].rotation.x = (i ? 1 : -1) * run * Math.sin(t * 12) * 0.72;
          m.arms[i].rotation.x = p.y > 0.05 ? -2 : -m.legs[i].rotation.x;
        }
      }
      for (let i = 0; i < 12; i++) {
        const c = s.cars[i];
        let v = this.vehicles[i];
        if (
          v &&
          (!c.live || v.id !== c.id || v.type !== c.type || v.l !== c.l)
        ) {
          v.root.visible = false;
          v.used = false;
          this.vehicles[i] = v = null;
        }
        if (!c.live) continue;
        if (!v)
          this.vehicles[i] = v = Object.assign(this.acquire(c), {
            type: c.type,
            l: c.l,
          });
        v.root.position.z +=
          (c.z - v.root.position.z) * (1 - Math.exp(-dt * 22));
        v.update(c, t, dt, night, s.raid?.kind);
        v.airborne = c.type === 4 && s.raid?.kind === 3;
      }
      for (const a of this.bits) {
        if (a.life <= 0) continue;
        const b = a.b;
        a.life -= dt;
        a.vy -= 10 * dt;
        b.position.x += a.vx * dt;
        b.position.y += a.vy * dt;
        b.position.z += a.vz * dt;
        if (a.smoke) b.scale.setScalar(0.3 * Math.min(1, a.life * 2));
        b.rotation.x += 6 * dt;
        b.rotation.z += 9 * dt;
        b.visible = a.life > 0 && b.position.y > 0.01;
      }
      const p = this.players[me.slot].root.position;
      cam.fov = cam.aspect < 1 ? 69 : 53;
      if (this.sweep > 0) {
        this.sweep = Math.max(0, this.sweep - dt);
        if (!s.raid && !matchMedia("(prefers-reduced-motion: reduce)").matches)
          cam.fov += Math.sin((this.sweep * Math.PI) / 1.3) * 7;
      }
      const radius = cam.aspect < 1 ? 7.65 : 6.28,
        dist = radius * Math.cos(this.pitch);
      this.shake = Math.max(0, this.shake - dt);
      cam.position.set(
        p.x + Math.sin(this.yaw) * dist + (Math.random() - 0.5) * this.shake,
        p.y * 0.4 + 1.24 + radius * Math.sin(this.pitch) + 0.55,
        p.z + Math.cos(this.yaw) * dist,
      );
      cam.rotation.order = "YXZ";
      cam.rotation.set(-this.pitch, this.yaw, 0);
      // Keep the player visible when the camera swings behind tall props.
      const blocked = (x, z, w, h) => {
        const dx = x - p.x,
          dz = z - p.z,
          a = Math.sin(this.yaw),
          b = Math.cos(this.yaw),
          along = dx * a + dz * b;
        return (
          along > 0.55 &&
          along < dist + 1 &&
          Math.abs(dx * b - dz * a) < w &&
          p.y + 0.85 + along * Math.tan(this.pitch) < h
        );
      };
      for (const v of this.vehicles)
        if (v)
          v.root.visible =
            !v.airborne &&
            !blocked(
              v.root.position.x,
              v.root.position.z,
              1.2,
              v.type === 3 ? 2.85 : 1.72,
            );
      this.crew(s, blocked, dt);
      this.booth.root.visible =
        !blocked(4, 0, 1.7, 3.7) &&
        !(
          Math.abs(cam.position.x - 4) < 2.2 &&
          Math.abs(cam.position.z) < 2.6 &&
          cam.position.y < 4.6
        );
    }
    cam.updateProjectionMatrix();
    this.sky.position.copy(cam.position);
    this.renderer.render(this.scene, cam);
  }
}
