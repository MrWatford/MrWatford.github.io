// Roblux — Crownvale Expedition rules (pure JS, no 3D, so Node tests can run them): the mirror puzzle, the water
// puzzle, the gate riddles, and the quest itself. Progress is saved in the profile's event ledger (like Wildshore),
// so nothing can be paid twice. Each finished expedition can be started again with freshly mixed puzzles.
import { ECONOMY } from "../config.js";

export function rng(seed) { let s = (seed * 2654435761) >>> 0 || 1; const f = () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296); f(); f(); return f; }
const pick = (R, n) => Math.floor(R() * n);

// ---------- 1. Sunstone Ruins: turn mirrors to send a sunbeam to the crystal ----------
export const GRID = 5;
// mirror 0 looks like "/" from above, 1 looks like "\" (x to the right, z down the page)
export const bounce = (m, [dx, dz]) => (m === 0 ? [-dz, -dx] : [dz, dx]);
export function traceBeam(p) {
  let x = -1, z = p.row, d = [1, 0]; const path = [[x, z]], hits = [];
  for (let n = 0; n < 80; n++) {
    x += d[0]; z += d[1]; path.push([x, z]);
    if (x < 0 || z < 0 || x >= GRID || z >= GRID) return { path, hits, lit: false };
    if (x === p.target[0] && z === p.target[1]) return { path, hits, lit: true };
    const m = p.mirrors.find((q) => q.x === x && q.z === z); if (m) { hits.push(m); d = bounce(m.dir, d); }
  }
  return { path, hits, lit: false };
}
export function makeSunPuzzle(seed) {
  const R = rng(seed + 11);
  for (let tries = 0; tries < 4000; tries++) {
    const p = { row: pick(R, GRID), mirrors: [], target: [-9, -9] }, used = new Set();
    while (p.mirrors.length < 5) { const x = pick(R, GRID), z = pick(R, GRID), k = x + "," + z; if (used.has(k)) continue; used.add(k); p.mirrors.push({ x, z, dir: pick(R, 2) }); }
    const t = traceBeam(p); if (new Set(t.hits).size < 4) continue;
    // the crystal goes on a free square the beam only reaches after its fourth mirror
    const seen = new Set(); let count = 0; const spots = [];
    for (const [x, z] of t.path) { const m = p.mirrors.find((q) => q.x === x && q.z === z); if (m) { if (!seen.has(m)) { seen.add(m); count++; } } else if (x >= 0 && z >= 0 && x < GRID && z < GRID) { if (count >= 4) spots.push([x, z]); else used.add(x + "," + z); } }
    const good = spots.filter(([x, z]) => !used.has(x + "," + z)); if (!good.length) continue;
    p.target = good[pick(R, good.length)]; const solution = p.mirrors.map((m) => m.dir);
    for (let k = 0; k < 40; k++) { p.mirrors.forEach((m) => (m.dir = pick(R, 2))); if (sunTurnsLeft(p) >= 2) return Object.assign(p, { solution }); }
  }
  throw new Error("no sun puzzle for seed " + seed);
}
// fewest turns that light the crystal from here (checks every arrangement; 99 = impossible)
export function sunTurnsLeft(p) {
  const now = p.mirrors.map((m) => m.dir); let best = 99;
  for (let b = 0; b < 1 << now.length; b++) { const q = { row: p.row, target: p.target, mirrors: p.mirrors.map((m, i) => ({ x: m.x, z: m.z, dir: (b >> i) & 1 })) }; if (traceBeam(q).lit) best = Math.min(best, now.filter((d, i) => d !== ((b >> i) & 1)).length); }
  return best;
}
export function turnMirror(p, i) { p.mirrors[i].dir ^= 1; return traceBeam(p).lit; }

// ---------- 2. Riverway Ruins: four wheels, four channels, each wheel changes two or three channels ----------
export function makeWaterPuzzle(seed) {
  const R = rng(seed + 47);
  for (let tries = 0; tries < 500; tries++) {
    const wheels = [0, 1, 2, 3].map((i) => { const s = new Set([i]); while (s.size < 2 + pick(R, 2)) s.add(pick(R, 4)); return [...s].sort(); });
    const p = { wheels, flow: [true, true, true, true] }; for (let i = 0; i < 4; i++) if (R() < 0.6) turnWheel(p, i);
    const n = wheelsLeft(p); if (n >= 2 && n < 9) return p;
  }
  throw new Error("no water puzzle for seed " + seed);
}
export const waterSolved = (p) => p.flow.every(Boolean);
export function turnWheel(p, i) { for (const c of p.wheels[i]) p.flow[c] = !p.flow[c]; return waterSolved(p); }
export function wheelsLeft(p) { let best = 9; for (let b = 0; b < 16; b++) { const q = { wheels: p.wheels, flow: p.flow.slice() }; let n = 0; for (let i = 0; i < 4; i++) if ((b >> i) & 1) { turnWheel(q, i); n++; } if (waterSolved(q)) best = Math.min(best, n); } return best; }

// ---------- 3. The gate: three pedestals, each with a riddle for one gem ----------
export const GEMS = { sun: { name: "Sun Gem", icon: "☀️", color: 0xffb93a }, river: { name: "River Gem", icon: "💧", color: 0x3aa8ff }, leaf: { name: "Leaf Gem", icon: "🍃", color: 0x4fd06a } };
export const RIDDLES = {
  sun: ["I climb without legs and set without a table. Wake with me.", "Every shadow points away from me.", "I am up all day, yet I never get tired."],
  river: ["I have a bed but never sleep, and a mouth but never eat.", "I run all day and never leave my path.", "I started small on a mountain and I am on my way to the sea."],
  leaf: ["I am born green, dressed in gold, and I fall without being hurt.", "I drink light and give shade.", "I wave all summer but never say hello."],
};
export function makeRiddles(seed) { const R = rng(seed + 83), ids = Object.keys(GEMS); for (let i = 2; i > 0; i--) { const j = pick(R, i + 1); [ids[i], ids[j]] = [ids[j], ids[i]]; } return ids.map((answer) => ({ answer, text: RIDDLES[answer][pick(R, RIDDLES[answer].length)] })); }
export const gateRight = (riddles, placed) => riddles.map((r, i) => placed[i] === r.answer);

// ---------- the quest ----------
export const BERRIES = ["b1", "b2", "b3", "b4", "b5"], BERRIES_NEEDED = 3;
export const CHESTS = ["village", "river", "sunwall", "falls", "treetop", "forest"];
export function crownQuest(state) {
  const E = ECONOMY.crownvale, key = (k) => "crownvale:" + k;
  const has = (k) => state.has(key(k)), put = (k, reward = {}, label = "Crownvale") => state.grant(key(k), reward, label);
  let run = 0; while (has(`r${run}:done`) && has(`r${run + 1}:start`)) run++;
  const r = (k) => `r${run}:${k}`;
  return {
    get run() { return run; }, get first() { return run === 0; },
    get started() { return has(r("met")); }, get berries() { return BERRIES.filter((b) => has(r("berry:" + b))).length; },
    get fed() { return has(r("fed")); }, get open() { return has(r("gate")); }, get done() { return has(r("done")); },
    gem: (id) => has(r("gem:" + id)), get gems() { return Object.keys(GEMS).filter((g) => has(r("gem:" + g))).length; },
    berryTaken: (id) => has(r("berry:" + id)), chestTaken: (id) => has("chest:" + id), get chests() { return CHESTS.filter((c) => has("chest:" + c)).length; },
    start() { return !!put(r("met")); },
    pickBerry(id) { return BERRIES.includes(id) && !this.fed && !!put(r("berry:" + id)); },
    feed() { if (this.berries < BERRIES_NEEDED || !put(r("fed"), run ? {} : E.friend, "A new friend")) return null; state.achieve("crownvale-friend"); return true; },
    // proof: the solved puzzle (sun / river); the leaf gem needs the Mossback to have let you across
    takeGem(id, proof) {
      if (!GEMS[id]) return null;
      if (id === "sun" && !(proof && traceBeam(proof).lit)) return null; if (id === "river" && !(proof && waterSolved(proof))) return null; if (id === "leaf" && !this.fed) return null;
      return put(r("gem:" + id), run ? E.gemAgain : E.gem, GEMS[id].name);
    },
    openGate(riddles, placed) { return this.gems === 3 && gateRight(riddles, placed).every(Boolean) && !!put(r("gate")); },
    treasure() { if (!this.open) return null; const p = put(r("done"), run ? E.treasureAgain : E.treasure, "Crown treasure"); if (p) state.achieve("crownvale-crown"); return p; },
    openChest(id) { if (!CHESTS.includes(id)) return null; const p = put("chest:" + id, E.chest, "Treasure chest"); if (p && this.chests === CHESTS.length) { put("chests:all", E.allChests, "Every chest found"); state.achieve("crownvale-chests"); } return p; },
    again() { if (!this.done || !put(`r${run + 1}:start`)) return false; run++; return true; },
  };
}
