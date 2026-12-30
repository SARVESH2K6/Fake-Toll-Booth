import { guests, routes } from "./empire.js";
export const rates = [1, 5, 15, 40, 100];
export const prices = [10, 90, 450, 1600];
export const tiers = [
  "The hustle",
  "Traffic control",
  "Illegal escalation",
  "Automation",
  "Endgame",
];
export const upgrades = [
  ["sign", "Cardboard sign", 0, 0, "Your first dollar starts here.", "sign"],
  ["dial", "Toll price dial", 10, 0, "Higher fares shorten patience.", "cash"],
  [
    "chair",
    "Lawn chair",
    15,
    0,
    "Rest a moment for 15% faster movement.",
    "chair",
  ],
  ["jar", "Tip jar", 35, 0, "One in four drivers pays double.", "coin"],
  ["bump", "Speed bump", 75, 1, "Slow down and stop sports cars.", "road"],
  [
    "boom",
    "Manual boom barrier",
    150,
    1,
    "Catch sports cars. All drivers wait 50% longer.",
    "bar",
  ],
  [
    "hydro",
    "Hydraulic disguise",
    200,
    1,
    "Flip to lemonade in half a second.",
    "bolt",
  ],
  ["mega", "Megaphone", 250, 1, "Collect from SUVs on the first try.", "sound"],
  [
    "spikes",
    "Retractable spike strips",
    400,
    2,
    "Stop every vehicle. Use the violet switch separately!",
    "spikes",
  ],
  [
    "coffee",
    "Drive-thru coffee window",
    600,
    2,
    "Earn an extra $10 per paying car.",
    "cup",
  ],
  [
    "radar",
    "Police radar detector",
    850,
    2,
    "11 seconds of warning and a distance meter.",
    "radar",
  ],
  ["heavy", "Heavy barrier", 1050, 2, "Stop cash vans without spikes.", "bar"],
  [
    "lane",
    "Lane 2 expansion",
    1200,
    3,
    "Operate a second lane of traffic.",
    "road",
  ],
  [
    "guard",
    "Cardboard guard",
    1800,
    3,
    "Collect automatically in lane one every 2s.",
    "person",
  ],
  [
    "bribe",
    "Bribe envelope",
    2500,
    3,
    "Skip one fine and confiscation.",
    "mail",
  ],
  [
    "gold",
    "Golden Mega-Plaza",
    15000,
    4,
    "Build a four-lane empire and win the run.",
    "crown",
  ],
].map(([id, name, cost, tier, desc, icon]) => ({
  id,
  name,
  cost,
  tier,
  desc,
  icon,
}));
export const price = (s, u) =>
  u.id === "dial" ? (prices[s.level] ?? Infinity) : u.cost;
export function fare(s, c) {
  const base =
    rates[s.level] * [1, 3, 2, 10, 0][c.type] + (s.own.coffee ? 10 : 0);
  const e = s.emp;
  if (!e) return base;
  return Math.round(
    base *
      routes[e.world][4] *
      (guests[c.guest]?.[2] ?? 1) *
      ([1, 4].includes(e.event) ? 2 : 1) *
      (1 +
        e.prestige * 0.2 +
        (e.skill[2] || 0) * 0.05 +
        (e.crew[3] || 0) * 0.08 +
        Math.min(0.1, e.rep * 0.01)),
  );
}
export const lanes = (s) => (s.own.gold ? 4 : s.own.lane ? 2 : 1);
export const money = (n) => "$" + n.toLocaleString("en-US");
