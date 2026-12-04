// Roblux — the one authoritative game state for the active profile. Every token, XP point, purchase,
// achievement and course result goes through here. Rewards are tied to unique event ids, so retries,
// reloads, portal hops and repeated button presses can never pay the same reward twice.
import { ECONOMY } from "../config.js";
import { itemById, sanitizeLook } from "../avatar/catalog.js";
import { decorById, MAX_COPIES, SELL_RATE } from "../home/decor-data.js";
import { check, placedCount, snap } from "../home/placement.js";

export const ACHIEVEMENTS = [
  { id: "first-steps", name: "First Steps", desc: "Finish the welcome tour in Aurora Junction.", tokens: 0, icon: "👟" },
  { id: "portal-hopper", name: "Portal Hopper", desc: "Travel through a portal to another world.", tokens: 10, icon: "🌀" },
  { id: "meadow-finish", name: "Meadow Runner", desc: "Finish Meadow Run in Skybreak Trails.", tokens: 10, icon: "🏁" },
  { id: "meadow-gold", name: "Golden Stride", desc: "Beat the gold time on Meadow Run. Unlocks the Skybreak Runner Top.", tokens: 20, icon: "🥇" },
  { id: "meadow-medallions", name: "Medallion Seeker", desc: "Find all 3 hidden medallions in Meadow Run.", tokens: 15, icon: "🏅" },
  { id: "personal-record", name: "New Record", desc: "Beat your own best time on a course.", tokens: 5, icon: "⏱️" },
  { id: "hub-collector", name: "Shard Finder", desc: "Find all 8 Lumen Shards hidden around Aurora Junction. Unlocks the Junction Crown.", tokens: 20, icon: "💎" },
  { id: "new-look", name: "Fresh Look", desc: "Change your outfit at the Wardrobe Pavilion.", tokens: 5, icon: "👕" },
  { id: "first-purchase", name: "Smart Shopper", desc: "Buy your first item with Lux Tokens.", tokens: 5, icon: "🛍️" },
  { id: "level-5", name: "Rising Star", desc: "Reach player level 5.", tokens: 25, icon: "⭐" },
  { id: "canyon-finish", name: "Canyon Crosser", desc: "Finish Canyon Crossing in Skybreak Trails.", tokens: 15, icon: "🏜️" },
  { id: "canyon-gold", name: "Sunset Sprinter", desc: "Beat the gold time on Canyon Crossing. Unlocks the Sunset Goggles.", tokens: 25, icon: "🌅" },
  { id: "stormspire-finish", name: "Storm Chaser", desc: "Finish Stormspire Summit, the hardest Skybreak course.", tokens: 20, icon: "⛈️" },
  { id: "stormspire-gold", name: "Lightning Legs", desc: "Beat the gold time on Stormspire Summit. Unlocks the Glider Wings.", tokens: 35, icon: "⚡" },
  { id: "skybreak-trailblazer", name: "Trailblazer", desc: "Finish all three Skybreak Trails courses.", tokens: 30, icon: "🗺️" },
  { id: "home-decorator", name: "Home Decorator", desc: "Place or move a piece of furniture in your home.", tokens: 10, icon: "🏠" },
  { id: "first-decor", name: "Making It Mine", desc: "Buy a new piece of furniture from the Decor Catalog.", tokens: 5, icon: "🛋️" },
];
const UNLOCKS = { "meadow-gold": "top-sky", "hub-collector": "hat-crown", "canyon-gold": "glasses-canyon", "stormspire-gold": "back-glider" };

export function levelInfo(total) { let lvl = 1, left = total; while (left >= ECONOMY.xpPerLevel(lvl) && lvl < 99) { left -= ECONOMY.xpPerLevel(lvl); lvl++; } return { level: lvl, into: left, need: ECONOMY.xpPerLevel(lvl) }; }

export class GameState {
  constructor(profile, hooks = {}) { this.p = profile; this.hooks = hooks; this.events = new Set(profile.events); this.listeners = new Set(); }
  on(fn) { this.listeners.add(fn); return () => this.listeners.delete(fn); }
  _changed(kind, data) { for (const f of this.listeners) f(kind, data); if (this.hooks.changed) this.hooks.changed(kind, data); }
  has(eventId) { return this.events.has(eventId); }
  get tokens() { return this.p.wallet.tokens; }
  get level() { return levelInfo(this.p.xp.total).level; }

  // The only way to give rewards. Returns the reward actually paid, or null if this event was already paid.
  grant(eventId, reward, label) {
    if (typeof eventId !== "string" || !eventId || this.events.has(eventId)) return null;
    const t = Math.max(0, Math.floor(reward?.tokens || 0)), x = Math.max(0, Math.floor(reward?.xp || 0));
    const before = this.level;
    this.events.add(eventId); this.p.events.push(eventId);
    this.p.wallet.tokens = Math.min(ECONOMY.maxTokens, this.p.wallet.tokens + t);
    this.p.xp.total += x;
    const paid = { tokens: t, xp: x, label: label || "", levelUp: this.level > before ? this.level : 0 };
    this._changed("reward", paid);
    if (paid.levelUp >= 5) this.achieve("level-5");
    this.hooks.save && this.hooks.save("now");
    return paid;
  }
  achieve(id) {
    const a = ACHIEVEMENTS.find((q) => q.id === id); if (!a || this.p.achievements[id]) return false;
    this.p.achievements[id] = Date.now();
    if (UNLOCKS[id] && !this.p.inventory.owned.includes(UNLOCKS[id])) this.p.inventory.owned.push(UNLOCKS[id]);
    this._changed("achievement", a);
    if (a.tokens) this.grant("ach:" + id, { tokens: a.tokens, xp: 10 }, a.name);
    this.hooks.save && this.hooks.save("now");
    return true;
  }
  owns(itemId) { return this.p.inventory.owned.includes(itemId); }
  // Purchase: validated against the catalog price and current balance; never negative, never twice.
  buy(itemId) {
    const it = itemById(itemId);
    if (!it) return { ok: false, why: "unknown" };
    if (this.owns(itemId)) return { ok: false, why: "owned" };
    if (it.unlock) return { ok: false, why: "locked" };
    if (this.p.wallet.tokens < it.price) return { ok: false, why: "funds", need: it.price - this.p.wallet.tokens };
    this.p.wallet.tokens -= it.price; this.p.inventory.owned.push(itemId);
    this._changed("purchase", it); this.achieve("first-purchase");
    this.hooks.save && this.hooks.save("now");
    return { ok: true };
  }
  setLook(look) {
    const clean = sanitizeLook(look, this.p.inventory.owned);
    const changed = JSON.stringify(clean) !== JSON.stringify(this.p.look);
    this.p.look = clean; this._changed("look", clean); if (changed) this.hooks.save && this.hooks.save("now");
    return changed;
  }
  // Parkour result. runId is unique per attempt (made at run start) so a run can only pay once.
  finishCourse(courseId, runId, time, medalTimes, medallionsThisRun) {
    const E = ECONOMY.parkour[courseId]; if (!E) return null;
    const rec = this.p.progress.parkour[courseId] || (this.p.progress.parkour[courseId] = { best: null, runs: 0, finishes: 0, medallions: [], pbClaims: 0, bestMedal: "none", checkpoint: 0 });
    if (this.has(`${courseId}:run:${runId}`)) return null;
    const out = { time, prevBest: rec.best, newBest: false, medal: "none", rewards: [] };
    const add = (r) => r && out.rewards.push(r);
    rec.finishes++;
    add(this.grant(`${courseId}:run:${runId}`, rec.finishes === 1 ? E.finish : (E.repeat || { tokens: 8, xp: 12 }), rec.finishes === 1 ? "First finish" : "Course complete"));
    const tiers = ["bronze", "silver", "gold"]; const rank = (m) => tiers.indexOf(m);
    for (const m of tiers) if (time <= medalTimes[m]) out.medal = m;
    for (const m of tiers) if (rank(m) <= rank(out.medal)) add(this.grant(`${courseId}:medal:${m}`, E[m], m[0].toUpperCase() + m.slice(1) + " time"));
    if (rank(out.medal) > rank(rec.bestMedal)) rec.bestMedal = out.medal;
    if (rec.best == null || time < rec.best) {
      if (rec.best != null && rec.best - time >= 1 && rec.pbClaims < 5) { rec.pbClaims++; add(this.grant(`${courseId}:pb:${rec.pbClaims}`, E.pbBonus, "Personal record")); this.achieve("personal-record"); }
      out.newBest = rec.best != null; rec.best = time;
    }
    for (const id of medallionsThisRun || []) if (!rec.medallions.includes(id)) rec.medallions.push(id);
    rec.checkpoint = 0;
    this._changed("course", out); this.hooks.save && this.hooks.save("now");
    return out;
  }
  // ---------- home decor: every change is validated here (never by the UI)
  decorOwned(id) { return this.p.inventory.decor[id] || 0; }
  decorFree(id) { return this.decorOwned(id) - placedCount(this.p.home.layout, id); }
  buyDecor(id) {
    const d = decorById(id); if (!d) return { ok: false, why: "unknown" };
    if (this.decorOwned(id) >= MAX_COPIES) return { ok: false, why: "max" };
    if (d.price <= 0 && this.decorOwned(id) >= (d.starter || 0)) return { ok: false, why: "starter" };
    if (this.p.wallet.tokens < d.price) return { ok: false, why: "funds", need: d.price - this.p.wallet.tokens };
    this.p.wallet.tokens -= d.price; this.p.inventory.decor[id] = this.decorOwned(id) + 1;
    this._changed("decor", d); this.achieve("first-decor"); this.hooks.save && this.hooks.save("now");
    return { ok: true };
  }
  sellDecor(id) {
    const d = decorById(id); if (!d) return { ok: false, why: "unknown" };
    if (d.price <= 0) return { ok: false, why: "starter" };
    if (this.decorFree(id) <= 0) return { ok: false, why: "placed" };
    const refund = Math.floor(d.price * SELL_RATE);
    this.p.inventory.decor[id] = this.decorOwned(id) - 1; this.p.wallet.tokens += refund;
    this._changed("decor", d); this.hooks.save && this.hooks.save("now");
    return { ok: true, refund };
  }
  // Place a stored copy (index = -1) or move an existing one (index >= 0). x,z are snapped to the grid here.
  placeDecor(id, x, z, r, index = -1) {
    const d = decorById(id); if (!d) return { ok: false, why: "unknown" };
    if (index < 0 && this.decorFree(id) <= 0) return { ok: false, why: "none-left" };
    if (index >= 0 && (!this.p.home.layout[index] || this.p.home.layout[index].id !== id)) return { ok: false, why: "bad-index" };
    const s = snap(d, r & 3, x, z), entry = { id, x: s.x, z: s.z, r: r & 3 };
    const c = check(this.p.home.layout, entry, index); if (!c.ok) return c;
    if (index >= 0) this.p.home.layout[index] = entry; else this.p.home.layout.push(entry);
    this.p.home.edited = true; this.achieve("home-decorator");
    this._changed("home", entry); this.hooks.save && this.hooks.save();
    return { ok: true, entry };
  }
  storeDecor(index) {
    if (!this.p.home.layout[index]) return { ok: false, why: "bad-index" };
    const [e] = this.p.home.layout.splice(index, 1); this.p.home.edited = true;
    this._changed("home", e); this.hooks.save && this.hooks.save();
    return { ok: true, entry: e };
  }
  collectMedallion(courseId, id) {
    const E = ECONOMY.parkour[courseId];
    return this.grant(`${courseId}:medallion:${id}`, E.medals, "Medallion");
  }
}
