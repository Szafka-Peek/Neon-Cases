// Rarity tiers — fully original naming/colors, not mirroring any existing game's system
const TIERS = [
  { id: "standard",    label: "Standard",    weight: 500, min: 5,    max: 15    },
  { id: "charged",     label: "Charged",     weight: 280, min: 30,   max: 55    },
  { id: "overclocked", label: "Overclocked", weight: 140, min: 100,  max: 170   },
  { id: "fractured",   label: "Fractured",   weight: 60,  min: 350,  max: 550   },
  { id: "anomalous",   label: "Anomalous",   weight: 18,  min: 1200, max: 2200  },
  { id: "singular",    label: "Singular",    weight: 2,   min: 6000, max: 12000 },
];

// Invented weapons and skin names — original fictional universe, no real-world
// game IP referenced anywhere in names, art, or branding.
const ITEMS = [
  { weapon: "Ravager-7 Rifle",   skin: "Ash Coat",        tier: "standard",    shape: "rifle" },
  { weapon: "Vex Sidearm",       skin: "Concrete Wash",   tier: "standard",    shape: "pistol" },
  { weapon: "Wraith-9 SMG",      skin: "Static Grey",     tier: "standard",    shape: "smg" },
  { weapon: "Ravager-7 Rifle",   skin: "Circuit Bloom",   tier: "charged",     shape: "rifle" },
  { weapon: "Longshot Mk.II",    skin: "Cyan Drift",      tier: "charged",     shape: "sniper" },
  { weapon: "Wraith-9 SMG",      skin: "Pulse Line",      tier: "charged",     shape: "smg" },
  { weapon: "Vex Sidearm",       skin: "Voidglass",       tier: "overclocked", shape: "pistol" },
  { weapon: "Ravager-7 Rifle",   skin: "Ultraviolet",     tier: "overclocked", shape: "rifle" },
  { weapon: "Longshot Mk.II",    skin: "Fracture Point",  tier: "fractured",   shape: "sniper" },
  { weapon: "Wraith-9 SMG",      skin: "Neon Bleed",      tier: "fractured",   shape: "smg" },
  { weapon: "Ravager-7 Rifle",   skin: "Solar Core",      tier: "anomalous",   shape: "rifle" },
  { weapon: "Longshot Mk.II",    skin: "Molten Vein",     tier: "anomalous",   shape: "sniper" },
  { weapon: "Fang Blade",        skin: "Eclipse",         tier: "singular",    shape: "blade" },
  { weapon: "Fang Blade",        skin: "Prism Fracture",  tier: "singular",    shape: "blade" },
];

const CASE = {
  name: "Corrupted Data Case",
  cost: 120,
  startingBalance: 1500,
};
