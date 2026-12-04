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
  },
  { id: "canyon-crossing", name: "Skybreak Trails: Canyon Crossing", short: "Canyon Crossing", kind: "parkour", status: "soon", group: "Skybreak Trails", difficulty: "Intermediate", color: "#ff9a4a", gem: 0xff8a3a, objective: "Coming later: timed platforms over a sunset canyon." },
  { id: "volt-circuit", name: "Volt Circuit", short: "Volt Circuit", kind: "racing", status: "soon", difficulty: "All levels", color: "#ffd23a", gem: 0xffc23a, objective: "Coming later: arcade racing on three tracks." },
  { id: "cove-life", name: "Cove Life", short: "Cove Life", kind: "life", status: "soon", difficulty: "Relaxed", color: "#ff7fb0", gem: 0xff6fa8, objective: "Coming later: a seaside town with jobs and a home." },
];
export const worldById = (id) => WORLDS.find((w) => w.id === id);
