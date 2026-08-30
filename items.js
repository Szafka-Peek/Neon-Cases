// Rarity tiers: id, label, weight (out of 1000), color var, sell value range
const TIERS = [
  { id: "ballast",  label: "Ballast",  weight: 500, color: "gray",   min: 8,   max: 20   },
  { id: "cargo",    label: "Cargo",    weight: 300, color: "teal",   min: 35,  max: 60   },
  { id: "salvage",  label: "Salvage",  weight: 140, color: "blue",   min: 110, max: 180  },
  { id: "relic",    label: "Relic",    weight: 50,  color: "violet", min: 380, max: 620  },
  { id: "artifact", label: "Artifact", weight: 10,  color: "gold",   min: 2000, max: 5000 },
];

// icon keys correspond to draw functions in script.js's ICONS map
const ITEMS = [
  { name: "Barnacled Compass",        tier: "ballast",  icon: "compass" },
  { name: "Tarnished Sextant",        tier: "ballast",  icon: "sextant" },
  { name: "Warped Deck Plank",        tier: "ballast",  icon: "plank" },
  { name: "Rusted Ship's Lantern",    tier: "cargo",     icon: "lantern" },
  { name: "Corroded Anchor Chain",    tier: "cargo",     icon: "chain" },
  { name: "Ship's Bronze Bell",       tier: "cargo",     icon: "bell" },
  { name: "Captain's Spyglass",       tier: "salvage",  icon: "spyglass" },
  { name: "Diver's Brass Helmet",     tier: "salvage",  icon: "helmet" },
  { name: "Sunken Chronometer",       tier: "relic",    icon: "chronometer" },
  { name: "Kraken-Carved Figurehead", tier: "relic",    icon: "figurehead" },
  { name: "Lost Cartographer's Atlas",tier: "artifact", icon: "atlas" },
  { name: "The Drowned King's Crown", tier: "artifact", icon: "crown" },
];

const CRATE = {
  name: "Deep Ledger Crate",
  cost: 100,
  startingBalance: 1000,
};
