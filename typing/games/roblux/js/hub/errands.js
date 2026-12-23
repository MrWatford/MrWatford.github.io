// Roblux — Junction errands: three short mini-quests in the hub (pure rules, tested in Node; hub-errands.js draws them).
//   ducks  – Milo's wind-up garden ducks have waddled off. Chase and catch all four.
//   hoops  – Pria's hoop hop: run and jump through eight hoops around the fountain, in order.
//   tune   – Juniper's singing stones: watch the stones play a tune, then play it back.
// Nothing is timed and nothing can be failed; a wrong stone just replays the tune.

export const ERRANDS = [
  { id: "ducks", icon: "🦆", name: "Runaway Ducks", who: "Milo", text: "Milo's wind-up garden ducks have waddled off around the fountain. Catch all four." },
  { id: "hoops", icon: "⭕", name: "Hoop Hop", who: "Pria", text: "Run and jump through Pria's eight hoops around the fountain, one after another." },
  { id: "tune", icon: "🎵", name: "Singing Stones", who: "Juniper", text: "Watch the four stones play a tune, then play it back." },
];
export const errandById = (id) => ERRANDS.find((e) => e.id === id);
export const cleanErrands = (a) => (Array.isArray(a) ? [...new Set(a.filter((id) => errandById(id)))] : []);

// ---------- ducks ----------
export const DUCKS = 4, RING_IN = 9.9, RING_OUT = 13.1;
const wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a));
export function makeDucks() { return Array.from({ length: DUCKS }, (_, i) => { const a = 0.5 + i * Math.PI / 2; return { x: Math.cos(a) * 11.6, z: Math.sin(a) * 11.6, yaw: -a, speed: 0, wind: 1, rest: 0, dir: i % 2 ? 1 : -1, t: i * 0.7, caught: false }; }); }
// One duck, one step. It waddles round the ring; when you come close it scurries away, but its spring runs down
// (wind 1 → 0) and then it has to stop and rest — that is the moment to catch it.
export function stepDuck(d, dt, px, pz) {
  if (d.caught) return d;
  d.t += dt; const r = Math.hypot(d.x, d.z) || 1, a = Math.atan2(d.z, d.x), away = Math.hypot(px - d.x, pz - d.z);
  let want = 0.9;
  if (d.rest > 0) { d.rest -= dt; want = 0; if (d.rest <= 0) d.wind = 1; }
  else if (away < 4.6) {
    const side = wrap(Math.atan2(pz, px) - a); if (Math.abs(side) > 0.02 && away > 1.2) d.dir = side > 0 ? -1 : 1;
    want = 5.4; d.wind -= dt / 1.7; if (d.wind <= 0) { d.wind = 0; d.rest = 1.8; }
  } else d.wind = Math.min(1, d.wind + dt * 0.25);
  d.speed += (want - d.speed) * Math.min(1, dt * 7);
  // travel along the ring, wobbling in and out a little
  const goal = 11.6 + Math.sin(d.t * 0.8) * 1.2, dr = Math.max(-1, Math.min(1, goal - r)) * 0.5 * d.speed * dt;
  const na = a + d.dir * d.speed * dt / r, nr = Math.max(RING_IN, Math.min(RING_OUT, r + dr)), nx = Math.cos(na) * nr, nz = Math.sin(na) * nr;
  if (d.speed > 0.05) { const face = Math.atan2(nx - d.x, nz - d.z); d.yaw += wrap(face - d.yaw) * Math.min(1, dt * 9); }
  d.x = nx; d.z = nz; return d;
}
export function catchDuck(ducks, px, pz, reach = 1.15) { const d = ducks.find((q) => !q.caught && Math.hypot(px - q.x, pz - q.z) < reach); if (!d) return null; d.caught = true; return { duck: d, left: ducks.filter((q) => !q.caught).length }; }

// ---------- hoops ----------
// Every other hoop stands on the ground; the rest float a jump above it.
export const HOOPS = Array.from({ length: 8 }, (_, i) => { const a = Math.PI / 2 - i * Math.PI / 4 - 0.2; return { x: Math.cos(a) * 11.6, z: Math.sin(a) * 11.6, y: i % 2 ? 2.15 : 1.2, a }; });
export const hoopHit = (h, x, y, z) => Math.hypot(x - h.x, z - h.z) < 1.25 && Math.abs(y + 0.9 - h.y) < 1.05;

// ---------- tune ----------
export const STONES = 4, ROUNDS = [3, 4, 5];
export function makeTune(R = Math.random) { const n = ROUNDS[ROUNDS.length - 1], seq = []; while (seq.length < n) { const k = Math.min(STONES - 1, Math.floor(R() * STONES)); if (k !== seq[seq.length - 1]) seq.push(k); } return { seq, round: 0, at: 0, done: false }; }
export const tuneNow = (t) => t.seq.slice(0, ROUNDS[t.round]);
// → "note" (right so far), "round" (this tune finished, a longer one is next), "done", or "wrong" (start this round again)
export function playStone(t, k) {
  if (t.done) return "done";
  if (t.seq[t.at] !== k) { t.at = 0; return "wrong"; }
  t.at++; if (t.at < ROUNDS[t.round]) return "note";
  t.at = 0; t.round++; if (t.round >= ROUNDS.length) { t.done = true; return "done"; } return "round";
}
