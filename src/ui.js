import { icon } from "./icons.js";
import {
  upgrades,
  price,
  tiers,
  money,
  rates,
  fare,
  lanes,
} from "../config/upgrades.js";
import { lever, switchPos } from "./game.js";
export const el = (id) => document.getElementById(id);
export const fmt = (t) =>
  Math.floor(t / 60)
    .toString()
    .padStart(2, "0") +
  ":" +
  Math.floor(t % 60)
    .toString()
    .padStart(2, "0") +
  "." +
  Math.floor((t * 1000) % 1000)
    .toString()
    .padStart(3, "0");
const tagMap = new Map();
function set(node, html) {
  if (node._value !== html) {
    node.innerHTML = html;
    node._value = html;
  }
}
export function clearTags() {
  tagMap.clear();
  el("labels").replaceChildren();
}
let timer;
export function notify(msg) {
  clearTimeout(timer);
  el("toast").hidden = !msg;
  el("toast").textContent = msg;
  timer = setTimeout(() => (el("toast").hidden = true), 3000);
}
export function earned(world, e) {
  const pos = world.project(e.x, 2.2, e.z);
  if (!pos) return;
  const f = document.createElement("div");
  f.className = "float";
  f.textContent = "+" + money(e.v);
  f.style.left = pos[0] + "px";
  f.style.top = pos[1] + "px";
  el("labels").append(f);
  setTimeout(() => f.remove(), 1300);
  for (let i = 0; i < 4; i++) {
    const bill = document.createElement("span");
    bill.className = "bill";
    bill.innerHTML = icon("cash");
    el("labels").append(bill);
    const x = pos[0] + Math.random() * 62 - 31,
      y = pos[1] - Math.random() * 54;
    bill.animate(
      [
        { transform: "translate(" + x + "px," + y + "px) rotate(-50deg)" },
        { transform: "translate(52px,43px) rotate(28deg) scale(.55)" },
      ],
      { delay: i * 74, duration: 600, easing: "ease-in" },
    ).onfinish = () => bill.remove();
  }
}
export function store(s) {
  const modal = el("modal");
  const old = modal.scrollTop,
    focus = document.activeElement?.dataset?.buy;
  modal.innerHTML =
    "<header><h2>Upgrade shop</h2><strong>" +
    money(s.cash) +
    '</strong><button class="close" aria-label="Close">×</button></header>' +
    tiers
      .map(
        (name, t) =>
          "<h3>0" +
          (t + 1) +
          " / " +
          name +
          '</h3><div class="items">' +
          upgrades
            .filter((u) => u.tier === t)
            .map((u) => {
              const cost = price(s, u),
                owned = s.own[u.id] || cost === Infinity;
              const desc =
                u.id === "dial" && !owned
                  ? "Raise the toll to " +
                    money(rates[s.level + 1]) +
                    ". Drivers wait less."
                  : u.desc;
              return (
                '<button data-buy="' +
                u.id +
                '" class="item ' +
                (owned ? "owned" : "") +
                '" ' +
                (owned || cost > s.cash || s.raid?.phase === "inspection"
                  ? "disabled"
                  : "") +
                ">" +
                icon(u.icon) +
                "<span>" +
                u.name +
                "<small>" +
                desc +
                "</small></span><b>" +
                (owned ? "✓" : money(cost)) +
                "</b></button>"
              );
            })
            .join("") +
          "</div>",
      )
      .join("");
  modal.scrollTop = old;
  if (focus)
    modal
      .querySelector('[data-buy="' + focus + '"]')
      ?.focus({ preventScroll: true });
}
export function hud(world, session, ctx) {
  const s = session.state,
    me = session.self,
    r = s.raid;
  set(el("cash"), money(s.cash));
  set(el("rate"), money(rates[s.level]) + "/car");
  el("progress").style.width =
    (s.won ? 100 : Math.min(100, s.cash / 150)) + "%";
  set(
    el("goal"),
    s.won ? "Endless · " + s.paid + " cars" : "Golden Mega-Plaza · $15,000",
  );
  el("room").hidden = !session.room;
  if (session.room)
    set(
      el("room"),
      icon("group") + s.players.length + "/4 <b>" + session.room.code + "</b>",
    );
  const danger = r?.phase === "warning";
  el("raid").hidden = !danger;
  if (danger) {
    set(
      el("raid"),
      "⚠ COPS INCOMING — HIDE EVERYTHING! " +
        r.left.toFixed(1) +
        "s<small>" +
        (s.hide && s.flip >= 0.999
          ? "✓ Booth hidden"
          : "✕ Pull the red lever") +
        " &nbsp; " +
        (s.spikes ? "✕ Spikes active!" : "✓ Road clear") +
        (s.own.radar ? " &nbsp; " + Math.ceil(r.left * 18) + " m" : "") +
        "</small>",
    );
  }
  const texts = {
    place: "Place cone",
    pay: ctx?.car ? "Collect " + money(fare(s, ctx.car)) : "",
    spikes: s.spikes ? "Retract spikes!" : "Deploy spikes",
    lever: s.hide ? "Restore toll booth" : "Pull panic lever!",
    shop: "Upgrade shop",
  };
  el("prompt").hidden = !ctx || !s.started;
  if (ctx) set(el("prompt"), "<kbd>E</kbd> " + texts[ctx.id]);
  for (const node of tagMap.values()) node.used = false;
  function tag(key, x, y, z, html) {
    const pos = world.project(x, y, z);
    if (!pos || pos[1] > innerHeight + 55) return;
    let node = tagMap.get(key);
    if (!node) {
      node = document.createElement("div");
      node.className = "tag";
      el("labels").append(node);
      tagMap.set(key, node);
    }
    node.used = true;
    node.hidden = false;
    set(node, html);
    node.style.transform =
      "translate(" +
      Math.round(pos[0]) +
      "px," +
      Math.round(pos[1]) +
      "px) translate(-50%,-100%)";
    return node;
  }
  if (!s.started) {
    const marker = tag(
      "cone",
      0.52,
      1.69,
      1.65,
      ctx
        ? '<span class="place"><kbd>E</kbd> PLACE</span>'
        : '<span class="place">CONE</span>',
    );
    if (!marker || !ctx) {
      const angle = Math.atan2(0.52 - me.x, me.z - 1.65) + world.yaw;
      const arrow = ["↑", "↗", "→", "↘", "↓", "↙", "←", "↖"][
        ((Math.round((angle * 4) / Math.PI) % 8) + 8) % 8
      ];
      el("prompt").hidden = false;
      set(
        el("prompt"),
        ctx ? "<kbd>E</kbd> Place cone" : arrow + " Move to cone",
      );
    }
  } else {
    if (!s.hide)
      for (let i = 0; i < lanes(s); i++)
        if (!s.cones[i] && !s.own.boom && !s.own.heavy && !s.spikes)
          tag("c" + i, -4 * i, 0.65, 1, '<span class="place">+ CONE</span>');
    if (danger)
      tag(
        "lever",
        lever[0],
        1.97,
        lever[1],
        '<span class="station" style="background:#cc2138">' +
          (s.hide ? "LEMONADE" : "PANIC") +
          "</span>",
      );
    if (s.own.spikes)
      tag(
        "spikes",
        switchPos[0],
        1.87,
        switchPos[1],
        '<span class="station" style="background:#762bc3">SPIKES ' +
          (s.spikes ? "ON" : "OFF") +
          "</span>",
      );
  }
  for (const [i, c] of s.cars.entries()) {
    if (!c.live) continue;
    if (c.mode === "wait") {
      const ratio = c.wait / c.max;
      const n = tag(
        "car" + i,
        c.x,
        [2.17, 1.82, 2.41, 2.96][c.type],
        c.z,
        (c.talk ? '<b class="say">Let me speak to your manager!</b>' : "") +
          '<span class="pay">' +
          money(fare(s, c)) +
          '</span><span class="patience"><i></i></span>',
      );
      if (n) {
        const bar = n.querySelector("i");
        bar.style.width = ratio * 100 + "%";
        bar.style.background =
          ratio > 0.5 ? "#79ff6a" : ratio > 0.2 ? "#ffe248" : "#ff3542";
      }
    } else if (c.type === 4 && r?.phase === "inspection")
      tag("cop", 0, 2.52, c.z, '<span class="say">' + r.result + "</span>");
  }
  for (const p of s.players)
    if (p.id !== me.id) {
      const n = tag(
        "player" + p.slot,
        p.x,
        p.y + 2.35,
        p.z,
        '<span class="name"></span>',
      );
      if (n) n.firstChild.textContent = p.name;
    }
  for (const n of tagMap.values()) if (!n.used) n.hidden = true;
}
