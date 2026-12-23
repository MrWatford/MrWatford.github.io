// Small seeded random generator: the same seed always replays the same match.
export function makeRng(seed) {
  let s = (seed >>> 0) || 1;
  const next = () => { s = (s + 0x6D2B79F5) >>> 0; let t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  return {
    next, range: (a, b) => a + next() * (b - a), int: (a, b) => a + Math.floor(next() * (b - a + 1)),
    pick: a => a[Math.floor(next() * a.length)], chance: p => next() < p,
    shuffle(a) { const r = a.slice(); for (let i = r.length - 1; i > 0; i--) { const j = Math.floor(next() * (i + 1)); [r[i], r[j]] = [r[j], r[i]]; } return r; }
  };
}
export const hash = (...n) => { let h = 2166136261; for (const v of n) { h ^= v | 0; h = Math.imul(h, 16777619); h ^= h >>> 13; } return ((h >>> 0) % 10007) / 10007; };
