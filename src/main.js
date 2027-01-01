import { t, rich, locale } from "./locale.js";
import { World } from "./world.js";
import { modes, routes } from "../config/empire.js";
import { Saves } from "./saves.js";
import { Session } from "./network.js";
import { context } from "./game.js";
import { clamp } from "./traffic.js";
import { logo } from "./logo.js";
import { icon } from "./icons.js";
import { el, notify, fmt, hud, store, earned, clearTags } from "./ui.js";
import { sound, start, mute } from "./audio.js";
import { upgrades } from "../config/upgrades.js";
import { movement, preferences } from "./controls.js";
const settings = preferences();
let manualLook = 0,
  followTarget = null;
function resetCamera() {
  world.yaw = 0;
  world.pitch = 0.26;
  manualLook = performance.now();
  followTarget = null;
}
function look(x, y) {
  world.yaw -= x * settings.sensitivity * (settings.invertX ? -1 : 1);
  world.pitch = clamp(
    world.pitch - y * settings.sensitivity * (settings.invertY ? -1 : 1),
    0.08,
    1.06,
  );
  manualLook = performance.now();
  followTarget = null;
}
function controlMenu() {
  show(
    "settings",
    '<h2>Steering</h2><div class="controls">' +
      [
        ["reverse", "Swap left & right"],
        ["invertX", "Invert look X"],
        ["invertY", "Invert look Y"],
        ["follow", "Face travel direction on stop"],
      ]
        .map(
          ([k, l]) =>
            '<label for="' +
            k +
            '">' +
            l +
            '</label><input type="checkbox" id="' +
            k +
            '" ' +
            (settings[k] ? "checked" : "") +
            ">",
        )
        .join("") +
      '<label for="sensitivity">Sensitivity</label><input type="range" min=".4" max="2" step=".1" id="sensitivity" value="' +
      settings.sensitivity +
      '"></div><p>Move relative to the screen. C or right stick click resets the camera. Drag the scene to turn.</p><button data-act="center" class="yellow">Reset view</button><button data-act="resume" class="blue">Done</button>',
  );
  for (const input of modal.querySelectorAll("input"))
    input.oninput = () => {
      settings[input.id] =
        input.type === "range" ? +input.value : input.checked;
      try {
        localStorage.setItem("ftb.controls", JSON.stringify(settings));
      } catch {}
    };
}

const canvas = el("game"),
  modal = el("modal"),
  overlay = el("overlay");
el("logo").innerHTML = logo();
document
  .querySelectorAll("[data-icon]")
  .forEach((n) => (n.innerHTML = icon(n.dataset.icon)));
const world = new World(canvas),
  session = new Session(event, exit),
  keys = new Set();
let dialog = "",
  drag = null,
  joy = [0, 0],
  playing = false,
  connecting = false,
  storeKey = "",
  muted = false,
  lastAlarm = 0,
  lastWin = 0;
try {
  muted = localStorage.getItem("tollMute") === "1";
} catch {}
function audioUI() {
  mute(muted);
  el("mute").innerHTML = icon(muted ? "muted" : "sound");
  el("mute").setAttribute("aria-label", t(muted ? "Unmute" : "Mute"));
}
audioUI();
let storage;
try {
  storage = localStorage;
} catch {}
const saves = new Saves(window.patch, storage, notify);
function showSaves() {
  const labels = ["classic", "empire", "rush", "bankrupt"]
    .filter((m) => saves.data[m])
    .map((m) => t(modes[m][0]));
  el("saveHint").textContent = labels.length
    ? t("Resume") + " · " + labels.join(" / ")
    : t("Solo · 1–4 player co-op");
}
saves.ready.then(showSaves);
const picker = el("language");
function localize() {
  picker.innerHTML = locale.choices();
  el("quickSave").lastElementChild.textContent = t("Save now");
  for (const [id, label] of Object.entries({
    solo: "Classic",
    empire: "Empire",
    host: "Host",
    join: "Join",
    more: "Challenges & scores",
    shop: "Shop",
  })) {
    const node = [...el(id).childNodes].find(
      (n) => n.nodeType === 3 && n.data.trim(),
    );
    if (node) node.data = t(label) + " ";
  }
  for (const [id, label] of Object.entries({
    language: "Language",
    game: "Desert highway",
    help: "Controls",
    jump: "Jump",
    use: "Interact",
  }))
    el(id).setAttribute("aria-label", t(label));
  el("mute").title = t("Sound [M]");
  el("help").title = t("Controls [Esc]");
  audioUI();
  showSaves();
  clearTags();
  notify("");
  // Repaint textures in place, even inside a running co-op game.
  const seen = new Set();
  world.scene.traverse((o) => {
    const map = o.material?.map;
    if (map?.userData.repaint && !seen.has(map)) {
      map.userData.repaint();
      seen.add(map);
    }
  });
}
function choose(code) {
  locale.use(code);
  localize();
  storeKey = "";
  if (dialog === "help") {
    close();
    help();
  }
  picker.blur();
}
picker.onchange = () => choose(picker.value);
localize();
let localIn = 0,
  cloudIn = 0;
function checkpoint(sync = true) {
  if (playing && !session.room && session.state) {
    const pending = saves.save(session.state, sync);
    if (pending)
      pending.then(() => {
        if (el("saved")) el("saved").textContent = t(saves.status);
      });
    return pending;
  }
}
addEventListener("pagehide", () => checkpoint());
document.addEventListener("visibilitychange", () => {
  if (document.hidden) checkpoint();
});
window.patch?.addEventListener?.("playerchange", () => {
  if (saves.initialized && (window.patch.player?.id || "guest") !== saves.id) {
    saves.changeAccount();
    if (el("saved")) el("saved").textContent = t(saves.status);
  }
});
function event(e) {
  if (e.k === "news") notify(e.v);
  if (e.k === "sweep") world.sweep = 1.3;
  sound(e.k, e.v);
  if (["cash", "gold", "tip"].includes(e.k)) earned(world, e);
  if (
    [
      "cash",
      "gold",
      "tip",
      "flip",
      "pop",
      "win",
      "bump",
      "ram",
      "break",
      "fine",
    ].includes(e.k)
  )
    world.burst(e.k, e.x, e.z);
  if (e.k === "buy")
    notify(upgrades.find((u) => u.id === e.v).name + " upgraded!");
  if (e.k === "bribe") notify("Envelope used • No fine!");
  if (e.k === "break") notify("Cone smashed! Place another for free.");
  if (e.k === "clear")
    notify(
      "Coast clear!" + (session.state.hide ? " Pull the lever to reopen." : ""),
    );
  if (e.k === "alarm" && playing) {
    close();
    notify("");
  }
  if (e.k === "fine") {
    el("flash").hidden = false;
    setTimeout(() => (el("flash").hidden = true), 1110);
    notify("−$" + e.v[0] + " • " + e.v[1] + " confiscated");
  }
}
function close() {
  dialog = "";
  overlay.hidden = true;
  modal.className = "";
  modal.replaceChildren();
  storeKey = "";
  document.activeElement?.blur();
}
function show(id, html) {
  close();
  notify("");
  keys.clear();
  drag = null;
  joy = [0, 0];
  dialog = id;
  overlay.hidden = false;
  modal.className = id;
  modal.innerHTML = rich(
    (id === "win" || id === "store"
      ? ""
      : '<button class="close" aria-label="Close">×</button>') + html,
  );
  modal.scrollTop = 0;
  modal
    .querySelector("button:not(.close),input")
    ?.focus({ preventScroll: true });
}
function exit(message = "") {
  checkpoint();
  showSaves();
  close();
  session.leave();
  playing = false;
  document.body.classList.add("home");
  el("help").textContent = "?";
  el("title").hidden = false;
  el("shop").hidden = el("hud").hidden = true;
  keys.clear();
  clearTags();
  notify(message);
  lastWin = 0;
}
exit();
function enter() {
  close();
  notify("");
  playing = true;
  document.body.classList.remove("home");
  el("help").innerHTML = icon("pause");
  el("title").hidden = true;
  el("shop").hidden = el("hud").hidden = false;
  el("quickSave").hidden = !!session.room;
  localIn = 0;
  cloudIn = 0;
  keys.clear();
  resetCamera();
  world.init();
}
async function connect(code, mode) {
  if (connecting) return;
  connecting = true;
  show("wait", "<h2>Connecting…</h2><p>Opening a Patch room</p>");
  modal.querySelector(".close").hidden = true;
  try {
    await session.online(code, mode);
    enter();
  } catch (e) {
    session.leave();
    joinView(
      code || "",
      {
        room_not_found: "Room not found. Check the code.",
        room_full: "That room has four players.",
        bad_code: "Enter all six characters.",
      }[e.code] ||
        e.message ||
        "Could not connect. Try again.",
    );
  } finally {
    connecting = false;
  }
}
function joinView(code = "", error = "") {
  show(
    "join",
    '<h2>Join a room</h2><form><input maxlength="6" placeholder="ABC123" aria-label="Room code" autocomplete="off" pattern="[A-Za-z0-9]{6}" required><div class="error"></div><button class="blue">Join room</button></form>',
  );
  const input = modal.querySelector("input");
  input.value = code;
  input.focus();
  modal.querySelector(".error").textContent = t(error);
  modal.querySelector("form").onsubmit = (e) => {
    e.preventDefault();
    connect(input.value.trim().toUpperCase());
  };
}
function help() {
  if (connecting || dialog === "win") return;
  if (dialog) {
    close();
    return;
  }
  checkpoint();
  show(
    "help",
    "<h2>" +
      (playing ? (session.room ? "Room menu" : "Game paused") : "Controls") +
      "</h2>" +
      (playing
        ? '<button class="yellow" data-act="resume">Resume</button>'
        : "") +
      '<button data-act="controls" class="blue">Steering & camera</button><div class="controls">Move<span>WASD / Arrows</span>Look around<span>Right drag · C resets</span>Jump<span>Space</span>Interact<span>E / Click</span>Shop<span>B</span>Sound<span>M</span></div>' +
      "<p>Stop cars and collect tolls. When the siren sounds, pull the red lever and retract any spikes at the violet switch.</p>" +
      (playing
        ? (session.room
            ? "<p>The room keeps playing.</p><p>Keep this room code to return.</p>"
            : '<p id="saved">' +
              (saves.status || "Auto-save on") +
              '</p><button class="blue" data-act="save">Save now</button>') +
          (session.host
            ? '<button class="blue" data-act="restart">Restart' +
              (session.room ? " room" : "") +
              "</button>"
            : "") +
          '<button class="coral" data-act="exit">' +
          (session.room ? "Leave room" : "Back to title") +
          "</button>"
        : '<button class="yellow" data-act="resume">Got it</button>'),
  );
  const menu = el("languageBox").cloneNode(true);
  menu.id = "pauseLanguage";
  const choice = menu.querySelector("select");
  choice.id = "pauseLocale";
  choice.value = locale.lang;
  choice.onchange = () => choose(choice.value);
  modal.querySelector("h2").after(menu);
}
let tab = "Booth";
function shop() {
  if (!playing || (dialog && dialog !== "store")) return;
  if (dialog === "store") {
    close();
    return;
  }

  tab = "Booth";
  show("store", "");
  refreshStore();
}
function refreshStore() {
  const s = session.state;
  const k =
    tab +
    s.cash +
    JSON.stringify(s.own) +
    s.level +
    s.raid?.phase +
    (s.emp
      ? JSON.stringify({
          ...s.emp,
          clock: 0,
          ready: s.t >= s.emp.call,
          hiding: s.hide,
          onBreak: s.emp.nap > s.t,
        })
      : "");
  if (k !== storeKey) {
    storeKey = k;
    store(s, tab, !!session.room);
  }
}
function fireworks() {
  const x = (Math.random() > 0.5 ? 0.83 : 0.17) * innerWidth,
    y = innerHeight * (0.19 + 0.36 * Math.random());
  const color = ["#fff574", "#70ffba", "#ff8879", "#5aeaff"][
    Math.floor(Math.random() * 4)
  ];
  for (let i = 0; i < 22; i++) {
    const particle = document.createElement("i"),
      a = (i * Math.PI) / 11,
      r = (0.08 + Math.random() * 0.09) * Math.min(innerWidth, innerHeight);
    particle.className = "spark";
    particle.style.cssText = "top:" + y + "px;left:" + x + "px;color:" + color;
    overlay.append(particle);
    particle.animate(
      [
        { transform: "scale(.25)", opacity: 1 },
        {
          transform:
            "translate(" +
            Math.cos(a) * r +
            "px," +
            (Math.sin(a) * r + 32) +
            "px) scale(.42)",
          opacity: 0,
        },
      ],
      { duration: 900, easing: "ease-out" },
    ).onfinish = () => particle.remove();
  }
}
function victory(s) {
  checkpoint();
  notify("");
  show(
    "win",
    '<h2></h2><div class="time">' +
      fmt(s.won) +
      '</div><div class="stats"><div><strong>' +
      s.paid +
      "</strong>Cars scammed</div><div><strong>" +
      s.fooled +
      "</strong>Cops fooled</div></div>" +
      (["classic", "empire"].includes(s.mode)
        ? '<button class="yellow" data-act="endless">Keep playing</button>'
        : "") +
      (s.emp?.finished && !session.room
        ? '<button data-act="prestige" class="blue">Prestige · +20% future fares</button>'
        : "") +
      '<button class="blue" data-act="again">Play Again</button><button class="dark" data-act="exit">Title</button>',
  );
  modal.querySelector("h2").textContent = t(s.result || "Golden Mega-Plaza!");
  if (s.mode === "wars")
    modal.querySelector(".stats").textContent = s.players
      .map((p) => p.name + " $" + p.score)
      .join("  ·  ");
}
function use() {
  if (dialog || !playing || !session.self) return;
  const a = context(session.state, session.self);
  if (a?.id === "shop") shop();
  else if (a) {
    session.send({ a: "use", target: a.id, car: a.car?.id });
    if (!session.room) checkpoint(false);
  } else
    notify(
      session.state.started
        ? "Move closer to a car, lever or switch."
        : "Move closer to the glowing cone.",
    );
}
function jump() {
  if (playing && !dialog) session.send({ a: "jump" });
}
function toggleMute() {
  muted = !muted;
  audioUI();
  try {
    localStorage.setItem("tollMute", muted ? "1" : "0");
  } catch {}
  sound("place");
}
async function solo(mode) {
  await saves.ready;
  if (playing || connecting) return;
  const saved = saves.resume(mode);
  session.solo(mode, saved);
  enter();
  sound("place");
  if (saved) notify("Welcome back! Your cone missed you.");
  else if (mode !== "classic") notify(modes[mode][1]);
}
async function saveNow(button) {
  if (!playing || session.room || button.disabled) return;
  const run = session.state;
  button.disabled = true;
  try {
    const sync = checkpoint();
    const local = saves.status || "Save pending";
    if (el("saved")) el("saved").textContent = t(local);
    else notify(local);
    await sync;
    if (session.state !== run) return;
    const status = saves.status || "Save pending";
    if (el("saved")) el("saved").textContent = t(status);
    else if (!dialog && !run.raid) notify(status);
    showSaves();
  } finally {
    button.disabled = false;
  }
}
el("quickSave").onclick = () => saveNow(el("quickSave"));
el("solo").onclick = () => solo("classic");
el("empire").onclick = () => solo("empire");
function choices(host) {
  if (host && !window.patch?.rooms) {
    show(
      "modes",
      '<h2>Offline preview</h2><p>Rooms require the Patch version. Play Classic, Empire or either solo challenge here.</p><button data-act="resume" class="yellow">Got it</button>',
    );
    return;
  }
  const ids = host
    ? ["classic", "empire", "wars", "cops", "rush", "bankrupt"]
    : ["rush", "bankrupt"];
  show(
    "modes",
    "<h2>" +
      (host ? "Host a room" : "Challenges") +
      "</h2>" +
      ids
        .map(
          (k) =>
            '<button class="blue choice" data-' +
            (host ? "host" : "solo") +
            '="' +
            k +
            '">' +
            modes[k][0] +
            "<small>" +
            modes[k][1] +
            "</small></button>",
        )
        .join("") +
      (host
        ? "<p>Empire rooms stay open for 24 hours when empty. Signed-in hosts resume their co-op campaign in the newest room. Solo saves are separate.</p>"
        : '<button class="yellow" data-act="scores">Tycoon Wars · Top 10</button><p>Host a room for Tycoon Wars or Cops vs Scammers.</p>'),
  );
  if (host)
    window.patch?.saves
      ?.get("booth_room_v1")
      .then((r) => {
        if (
          r?.code &&
          Date.now() - r.time < 86400000 &&
          dialog === "modes" &&
          modal.querySelector("[data-host]")
        ) {
          const button = document.createElement("button");
          button.className = "yellow";
          button.textContent = t("Rejoin Empire") + " · " + r.code;
          button.onclick = () => connect(r.code);
          modal.querySelector("h2").after(button);
        }
      })
      .catch(() => {});
}
el("host").onclick = () => choices(true);
el("more").onclick = () => choices(false);
el("alibi").onclick = (e) => {
  if (e.target.dataset.answer)
    session.send({ a: "answer", id: +e.target.dataset.answer });
};
async function scores() {
  show("scores", "<h2>Tycoon Wars</h2><p>Checking the till…</p>");
  try {
    const list = await window.patch.shared.get("tycoon_top_v1");
    if (dialog === "scores")
      modal.querySelector("p").textContent = list?.length
        ? list
            .map((p, i) => i + 1 + ". " + p.name + " · $" + p.score)
            .join("\n")
        : t("No finishes yet. Host a race with a friend!");
  } catch {
    if (dialog === "scores")
      modal.querySelector("p").textContent = t(
        "Play on Patch to see room scores.",
      );
  }
}
el("join").onclick = () => joinView();
el("mute").onclick = toggleMute;
el("shop").onclick = shop;
el("help").onclick = help;
el("jump").onclick = jump;
el("use").onclick = use;
el("room").onclick = async () => {
  const code = session.room?.code;
  if (!code) return;
  try {
    await navigator.clipboard.writeText(code);
    notify("Room code copied!");
  } catch {
    const tmp = document.createElement("textarea");
    tmp.value = code;
    document.body.append(tmp);
    tmp.select();
    notify(
      document.execCommand("copy") ? "Room code copied!" : "Room code  " + code,
    );
    tmp.remove();
  }
};
overlay.onclick = (e) => {
  const b = e.target.closest("button");
  if (
    (e.target === overlay || b?.classList.contains("close")) &&
    dialog !== "win" &&
    !connecting
  )
    close();
  if (!b) return;
  if (b.dataset.host) return connect(null, b.dataset.host);
  if (b.dataset.solo) return solo(b.dataset.solo);
  if (b.dataset.tab) {
    tab = b.dataset.tab;
    modal.scrollTop = 0;
    refreshStore();
    return;
  }
  if (b.dataset.cmd) {
    session.send({ a: b.dataset.cmd, id: +b.dataset.id });
    checkpoint(false);
    if (["route", "invite"].includes(b.dataset.cmd)) close();
    return;
  }
  if (b.dataset.buy) {
    session.send({ a: "buy", id: b.dataset.buy });
    checkpoint(false);
  }
  const act = b.dataset.act;
  if (act === "scores") scores();
  if (act === "prestige") {
    show(
      "confirm",
      '<h2>Another franchise?</h2><p>Start over with your stars, skills, badges and collection. Earn 20% more per toll.</p><button data-act="resume" class="yellow">Cancel</button><button data-act="franchise" class="blue">Start franchise</button>',
    );
    return;
  }
  if (act === "franchise") {
    session.send({ a: "prestige" });
    enter();
    checkpoint();
  }
  if (act === "save") saveNow(b);
  if (act === "restart" || act === "again") {
    if (!session.host) {
      exit();
      return;
    }
    show(
      "confirm",
      "<h2>Start over?</h2><p>This replaces the current " +
        (session.room ? "room run" : "save in this mode") +
        '.</p><button data-act="resume" class="yellow">Keep playing</button><button data-act="reset" class="coral">Start fresh</button>',
    );
    return;
  }
  if (act === "controls") controlMenu();
  if (act === "center") {
    resetCamera();
    close();
  }
  if (act === "resume") close();
  if (act === "exit") exit();
  if (act === "reset") {
    if (!session.host) {
      exit();
      return;
    }
    session.send({ a: "reset" });
    enter();
    checkpoint();
  }
  if (act === "endless") {
    session.send({ a: "endless" });
    checkpoint();
    close();
  }
};
addEventListener("keydown", (e) => {
  if (e.target.tagName === "SELECT") return;
  start();
  if (e.code === "Escape" && !e.repeat) {
    help();
    e.preventDefault();
    return;
  }
  if (
    e.target.tagName === "INPUT" ||
    connecting ||
    e.ctrlKey ||
    e.metaKey ||
    e.altKey
  )
    return;
  if (e.repeat) return;
  if (!dialog && !el("alibi").hidden && ["Digit1", "Digit2"].includes(e.code))
    el("alibi").children[Number(e.code.slice(-1)) - 1]?.click();
  if (e.code === "KeyC" && !dialog) resetCamera();
  if (e.code === "KeyM") toggleMute();
  if (e.code === "KeyB") shop();
  if (!playing || dialog) return;
  keys.add(e.code);
  if (e.code === "KeyE") use();
  if (e.code === "Space") {
    jump();
    e.preventDefault();
  }
});
addEventListener("keyup", (e) => keys.delete(e.code));
addEventListener("blur", () => {
  keys.clear();
  drag = null;
  joy = [0, 0];
  if (playing && !dialog && !session.room) help();
});
addEventListener("pointerdown", start, { capture: true });
addEventListener("resize", () => world.resize());
canvas.oncontextmenu = (e) => e.preventDefault();
canvas.onpointerdown = (e) => {
  if (!playing || dialog) return;
  if (e.button === 2 || e.pointerType === "touch") {
    drag = { id: e.pointerId, x: e.clientX, y: e.clientY, moved: false };
    canvas.setPointerCapture(e.pointerId);
  } else if (e.button === 0) use();
};
canvas.onpointermove = (e) => {
  if (drag?.id !== e.pointerId) return;
  const dx = e.clientX - drag.x,
    dy = e.clientY - drag.y;
  if (Math.abs(dx) + Math.abs(dy) > 2) drag.moved = true;
  look(dx * 0.006, dy * 0.005);
  drag.x = e.clientX;
  drag.y = e.clientY;
};
canvas.onpointerup = (e) => {
  if (drag?.id === e.pointerId) {
    if (!drag.moved && e.pointerType === "touch") use();
    drag = null;
  }
};
canvas.onpointercancel = () => (drag = null);
const stick = el("joystick");
stick.onpointerdown = (e) => {
  stick.setPointerCapture(e.pointerId);
  stick.onpointermove(e);
};
stick.onpointermove = (e) => {
  if (!stick.hasPointerCapture(e.pointerId)) return;
  const r = stick.getBoundingClientRect(),
    x = e.clientX - r.left - r.width / 2,
    z = e.clientY - r.top - r.height / 2,
    radius = r.width * 0.29,
    d = Math.max(radius, Math.hypot(x, z));
  joy = Math.hypot(x, z) < radius * 0.09 ? [0, 0] : [x / d, z / d];
  stick.firstChild.style.transform =
    "translate(" + joy[0] * radius + "px," + joy[1] * radius + "px)";
};
stick.onlostpointercapture = () => {
  joy = [0, 0];
  stick.firstChild.style.transform = "";
};
let padDown = new Set(),
  canPad = true;
function gamepad(dt) {
  if (!canPad) return [0, 0];
  let pad;
  try {
    pad = navigator.getGamepads?.()?.[0];
  } catch {
    canPad = false;
  }
  if (!pad) return [0, 0];
  const b = pad.buttons,
    axis = (i) => (Math.abs(pad.axes[i]) > 0.17 ? pad.axes[i] : 0);
  for (let i = 0; i < b.length; i++) {
    if (!b[i].pressed) {
      padDown.delete(i);
      continue;
    }
    if (padDown.has(i)) continue;
    start();
    padDown.add(i);
    if (i === 9 || i === 1) help();
    else if (dialog || !playing) {
      const nodes = [
        ...(dialog ? modal : el("title")).querySelectorAll(
          "button:not(:disabled),input",
        ),
      ];
      if (i === 0)
        (nodes.find((n) => n === document.activeElement) || nodes[0])?.click();
      if (i >= 12 && i <= 15)
        nodes[
          (nodes.indexOf(document.activeElement) +
            ([12, 14].includes(i) ? -1 : 1) +
            nodes.length) %
            nodes.length
        ]?.focus();
    } else if (!el("alibi").hidden && (i === 14 || i === 15))
      el("alibi").children[i - 14]?.click();
    else if (i === 0) jump();
    else if (i === 2) use();
    else if (i === 3) shop();
    else if (i === 11) resetCamera();
  }
  if (!dialog && playing) {
    if (axis(2) || axis(3)) look(axis(2) * dt * 3, axis(3) * dt * 2);
  }
  return [axis(0), axis(1)];
}
const down = (a, b) => Number(keys.has(a) || keys.has(b));
let previous = performance.now(),
  slow = 0;
function frame(now) {
  const raw = (now - previous) / 1000,
    dt = Math.min(0.1, raw);
  previous = now;
  const pad = gamepad(dt),
    t = now / 1000;
  if (playing && session.self) {
    const x = dialog
      ? 0
      : down("KeyD", "ArrowRight") -
        down("KeyA", "ArrowLeft") +
        joy[0] +
        pad[0];
    const z = dialog
      ? 0
      : down("KeyS", "ArrowDown") - down("KeyW", "ArrowUp") + joy[1] + pad[1];
    if (settings.follow && !dialog && !drag && now - manualLook > 500) {
      if (Math.hypot(x, z) > 0.2) followTarget = session.self.angle + Math.PI;
      else if (followTarget !== null) {
        const diff = followTarget - world.yaw;
        world.yaw +=
          Math.atan2(Math.sin(diff), Math.cos(diff)) * Math.min(dt * 4, 1);
      }
    }
    if (!dialog || session.room)
      session.update(dt, ...movement(x, z, world.yaw, settings.reverse));
    const s = session.state;
    if (!session.room && !dialog) {
      localIn -= dt;
      cloudIn -= dt;
      if (localIn <= 0) {
        checkpoint(cloudIn <= 0);
        localIn = 4;
        if (cloudIn <= 0) cloudIn = 12;
      }
    }
    if (s.won && !s.endless) {
      if (dialog !== "win" && dialog !== "confirm") victory(s);
      if (t - lastWin > 0.71) {
        fireworks();
        world.burst("win", session.self.x, session.self.z - 3);
        lastWin = t;
      }
    } else if (dialog === "win") close();
    if (
      s.raid?.phase === "warning" &&
      t - lastAlarm > 0.86 &&
      (!dialog || session.room)
    ) {
      sound("alarm");
      lastAlarm = t;
    }
    if (dialog === "store") refreshStore();
    world.draw(s, session.self, t, dt);
    hud(world, session, context(s, session.self));
  } else world.draw(null, null, t, dt);
  slow += Math.min(0.04, raw) - 1 / 54;
  slow = Math.max(0, slow);
  if (slow > 0.13 && world.ratio > 0.7) {
    world.ratio *= 0.86;
    world.resize();
    slow = 0;
  }
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
window.patch
  ?.getLaunch?.()
  .then((l) => {
    if (l?.room && !playing && !connecting) connect(l.room);
  })
  .catch(() => {});
