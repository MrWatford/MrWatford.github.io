// Apex Kart Racing — power-ups (rules only, no graphics, so they can be tested in Node).
//
// Item boxes sit in rows across the road. Drive through one with an empty item slot and a short
// "roulette" picks an item. Racers near the back get more helpful items (boosts, repair), racers in
// front get more defensive ones (shield, oil). Press E / Shift (or LB) to use it.
// Nothing is violent: items only slow, push, or protect, and every hit gives a few seconds of
// protection afterwards, so nobody can be hit again and again.
import { KART } from "./config.js";

const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);

// [weight when in front, weight when at the back]
export const ITEMS = {
  turbo:  { name: "Turbo Cell",      w: [3, 4], desc: "A quick burst of speed." },
  shield: { name: "Shield Bubble",   w: [4, 2], desc: "Blocks the next item that would slow you." },
  disc:   { name: "Shock Disc",      w: [2, 4], desc: "Flies ahead to the next racer and slows them for a moment." },
  oil:    { name: "Oil Slick",       w: [4, 1], desc: "Drops a slippery puddle behind you." },
  gust:   { name: "Gust Burst",      w: [2, 3], desc: "A gust of wind pushes nearby racers aside." },
  magnet: { name: "Magnet Pulse",    w: [2, 1], desc: "Pulls in every turbo cell nearby." },
  smoke:  { name: "Smoke Cloud",     w: [3, 1], desc: "Leaves a cloud behind you that is hard to see through." },
  repair: { name: "Repair Kit",      w: [1, 3], desc: "Fixes any slowdown and protects you for a few seconds." },
  rocket: { name: "Rocket Fuel",     w: [0, 4], desc: "A big, long boost." },
  beacon: { name: "Overtake Beacon", w: [1, 3], desc: "For 8 seconds, slipstreams are stronger and charge faster." },
};
export const ITEM_IDS = Object.keys(ITEMS);
const PROTECT = 2.2;  // seconds of safety after being hit

export class ItemSystem {
  constructor(race, seed = 7) {
    this.race = race; this.T = race.track; this.seed = seed >>> 0 || 7;
    this.boxes = []; this.hazards = []; this.discs = []; this.events = [];
    const T = this.T, def = T.def;
    // rows of item boxes: from the track file (itemRows: [{near|at, count}]) or automatic on 3 straight-ish spots
    let rows = (def.itemRows || []).map((r) => ({ s: T.atOf(r) * T.length, count: r.count || 5 }));
    if (!rows.length) for (const f of [0.14, 0.45, 0.74]) {
      let best = f * T.length, bk = Infinity;
      for (let s = (f - 0.06) * T.length; s < (f + 0.06) * T.length; s += 5) { const k = Math.abs(T.at(T.K, s)) + Math.abs(T.at(T.K, s + 20)); if (k < bk) { bk = k; best = s; } }
      rows.push({ s: best, count: 5 });
    }
    for (const r of rows) {
      const hw = T.at(T.HW, r.s) - 2.5;
      for (let i = 0; i < r.count; i++) {
        const d = r.count === 1 ? 0 : -hw + (2 * hw * i) / (r.count - 1);
        const f = T.frameAt(r.s, d); this.boxes.push({ x: f.x, y: f.y + 1.0, z: f.z, s: r.s, d, wait: 0, yaw: f.yaw });
      }
    }
    for (const k of race.karts) { k.item = null; k.itemRoll = 0; k.itemHeld = 0; }
  }
  rand() { this.seed = (this.seed * 16807) % 2147483647; return (this.seed - 1) / 2147483646; }

  roll(k) {
    const n = this.race.karts.length, f = n > 1 ? (k.place - 1) / (n - 1) : 0.5;
    let total = 0; const w = ITEM_IDS.map((id) => { const a = ITEMS[id].w; const v = a[0] + (a[1] - a[0]) * f; total += v; return v; });
    let r = this.rand() * total; for (let i = 0; i < w.length; i++) { r -= w[i]; if (r <= 0) return ITEM_IDS[i]; }
    return "turbo";
  }

  // Called once per physics step BEFORE the karts move. inputs[i].boost = "use" button pressed.
  beforeStep(inputs, dt) {
    const R = this.race;
    R.karts.forEach((k, i) => {
      const inp = inputs[i]; if (!inp) return;
      if (k.itemRoll > 0) { k.itemRoll -= dt; if (k.itemRoll <= 0) { k.item = k.pendingItem; k.itemHeld = 0; this.events.push({ type: "gotItem", kart: k, item: k.item }); } }
      if (k.item) k.itemHeld += dt;
      if (inp.boost && k.item && k.itemRoll <= 0 && !k.locked) { this.use(k); inp.boost = false; } // the cell boost only fires when no item is held
    });
  }

  use(k) {
    const R = this.race, id = k.item; k.item = null;
    this.events.push({ type: "use", kart: k, item: id });
    const T = this.T;
    switch (id) {
      case "turbo": k.giveBoost(KART.boost.cell, 2, "itemBoost"); break;
      case "rocket": k.giveBoost([2.3, 1.42, 30], 3, "itemBoost"); break;
      case "shield": k.shieldT = 12; break;
      case "repair": k.stunT = 0; k.slickT = 0; k.protectT = 4; k.giveBoost(KART.boost.land, 1); break;
      case "beacon": k.beaconT = 8; break;
      case "magnet": {
        let got = 0;
        for (const c of R.cells) if (c.wait <= 0 && (c.x - k.x) ** 2 + (c.z - k.z) ** 2 < 45 * 45) { c.wait = 6; got++; }
        k.cells = Math.min(KART.maxCells, k.cells + Math.max(1, got)); this.events.push({ type: "magnet", kart: k, got });
        break;
      }
      case "gust":
        for (const o of R.karts) {
          if (o === k) continue; const dx = o.x - k.x, dz = o.z - k.z, d2 = dx * dx + dz * dz;
          if (d2 < 10 * 10) { if (this.hit(o, "gust", k)) { const rx = -Math.cos(o.yaw), rz = Math.sin(o.yaw); o.vl = clamp(o.vl + Math.sign(dx * rx + dz * rz || 1) * 7, -8, 8); o.speed *= 0.85; } }
        }
        this.events.push({ type: "gust", kart: k });
        break;
      case "oil": case "smoke": {
        const back = T.frameAt(k.q.s - 4, k.q.d);
        this.hazards.push({ type: id, x: back.x, y: back.y, z: back.z, r: id === "oil" ? 2.2 : 7, life: id === "oil" ? 25 : 8, age: 0, owner: k });
        break;
      }
      case "disc": {
        // target = the racer one place ahead (the leader's disc just flies forward)
        const ahead = R.order[R.order.indexOf(k) - 1] || null;
        this.discs.push({ s: k.q.s + 2.5, d: k.q.d, x: k.x, y: k.y + 0.6, z: k.z, target: ahead, owner: k, life: 7, speed: Math.max(48, k.speed + 18) });
        break;
      }
    }
  }

  // returns true if the item affected the kart (false if protected or the shield took it)
  hit(k, kind, from) {
    if (k.protectT > 0 || k.recoverT > 0) return false;
    if (k.shieldT > 0) { k.shieldT = 0; k.protectT = 1; this.events.push({ type: "shieldPop", kart: k, from }); return false; }
    if (kind === "shock") { k.stunT = 1.1; k.protectT = 1.1 + PROTECT; }
    else if (kind === "slick") { k.slickT = 1.0; k.protectT = 1.0 + PROTECT; }
    else if (kind === "gust") { k.protectT = 1.2; }
    if (k.drift.on) { k.drift.on = false; k.drift.t = 0; k.drift.stage = 0; }
    this.events.push({ type: "hit", kart: k, kind, from });
    return true;
  }

  // Called once per physics step AFTER the karts move.
  afterStep(dt) {
    const R = this.race, T = this.T, L = T.length;
    for (const k of R.karts) { // timers
      if (k.shieldT > 0) k.shieldT -= dt; if (k.protectT > 0) k.protectT -= dt; if (k.beaconT > 0) k.beaconT -= dt;
      if (k.smokeT > 0) k.smokeT -= dt;
    }
    // boxes
    for (const b of this.boxes) {
      if (b.wait > 0) { b.wait -= dt; continue; }
      for (const k of R.karts) {
        if (k.locked) continue;
        const dx = k.x - b.x, dz = k.z - b.z;
        if (dx * dx + dz * dz < 2.3 * 2.3 && Math.abs(k.y + 0.5 - b.y) < 2.5) {
          b.wait = 2.5; this.events.push({ type: "box", kart: k, box: b });
          if (!k.item && k.itemRoll <= 0 && R.itemsOn !== false) { k.pendingItem = this.roll(k); k.itemRoll = 0.9; }
          break;
        }
      }
    }
    // puddles and clouds
    for (let i = this.hazards.length - 1; i >= 0; i--) {
      const h = this.hazards[i]; h.age += dt;
      if (h.age > h.life) { this.hazards.splice(i, 1); continue; }
      for (const k of R.karts) {
        if (h.type === "oil" && h.owner === k && h.age < 1.5) continue;
        const dx = k.x - h.x, dz = k.z - h.z; if (dx * dx + dz * dz > h.r * h.r || Math.abs(k.y - h.y) > 3) continue;
        if (h.type === "oil") { if (k.grounded && this.hit(k, "slick", h.owner)) { this.hazards.splice(i, 1); break; } }
        else if (h.owner !== k) k.smokeT = 0.3;
      }
    }
    // shock discs fly along the track and steer toward their target
    for (let i = this.discs.length - 1; i >= 0; i--) {
      const c = this.discs[i]; c.life -= dt;
      if (c.life <= 0) { this.discs.splice(i, 1); continue; }
      c.s += c.speed * dt;
      if (c.target && !c.target.finished) {
        let ds = c.target.q.s - c.s; if (ds < -L / 2) ds += L; if (ds > L / 2) ds -= L;
        c.d += clamp(c.target.q.d - c.d, -14 * dt, 14 * dt);
        if (ds < 0 && ds > -30) c.s = c.target.q.s - 0.5; // don't overshoot the target
      }
      const f = T.frameAt(c.s, c.d); c.x = f.x; c.y = f.y + 0.6; c.z = f.z;
      for (const k of R.karts) {
        if (k === c.owner && c.life > 6.6) continue;
        if ((k.x - c.x) ** 2 + (k.z - c.z) ** 2 < 2.2 * 2.2 && Math.abs(k.y + 0.4 - c.y) < 2) { this.hit(k, "shock", c.owner); this.discs.splice(i, 1); this.events.push({ type: "discHit", x: c.x, y: c.y, z: c.z }); break; }
      }
    }
  }

  // How computer racers decide when to use their item (smarter on harder levels)
  aiWants(k, lv) {
    const R = this.race, T = this.T, id = k.item; if (!id || k.itemRoll > 0) return false;
    const held = k.itemHeld, patience = 3 + (1 - lv.boostUse) * 6;
    const straight = Math.abs(T.at(T.K, k.q.s + 10)) < 0.006 && Math.abs(T.at(T.K, k.q.s + 35)) < 0.008;
    const near = (dist, dir) => R.karts.some((o) => { if (o === k) return false; let ds = o.q.s - k.q.s; if (ds < -T.length / 2) ds += T.length; if (ds > T.length / 2) ds -= T.length; return dir > 0 ? ds > 0 && ds < dist : ds < 0 && ds > -dist; });
    switch (id) {
      case "turbo": case "rocket": return straight && k.boostT <= 0 && held > 0.5;
      case "shield": return near(25, -1) || held > patience * 2;
      case "disc": return (R.order.indexOf(k) > 0 && near(70, 1)) || held > patience * 2.5;
      case "oil": case "smoke": return near(22, -1) || held > patience * 2;
      case "gust": return R.karts.some((o) => o !== k && (o.x - k.x) ** 2 + (o.z - k.z) ** 2 < 7 * 7);
      case "magnet": return R.cells.some((c) => c.wait <= 0 && (c.x - k.x) ** 2 + (c.z - k.z) ** 2 < 40 * 40) || held > patience;
      case "repair": return k.stunT > 0 || k.slickT > 0 || held > patience * 2;
      case "beacon": return near(30, 1) || held > patience * 2;
    }
    return held > patience;
  }
}
