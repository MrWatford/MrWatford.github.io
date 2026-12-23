// Roblux — all tunable numbers and brand text in one place.
// Rename the game here (BRAND) before any public release; nothing else hardcodes the name.

export const BRAND = {
  name: "Roblux",
  wonderworksPreview: true, // Adds the boardwalk gate in Aurora Junction.
  rescuePreview: true, // Show the Summit Rescue expansion and its hub outpost.
  tagline: "A universe of worlds to explore",
  storagePrefix: "roblux",          // IndexedDB name + localStorage keys (keep stable so saves survive a rename)
  backUrl: "../../../arcade/index.html",
  backLabel: "Back to the Arcade",
  version: "0.12.0",
};

// Graphics presets. "auto" picks one from the device on first launch.
export const QUALITY = {
  low:    { label: "Low",    pixelRatio: 1.0,  shadows: false, shadowMap: 0,    bloom: false, bloomMips: 0, msaa: 0, foliage: 0.45, particles: 0.35, drawFar: 150, water: "simple", npc: 0.5 },
  medium: { label: "Medium", pixelRatio: 1.25, shadows: true,  shadowMap: 1024, bloom: true,  bloomMips: 4, msaa: 0, foliage: 0.75, particles: 0.7,  drawFar: 260, water: "full",   npc: 1 },
  high:   { label: "High",   pixelRatio: 2.0,  shadows: true,  shadowMap: 2048, bloom: true,  bloomMips: 5, msaa: 4, foliage: 1.0,  particles: 1.0,  drawFar: 380, water: "full",   npc: 1 },
};

// Character movement (meters, seconds). Avatar is ~1.75 m tall.
export const MOVE = {
  walk: 4.6, run: 7.4,              // max ground speeds
  accel: 38, decel: 30,             // ground acceleration / braking
  airAccel: 14, airDrag: 0.6,       // air control
  airBrake: 13, airTurn: 26,        // letting go in the air slows you to a stop; pushing back slows you faster
  jump: 8.4, gravity: 24, fallGravity: 31, maxFall: 40,
  jumpCut: 0.55,                    // releasing jump early shortens the jump
  coyote: 0.12, buffer: 0.14,       // forgiving jump timing
  turnRate: 14,                     // how fast the body turns to face movement
  stepHeight: 0.42, maxSlope: 0.66, // cos of max walkable slope angle (~49°)
  radius: 0.34, height: 1.75,
  bounce: 15.5,                     // bounce pad launch speed
  killY: -40,                       // below this => respawn at checkpoint
};

export const CAMERA = {
  distance: 6.2, minDist: 2.6, maxDist: 11, height: 1.55,
  pitch: 0.32, minPitch: -0.45, maxPitch: 1.15,
  follow: 12, sensitivity: 0.0042,
};

// Economy — all reward numbers live here (spec §10). Lux Tokens are the only currency.
export const ECONOMY = {
  challenge: { tokens: 10, xp: 15 }, // each finished challenge card (notice board in the hub)
  errand: { tokens: 20, xp: 25 },    // each of the three hub errands, once
  startTokens: 40,
  tutorial: { tokens: 25, xp: 40 },
  hubCollectible: { tokens: 5, xp: 5 },
  hubAllCollectibles: { tokens: 40, xp: 60 },
  parkour: {
    "meadow-run": { finish: { tokens: 30, xp: 50 }, bronze: { tokens: 10, xp: 10 }, silver: { tokens: 15, xp: 15 }, gold: { tokens: 25, xp: 25 }, medals: { tokens: 5, xp: 5 }, allMedals: { tokens: 20, xp: 20 }, pbBonus: { tokens: 10, xp: 10 }, repeat: { tokens: 12, xp: 15 } },
    "canyon-crossing": { finish: { tokens: 45, xp: 70 }, bronze: { tokens: 12, xp: 12 }, silver: { tokens: 18, xp: 18 }, gold: { tokens: 30, xp: 30 }, medals: { tokens: 6, xp: 6 }, allMedals: { tokens: 25, xp: 25 }, pbBonus: { tokens: 12, xp: 12 }, repeat: { tokens: 16, xp: 20 } },
    "stormspire-summit": { finish: { tokens: 60, xp: 90 }, bronze: { tokens: 15, xp: 15 }, silver: { tokens: 22, xp: 22 }, gold: { tokens: 40, xp: 40 }, medals: { tokens: 8, xp: 8 }, allMedals: { tokens: 30, xp: 30 }, pbBonus: { tokens: 15, xp: 15 }, repeat: { tokens: 20, xp: 25 } },
  },
  // Cove Life: each finished job pays (repeatable — every job is a fresh run with new addresses/litter);
  // the first time you finish each job type adds a one-time bonus.
  cove: {
    jobs: { parcel: { tokens: 20, xp: 30 }, park: { tokens: 25, xp: 35 }, cafe: { tokens: 20, xp: 30 }, cafeBig: { tokens: 30, xp: 45 } },
    firstBonus: { tokens: 10, xp: 15 },
    shell: { tokens: 5, xp: 5 }, allShells: { tokens: 30, xp: 40 },
    quest: { tokens: 20, xp: 30 },
  },
  // Crownvale Expedition: the first expedition pays the most; replays (new puzzles) pay a smaller fixed amount.
  crownvale: {
    friend: { tokens: 10, xp: 15 }, gem: { tokens: 15, xp: 25 }, gemAgain: { tokens: 5, xp: 10 },
    treasure: { tokens: 60, xp: 90 }, treasureAgain: { tokens: 20, xp: 30 },
    chest: { tokens: 8, xp: 8 }, allChests: { tokens: 30, xp: 40 },
  },
  // Discovery District: four labs charge a rocket; the first mission pays the most, replays (new puzzles) pay less.
  discovery: { lab: { tokens: 15, xp: 25 }, labAgain: { tokens: 5, xp: 10 }, launch: { tokens: 60, xp: 90 }, launchAgain: { tokens: 20, xp: 30 }, note: { tokens: 5, xp: 6 }, allNotes: { tokens: 30, xp: 40 } },
  // Creator Lab: fixed one-time rewards only, so nobody can farm tokens with tiny levels.
  creator: { starter: { tokens: 20, xp: 30 }, ownFirst: { tokens: 40, xp: 60 }, ownThree: { tokens: 40, xp: 60 } },
  xpPerLevel: (lvl) => 100 + (lvl - 1) * 60,
  maxTokens: 999999,
};
