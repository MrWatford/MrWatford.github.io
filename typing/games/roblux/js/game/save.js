// Roblux — save data: schema, defaults, validation, migrations, storage (IndexedDB with a localStorage
// fallback), and human-readable export/import. Pure data logic is DOM-free so tests can run it in Node.
// Saves live only in this browser on this device. Export is the backup.
import { DEFAULT_LOOK, FREE_ITEMS, ITEMS, sanitizeLook } from "../avatar/catalog.js";
import { DECOR, MAX_COPIES, STARTER_LAYOUT, starterCounts } from "../home/decor-data.js";
import { cleanLayout } from "../home/placement.js";
import { GARAGE, GARAGE_FREE, DEFAULT_GARAGE, sanitizeGarage } from "../race/garage-data.js";

import { cleanCreator } from "../creator/rules.js";
import { newChallenges, cleanChallenges } from "./challenges.js";
import { cleanErrands } from "../hub/errands.js";
import { cleanVisitStamps } from "../../wonderworks/visitor-passport.js";

export const SCHEMA_VERSION = 5;
export const MAX_IMPORT_BYTES = 256 * 1024;
export const SLOTS = ["slot1", "slot2", "slot3"];
const KNOWN_ITEMS = new Set(ITEMS.map((i) => i.id));
const NICK_RE = /^[A-Za-z0-9 _-]{2,16}$/;

export function newProfile(nickname, look, now = Date.now()) {
  return {
    schemaVersion: SCHEMA_VERSION,
    meta: { created: now, updated: now, playTime: 0, gameVersion: "" },
    profileId: "p-" + Math.random().toString(36).slice(2, 10),
    nickname: cleanNick(nickname) || "Explorer",
    look: sanitizeLook(look || DEFAULT_LOOK, FREE_ITEMS),
    wallet: { tokens: 40 },
    xp: { total: 0 },
    inventory: { owned: FREE_ITEMS.slice(), decor: starterCounts() },
    world: { last: "hub", spawn: "arrival" },
    progress: { tutorial: "pending", hubShards: [], errands: [], visited: [], discovered: ["arrival"], parkour: {}, races: {}, cove: { jobs: { parcel: 0, park: 0, cafe: 0 }, shells: [], quests: [] } },
    achievements: {},
    events: [],
    home: { layout: STARTER_LAYOUT.map((e) => Object.assign({}, e)), edited: false },
    garage: { sel: Object.assign({}, DEFAULT_GARAGE), owned: GARAGE_FREE.slice() },
    creator: { levels: [], last: null },
    challenges: newChallenges(),
  };
}
export function cleanNick(n) { if (typeof n !== "string") return ""; const t = n.replace(/[^A-Za-z0-9 _-]/g, "").trim().slice(0, 16); return NICK_RE.test(t) ? t : ""; }

const ADJ = ["Sunny", "Swift", "Brave", "Clever", "Cosmic", "Lucky", "Mighty", "Happy", "Bright", "Breezy", "Nimble", "Jolly"];
const NOUN = ["Comet", "Otter", "Falcon", "Maple", "Pixel", "Panda", "Rocket", "Harbor", "Pebble", "Lark", "Sprout", "Badger"];
export function randomNick() { return ADJ[(Math.random() * ADJ.length) | 0] + NOUN[(Math.random() * NOUN.length) | 0] + ((Math.random() * 90 + 10) | 0); }

// ----- migrations: each step upgrades one version. Never drop data silently.
const MIGRATIONS = {
  // v1 (early test builds) kept tutorialDone as a boolean and tokens at the top level.
  1: (p) => {
    p.progress = p.progress || {};
    p.progress.tutorial = p.progress.tutorialDone ? "done" : (p.progress.tutorialSkipped ? "skipped" : "pending"); delete p.progress.tutorialDone; delete p.progress.tutorialSkipped;
    if (typeof p.tokens === "number") { p.wallet = { tokens: p.tokens }; delete p.tokens; }
    p.schemaVersion = 2; return p;
  },
  // v2 stored decor as a plain list and had no starter furniture: switch to counts and give the starter room.
  2: (p) => {
    p.inventory = p.inventory || {}; const old = Array.isArray(p.inventory.decor) ? p.inventory.decor : [];
    const counts = starterCounts(); for (const id of old) counts[id] = Math.max(counts[id] || 0, 1);
    p.inventory.decor = counts;
    p.home = p.home || {}; if (!Array.isArray(p.home.layout) || !p.home.layout.length) p.home.layout = STARTER_LAYOUT.map((e) => Object.assign({}, e));
    p.home.edited = false; p.schemaVersion = 3; return p;
  },
  // v3 had no racing: add the garage and empty race records
  3: (p) => { p.garage = { sel: Object.assign({}, DEFAULT_GARAGE), owned: GARAGE_FREE.slice() }; p.progress = p.progress || {}; p.progress.races = {}; p.schemaVersion = 4; return p; },
  4: (p) => { p.progress = p.progress || {}; p.progress.cove = { jobs: { parcel: 0, park: 0, cafe: 0 }, shells: [], quests: [] }; p.schemaVersion = 5; return p; },
};
export function migrate(p) {
  if (!p || typeof p !== "object") throw new Error("Save is not an object");
  let v = Number(p.schemaVersion) || 1;
  if (v > SCHEMA_VERSION) throw new Error("This save was made by a newer version of the game.");
  // a damaged section becomes empty instead of making the whole save unreadable
  for (const k of ["progress", "inventory", "home", "garage", "wallet", "xp", "world", "achievements", "meta"]) if (p[k] != null && (typeof p[k] !== "object" || Array.isArray(p[k]))) p[k] = {};
  while (v < SCHEMA_VERSION) { const f = MIGRATIONS[v]; if (!f) throw new Error("No migration from version " + v); p = f(p); v = p.schemaVersion; }
  return p;
}

// ----- validation: returns a clean, bounded copy (throws only if unusable).
const num = (v, lo, hi, d) => (typeof v === "number" && isFinite(v) ? Math.min(hi, Math.max(lo, v)) : d);
const strArr = (a, max = 500, ok = () => true) => (Array.isArray(a) ? [...new Set(a.filter((x) => typeof x === "string" && x.length < 80 && ok(x)))].slice(0, max) : []);
export function validate(raw) {
  const p = migrate(JSON.parse(JSON.stringify(raw)));
  const d = newProfile("Explorer");
  const out = d;
  out.meta = { created: num(p.meta?.created, 0, 4e12, Date.now()), updated: num(p.meta?.updated, 0, 4e12, Date.now()), playTime: num(p.meta?.playTime, 0, 1e9, 0), gameVersion: String(p.meta?.gameVersion || "").slice(0, 20) };
  out.profileId = typeof p.profileId === "string" && /^p-[a-z0-9]{4,12}$/.test(p.profileId) ? p.profileId : d.profileId;
  out.nickname = cleanNick(p.nickname) || "Explorer";
  const owned = strArr(p.inventory?.owned, 500, (x) => KNOWN_ITEMS.has(x)); for (const f of FREE_ITEMS) if (!owned.includes(f)) owned.push(f);
  const counts = starterCounts(), rawC = p.inventory?.decor && typeof p.inventory.decor === "object" && !Array.isArray(p.inventory.decor) ? p.inventory.decor : {};
  for (const d of DECOR) { const n = Math.floor(num(rawC[d.id], 0, MAX_COPIES, 0)); if (n > (counts[d.id] || 0)) counts[d.id] = n; }
  out.inventory = { owned, decor: counts };
  out.look = sanitizeLook(p.look, owned);
  out.wallet = { tokens: Math.floor(num(p.wallet?.tokens, 0, 999999, 0)) };
  out.xp = { total: Math.floor(num(p.xp?.total, 0, 1e8, 0)) };
  out.world = { last: typeof p.world?.last === "string" ? p.world.last.slice(0, 40) : "hub", spawn: typeof p.world?.spawn === "string" ? p.world.spawn.slice(0, 40) : "arrival" };
  const pr = p.progress || {};
  out.progress = { tutorial: ["pending", "done", "skipped"].includes(pr.tutorial) ? pr.tutorial : "pending", hubShards: strArr(pr.hubShards, 50), visited: strArr(pr.visited, 50), discovered: strArr(pr.discovered, 50), parkour: {} };
  if (!out.progress.discovered.includes("arrival")) out.progress.discovered.push("arrival");
  for (const [k, v] of Object.entries(pr.parkour || {})) {
    if (!/^[a-z0-9-]{2,40}$/.test(k) || !v || typeof v !== "object") continue;
    out.progress.parkour[k] = { best: v.best == null ? null : num(v.best, 1, 36000, null), runs: Math.floor(num(v.runs, 0, 1e7, 0)), finishes: Math.floor(num(v.finishes, 0, 1e7, 0)), medallions: strArr(v.medallions, 20), pbClaims: Math.floor(num(v.pbClaims, 0, 100, 0)), bestMedal: ["none", "bronze", "silver", "gold"].includes(v.bestMedal) ? v.bestMedal : "none", checkpoint: Math.floor(num(v.checkpoint, 0, 100, 0)) };
  }
  out.achievements = {}; for (const [k, v] of Object.entries(p.achievements || {})) if (/^[a-z0-9-]{2,40}$/.test(k)) out.achievements[k] = num(v, 0, 4e12, 0);
  out.events = strArr(p.events, 5000);
  const known = new Set(GARAGE.map((g) => g.id)), gOwned = strArr(p.garage?.owned, 100, (x) => known.has(x)); for (const f of GARAGE_FREE) if (!gOwned.includes(f)) gOwned.push(f);
  out.garage = { sel: sanitizeGarage(p.garage?.sel, gOwned), owned: gOwned };
  out.progress.races = {};
  for (const [k, v] of Object.entries(pr.races || {})) {
    if (!/^[a-z0-9-]{2,30}$/.test(k) || !v || typeof v !== "object") continue;
    out.progress.races[k] = { finishes: Math.floor(num(v.finishes, 0, 1e6, 0)), wins: Math.floor(num(v.wins, 0, 1e6, 0)), bestPlace: Math.floor(num(v.bestPlace, 0, 9, 0)), bestLap: v.bestLap == null ? null : num(v.bestLap, 1, 3600, null), trialBest: v.trialBest == null ? null : num(v.trialBest, 1, 36000, null), trialMedal: ["none", "bronze", "silver", "gold"].includes(v.trialMedal) ? v.trialMedal : "none", pbClaims: Math.floor(num(v.pbClaims, 0, 100, 0)) };
  }
  if(pr.wonderworks!=null)out.progress.wonderworks={stamps:cleanVisitStamps(pr.wonderworks?.stamps)};
  const cv = pr.cove || {}, cj = cv.jobs || {};
  out.progress.cove = { jobs: { parcel: Math.floor(num(cj.parcel, 0, 1e6, 0)), park: Math.floor(num(cj.park, 0, 1e6, 0)), cafe: Math.floor(num(cj.cafe, 0, 1e6, 0)) }, shells: strArr(cv.shells, 20), quests: strArr(cv.quests, 20) };
  out.progress.errands = cleanErrands(pr.errands);
  out.challenges = cleanChallenges(p.challenges);
  out.creator = cleanCreator(p.creator);
  out.home = { layout: cleanLayout(Array.isArray(p.home?.layout) ? p.home.layout.slice(0, 200) : [], counts), edited: !!p.home?.edited };
  return out;
}

export function exportText(profile) { return JSON.stringify({ game: "roblux-save", exported: new Date().toISOString(), profile }, null, 2); }
export function importText(text) {
  if (typeof text !== "string") throw new Error("Not a text file.");
  if (text.length > MAX_IMPORT_BYTES) throw new Error("That file is too big to be a save.");
  let obj; try { obj = JSON.parse(text); } catch (e) { throw new Error("That file is not a valid save (could not read it)."); }
  if (!obj || obj.game !== "roblux-save" || !obj.profile) throw new Error("That file is not a save from this game.");
  return validate(obj.profile);
}

// ----- storage (browser). IndexedDB first; localStorage copy as fallback/backup.
export class SaveStore {
  constructor(prefix) { this.prefix = prefix; this.db = null; this.mode = "memory"; this.mem = {}; }
  async open() {
    try {
      this.db = await new Promise((res, rej) => { const r = indexedDB.open(this.prefix, 1); r.onupgradeneeded = () => { r.result.createObjectStore("profiles"); }; r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error); setTimeout(() => rej(new Error("timeout")), 4000); });
      this.mode = "indexeddb";
    } catch (e) { this.db = null; this.mode = this._lsOk() ? "localstorage" : "memory"; }
    return this.mode;
  }
  _lsOk() { try { localStorage.setItem(this.prefix + "-t", "1"); localStorage.removeItem(this.prefix + "-t"); return true; } catch (e) { return false; } }
  _tx(mode, fn) { return new Promise((res, rej) => { const tx = this.db.transaction("profiles", mode), st = tx.objectStore("profiles"); const r = fn(st); tx.oncomplete = () => res(r && r.result); tx.onerror = () => rej(tx.error); tx.onabort = () => rej(tx.error); }); }
  async load(slot) {
    let raw = null;
    if (this.db) { try { raw = await this._tx("readonly", (st) => st.get(slot)); } catch (e) { raw = null; } }
    if (!raw) { try { const s = localStorage.getItem(`${this.prefix}-${slot}`); if (s) raw = JSON.parse(s); } catch (e) { raw = null; } }
    if (!raw && this.mem[slot]) raw = this.mem[slot];
    if (!raw) return { profile: null };
    try { return { profile: validate(raw) }; }
    catch (e) { return { profile: null, error: e.message, corrupt: true, raw }; }
  }
  async save(slot, profile) {
    const copy = JSON.parse(JSON.stringify(profile)); this.mem[slot] = copy;
    let ok = false;
    if (this.db) { try { await this._tx("readwrite", (st) => st.put(copy, slot)); ok = true; } catch (e) { ok = false; } }
    try { localStorage.setItem(`${this.prefix}-${slot}`, JSON.stringify(copy)); ok = true; } catch (e) { /* storage full or blocked */ }
    return ok;
  }
  async backup(slot, profile) { try { localStorage.setItem(`${this.prefix}-${slot}-backup`, JSON.stringify(profile)); } catch (e) { /* ignore */ } }
  async loadBackup(slot) { try { const s = localStorage.getItem(`${this.prefix}-${slot}-backup`); return s ? validate(JSON.parse(s)) : null; } catch (e) { return null; } }
  async remove(slot) {
    if (this.db) { try { await this._tx("readwrite", (st) => st.delete(slot)); } catch (e) { /* ignore */ } }
    try { localStorage.removeItem(`${this.prefix}-${slot}`); } catch (e) { /* ignore */ }
    delete this.mem[slot];
  }
}

// ----- settings (small, localStorage)
export const DEFAULT_KEYS = { jump: "Space", run: "ShiftLeft", interact: "KeyE", map: "KeyM" };
export const DEFAULT_SETTINGS = { master: 0.8, music: 0.6, sfx: 0.8, muted: false, quality: "auto", sensitivity: 1, invertY: false, reducedMotion: false, autoCamera: true, autoRun: false, showFps: false, bigText: false, lastSlot: "slot1", keys: DEFAULT_KEYS };
export function loadSettings(prefix) {
  let s = {}; try { s = JSON.parse(localStorage.getItem(prefix + "-settings") || "{}") || {}; } catch (e) { s = {}; }
  const o = Object.assign({}, DEFAULT_SETTINGS);
  for (const k of Object.keys(DEFAULT_SETTINGS)) if (typeof s[k] === typeof DEFAULT_SETTINGS[k]) o[k] = s[k];
  for (const k of ["master", "music", "sfx"]) o[k] = Math.min(1, Math.max(0, o[k]));
  o.sensitivity = Math.min(3, Math.max(0.2, o.sensitivity));
  if (!["auto", "low", "medium", "high"].includes(o.quality)) o.quality = "auto";
  if (!SLOTS.includes(o.lastSlot)) o.lastSlot = "slot1";
  o.keys = cleanKeys(s.keys);
  if (typeof matchMedia === "function" && s.reducedMotion === undefined && matchMedia("(prefers-reduced-motion: reduce)").matches) o.reducedMotion = true;
  return o;
}
// Key bindings: only real key codes, no duplicates, movement keys and Escape are reserved.
const RESERVED = new Set(["Escape", "KeyW", "KeyA", "KeyS", "KeyD", "ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", "Tab"]);
export function cleanKeys(raw) {
  const out = Object.assign({}, DEFAULT_KEYS); if (!raw || typeof raw !== "object") return out;
  const used = new Set();
  for (const a of Object.keys(DEFAULT_KEYS)) { const k = raw[a]; if (typeof k === "string" && /^[A-Za-z0-9]{2,20}$/.test(k) && !RESERVED.has(k) && !used.has(k)) out[a] = k; used.add(out[a]); }
  const vals = Object.values(out); if (new Set(vals).size !== vals.length) return Object.assign({}, DEFAULT_KEYS);
  return out;
}
export function keyLabel(code) { if (!code) return "?"; if (code === "Space") return "Space"; if (code.startsWith("Key")) return code.slice(3); if (code.startsWith("Digit")) return code.slice(5); if (code.startsWith("Shift")) return "Shift"; if (code.startsWith("Control")) return "Ctrl"; if (code.startsWith("Alt")) return "Alt"; return code; }
export function saveSettings(prefix, s) { try { localStorage.setItem(prefix + "-settings", JSON.stringify(s)); } catch (e) { /* ignore */ } }
