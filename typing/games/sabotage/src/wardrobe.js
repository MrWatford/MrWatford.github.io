// Everything you can pick in the crew locker. Nothing here changes speed, size, sight or the chance of any role, and nothing is locked.
import { HATS } from './hats.js'; import { OUTFITS, PATTERNS } from './outfits.js'; import { BUDDIES, PLATES, MOVES } from './buddies.js';
export { HATS, OUTFITS, PATTERNS, BUDDIES, PLATES, MOVES };
export const HAIRS = ['Swept fringe', 'Long hair', 'Curls', 'Quiff', 'Bun or ponytail', 'Short crop'];
const has = (o, k) => k != null && Object.hasOwn(o, k), int = (v, n) => Number.isInteger(v) && v >= 0 && v < n;
export const PLAIN = { hat: null, outfit: null, pattern: null, buddy: null, plate: null, move: 'hop', skin: null, hair: null, tint: null };
/** Keep only choices that exist, so an old or damaged save can never break the drawing. */
export function tidy(w) { const q = w && typeof w === 'object' ? w : {}; return { hat: q.hat === 'none' || has(HATS, q.hat) ? q.hat : null, outfit: has(OUTFITS, q.outfit) ? q.outfit : null, pattern: has(PATTERNS, q.pattern) ? q.pattern : null, buddy: has(BUDDIES, q.buddy) ? q.buddy : null, plate: has(PLATES, q.plate) ? q.plate : null, move: has(MOVES, q.move) ? q.move : 'hop', skin: int(q.skin, 6) ? q.skin : null, hair: int(q.hair, 6) ? q.hair : null, tint: int(q.tint, 6) ? q.tint : null }; }
const mix = (a, b) => { let h = (a ^ Math.imul(b + 1, 0x9e3779b1)) >>> 0; h = Math.imul(h ^ (h >>> 15), 0x85ebca6b) >>> 0; h = Math.imul(h ^ (h >>> 13), 0xc2b2ae35) >>> 0; return (h ^ (h >>> 16)) >>> 0; };
const SOFT = Object.keys(OUTFITS).filter(k => OUTFITS[k][1].soft), HK = Object.keys(HATS), BK = Object.keys(BUDDIES), PK = Object.keys(PATTERNS);
/** Clothes for a computer character. They come only from the match seed and seat number, never from the role, and always leave the crew color showing. */
export function dress(seed, id) { const r = n => mix(seed, id * 16 + n), pick = (n, odds, l) => r(n) % 100 < odds ? l[r(n + 8) % l.length] : null; return { ...PLAIN, hat: pick(1, 45, HK), outfit: pick(2, 50, SOFT), pattern: pick(3, 30, PK), buddy: pick(4, 16, BK) }; }
export const COUNTS = { colors: 15, patterns: PK.length, hats: HK.length, outfits: Object.keys(OUTFITS).length, buddies: BK.length, plates: Object.keys(PLATES).length, moves: Object.keys(MOVES).length };
