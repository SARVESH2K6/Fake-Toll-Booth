import {
  routes,
  ranks,
  jobs,
  firms,
  guests,
  events,
  skills,
  badgeDefs,
  contractTypes,
} from "../config/empire.js";
import { lanes } from "../config/upgrades.js";
// The player (or cardboard guard) owns lane one. Staff start in lane two.
export const assignedCashiers = (s) =>
  Math.min(s.emp?.crew[0] || 0, lanes(s) - 1);
export const onBreak = (s) => !!s.emp && s.emp.nap > s.t;
export const cashiersWorking = (s) =>
  !s.hide && !onBreak(s) && s.emp?.event !== 5 ? assignedCashiers(s) : 0;
const tell = (s, v) => s.events.push({ k: "news", v });
const random = (n) => Math.floor(Math.random() * n);
const count = (o) => Object.keys(o).length;
export function newEmpire() {
  return {
    world: 0,
    rank: 0,
    crew: {},
    firms: {},
    seen: {},
    badges: {},
    tasks: {},
    skill: {},
    suit: 0,
    prestige: 0,
    points: 0,
    checks: 0,
    localChecks: 0,
    hits: 0,
    streak: 0,
    record: 0,
    rep: 0,
    contracts: 0,
    contract: 0,
    done: 0,
    clock: 0,
    nap: 0,
    staffTime: 190,
    event: -1,
    nextEvent: 124,
    until: 0,
    lastPay: 0,
    losses: 0,
    strikes: 3,
    patrol: 0,
    festival: 0,
    call: 15,
    inspector: null,
    forced: false,
    finished: false,
  };
}
export function initTasks(e, now = Date.now()) {
  const day = Math.floor(now / 86400000);
  for (const [i, id] of [day, Math.floor((day + 3) / 7)].entries()) {
    if (e.tasks[i]?.id === id) continue;
    const kind = (id + i) % 3;
    e.tasks[i] = {
      id,
      kind,
      target: [25, 3, 6][kind] * (i ? 6 : 1),
      done: 0,
      claimed: false,
    };
  }
}
function mission(e, k) {
  for (const m of Object.values(e.tasks))
    if (m.kind === k) m.done = Math.min(m.target, m.done + 1);
}
export const contractTarget = (e) => [8, 2, 6, 5, 1][e.contract];
export const contractLabel = (e) =>
  contractTypes[e.contract] + " · " + e.done + "/" + contractTarget(e);
function contract(s, ...kinds) {
  const e = s.emp;
  if (!kinds.includes(e.contract) || s.mode !== "empire") return;
  if (++e.done >= contractTarget(e)) {
    e.contracts++;
    e.done = 0;
    e.contract = (e.contract + 1) % contractTypes.length;
    const bonus =
      Math.max(10, Math.min(450, 10 * (s.level + 1) ** 2)) * routes[e.world][4];
    s.cash += bonus;
    s.earned += bonus;
    if (e.contracts % 4 === 0) e.points++;
    tell(s, "Contract paid +$" + bonus + " · " + contractLabel(e));
  }
}
export function visitor(s, l) {
  const e = s.emp;
  if (!e || l >= (s.own.gold ? 4 : s.own.lane ? 2 : 1)) return -1;
  const forced = { 2: 6, 4: 26, 6: 8, 7: 13, 8: 10 }[e.event];
  if (forced !== undefined && Math.random() < 0.53) return forced;
  if (Math.random() > (s.t < 80 ? 0.09 : 0.24)) return -1;
  if (e.world && Math.random() < 0.58)
    return (
      [0, 0, 18, 21, 24, 28][e.world] + random([1, 1, 3, 3, 4, 4][e.world])
    );
  return random([15, 18, 21, 24, 28, 32][e.world]);
}
export function onFare(s, c, p, amount) {
  const e = s.emp;
  if (!e) return;
  if (c.guest >= 0) e.seen[c.guest] = true;
  if (c.guest === 3) {
    e.rep++;
    tell(s, "Ambulance waved through. +1 reputation!");
  }
  if (c.guest === 6) e.festival = s.t + 15;
  if (!p) return;
  p.score += amount;
  e.hits++;
  e.streak++;
  e.record = Math.max(e.record, e.streak);
  mission(e, 0);
  if (c.guest >= 0) mission(e, 2);
  contract(
    s,
    0,
    c.guest >= 0 ? 1 : -1,
    c.l === 0 ? 2 : -1,
    c.wait > c.max / 2 ? 3 : -1,
  );
  if (s.paid === 1 && s.mode === "empire")
    tell(s, "First dollar! Save $10 for the price dial.");
}
export function escaped(s, c) {
  const e = s.emp;
  if (!e) return;
  e.streak = 0;
  if (c.guest === 10) {
    s.cash -= Math.floor(s.cash * 0.06);
    tell(s, "The rival nicked 6% of the till!");
  }
}
export function canAdvance(s) {
  const e = s.emp,
    [, goal, checks, hits] = routes[e.world];
  return (
    s.mode === "empire" &&
    !e.finished &&
    !!s.own.gold &&
    s.earned >= goal &&
    e.localChecks >= checks &&
    e.hits >= hits
  );
}
export const costFor = (e, kind, id) => {
  const lv = e[kind][id] || 0;
  return kind === "skill"
    ? lv + 1
    : kind === "crew"
      ? jobs[id][2] * [1, 5, 30][lv]
      : firms[id][1] * [1, 3, 8][lv];
};
function finish(s, text) {
  if (s.won) return;
  s.won = Math.max(0.01, s.t);
  s.result = text;
  s.events.push({ k: "win", x: 0, z: 0 });
}
export function empireAction(s, p, m) {
  const e = s.emp;
  if (!e) return;
  if (
    m.a === "inspect" &&
    e.inspector === p.id &&
    s.started &&
    s.t >= e.call &&
    !s.raid
  ) {
    s.next = 0;
    e.forced = true;
    return;
  }
  if (e.inspector === p.id && m.a !== "move" && m.a !== "jump") return true;
  if (
    m.a === "answer" &&
    s.raid?.phase === "warning" &&
    s.raid.kind === 5 &&
    s.raid.answer === -1 &&
    s.hide &&
    s.raid.options.includes(m.id)
  ) {
    s.raid.answer = m.id;
    return;
  }
  if (
    m.a === "shred" &&
    s.raid?.phase === "warning" &&
    s.raid.kind === 4 &&
    s.hide &&
    Math.hypot(p.x - 3.54, p.z - 1.83) < 2.2
  )
    s.raid.shredded = true;
  if (!s.started || s.raid?.phase === "inspection") return;
  if (m.a === "invite" && !s.raid && s.mode === "empire" && s.t >= e.call) {
    s.next = 0;
    e.forced = true;
    return;
  }
  if (m.a === "route" && canAdvance(s) && !s.raid) {
    if (e.world === 5) {
      e.finished = true;
      e.rank = 9;
      e.badges[guests.length + 8] = true;
      finish(s, "Ultimate Toll Emperor!");
      return;
    }
    e.world++;
    e.hits = 0;
    e.localChecks = 0;
    e.points += 2;
    e.suit = e.world;
    e.event = -1;
    e.nextEvent = s.t + 60;
    s.next = 55;
    s.hide = false;
    for (const c of s.cars) c.live = false;
    s.spawn = [0, 1, 2, 3];
    tell(s, routes[e.world][0] + " · New disguise unlocked!");
    s.events.push({ k: "sweep" });
    return;
  }
  const i = m.id;
  if (!Number.isInteger(i) || i < 0) return;
  if (m.a === "claim") {
    initTasks(e);
    const task = e.tasks[i];
    if (!task || task.claimed || task.done < task.target) return;
    task.claimed = true;
    e.points += i ? 4 : 1;
    tell(s, "Mission complete! Spend your stars in Career.");
    return;
  }
  if (m.a === "suit" && i <= e.world + (e.finished ? 1 : 0)) e.suit = i;
  if (!["crew", "firms", "skill"].includes(m.a)) return;
  const list = { crew: jobs, firms, skill: skills }[m.a];
  if (i >= list.length || (m.a === "firms" && firms[i][2] > e.world)) return;
  const level = e[m.a][i] || 0;
  if (level >= 3) return;
  const price = costFor(e, m.a, i);
  if (m.a === "skill") {
    if (e.points < price) return;
    e.points -= price;
  } else {
    if (s.cash < price) return;
    s.cash -= price;
  }
  if (m.a === "crew") {
    // A first hire late in a run used to trigger an overdue break immediately.
    if (!count(e.crew)) e.staffTime = s.t + 190;
    e.nap = 0;
  }
  e[m.a][i] = level + 1;
  tell(
    s,
    list[i][0] +
      (level
        ? " got a raise!"
        : m.a === "crew"
          ? " joined the payroll!"
          : " unlocked!"),
  );
}
export function prestige(s, fresh) {
  const e = s.emp;
  if (s.mode !== "empire" || !e.finished) return;
  const {
    prestige,
    skill,
    seen,
    badges,
    rep,
    checks,
    tasks,
    points,
    contracts,
  } = e;
  Object.assign(fresh.emp, {
    prestige: prestige + 1,
    skill,
    seen,
    badges,
    rep,
    checks,
    tasks,
    points: points + 4,
    contracts,
  });
  Object.assign(s, fresh, { result: "" });
  tell(s, "New franchise! Permanent +20% fares.");
}
export function patrol(s) {
  const e = s.emp;
  if (!e) return 0;
  const boss = e.localChecks === routes[e.world][2] - 1 && s.mode === "empire";
  const kind = boss
    ? 5
    : e.world === 5 && e.patrol % 2
      ? 6
      : e.patrol === 0
        ? 0
        : 1 + random(5);
  e.patrol++;
  e.forced = false;
  return kind;
}
export function checked(s, ok) {
  const e = s.emp;
  if (!e) return;
  e.call = s.t + 18;
  if (ok) {
    e.checks++;
    e.localChecks++;
    mission(e, 1);
    contract(s, 4);
  } else {
    e.losses++;
    e.streak = 0;
    if (s.mode === "bankrupt" && --e.strikes <= 0)
      finish(s, "Bankrupt! The cone has resigned.");
  }
  if (s.mode === "cops" && Math.max(e.losses, e.checks) >= 5)
    finish(s, e.losses >= 5 ? "Inspector wins!" : "Scammers win!");
}
export function tickEmpire(s, dt) {
  const e = s.emp;
  if (s.mode === "wars" && s.t >= 900) {
    const best = Math.max(...s.players.map((p) => p.score));
    finish(
      s,
      "Time! " +
        s.players
          .filter((p) => p.score === best)
          .map((p) => p.name)
          .join(" & ") +
        " win",
    );
    return;
  }
  if (e.event !== -1 && s.t >= e.until) e.event = -1;
  if (s.t >= e.nextEvent && !s.raid) {
    e.event = e.world === 3 && Math.random() < 0.4 ? 1 : random(events.length);
    e.nextEvent = s.t + 120 + 120 * Math.random();
    e.until = s.t + 35;
    if (e.event === 3) s.next = Math.min(s.next, 6);
    tell(s, events[e.event].join(" · "));
  }
  if (s.t >= e.staffTime && count(e.crew)) {
    e.staffTime = s.t + 92 + random(96);
    e.nap = s.t + 12 - 3 * (e.crew[5] || 0);
    tell(
      s,
      [
        "Union nap! Cashiers on break.",
        "Staff debate: is soup a drink?",
        "Pay rise demanded. Paid in ketchup.",
      ][random(3)],
    );
  }
  if ((e.clock -= dt) > 0) return;
  e.clock += 1;
  initTasks(e);
  if (s.mode === "empire") {
    const before = e.rank;
    while (
      e.rank < 9 &&
      s.earned >= ranks[e.rank + 1][0] &&
      (e.rank !== 2 || s.own.gold) &&
      (e.rank !== 8 || e.finished)
    )
      e.rank++;
    if (e.rank > before) {
      e.points++;
      tell(s, "Promotion! " + ranks[e.rank][1]);
      s.events.push({ k: "sweep" });
    }
    if (e.rank >= 2 && !s.own.boom && !s.own.heavy && !s.raid)
      s.own.boom = true;
  }
  badgeDefs.forEach(([, ok], i) => {
    if (!e.badges[i] && ok(e)) e.badges[i] = true;
  });
  if (e.crew[2] && !onBreak(s) && s.t - e.lastPay > 12 / e.crew[2]) {
    const i = s.cones.indexOf(false);
    if (i >= 0 && i < lanes(s)) {
      s.cones[i] = true;
      e.lastPay = s.t;
    }
  }
  if (Math.floor(s.t / 10) > (e.payPeriod || 0)) {
    e.payPeriod = Math.floor(s.t / 10);
    if (s.hide || e.event === 5) return;
    const income = Math.round(
      firms.reduce((sum, f, i) => sum + f[3] * (e.firms[i] || 0), 0) *
        (1 + 0.2 * (e.crew[5] || 0)),
    );
    s.cash += income;
    s.earned += income;
  }
}
