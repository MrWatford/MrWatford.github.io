// Apex Kart Racing — every tuning number lives here, so driving feel can be adjusted in one place.
// Units: metres, seconds, metres per second. A kart is about 2 m long.

export const STEP = 1 / 120;          // physics runs 120 small steps per second (smooth and steady)
export const SPEED_TO_MPH = 4.4;      // arcade speedometer: karts are small, so the number is scaled up

// Base kart handling (every vehicle class multiplies these a little)
export const KART = {
  radius: 0.95,         // bump circle used for kart-to-kart and wall hits
  top: 31,              // top speed on asphalt (m/s)
  accel: 17,            // how fast it picks up speed from a standstill
  brake: 34,            // braking strength
  reverseTop: 9,
  drag: 0.35,           // slowing down when nothing is pressed
  steerLow: 2.35,       // turning speed (radians per second) at low speed
  steerHigh: 1.32,      // turning speed at top speed (steering calms down when fast)
  steerResponse: 11,    // how quickly the turn rate follows the stick/keys (higher = snappier)
  grip: 9,              // how fast sideways sliding dies away
  gravity: 26,          // arcade gravity (stronger than real, so jumps feel snappy)
  airControl: 0.35,     // steering power while in the air
  grassTop: 0.58,       // top speed multiplier on grass
  drift: {
    minSpeed: 11,       // need at least this speed to start a drift
    base: 0.8,          // turn rate while drifting with no extra steering
    range: 0.62,        // extra turn when steering into the drift / less when steering out
    slide: 0.42,        // how far the kart body swings sideways (radians, looks only)
    stages: [0.85, 1.85, 3.0],   // seconds of drifting to reach charge 1 (blue), 2 (orange), 3 (purple)
    hop: 3.2,           // little hop when a drift starts
  },
  boost: {              // [seconds, speed multiplier, extra push]
    drift: [[0.55, 1.22, 16], [1.0, 1.27, 20], [1.6, 1.32, 24]],
    pad: [1.0, 1.32, 26],
    cell: [1.25, 1.3, 22],
    slip: [0.8, 1.2, 14],
    land: [0.5, 1.18, 12],
    start: [1.1, 1.3, 24],
  },
  slipRange: 20,        // slipstream works within this distance behind another kart
  slipNeed: 1.25,       // seconds in the slipstream to earn the boost
  maxCells: 3,          // turbo cells you can store
};

// Vehicle classes (Phase 3 adds all 16 vehicles; each one points at a class plus small tweaks)
export const CLASSES = {
  classic:      { name: "Classic kart",  speed: 1.0,  accel: 1.0,  handling: 1.0,  traction: 1.0,  boost: 1.0,  weight: 1.0,  voice: "classic" },
  speedster:    { name: "Speedster",     speed: 1.04, accel: 0.93, handling: 0.95, traction: 0.95, boost: 1.02, weight: 0.95, voice: "speedster" },
  offroad:      { name: "Off-road",      speed: 0.97, accel: 1.06, handling: 1.0,  traction: 1.12, boost: 0.98, weight: 1.05, voice: "offroad" },
  heavy:        { name: "Heavy racer",   speed: 1.02, accel: 0.9,  handling: 0.92, traction: 1.05, boost: 1.0,  weight: 1.35, voice: "heavy" },
  experimental: { name: "Experimental",  speed: 0.99, accel: 1.04, handling: 1.06, traction: 0.97, boost: 1.06, weight: 0.9,  voice: "experimental" },
};

// The three driving modes. Beginner is the default for new players.
export const ASSISTS = {
  beginner: {
    name: "Beginner", autoGas: true, autoDrift: true, steerAssist: 0.55, wallGuard: 0.7,
    autoRecover: true, grassTop: 0.8, wallLoss: 0.12, guideArrow: true, steerSmooth: 0.9, fastSteer: 0.62, smartSpeed: true,
    desc: "The kart drives itself forward. You only steer. Hold a turn to drift automatically. Walls and grass barely slow you down.",
  },
  standard: {
    name: "Standard", autoGas: false, autoDrift: false, steerAssist: 0.25, wallGuard: 0.35,
    autoRecover: true, grassTop: 0.66, wallLoss: 0.22, guideArrow: true, steerSmooth: 1.0, fastSteer: 0.82,
    desc: "You press the gas and drift yourself (Space). A little help keeps you off the walls.",
  },
  advanced: {
    name: "Advanced", autoGas: false, autoDrift: false, steerAssist: 0, wallGuard: 0,
    autoRecover: false, grassTop: 0.58, wallLoss: 0.32, guideArrow: false, steerSmooth: 1.12, fastSteer: 1,
    desc: "No help. Sharper steering, bigger penalties for walls and grass. Best for fast laps.",
  },
};

// Computer racer skill levels
export const DIFFICULTY = {
  rookie:   { name: "Rookie",   pace: 0.86, corner: 0.84, drift: 0.25, mistakes: 0.9, boostUse: 0.4, line: 0.55, aggression: 0.2 },
  pro:      { name: "Pro",      pace: 0.94, corner: 0.93, drift: 0.7,  mistakes: 0.45, boostUse: 0.8, line: 0.8, aggression: 0.5 },
  champion: { name: "Champion", pace: 0.995, corner: 1.0, drift: 1.0,  mistakes: 0.15, boostUse: 1.0, line: 1.0, aggression: 0.8 },
};

// Graphics presets. "scale" = rendering resolution compared with the screen.
export const GFX = {
  low:    { name: "Low",    scale: 0.7,  maxDpr: 1,   shadows: 0,    msaa: 0, fxaa: true,  bloom: false, crowd: 0.35, trees: 0.4, particles: 0.4, view: 900,  env: false, clouds: false },
  medium: { name: "Medium", scale: 0.85, maxDpr: 1.25, shadows: 1024, msaa: 0, fxaa: true,  bloom: true,  crowd: 0.6,  trees: 0.7, particles: 0.7, view: 1500, env: true,  clouds: true },
  high:   { name: "High",   scale: 1,    maxDpr: 1.5, shadows: 2048, msaa: 4, fxaa: false, bloom: true,  crowd: 1,    trees: 1,   particles: 1,   view: 2200, env: true,  clouds: true },
  ultra:  { name: "Ultra",  scale: 1,    maxDpr: 2,   shadows: 4096, msaa: 4, fxaa: false, bloom: true,  crowd: 1.3,  trees: 1.4, particles: 1.3, view: 3000, env: true,  clouds: true },
};

// Camera choices
export const CAMERAS = {
  standard: { name: "Standard chase", dist: 5.3, height: 2.15, look: 1.0, fov: 64 },
  close:    { name: "Close chase",    dist: 4.1, height: 1.75, look: 0.95, fov: 66 },
  far:      { name: "Far chase",      dist: 8.4, height: 3.3,  look: 1.2,  fov: 60 },
  hood:     { name: "Hood view",      dist: -0.55, height: 1.18, look: 1.1, fov: 74, hood: true },
  spectator:{ name: "TV spectator",   tv: true, fov: 38 },
};

export const LAPS_DEFAULT = 3;
