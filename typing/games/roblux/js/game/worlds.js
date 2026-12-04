// Roblux — world registry. One entry per world/experience. A world module is loaded only when entered.
// status: "playable" (real gameplay) | "soon" (shown as a Coming Later sign, never a Play button).
// To add a world: write js/worlds/<id>.js exporting create(ctx) → {enter, update, frame, exit, dispose, ...}
// (see README.md, "How to add a world"), then add an entry here and a portal spot in the hub.

export const WORLDS = [
  { id: "hub", name: "Aurora Junction", kind: "hub", status: "playable", load: () => import("../worlds/hub.js") },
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
  { id: "volt-circuit", name: "Volt Circuit", short: "Volt Circuit", kind: "racing", status: "soon", difficulty: "All levels", color: "#ffd23a", gem: 0xffc23a, objective: "Coming later: arcade racing on three tracks." },
  { id: "cove-life", name: "Cove Life", short: "Cove Life", kind: "life", status: "soon", difficulty: "Relaxed", color: "#ff7fb0", gem: 0xff6fa8, objective: "Coming later: a seaside town with jobs and a home." },
  { id: "wildshore", name: "Wildshore", short: "Wildshore", kind: "explore", status: "soon", difficulty: "Relaxed", color: "#6fd06a", gem: 0x5fc05a, objective: "Coming later: explore a wild coast and build a shelter." },
];
export const worldById = (id) => WORLDS.find((w) => w.id === id);
// A course is unlocked when the course it "requires" has been finished at least once.
export function isUnlocked(world, progress) { if (!world || world.status !== "playable") return false; if (!world.requires) return true; return (progress?.parkour?.[world.requires]?.finishes || 0) > 0; }
// One hub portal per group (all Skybreak Trails courses share one portal), in registry order.
export function portalEntries() { const out = [], seen = new Set(); for (const w of WORLDS) { if (w.kind === "hub" || w.kind === "home") continue; const key = w.group || w.id; if (seen.has(key)) continue; seen.add(key); out.push({ key, title: w.group || w.name, short: w.group || w.short, worlds: WORLDS.filter((q) => (q.group || q.id) === key), lead: w, playable: WORLDS.some((q) => (q.group || q.id) === key && q.status === "playable") }); } return out; }
