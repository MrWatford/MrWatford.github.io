// Roblux — the one authoritative game state for the active profile. Every token, XP point, purchase,
// achievement and course result goes through here. Rewards are tied to unique event ids, so retries,
// reloads, portal hops and repeated button presses can never pay the same reward twice.
import { ECONOMY } from "../config.js";
import { itemById, sanitizeLook } from "../avatar/catalog.js";
import { decorById, MAX_COPIES, SELL_RATE } from "../home/decor-data.js";
import { check, placedCount, snap } from "../home/placement.js";
import { garageById, sanitizeGarage, RACE_FIRST, RACE_REPEAT } from "../race/garage-data.js";
import { isComplete, jobRewardKey } from "../cove/jobs.js";
import { newChallenges, deal, swapCard, noteProgress } from "./challenges.js";
import { ERRANDS, errandById } from "../hub/errands.js";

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
  { id: "volt-first-race", name: "Green Flag", desc: "Finish a race in Volt Circuit.", tokens: 10, icon: "🏁" },
  { id: "volt-winner", name: "Victory Lap", desc: "Win a race in Volt Circuit. Unlocks the Victory Gold paint.", tokens: 20, icon: "🏆" },
  { id: "volt-champion", name: "Circuit Champion", desc: "Win a race on all three Volt Circuit tracks. Unlocks the Neon Ice paint.", tokens: 40, icon: "👑" },
  { id: "volt-time-gold", name: "Clockwork", desc: "Beat a gold time in a Volt Circuit time trial. Unlocks Neon Rims.", tokens: 25, icon: "⏱️" },
  { id: "home-decorator", name: "Home Decorator", desc: "Place or move a piece of furniture in your home.", tokens: 10, icon: "🏠" },
  { id: "first-decor", name: "Making It Mine", desc: "Buy a new piece of furniture from the Decor Catalog.", tokens: 5, icon: "🛋️" },
  { id: "cove-first-job", name: "Helping Hand", desc: "Finish your first job in Cove Life.", tokens: 10, icon: "🤝" },
  { id: "cove-regular", name: "Cove Regular", desc: "Finish all three Cove Life jobs: parcels, park and café. Unlocks the Sailor Cap.", tokens: 25, icon: "⚓" },
  { id: "cove-shells", name: "Beachcomber", desc: "Find all 8 sea shells hidden around Cove Life.", tokens: 20, icon: "🐚" },
  { id: "hub-helper", name: "Junction Helper", desc: "Finish all three errands in Aurora Junction: ducks, hoops and singing stones.", tokens: 15, icon: "🦆" },
  { id: "hub-challenger", name: "Good Sport", desc: "Finish 5 challenge cards from the notice board.", tokens: 15, icon: "📌" },
  { id: "cove-driver", name: "Sunday Driver", desc: "Drive the town cart to 5 different places in Cove Life in one visit.", tokens: 10, icon: "🛺" },
  { id: "creator-builder", name: "Level Builder", desc: "Build a level with 12 or more parts in Creator Lab and finish it yourself. Unlocks the Builder's Hard Hat.", tokens: 20, icon: "🛠️" },
  { id: "creator-starters", name: "Test Pilot", desc: "Finish all three ready-made Creator Lab levels.", tokens: 15, icon: "🧪" },
  { id: "creator-architect", name: "Architect", desc: "Build and finish three different levels in Creator Lab.", tokens: 30, icon: "📐" },
  { id: "discovery-friend", name: "Animal Friend", desc: "Help all three shy animals in the Discovery District sanctuary.", tokens: 10, icon: "🐾" },
  { id: "discovery-launch", name: "Liftoff!", desc: "Charge the rocket at all four Discovery District labs and launch it. Unlocks the Star Helmet.", tokens: 30, icon: "🚀" },
  { id: "discovery-notes", name: "Field Researcher", desc: "Find all 8 field notes in Discovery District.", tokens: 20, icon: "📓" },
  { id: "crownvale-friend", name: "Gentle Giant", desc: "Make friends with the Mossback in Crownvale.", tokens: 10, icon: "🐢" },
  { id: "crownvale-crown", name: "Crownkeeper", desc: "Bring all three Crown Gems to the old keep in Crownvale. Unlocks the Crownvale Cape.", tokens: 30, icon: "👑" },
  { id: "crownvale-chests", name: "Treasure Hunter", desc: "Find all 6 hidden treasure chests in Crownvale.", tokens: 20, icon: "🧰" },
  { id: "cove-neighbor", name: "Good Neighbour", desc: "Help Wren find the kite and help Marina light the lighthouse.", tokens: 15, icon: "🏮" },
];
const UNLOCKS = { "creator-builder": "hat-hardhat", "discovery-launch": "hat-helmet", "crownvale-crown": "back-cape", "cove-regular": "hat-sailor", "meadow-gold": "top-sky", "hub-collector": "hat-crown", "canyon-gold": "glasses-canyon", "stormspire-gold": "back-glider", "volt-winner": "paint-10", "volt-champion": "paint-11", "volt-time-gold": "wheels-neon" };

export function levelInfo(total) { let lvl = 1, left = total; while (left >= ECONOMY.xpPerLevel(lvl) && lvl < 99) { left -= ECONOMY.xpPerLevel(lvl); lvl++; } return { level: lvl, into: left, need: ECONOMY.xpPerLevel(lvl) }; }

export class GameState {
  constructor(profile, hooks = {}) { this.p = profile; this.hooks = hooks; this.events = new Set(profile.events); this.listeners = new Set(); }
  on(fn) { this.listeners.add(fn); return () => this.listeners.delete(fn); }
  _changed(kind, data) { for (const f of this.listeners) f(kind, data); if (this.hooks.changed) this.hooks.changed(kind, data); }
  // ----- challenge cards and errands (hub notice board)
  get challenges() { if (!this.p.challenges) this.p.challenges = newChallenges(); return deal(this.p.challenges); }
  // Worlds and the methods below call this when something a card can count happens.
  note(metric, amount = 1) {
    if (!this.p.challenges?.active.length) return []; // cards only count once the player has looked at the board
    const done = noteProgress(this.p.challenges, metric, amount);
    for (const d of done) {
      const paid = this.grant("challenge:" + d.number, ECONOMY.challenge, "Challenge: " + d.card.name);
      if (d.number >= 5) this.achieve("hub-challenger");
      this._changed("challenge", { card: d.card, paid });
    }
    return done;
  }
  swapChallenge(id) { const r = swapCard(this.challenges, id); if (r && this.hooks.save) this.hooks.save("now"); return r; }
  get errands() { const pr = this.p.progress; if (!Array.isArray(pr.errands)) pr.errands = []; return pr.errands; }
  finishErrand(id) {
    if (!errandById(id) || this.errands.includes(id)) return null;
    this.errands.push(id); const r = this.grant("hub:errand:" + id, ECONOMY.errand, "Errand done");
    if (ERRANDS.every((e) => this.errands.includes(e.id))) this.achieve("hub-helper");
    this.hooks.save && this.hooks.save("now"); return r;
  }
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
    const un = UNLOCKS[id];
    if (un && garageById(un)) { if (!this.p.garage.owned.includes(un)) this.p.garage.owned.push(un); }
    else if (un && !this.p.inventory.owned.includes(un)) this.p.inventory.owned.push(un);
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
    this.p.look = clean; this._changed("look", clean); if (changed) this.note("look"); if (changed) this.hooks.save && this.hooks.save("now");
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
    this._changed("course", out); this.note("course"); this.hooks.save && this.hooks.save("now");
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
    this._changed("home", entry); this.note("decor"); this.hooks.save && this.hooks.save();
    return { ok: true, entry };
  }
  storeDecor(index) {
    if (!this.p.home.layout[index]) return { ok: false, why: "bad-index" };
    const [e] = this.p.home.layout.splice(index, 1); this.p.home.edited = true;
    this._changed("home", e); this.hooks.save && this.hooks.save();
    return { ok: true, entry: e };
  }
  // ---------- Volt Circuit ----------
  ownsGarage(id) { return this.p.garage.owned.includes(id); }
  buyGarage(id) {
    const it = garageById(id); if (!it) return { ok: false, why: "unknown" };
    if (this.ownsGarage(id)) return { ok: false, why: "owned" }; if (it.unlock) return { ok: false, why: "locked" };
    if (this.p.wallet.tokens < it.price) return { ok: false, why: "funds", need: it.price - this.p.wallet.tokens };
    this.p.wallet.tokens -= it.price; this.p.garage.owned.push(id); this._changed("purchase", it); this.achieve("first-purchase"); this.hooks.save && this.hooks.save("now"); return { ok: true };
  }
  setGarage(sel) { this.p.garage.sel = sanitizeGarage(Object.assign({}, this.p.garage.sel, sel), this.p.garage.owned); this._changed("garage"); this.hooks.save && this.hooks.save(); return this.p.garage.sel; }
  // r: {mode: "race"|"trial", place (1-based, race), time (total s), bestLap, trial: {gold,silver,bronze}}
  finishRace(trackId, runId, r) {
    if (typeof runId !== "string" || this.has(`race:${trackId}:run:${runId}`)) return null;
    const rec = this.p.progress.races[trackId] || (this.p.progress.races[trackId] = { finishes: 0, wins: 0, bestPlace: 0, bestLap: null, trialBest: null, trialMedal: "none", pbClaims: 0 });
    const out = { rewards: [], newBestLap: false, medal: "none", newBest: false }; const add = (x) => x && out.rewards.push(x);
    if (r.bestLap && (rec.bestLap == null || r.bestLap < rec.bestLap)) { out.newBestLap = rec.bestLap != null; rec.bestLap = r.bestLap; }
    if (r.mode === "race") {
      const first = rec.finishes === 0, place = Math.max(1, Math.min(5, r.place | 0)); rec.finishes++;
      add(this.grant(`race:${trackId}:run:${runId}`, first ? { tokens: RACE_FIRST[place - 1], xp: 60 } : { tokens: RACE_REPEAT[place - 1], xp: 15 }, first ? `First race · ${["1st", "2nd", "3rd", "4th", "5th"][place - 1]} place` : `Race · ${["1st", "2nd", "3rd", "4th", "5th"][place - 1]} place`));
      if (!rec.bestPlace || place < rec.bestPlace) rec.bestPlace = place;
      if (place === 1) { rec.wins++; add(this.grant(`race:${trackId}:first-win`, { tokens: 20, xp: 30 }, "First win here")); this.achieve("volt-winner"); }
      this.achieve("volt-first-race");
      if (["harbor", "pine", "dunes"].every((t) => (this.p.progress.races[t]?.wins || 0) > 0)) this.achieve("volt-champion");
    } else {
      const T = r.trial || {}; let medal = "none"; for (const m of ["bronze", "silver", "gold"]) if (r.time <= T[m]) medal = m; out.medal = medal;
      const first = !this.has(`race:${trackId}:trial-done`); this.grant(`race:${trackId}:trial-done`, {}, "");
      add(this.grant(`race:${trackId}:run:${runId}`, first ? { tokens: 20, xp: 30 } : { tokens: 10, xp: 12 }, first ? "First time trial" : "Time trial"));
      for (const m of ["bronze", "silver", "gold"]) if (["none", "bronze", "silver", "gold"].indexOf(m) <= ["none", "bronze", "silver", "gold"].indexOf(medal)) add(this.grant(`race:${trackId}:trial-${m}`, { tokens: { bronze: 10, silver: 15, gold: 25 }[m], xp: 15 }, m[0].toUpperCase() + m.slice(1) + " time"));
      if (["none", "bronze", "silver", "gold"].indexOf(medal) > ["none", "bronze", "silver", "gold"].indexOf(rec.trialMedal)) rec.trialMedal = medal;
      if (rec.trialBest == null || r.time < rec.trialBest) { if (rec.trialBest != null && rec.trialBest - r.time >= 1 && rec.pbClaims < 5) { rec.pbClaims++; add(this.grant(`race:${trackId}:pb:${rec.pbClaims}`, { tokens: 12, xp: 12 }, "Personal record")); this.achieve("personal-record"); } out.newBest = rec.trialBest != null; rec.trialBest = r.time; }
      if (medal === "gold") this.achieve("volt-time-gold");
    }
    this._changed("race", out); this.note(r.mode === "race" ? "race" : "trial"); this.hooks.save && this.hooks.save("now"); return out;
  }
  // ----- Cove Life. The world passes the finished job object; isComplete() re-checks it before paying.
  get cove() { const pr = this.p.progress; if (!pr.cove) pr.cove = { jobs: { parcel: 0, park: 0, cafe: 0 }, shells: [], quests: [] }; return pr.cove; }
  finishJob(runId, job) {
    if (!isComplete(job) || typeof runId !== "string" || !runId) return null;
    const C = this.cove, E = ECONOMY.cove, kind = job.kind, out = []; const add = (r) => r && out.push(r);
    const paid = this.grant(`cove:job:${kind}:run:${runId}`, E.jobs[jobRewardKey(job)], { parcel: "Parcels delivered", park: "Park tidied", cafe: "Café stocked" }[kind]);
    if (!paid) return null; // this run was already paid
    add(paid); C.jobs[kind] = (C.jobs[kind] || 0) + 1;
    add(this.grant(`cove:job:${kind}:first`, E.firstBonus, "First time bonus"));
    this.achieve("cove-first-job"); if (C.jobs.parcel > 0 && C.jobs.park > 0 && C.jobs.cafe > 0) this.achieve("cove-regular");
    this._changed("cove", { kind }); this.note("job-" + kind); this.hooks.save && this.hooks.save("now");
    return out;
  }
  collectShell(id) {
    const C = this.cove; if (C.shells.includes(id)) return null;
    C.shells.push(id); const r = this.grant("cove:shell:" + id, ECONOMY.cove.shell, "Sea shell");
    if (C.shells.length >= 8) { this.grant("cove:all-shells", ECONOMY.cove.allShells, "All sea shells"); this.achieve("cove-shells"); }
    this.hooks.save && this.hooks.save(); return r;
  }
  finishQuest(id) {
    const C = this.cove; if (C.quests.includes(id)) return null;
    C.quests.push(id); const r = this.grant("cove:quest:" + id, ECONOMY.cove.quest, "Favour done");
    if (C.quests.includes("kite") && C.quests.includes("lighthouse")) this.achieve("cove-neighbor");
    this.hooks.save && this.hooks.save("now"); return r;
  }
  collectMedallion(courseId, id) {
    const E = ECONOMY.parkour[courseId];
    return this.grant(`${courseId}:medallion:${id}`, E.medals, "Medallion");
  }
}
