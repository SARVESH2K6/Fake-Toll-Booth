export const modes = {
  classic: ["Classic", "The original $15,000 dash."],
  empire: ["Empire", "Six highways. One very suspicious fortune."],
  rush: [
    "Endless Rush",
    "Faster traffic and shorter warnings every two minutes.",
  ],
  bankrupt: [
    "Bankrupt Challenge",
    "Three strikes. Build a plaza before the bailiffs arrive.",
  ],
  wars: [
    "Tycoon Wars",
    "15 minutes. Shared booth, personal tips. Richest hands win.",
  ],
  cops: [
    "Cops vs Scammers",
    "The inspector calls surprise raids. First side to five wins.",
  ],
};
export const routes = [
  // name, career gate, successful checks, personal collections, fare factor, cover, alibi
  ["Desert Highway", 15000, 3, 40, 1, "LEMONADE", "Squeezing lemons"],
  ["Downtown City", 300000, 18, 125, 1, "HOT DOGS", "Grilling sausages"],
  ["Mountain Expressway", 1000000, 22, 160, 2, "CAR WASH", "Scrubbing tyres"],
  ["Tropical Island", 5000000, 26, 190, 9, "TACOS", "Folding tortillas"],
  ["International Airport", 25000000, 30, 220, 40, "DAIRY", "Milking a cow"],
  ["Cyberpunk Megacity", 100000000, 36, 255, 130, "CIRCUS", "Juggling cones"],
];
export const ranks = [
  [0, "Cardboard sign"],
  [500, "Wooden booth"],
  [2500, "Auto barriers"],
  [15000, "Golden Mega-Plaza"],
  [75000, "Highway corporation"],
  [300000, "City toll network"],
  [1e6, "International empire"],
  [5e6, "Luxury HQ"],
  [25e6, "Future transport"],
  [1e8, "Ultimate Toll Emperor"],
];
export const jobs = [
  [
    "Cashier",
    "Starts in lane 2. Raises staff lanes 3 and 4 at the plaza.",
    900,
  ],
  ["Security", "Adds two seconds of police warning per rank.", 1400],
  ["Mechanic", "Replaces broken cones. Raises increase repair speed.", 1800],
  ["Barista", "Coffee tips add 8% per rank. Suspiciously foamy.", 2300],
  ["Disguise artist", "Speeds up costume changes by 20% per rank.", 3100],
  ["Manager", "Cuts staff naps and boosts business income.", 5200],
];
export const firms = [
  ["Petrol station", 3500, 0, 9, "FUEL"],
  ["Food court", 17000, 1, 32, "FRIES"],
  ["Repair shop", 42000, 1, 78, "FIX IT"],
  ["Parking lot", 135000, 2, 236, "PARK"],
  ["Motel", 440000, 3, 875, "Z Z Z"],
  ["Dealership", 2100000, 4, 4100, "CARS"],
  ["Luxury HQ", 9000000, 5, 18200, "HQ"],
];
export const skills = [
  ["Fast feet", "Move 5% faster"],
  ["Gift of gab", "10% more patience"],
  ["Creative maths", "5% more toll revenue"],
  ["Inside source", "One more second to hide"],
];
export const suits = [
  "Rookie",
  "Burger kingpin",
  "Snow boss",
  "Beach bum",
  "First class",
  "Neon bandit",
  "Crowned con",
];
export const events = [
  ["Rush hour", "Drivers arrive in bunches."],
  ["Thunderstorm", "Slippery roads. Double tips!"],
  ["Celebrity convoy", "Everyone wants a selfie."],
  ["Checkpoint", "An inspection is on the way."],
  ["Presidential motorcade", "Double fares. No questions."],
  ["Blackout", "The automation is asleep."],
  ["Alien invasion", "Space tourists pay in gold."],
  ["Zoo escape", "Apparently zebras drive."],
  ["Rival booth", "Thieves! Intercept the vans."],
];
// Each guest has a vehicle class, payout, opening line and patience modifier.
export const guests = [
  ["Taxi", 0, 2, "Can I expense this?", 0.6],
  ["Angry grandma", 2, 2, "I changed your nappies!", 0.65],
  ["School bus", 3, 2, "Exact change. All 40 of us.", 1.6],
  ["Ambulance", 0, 0, "Emergency! Free pass?", 0.6],
  ["Supercar", 1, 4, "My other car is a yacht.", 0.45],
  ["Wedding limo", 2, 3, "You may now bill the bride.", 1.4],
  ["Influencer", 1, 2, "I pay in exposure!", 0.8],
  ["Golden truck", 3, 5, "Do you take bullion?", 0.85],
  ["UFO", 1, 6, "Take me to your meter.", 0.8],
  ["Fake police", 0, 2, "Wee woo. Is it working?", 0.7],
  ["Rival thief", 3, 3, "Nice till. Mine now?", 0.55],
  ["Ice cream van", 3, 2, "My assets are frozen.", 1.3],
  ["Pizza runner", 1, 2, "Late again. Free pizza?", 0.55],
  ["Escaped zebra", 2, 3, "Where is the crossing?", 1.25],
  ["Retired spy", 0, 2, "I was never here.", 0.9],
  ["Tour bus", 3, 2, "Is this a monument?", 1.4],
  ["Clown car", 0, 5, "Just one more passenger!", 1.2],
  ["Royal carriage", 2, 4, "Off with their fees!", 0.7],
  ["Snowplough", 3, 2, "Snow problem.", 1.15],
  ["Mountain goat", 2, 3, "I ate the receipt.", 0.75],
  ["Ski team", 1, 3, "This is downhill, right?", 0.6],
  ["Surfer", 0, 2, "Can I pay in shells?", 1.25],
  ["Pirate jeep", 2, 3, "Arrr we there yet?", 0.9],
  ["Coconut courier", 3, 2, "Mind my nuts.", 1.1],
  ["Airport shuttle", 3, 2, "Final call for loose change.", 0.9],
  ["Private pilot", 1, 4, "I missed the runway.", 0.65],
  ["VIP motorcade", 2, 5, "Invoice the president.", 0.7],
  ["Baggage cart", 0, 3, "Is that my suitcase?", 1.15],
  ["Robotaxi", 0, 4, "ERROR 402. PAYING.", 0.75],
  ["Hover racer", 1, 5, "Gravity costs extra.", 0.55],
  ["Moon miner", 3, 3, "Keep the space change.", 1.25],
  ["Time traveller", 2, 4, "I paid you tomorrow.", 0.8],
];
export const raids = [
  "Patrol",
  "Speed trap",
  "Undercover",
  "Helicopter",
  "SWAT",
  "Detective",
  "Robo patrol",
];
export const contractTypes = [
  "Collect tolls yourself",
  "Catch a special guest",
  "Serve on lane 1",
  "Collect before half patience",
  "Pass an inspection",
];
export const badgeDefs = [
  ...guests.map(([name], i) => ["Meet " + name, (e) => !!e.seen[i]]),
  ...ranks.slice(1).map(([, name], i) => [name, (e) => e.rank > i]),
  ...jobs.map(([name], i) => [name + " hired", (e) => e.crew[i] > 0]),
  ...firms.map(([name], i) => [name + " open", (e) => e.firms[i] > 0]),
  ...[1, 5, 25, 100].map((n) => [
    "Pass " + n + " checks",
    (e) => e.checks >= n,
  ]),
  ...[1, 10, 50, 200].map((n) => [
    "Finish " + n + " contracts",
    (e) => e.contracts >= n,
  ]),
  ["Second cone", (e) => e.prestige > 0],
  ["Good citizen", (e) => e.rep >= 10],
  ["Perfect ten", (e) => e.streak >= 10],
];
