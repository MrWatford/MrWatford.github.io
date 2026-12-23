// Roblux — Creator Lab rules (pure JS, no 3D, so Node tests can run them): the list of building parts, where they may
// go, undo / redo, level codes, the ready-made levels, and the player's saved levels.
// A level is only a short list of known parts on a grid. Codes and files can never carry scripts, links or pictures:
// anything that isn't a known part in a legal place is thrown away.
import { ECONOMY } from "../config.js";

export const GRID = { w: 24, h: 16, d: 40, cell: 2, up: 1 }; // squares are 2 m wide; each height step is 1 m
export const MAX_PARTS = 300, MAX_LEVELS = 8, MAX_CODE = 2000;
// c = the letter used in level codes (never change or reuse one). size = [wide, high, deep] in squares.
// floor = you can stand on top. one = only one per level. group sorts the parts tray.
export const PARTS = [
  { id: "start", c: "S", name: "Start", size: [1, 2, 1], one: true, group: "Goals" },
  { id: "finish", c: "F", name: "Finish", size: [1, 3, 1], one: true, group: "Goals" },
  { id: "check", c: "K", name: "Checkpoint", size: [1, 2, 1], group: "Goals" },
  { id: "star", c: "T", name: "Star", size: [1, 1, 1], group: "Goals" },
  { id: "stone", c: "A", name: "Stone block", size: [1, 1, 1], floor: true, group: "Platforms" },
  { id: "grass", c: "G", name: "Grass", size: [2, 1, 2], floor: true, group: "Platforms" },
  { id: "big", c: "B", name: "Big platform", size: [4, 1, 4], floor: true, group: "Platforms" },
  { id: "plank", c: "P", name: "Bridge", size: [1, 1, 3], floor: true, group: "Platforms" },
  { id: "ramp", c: "R", name: "Ramp", size: [1, 1, 2], floor: true, group: "Platforms" },
  { id: "tower", c: "W", name: "Tower", size: [1, 3, 1], floor: true, group: "Platforms" },
  { id: "slide", c: "L", name: "Sliding platform", size: [1, 1, 4], group: "Action" },
  { id: "lift", c: "U", name: "Lift", size: [1, 4, 1], group: "Action" },
  { id: "crumble", c: "C", name: "Crumbling tile", size: [1, 1, 1], floor: true, group: "Action" },
  { id: "blink", c: "I", name: "Blinking tile", size: [1, 1, 1], group: "Action" },
  { id: "bounce", c: "O", name: "Bounce pad", size: [1, 1, 1], group: "Action" },
  { id: "sweep", c: "X", name: "Spinning log", size: [3, 1, 3], group: "Action" },
  { id: "goo", c: "Z", name: "Goo", size: [1, 1, 1], group: "Action" },
  { id: "arrow", c: "V", name: "Arrow", size: [1, 1, 1], group: "Decor" },
  { id: "tree", c: "E", name: "Tree", size: [1, 3, 1], group: "Decor" },
  { id: "flowers", c: "Y", name: "Flowers", size: [1, 1, 1], group: "Decor" },
  { id: "lamp", c: "M", name: "Lamp", size: [1, 3, 1], group: "Decor" },
  { id: "crystal", c: "Q", name: "Crystal", size: [1, 2, 1], group: "Decor" },
  { id: "fence", c: "N", name: "Fence", size: [1, 1, 1], group: "Decor" },
];
const BY_ID = new Map(PARTS.map((p) => [p.id, p])), BY_C = new Map(PARTS.map((p) => [p.c, p]));
export const partById = (id) => BY_ID.get(id);
export const SKIES = ["day", "sunset", "night"];

// ---------- parts on the grid. A placed part is { t, x, y, z, r }: its lowest corner square and quarter turns.
export function footprint(t, r) { const [w, h, d] = BY_ID.get(t).size; return r & 1 ? { w: d, h, d: w } : { w, h, d }; }
export function inside(p) { const f = footprint(p.t, p.r); return p.x >= 0 && p.y >= 0 && p.z >= 0 && p.x + f.w <= GRID.w && p.y + f.h <= GRID.h && p.z + f.d <= GRID.d; }
export function overlaps(a, b) { const f = footprint(a.t, a.r), g = footprint(b.t, b.r); return a.x < b.x + g.w && b.x < a.x + f.w && a.y < b.y + g.h && b.y < a.y + f.h && a.z < b.z + g.d && b.z < a.z + f.d; }
const legal = (p) => !!p && BY_ID.has(p.t) && [p.x, p.y, p.z, p.r].every(Number.isInteger) && p.r >= 0 && p.r <= 3 && inside(p);
// { ok } or { ok: false, why }. Start and Finish move when you place them again, so their old spot never blocks them.
export function canPlace(parts, p) {
  if (!legal(p)) return { ok: false, why: "outside" };
  const one = BY_ID.get(p.t).one, rest = one ? parts.filter((q) => q.t !== p.t) : parts;
  if (rest.length >= MAX_PARTS) return { ok: false, why: "full" };
  return rest.some((q) => overlaps(p, q)) ? { ok: false, why: "taken" } : { ok: true };
}
export function placed(parts, p) { const rest = BY_ID.get(p.t).one ? parts.filter((q) => q.t !== p.t) : parts.slice(); rest.push({ t: p.t, x: p.x, y: p.y, z: p.z, r: p.r }); return rest; }
export function cleanParts(raw) { const out = []; for (const p of Array.isArray(raw) ? raw.slice(0, MAX_PARTS * 2) : []) if (canPlace(out, p).ok && !(BY_ID.get(p.t).one && out.some((q) => q.t === p.t))) out.push({ t: p.t, x: p.x, y: p.y, z: p.z, r: p.r }); return out; }
export function cleanName(n) { return typeof n === "string" ? n.replace(/[^A-Za-z0-9 ]/g, "").replace(/ +/g, " ").trim().slice(0, 24) || "My Level" : "My Level"; }
export function cleanLevel(raw) { return { name: cleanName(raw?.name), sky: SKIES.includes(raw?.sky) ? raw.sky : "day", parts: cleanParts(raw?.parts) }; }

// Is there something to stand on right under this part?
export function standsOn(parts, p) { const f = footprint(p.t, p.r); return parts.some((q) => { if (!BY_ID.get(q.t).floor) return false; const g = footprint(q.t, q.r); return q.y + g.h === p.y && p.x < q.x + g.w && q.x < p.x + f.w && p.z < q.z + g.d && q.z < p.z + f.d; }); }
// What still has to be fixed before the level can be played (plain sentences for the player).
export function problems(level) {
  const L = level.parts, s = L.find((p) => p.t === "start"), out = [];
  if (!s) out.push("Add a Start so players know where to begin."); else if (!standsOn(L, s)) out.push("Put a platform under the Start.");
  if (!L.some((p) => p.t === "finish")) out.push("Add a Finish to run to.");
  if (L.some((p) => p.t === "check" && !standsOn(L, p))) out.push("Put a platform under every Checkpoint.");
  return out;
}
// Big enough to count for rewards: at least 12 parts, with Start and Finish 8 or more squares apart.
export function isRealLevel(level) { const s = level.parts.find((p) => p.t === "start"), f = level.parts.find((p) => p.t === "finish"); return !!s && !!f && !problems(level).length && level.parts.length >= 12 && Math.abs(s.x - f.x) + Math.abs(s.z - f.z) >= 8; }

// ---------- undo / redo ----------
export class History {
  constructor(max = 80) { this.max = max; this.clear(); }
  clear() { this.back = []; this.fwd = []; }
  push(before) { this.back.push(before); if (this.back.length > this.max) this.back.shift(); this.fwd = []; }
  undo(now) { if (!this.back.length) return null; this.fwd.push(now); return this.back.pop(); }
  redo(now) { if (!this.fwd.length) return null; this.back.push(now); return this.fwd.pop(); }
}

// ---------- level codes: RL1-Name_Here-d-PARTS-check. Five characters per part: letter, x, y, z, turn. ----------
const A64 = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789";
function checksum(s) { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return (h >>> 0).toString(36).padStart(7, "0").slice(-5); }
export function encode(level) { const L = cleanLevel(level), body = `RL1-${L.name.replace(/ /g, "_")}-${L.sky[0]}-${L.parts.map((p) => BY_ID.get(p.t).c + A64[p.x] + A64[p.y] + A64[p.z] + p.r).join("")}`; return body + "-" + checksum(body); }
export function decode(text) {
  if (typeof text !== "string") throw new Error("That isn't a level code.");
  const code = text.replace(/\s+/g, ""); if (code.length > MAX_CODE) throw new Error("That is too long to be a level code.");
  const m = /^RL1-([A-Za-z0-9_]{1,24})-([dsn])-([A-Za-z0-9]*)-([0-9a-z]{5})$/.exec(code); if (!m) throw new Error("That isn't a Creator Lab level code. Codes start with RL1.");
  if (checksum(code.slice(0, -6)) !== m[4] || m[3].length % 5) throw new Error("Part of the code is missing or changed. Copy the whole code and try again.");
  const parts = []; for (let i = 0; i < m[3].length; i += 5) { const s = m[3].slice(i, i + 5), d = BY_C.get(s[0]); parts.push({ t: d && d.id, x: A64.indexOf(s[1]), y: A64.indexOf(s[2]), z: A64.indexOf(s[3]), r: Number(s[4]) }); }
  const L = cleanLevel({ name: m[1].replace(/_/g, " "), sky: SKIES.find((k) => k[0] === m[2]), parts }); if (L.parts.length !== parts.length) throw new Error("That code has parts this game doesn't know."); return L;
}

// ---------- ready-made levels (you start at the high z end and head toward z = 0) ----------
const P = (t, x, y, z, r = 0) => ({ t, x, y, z, r });
const goo = (z, stone) => [10, 11, 12].map((x) => P(x === stone ? "stone" : "goo", x, 0, z));
export const STARTERS = [
  { id: "first-hops", tag: "Easy", level: { name: "First Hops", sky: "day", parts: [
    P("big", 10, 0, 35), P("start", 11, 1, 37), P("arrow", 11, 1, 35), P("tree", 13, 1, 35), P("flowers", 10, 1, 36), P("grass", 11, 0, 32), P("stone", 11, 0, 30), P("stone", 11, 1, 28), P("stone", 11, 2, 26), P("star", 11, 3, 26),
    P("plank", 11, 2, 23), P("grass", 11, 2, 21), P("check", 12, 3, 21), P("ramp", 11, 3, 19), P("big", 10, 3, 15), P("lamp", 10, 4, 18), P("lamp", 13, 4, 18), P("arrow", 11, 4, 17), P("bounce", 11, 4, 15), P("big", 10, 7, 10), P("star", 11, 8, 12), P("finish", 11, 8, 10), P("tree", 13, 8, 10), P("tree", 10, 8, 10)] } },
  { id: "moving-garden", tag: "Medium", level: { name: "Moving Garden", sky: "sunset", parts: [
    P("big", 10, 0, 35), P("start", 11, 1, 37), P("tree", 10, 1, 35), P("tree", 13, 1, 35), P("slide", 11, 0, 31), P("grass", 11, 0, 28), P("flowers", 12, 1, 28), P("crumble", 11, 0, 26), P("crumble", 11, 0, 24), P("star", 11, 1, 24), P("crumble", 11, 0, 22),
    P("grass", 11, 0, 19), P("check", 12, 1, 19), P("blink", 11, 0, 17), P("blink", 11, 0, 15), P("blink", 11, 0, 13), P("grass", 11, 0, 10), P("check", 12, 1, 10), P("lift", 11, 0, 8), P("big", 10, 3, 4), P("lamp", 10, 4, 7), P("lamp", 13, 4, 7), P("star", 13, 4, 4), P("finish", 11, 4, 4)] } },
  { id: "goo-canyon", tag: "Hard", level: { name: "Goo Canyon", sky: "night", parts: [
    P("big", 10, 0, 35), P("start", 11, 1, 37), P("crystal", 10, 1, 38), P("crystal", 13, 1, 38), ...goo(34), ...goo(33, 11), ...goo(32), ...goo(31, 12), ...goo(30), ...goo(29, 10), ...goo(28), P("big", 10, 0, 24), P("sweep", 10, 1, 24), P("check", 10, 1, 27), P("stone", 11, 1, 22), P("stone", 12, 2, 20), P("star", 12, 3, 20),
    P("stone", 11, 3, 18), P("tower", 11, 2, 16), P("plank", 11, 4, 12), P("crumble", 11, 4, 10), P("stone", 11, 4, 8), P("star", 11, 5, 8), P("slide", 11, 4, 3), P("grass", 11, 4, 0), P("finish", 11, 5, 0), P("lamp", 12, 5, 0)] } },
];
export function blankLevel(name = "My Level") { return cleanLevel({ name, sky: "day", parts: [P("big", 10, 0, 34), P("start", 11, 1, 36), P("grass", 11, 0, 30), P("finish", 11, 1, 30)] }); }

// ---------- saved levels: profile.creator = { levels: [{ id, code, best }], last } ----------
export function cleanCreator(raw) {
  const levels = [], seen = new Set();
  for (const e of Array.isArray(raw?.levels) ? raw.levels.slice(0, 40) : []) { if (levels.length >= MAX_LEVELS || !e || !/^lv-[a-z0-9]{3,12}$/.test(e.id) || seen.has(e.id)) continue; try { const code = encode(decode(e.code)); seen.add(e.id); levels.push({ id: e.id, code, best: typeof e.best === "number" && e.best > 0 && e.best < 36000 ? e.best : null }); } catch (x) { /* damaged level: skip it, keep the others */ } }
  return { levels, last: typeof raw?.last === "string" && (seen.has(raw.last) || STARTERS.some((s) => s.id === raw.last)) ? raw.last : null };
}
export function workshop(state) {
  const C = state.p.creator || (state.p.creator = { levels: [], last: null }), E = ECONOMY.creator, save = (w) => state.hooks.save && state.hooks.save(w), find = (id) => C.levels.find((e) => e.id === id);
  return {
    get levels() { return C.levels; }, get last() { return C.last; }, get full() { return C.levels.length >= MAX_LEVELS; }, find,
    remember(id) { C.last = id; save(); },
    open(id) { const e = find(id); return e ? decode(e.code) : null; },
    add(level) { if (this.full) return null; let id; do id = "lv-" + Math.random().toString(36).slice(2, 8).padEnd(4, "0"); while (find(id)); C.levels.push({ id, code: encode(level), best: null }); C.last = id; save("now"); return id; },
    // autosave: changing the parts clears the best time, because it is a different run now
    store(id, level) { const e = find(id); if (!e) return false; const code = encode(level); if (code === e.code) return true; if (code.split("-")[3] !== e.code.split("-")[3]) e.best = null; e.code = code; save(); return true; },
    remove(id) { const i = C.levels.findIndex((e) => e.id === id); if (i < 0) return false; C.levels.splice(i, 1); if (C.last === id) C.last = null; save("now"); return true; },
    starterDone: (id) => state.has("creator:starter:" + id),
    finishStarter(id) { if (!STARTERS.some((s) => s.id === id)) return null; const r = state.grant("creator:starter:" + id, E.starter, "Ready-made level"); if (STARTERS.every((s) => state.has("creator:starter:" + s.id))) state.achieve("creator-starters"); state.note("creator"); return r; },
    // Finishing your own level pays once for the first and once for the third different level, never per run.
    finishOwn(id, time) {
      const e = find(id); if (!e || !(time > 0)) return null; const L = decode(e.code), out = { best: e.best == null || time < e.best, real: isRealLevel(L), reward: null }; if (out.best) e.best = Math.round(time * 100) / 100;
      if (out.real) { state.grant("creator:own:" + id, {}, ""); out.reward = state.grant("creator:own-first", E.ownFirst, "Your first level"); state.achieve("creator-builder"); if (state.p.events.filter((k) => /^creator:own:lv-/.test(k)).length >= 3) { out.reward = state.grant("creator:own-three", E.ownThree, "Three levels built") || out.reward; state.achieve("creator-architect"); } }
      state.note("creator"); save("now"); return out;
    },
  };
}
