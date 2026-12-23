// Roblux — challenge cards (pure JS, tested in Node). Three small, optional goals are on the notice board in
// Aurora Junction. A card stays until it is done or the player swaps it: there are no dates, no countdowns,
// no streaks and nothing to lose by staying away. When a card is done, a different one takes its place, and
// a finished card only returns after the rest of the deck has been round — so easy cards can't be repeated for tokens.

export const CHALLENGES = [
  { id: "skybreak", icon: "🏁", name: "Trail Time", text: "Finish any Skybreak Trails course.", metric: "course", need: 1, go: "skybreak" },
  { id: "race", icon: "🏎️", name: "Race Day", text: "Finish a race in Volt Circuit. Any place counts!", metric: "race", need: 1, go: "volt" },
  { id: "trial", icon: "⏱️", name: "Just You and the Track", text: "Finish a Volt Circuit time trial.", metric: "trial", need: 1, go: "volt" },
  { id: "parcel", icon: "📦", name: "Special Delivery", text: "Finish Rosa's parcel round in Cove Life.", metric: "job-parcel", need: 1, go: "cove" },
  { id: "park", icon: "🌼", name: "Green Thumb", text: "Finish Hazel's park job in Cove Life.", metric: "job-park", need: 1, go: "cove" },
  { id: "cafe", icon: "🥐", name: "Full Pantry", text: "Finish a café order for Theo in Cove Life.", metric: "job-cafe", need: 1, go: "cove" },
  { id: "cart", icon: "🛺", name: "Sunday Drive", text: "Drive 500 metres in the Cove Life town cart.", metric: "cart", need: 500, unit: "m", go: "cove" },
  { id: "creator", icon: "🛠️", name: "Level Tester", text: "Finish any level in Creator Lab.", metric: "creator", need: 1, go: "creator" },
  { id: "decor", icon: "🛋️", name: "Move It Around", text: "Place or move 3 pieces of furniture at home.", metric: "decor", need: 3, go: "home" },
  { id: "look", icon: "👕", name: "New Outfit", text: "Save a new look at the Wardrobe Pavilion.", metric: "look", need: 1, go: "hub" },
  { id: "ledge", icon: "🪨", name: "High Hopper", text: "Hop up the stepping stones east of the Arrival Terrace.", metric: "ledge", need: 1, go: "hub" },
  { id: "laps", icon: "🏃", name: "Fountain Laps", text: "Run 2 laps around the fountain.", metric: "lap", need: 2, go: "hub" },
];
export const SLOTS = 3;
export const challengeById = (id) => CHALLENGES.find((c) => c.id === id);
const pickFrom = (list, R) => list[Math.min(list.length - 1, Math.floor(R() * list.length))];

export const newChallenges = () => ({ active: [], done: [], total: 0 });
// Damaged or missing data becomes an empty board; unknown cards are dropped.
export function cleanChallenges(raw) {
  const out = newChallenges(); if (!raw || typeof raw !== "object" || Array.isArray(raw)) return out;
  const int = (v, hi) => (typeof v === "number" && isFinite(v) ? Math.max(0, Math.min(hi, Math.floor(v))) : 0);
  for (const a of Array.isArray(raw.active) ? raw.active.slice(0, 20) : []) {
    const c = a && challengeById(a.id); if (!c || out.active.length >= SLOTS || out.active.some((q) => q.id === c.id)) continue;
    out.active.push({ id: c.id, n: int(a.n, c.need - 1) });
  }
  for (const id of Array.isArray(raw.done) ? raw.done.slice(0, 100) : []) if (challengeById(id) && !out.done.includes(id) && !out.active.some((q) => q.id === id)) out.done.push(id);
  out.total = int(raw.total, 1e6); return out;
}
function draw(ch, R, avoid = null) {
  const free = () => CHALLENGES.filter((c) => c.id !== avoid && !ch.done.includes(c.id) && !ch.active.some((a) => a.id === c.id));
  let list = free(); if (!list.length) { ch.done = []; list = free(); } // the whole deck has been round: start it again
  return { id: pickFrom(list, R).id, n: 0 };
}
export function deal(ch, R = Math.random) { while (ch.active.length < SLOTS) ch.active.push(draw(ch, R)); return ch; }
// Swap one card for another. Always allowed, costs nothing.
export function swapCard(ch, id, R = Math.random) { const i = ch.active.findIndex((a) => a.id === id); if (i < 0) return false; ch.active[i] = draw(ch, R, id); return true; }
// Something happened in the game. Returns the cards it completed; each is replaced with a new one.
export function noteProgress(ch, metric, amount = 1, R = Math.random) {
  const finished = []; if (!(amount > 0) || !isFinite(amount)) return finished;
  for (let i = 0; i < ch.active.length; i++) {
    const a = ch.active[i], c = challengeById(a.id); if (!c || c.metric !== metric) continue;
    a.n = Math.min(c.need, a.n + amount);
    if (a.n >= c.need) { ch.total++; ch.done.push(c.id); finished.push({ card: c, number: ch.total }); ch.active[i] = null; }
  }
  if (finished.length) { ch.active = ch.active.filter(Boolean); const last = finished[finished.length - 1].card.id; while (ch.active.length < SLOTS) ch.active.push(draw(ch, R, last)); }
  return finished;
}
