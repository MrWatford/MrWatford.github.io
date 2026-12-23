// Roblux — world registry. One entry per world/experience. A world module is loaded only when entered.
// status: "playable" (real gameplay) | "soon" (shown as a Coming Later sign, never a Play button).
// To add a world: write js/worlds/<id>.js exporting create(ctx) → {enter, update, frame, exit, dispose, ...}
// (see README.md, "How to add a world"), then add an entry here and a portal spot in the hub.

export const WORLDS = [
  { id: "hub", name: "Aurora Junction", kind: "hub", status: "playable", load: () => import("../worlds/hub.js") },
  { id: "wonderworks-park", name: "Wonderworks Park", kind: "builder", status: "playable", previewOnly: true, load: () => import("../worlds/wonderworks.js") },
  { id: "home", name: "Your Home", kind: "home", status: "playable", load: () => import("../worlds/home.js") },
  {
    id: "meadow-run", name: "Skybreak Trails: Meadow Run", short: "Meadow Run", kind: "parkour", status: "playable",
    group: "Skybreak Trails", difficulty: "Beginner", color: "#37d6c6", gem: 0x37d6c6,
    objective: "Leap across floating meadow islands and reach the summit bell.",
    rewards: "30 tokens first finish · medals up to 25 · 3 hidden medallions",
    load: () => import("../worlds/meadow-run.js"),
    medals: { gold: 75, silver: 100, bronze: 140 },
  },
  {
    id: "canyon-crossing", name: "Skybreak Trails: Canyon Crossing", short: "Canyon Crossing", kind: "parkour", status: "playable", group: "Skybreak Trails", difficulty: "Intermediate", color: "#ff9a4a", gem: 0xff8a3a,
    requires: "meadow-run", objective: "Cross a sunset canyon: vanishing bridges, spinning stones, swinging bumpers and side winds.",
    rewards: "45 tokens first finish · medals up to 30 · 3 hidden medallions",
    medals: { gold: 100, silver: 135, bronze: 180 }, load: () => import("../worlds/canyon-crossing.js"),
  },
  {
    id: "stormspire-summit", name: "Skybreak Trails: Stormspire Summit", short: "Stormspire Summit", kind: "parkour", status: "playable", group: "Skybreak Trails", difficulty: "Advanced", color: "#8a7dff", gem: 0x8a7dff,
    requires: "canyon-crossing", objective: "Climb a stormy spire: narrow beams, gusts, spinning sweepers and an updraft ladder.",
    rewards: "60 tokens first finish · medals up to 40 · 3 hidden medallions",
    medals: { gold: 120, silver: 165, bronze: 220 }, load: () => import("../worlds/stormspire-summit.js"),
  },
  { id: "volt-harbor", track: "harbor", name: "Volt Circuit: Harbor Sprint", short: "Harbor Sprint", kind: "racing", status: "playable", group: "Volt Circuit", difficulty: "Easy", color: "#ffd23a", gem: 0xffc23a, objective: "A seaside dash past the harbour, the lighthouse and the market street.", load: () => import("../worlds/volt-circuit.js") },
  { id: "volt-pine", track: "pine", name: "Volt Circuit: Pine Ridge Loop", short: "Pine Ridge Loop", kind: "racing", status: "playable", group: "Volt Circuit", difficulty: "Medium", requires: "volt-harbor", color: "#2fa86a", gem: 0x2fa86a, objective: "Rolling forest hills, a log bridge and a lookout hairpin.", load: () => import("../worlds/volt-circuit.js") },
  { id: "volt-dunes", track: "dunes", name: "Volt Circuit: Neon Dunes", short: "Neon Dunes", kind: "racing", status: "playable", group: "Volt Circuit", difficulty: "Hard", requires: "volt-pine", color: "#ff4fd8", gem: 0xff4fd8, objective: "Twilight desert sweepers lit by glowing barriers.", load: () => import("../worlds/volt-circuit.js") },
  { id: "cove-life", name: "Cove Life", short: "Cove Life", kind: "life", status: "playable", difficulty: "Relaxed", color: "#ff7fb0", gem: 0xff6fa8, objective: "A seaside town: deliver parcels, tidy the park, stock the café, help the neighbours and find sea shells.", load: () => import("../worlds/cove-life.js") },
  { id: "wildshore", name: "Wildshore", short: "Wildshore", kind: "explore", status: "playable", difficulty: "Relaxed", color: "#6fd06a", gem: 0x5fc05a, objective: "Explore a wild coast, build and upgrade a shelter, fish at the tide pool and record wildlife sightings.", load: () => import("../worlds/wildshore.js") },
  { id: "crownvale", name: "Crownvale Expedition", short: "Crownvale", kind: "explore", status: "playable", difficulty: "Adventure", color: "#c58aff", gem: 0xb070ff, objective: "Explore a storybook valley: solve the old ruins, befriend a sleepy giant and open the keep.", load: () => import("../worlds/crownvale.js") },
  { id: "discovery", name: "Discovery District", short: "Discovery", kind: "explore", status: "playable", difficulty: "Hands-on", color: "#ff9a4a", gem: 0xff8a3a, objective: "Explore a science campus: dig up a dinosaur, fix the planets, wire a circuit, track animals and launch a rocket.", load: () => import("../worlds/discovery.js") },
  { id: "creator-lab", name: "Creator Lab", short: "Creator Lab", kind: "explore", cta: "Open Creator Lab", status: "playable", difficulty: "Build it yourself", color: "#5aa0ff", gem: 0x4a8aff, objective: "Build your own obstacle levels: snap parts together, press Play, and run through them yourself.", load: () => import("../worlds/creator-lab.js") },
  { id: "summit-rescue", name: "Summit Rescue", short: "Summit Rescue", kind: "rescue", status: "playable", previewOnly: true, difficulty: "Practice drill", color: "#78c9ee", gem: 0x78c9ee, objective: "Follow the warning and reach the warming hut in the Snowline Pass drill.", load: () => import("../worlds/summit-rescue.js") },
  { id: "redbank-creek", name: "Summit Rescue: Redbank Creek", short: "Redbank Creek", kind: "rescue", status: "playable", previewOnly: true, difficulty: "Practice drill", color: "#e9ab64", gem: 0xe9ab64, objective: "Follow the ridge trail uphill as water rises through the canyon.", load: () => import("../worlds/redbank-creek.js") },
];
export const worldById = (id) => WORLDS.find((w) => w.id === id);
// A course is unlocked when the course it "requires" has been finished at least once.
export function isUnlocked(world, progress) {
  if (!world || world.status !== "playable") return false; if (!world.requires) return true;
  const req = WORLDS.find((w) => w.id === world.requires); if (!req) return false;
  if (req.kind === "racing") { const r = progress?.races?.[req.track]; return !!r && ((r.finishes || 0) > 0 || r.trialBest != null); }
  return (progress?.parkour?.[world.requires]?.finishes || 0) > 0;
}
// One hub portal per group (all Skybreak Trails courses share one portal), in registry order.
export function portalEntries() { const out = [], seen = new Set(); for (const w of WORLDS) { if (w.kind === "hub" || w.kind === "home" || w.previewOnly) continue; const key = w.group || w.id; if (seen.has(key)) continue; seen.add(key); out.push({ key, title: w.group || w.name, short: w.group || w.short, worlds: WORLDS.filter((q) => (q.group || q.id) === key), lead: w, playable: WORLDS.some((q) => (q.group || q.id) === key && q.status === "playable") }); } return out; }
