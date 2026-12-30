import {
  routes,
  ranks,
  jobs,
  skills,
  suits,
  firms,
  guests,
  badgeDefs,
  events,
} from "../config/empire.js";
import {
  assignedCashiers,
  onBreak,
  canAdvance,
  contractLabel,
  costFor,
} from "./empire.js";
import { money } from "../config/upgrades.js";
import { icon } from "./icons.js";
const count = (o) => Object.keys(o).length;
function shift(s, i) {
  const e = s.emp;
  if (s.hide && i !== 4) return "Undercover";
  if ((i === 0 || i === 2) && onBreak(s)) return "On break · back soon";
  if (i === 0) {
    const n = assignedCashiers(s);
    if (!n) return "Waiting for Lane 2 or the plaza";
    if (e.event === 5) return "Blackout · collection paused";
    if (n === 1)
      return (
        "Lane 2" + (e.crew[0] > 1 ? " · more lanes at the plaza" : " · on duty")
      );
    return "Lanes 2–" + (n + 1) + " · on duty";
  }
  return [
    "",
    "Roadside lookout",
    "Left shoulder",
    "Booth window",
    "Booth window",
    "By the shop",
  ][i];
}
const pills = (entries) =>
  '<div class="pills">' +
  entries
    .map(
      ([name, on]) =>
        '<span class="' +
        (on ? "lit" : "") +
        '">' +
        (on ? "✓ " : "") +
        name +
        "</span>",
    )
    .join("") +
  "</div>";
const row = (cmd, id, pic, title, desc, label, locked = false, owned = false) =>
  '<button class="item ' +
  (owned ? "owned" : "") +
  '" data-cmd="' +
  cmd +
  '" data-id="' +
  id +
  '" ' +
  (locked ? "disabled" : "") +
  ">" +
  icon(pic) +
  "<span>" +
  title +
  "<small>" +
  desc +
  "</small></span><b>" +
  label +
  "</b></button>";
const grid = (a) => '<div class="items">' + a.join("") + "</div>";
export function career(s, tab, online) {
  const e = s.emp,
    [route, target, checks, hits, scale, cover] = routes[e.world],
    campaign = s.mode === "empire";
  const available = canAdvance(s) && !s.raid;
  const group = (id, list, pic) =>
    grid(
      list.map(([name, detail, world, yieldCash], i) => {
        const lv = e[id][i] || 0;
        const price = costFor(e, id, i),
          points = id === "skill",
          firm = id === "firms";
        const locked = firm && world > e.world;
        const info = firm
          ? locked
            ? "Opens in " + routes[world][0]
            : money(yieldCash) + " per rank every 10 seconds."
          : detail;
        return row(
          id,
          i,
          pic,
          name + (lv ? " · " + lv + "/3" : ""),
          (id === "crew" && lv
            ? '<strong class="shift">' + shift(s, i) + "</strong>"
            : "") + info,
          locked
            ? "Locked"
            : lv === 3
              ? "Max"
              : points
                ? price + " ★"
                : money(price),
          lv === 3 ||
            s.raid?.phase === "inspection" ||
            locked ||
            price > (points ? e.points : s.cash) ||
            !s.started,
          lv > 0,
        );
      }),
    );
  const tabs = [
    "Booth",
    ...(campaign ? ["Map"] : []),
    "Crew",
    "Career",
    "Album",
  ];
  let html =
    '<div class="tabs">' +
    tabs
      .map(
        (k) =>
          '<button class="' +
          (tab === k ? "yellow" : "dark") +
          '" data-tab="' +
          k +
          '">' +
          k +
          "</button>",
      )
      .join("") +
    "</div>";
  if (!s.started) html += "<p>Place the first cone to open for business.</p>";
  if (e.event !== -1) html += "<p>" + events[e.event].join(" · ") + "</p>";
  if (tab === "Booth" && campaign)
    html +=
      '<div class="lead">' +
      (available ? "New destination ready · Open Map" : contractLabel(e)) +
      "</div>";
  if (tab === "Map") {
    html +=
      "<h3>Route " +
      (e.world + 1) +
      " / 6 · " +
      ranks[e.rank][1] +
      '</h3><div class="route"><strong>' +
      route +
      "</strong><small>Cover · " +
      cover +
      " &nbsp; / &nbsp; Base fares ×" +
      scale +
      "</small>";
    [
      [s.earned, target, "Career earnings", true],
      [e.localChecks, checks, "Inspections passed"],
      [e.hits, hits, "Tolls collected by hand"],
    ].forEach(([n, max, name, cash]) => {
      html +=
        '<div class="line"><span>' +
        name +
        "</span><b>" +
        (cash ? money(n) : n) +
        " / " +
        (cash ? money(max) : max) +
        '</b></div><div class="meter"><div style="width:' +
        Math.min(100, (n / max) * 100) +
        '%"></div></div>';
    });
    html +=
      "</div><p>" +
      (s.own.gold ? "" : "Buy the Golden Mega-Plaza to travel. ") +
      (e.finished ? "You own the road." : contractLabel(e)) +
      "</p>";
    html += grid([
      row(
        "route",
        0,
        "road",
        e.world === 5
          ? "Claim the crown"
          : "Travel to " + routes[e.world + 1][0],
        "Keep your staff and upgrades.",
        e.finished ? "✓" : available ? "Go" : "Locked",
        !available,
      ),
      row(
        "invite",
        0,
        "radar",
        "Call the cops",
        "Speed up the next inspection. Perfectly normal.",
        s.raid || s.t < e.call ? "Wait" : "Call",
        !!s.raid || s.t < e.call,
      ),
    ]);
    html +=
      "<h3>Promotion ladder</h3>" +
      pills(
        ranks.map(([goal, name], i) => [
          name + " · " + money(goal),
          i <= e.rank,
        ]),
      );
  }
  if (tab === "Crew")
    html +=
      "<h3>Crew roles · " +
      count(e.crew) +
      "/6</h3>" +
      group("crew", jobs, "person") +
      "<h3>Businesses · " +
      count(e.firms) +
      "/7</h3>" +
      group("firms", firms, "shop");
  if (tab === "Career") {
    html +=
      "<h3>Missions · " +
      e.points +
      " ★</h3>" +
      grid(
        Object.values(e.tasks).map((m, i) =>
          row(
            "claim",
            i,
            "crown",
            i ? "Weekly" : "Daily",
            ["Hand collect", "Pass inspections", "Serve VIPs yourself"][
              m.kind
            ] +
              " · " +
              m.done +
              "/" +
              m.target,
            m.claimed ? "✓" : (i ? 4 : 1) + " ★",
            m.done < m.target || m.claimed,
            m.claimed,
          ),
        ),
      );
    html +=
      "<h3>Skills · Permanent per franchise</h3>" +
      group("skill", skills, "bolt") +
      "<h3>Wardrobe</h3>" +
      grid(
        suits.map((name, i) =>
          row(
            "suit",
            i,
            "person",
            name,
            i < 6 ? routes[i][0] : "Finish Empire",
            i === e.suit
              ? "✓"
              : i > e.world + Number(e.finished)
                ? "Locked"
                : "Wear",
            i > e.world + Number(e.finished) || i === e.suit,
            i === e.suit,
          ),
        ),
      );
    if (e.finished && !online)
      html +=
        '<button data-act="prestige" class="yellow">Prestige · Start a new franchise</button>';
  }
  if (tab === "Album")
    html +=
      "<h3>Drivers · " +
      count(e.seen) +
      "/" +
      guests.length +
      "</h3>" +
      pills(guests.map(([name], i) => [name, e.seen[i]])) +
      "<h3>Badges · " +
      count(e.badges) +
      "/" +
      badgeDefs.length +
      "</h3>" +
      pills(badgeDefs.map(([name], i) => [name, e.badges[i]]));
  return html;
}
export function headline(s, me) {
  const e = s.emp;
  if (!e) return null;
  if (["cops", "wars"].includes(s.mode) && s.players.length < 2)
    return "Waiting for player 2";
  if (s.mode === "wars")
    return Math.ceil(Math.max(0, 900 - s.t)) + "s · You " + money(me.score);
  if (s.mode === "cops")
    return (
      (me.id === e.inspector ? "Cop" : "Crew") +
      " · " +
      e.losses +
      " vs " +
      e.checks +
      (e.inspector === me.id && s.t < e.call
        ? " · " + Math.ceil(e.call - s.t) + "s"
        : "")
    );
  if (s.mode === "bankrupt") return "Strikes left · " + e.strikes + " / 3";
  if (s.mode === "rush")
    return "Rush " + (1 + Math.floor(s.t / 120)) + " · " + s.paid + " cars";
  if (canAdvance(s)) return "Shop → Map · Ready!";
  if (e.finished) return "Emperor · " + s.paid + " cars";
  if (s.t < 120 && !s.level) return "Shop · $10 price dial";
  return s.t % 16 < 10 ? routes[e.world][0] : contractLabel(e);
}
