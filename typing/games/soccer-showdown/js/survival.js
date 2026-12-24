// Survival rules. One rival after another, each round harder. Three lives. No drawing here, so it can be tested on its own.
import { IDS, STARS } from './roster.js'; import { PLACES, PLACE_IDS } from './stadiums.js'; import { Match } from './sim.js';
export const LIVES = 3, HEAL = 5, SECS = 60, KEEP = 5;
// what can happen in a round. s = starting score, e = starting power meters, up = a tougher rival
export const TWISTS = {
  none: { name: '', tip: 'A normal match.' }, big: { name: 'Big match', tip: 'A tougher rival who starts with a full power meter.', e: [0, 100], up: 1 },
  rain: { name: 'Rain', tip: 'The ball slides on the wet grass.', w: 'rain' }, snow: { name: 'Snow', tip: 'It is slippery. Start your turns early.', w: 'snow' }, wind: { name: 'Wind', tip: 'High balls blow around. Keep it low.', w: 'wind' },
  behind: { name: 'Comeback', tip: 'You start one goal behind.', s: [0, 1] }, ahead: { name: 'Hold on', tip: 'You start one goal ahead, but the rival is tougher.', s: [1, 0], up: 1 }, quick: { name: 'Short match', tip: 'Only 30 seconds. Attack right away.', secs: 30 },
  armed: { name: 'Power trouble', tip: 'Your rival starts with a full power meter. Be ready to guard.', e: [0, 100] }, party: { name: 'Power party', tip: 'You both start with a full power meter.', e: [100, 100] },
};
const mix = (a, b) => { let h = Math.imul(a ^ 0x9E3779B9, 0x85EBCA6B) ^ Math.imul(b + 0x7F4A7C15 | 0, 0xC2B2AE35); h = Math.imul(h ^ h >>> 15, 0x2C1B3C6D); h = Math.imul(h ^ h >>> 12, 0x297A2D39); return (h ^ h >>> 15) >>> 0; };
const shuffle = (list, seed) => { const l = [...list]; for (let i = l.length - 1; i > 0; i--) { const j = mix(seed, i) % (i + 1); [l[i], l[j]] = [l[j], l[i]]; } return l; };
export const levelAt = n => n <= 4 ? 0 : n <= 9 ? 1 : n <= 15 ? 2 : n <= 22 ? 3 : 4;
// Everything about round n (1, 2, 3...). The same run always gives the same rounds. A new stadium every five rounds.
export function round(run, n = run.round) { const foes = shuffle(IDS.filter(i => i !== run.star), run.seed), foe = foes[(n - 1) % foes.length], stage = Math.floor((n - 1) / 5), place = shuffle(PLACE_IDS, run.seed + 77)[stage % PLACE_IDS.length]; let k = 'none';
  if (n % 5 === 0) k = 'big'; else if (n > 2) { const all = ['rain', 'behind', 'quick', 'armed', 'wind', 'ahead', 'snow', 'party'], l = PLACES[place].indoor ? all.filter(t => !TWISTS[t].w) : all; k = shuffle(l, run.seed + 5 + stage * 31)[(n - 1) % 5]; }
  const T = TWISTS[k]; return { n, foe, place, twist: k, ...T, level: Math.min(4, levelAt(n) + (T.up || 0)), secs: T.secs || SECS, weather: T.w || 'clear', s: T.s || [0, 0], e: T.e || [0, 0] }; }
export const newRun = ({ star, nat = false, seed = 1, n = 1 }) => ({ star, nat: !!nat, seed, n, round: 1, lives: LIVES, score: 0, wins: 0, row: 0, top: 0, over: false, at: null });
// the points for winning a round
export const points = (n, [a, b]) => 100 + 20 * n + 25 * Math.min(4, a - b) + (b === 0 ? 50 : 0);
// A match is over. A win moves you up. A loss costs a life, and you try the same round again.
export function record(old, score) { if (old.over) throw new Error('this run is over'); if (score[0] === score[1]) throw new Error('a round needs a winner'); const r = { ...old, at: null }, won = score[0] > score[1]; let pts = 0, life = false; if (won) { pts = points(r.round, score); r.score += pts; r.wins++; r.row++; r.top = Math.max(r.top, r.row); if (r.round % HEAL === 0 && r.lives < LIVES) { r.lives++; life = true; } r.round++; } else { r.row = 0; r.lives--; r.over = r.lives <= 0; } return { run: r, won, pts, life }; }
export function addBest(best, r) { const l = [...best, { score: r.score, wins: r.wins, top: r.top, star: r.star }].filter(b => b.score > 0).sort((a, b) => b.score - a.score || b.wins - a.wins).slice(0, KEEP); return l; }
// Remember a match that is not finished, so leaving and coming back never helps or hurts.
export const mark = (r, m) => { r.at = { s: [...m.score], c: Math.max(0, Math.round(m.clock * 100) / 100), o: m.over, e: m.p.map(p => Math.round(p.armed ? 100 : p.energy)) }; };
export function match(r, { powers = [], seed = 1 } = {}) { const R = round(r), a = r.at, m = new Match({ stars: [r.star, R.foe], secs: R.secs, power: true, powers, weather: R.weather, golden: true, must: true, seed }); m.score = [...(a ? a.s : R.s)]; m.p.forEach((p, i) => { p.energy = a ? a.e[i] : R.e[i]; }); if (a) { m.clock = a.c; m.over = a.o; if (m.score[0] !== m.score[1] && (m.over || m.clock <= 0)) m.finish(); } return m; }
const int = (v, lo, hi) => Number.isInteger(v) && v >= lo && v <= hi;
// Saved runs may be old or damaged. Anything odd is dropped.
export const validRun = r => !!r && typeof r === 'object' && !!STARS[r.star] && typeof r.nat === 'boolean' && int(r.seed, 0, 2 ** 32) && int(r.n, 1, 1e6) && int(r.round, 1, 1e5) && int(r.lives, 0, LIVES) && int(r.score, 0, 1e9) && int(r.wins, 0, 1e5) && r.wins === r.round - 1 && int(r.row, 0, r.wins) && int(r.top, r.row, r.wins) && r.over === (r.lives === 0) && (r.at === null || (!!r.at && !r.over && Array.isArray(r.at.s) && r.at.s.length === 2 && r.at.s.every(v => int(v, 0, 999)) && r.at.c >= 0 && r.at.c <= 90 && typeof r.at.o === 'boolean' && Array.isArray(r.at.e) && r.at.e.length === 2 && r.at.e.every(v => int(v, 0, 100))));
export const validBest = l => Array.isArray(l) ? l.filter(b => b && STARS[b.star] && int(b.score, 1, 1e9) && int(b.wins, 1, 1e5) && int(b.top, 1, b.wins)).sort((a, b) => b.score - a.score).slice(0, KEEP).map(({ score, wins, top, star }) => ({ score, wins, top, star })) : [];
