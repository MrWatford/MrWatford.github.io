// Apex Kart Racing — race rules (no graphics): countdown, laps, checkpoints, positions, finishing.
//
// Lap counting: every kart keeps `dist`, the distance it has really driven along the track. Each step we
// add only the small change in track position, so driving backwards subtracts distance and cutting across
// the infield (a jump of more than 40 m in one step) counts as nothing. A lap only counts when `dist`
// passes the next multiple of the lap length, so every part of the lap must actually be driven.
import { STEP, KART } from "./config.js";
import { Kart, collideKarts, trackPickups } from "./physics.js";
import { ItemSystem } from "./items.js";

export class Race {
  constructor(track, o = {}) {
    this.track = track;
    this.laps = o.laps ?? 3;
    this.state = "countdown";          // countdown -> race -> done
    this.countdown = o.countdown ?? 3.6; // seconds before GO
    this.time = 0;                     // race clock (starts at GO)
    this.karts = [];
    this.order = [];                   // karts sorted by position (1st first)
    this.finishOrder = [];
    this.events = [];                  // race-level events for the game: lap, finalLap, finish, position
    this.cells = track.cells.map((c) => { const f = track.frameAt(c.s, c.d); return { x: f.x, y: f.y + 1.0, z: f.z, wait: 0 }; });
    for (let i = 0; i < (o.racers || []).length; i++) this.addKart(o.racers[i], i);
    this.itemsOn = o.items !== false;
    this.items = this.itemsOn ? new ItemSystem(this, o.seed || 7) : null; // power-ups can be switched off for pure racing
    if (o.weather) for (const k of this.karts) k.gripMul = o.weather.grip ?? 1;
  }

  addKart(r, slot) {
    const k = new Kart(this.track, { id: slot, cls: r.cls, assist: r.assist, isPlayer: r.isPlayer });
    k.racer = r;
    k.reset(this.track.gridSlot(slot));
    const q = k.q;
    k.dist = q.s > this.track.length / 2 ? q.s - this.track.length : q.s; // negative: behind the start line
    k.lastS = q.s; k.lap = 0; k.lapStart = 0; k.lapTimes = []; k.bestLap = Infinity;
    k.finished = false; k.finishTime = 0; k.place = slot + 1; k.sector = 0; k.startCharge = 0;
    k.locked = true;
    this.karts.push(k);
    return k;
  }

  // inputs: array of input objects, one per kart (same order as this.karts)
  step(inputs) {
    const dt = STEP, T = this.track, L = T.length;
    if (this.state === "countdown") {
      this.countdown -= dt;
      // rocket start: hold the gas in the last moment before GO (not too early!)
      for (let i = 0; i < this.karts.length; i++) {
        const k = this.karts[i], inp = inputs[i] || {};
        const gas = inp.throttle > 0.5 || (k.assist.autoGas && k.isPlayer);
        if (gas) k.startCharge += dt; else k.startCharge = 0;
        if (this.countdown > 1.2 && gas && !k.assist.autoGas) k.startCharge = -9; // pressed too early: no rocket
        k.step(dt, inp);
      }
      if (this.countdown <= 0) {
        this.state = "race"; this.time = 0;
        for (const k of this.karts) {
          k.locked = false;
          if (k.startCharge > 0.15 && k.startCharge < 1.25) k.giveBoost(KART.boost.start, 2, "rocket");
        }
        this.events.push({ type: "go" });
      }
      return;
    }
    if (this.state === "race" || this.state === "done") this.time += dt;
    if (this.items) this.items.beforeStep(inputs, dt);
    for (let i = 0; i < this.karts.length; i++) {
      const k = this.karts[i];
      const inp = k.finished && k.autoInput ? k.autoInput : inputs[i] || {};
      k.step(dt, inp);
    }
    collideKarts(this.karts);
    trackPickups(this.karts, T, this.cells, dt);
    if (this.items) this.items.afterStep(dt);
    // progress and laps
    for (const k of this.karts) {
      const s = k.q.s; let ds = s - k.lastS;
      if (ds < -L / 2) ds += L; else if (ds > L / 2) ds -= L;
      if (Math.abs(ds) > 40) ds = 0; // impossible jump: ignore
      k.lastS = s; k.dist += ds;
      k.sector = Math.floor(T.wrapS(s) / L * T.sectors);
      if (k.finished) continue;
      const lapNow = Math.floor(k.dist / L) + 1; // lap 1 starts when crossing the line the first time
      if (lapNow > k.lap && k.dist >= 0) {
        if (k.lap >= 1) {
          const lt = this.time - k.lapStart; k.lapTimes.push(lt); if (lt < k.bestLap) k.bestLap = lt;
          this.events.push({ type: "lap", kart: k, lap: k.lap, time: lt });
        }
        k.lap = lapNow; k.lapStart = this.time;
        if (k.lap > this.laps) {
          k.finished = true; k.finishTime = this.time; this.finishOrder.push(k);
          k.place = this.finishOrder.length;
          this.events.push({ type: "finish", kart: k, place: k.place, time: k.finishTime });
        } else if (k.lap === this.laps && this.laps > 1) this.events.push({ type: "finalLap", kart: k });
      }
    }
    this.updateOrder();
    if (this.state === "race" && this.karts.every((k) => k.finished)) this.state = "done";
  }

  updateOrder() {
    const before = this.order.map((k) => k.id);
    this.order = [...this.karts].sort((a, b) => {
      if (a.finished && b.finished) return a.finishTime - b.finishTime;
      if (a.finished) return -1; if (b.finished) return 1;
      return b.dist - a.dist;
    });
    this.order.forEach((k, i) => { if (!k.finished) k.place = i + 1; });
    if (before.length && before.join() !== this.order.map((k) => k.id).join()) this.events.push({ type: "order" });
  }

  // When the player has finished, the others get estimated times from their remaining distance
  estimateFinish() {
    const L = this.track.length * this.laps;
    const rest = this.karts.filter((k) => !k.finished).sort((a, b) => b.dist - a.dist);
    for (const k of rest) {
      const avg = Math.max(12, k.dist > 50 ? k.dist / Math.max(1, this.time) : 20);
      k.finished = true; k.finishTime = this.time + Math.max(0.2, (L - k.dist) / avg);
      this.finishOrder.push(k);
    }
    this.finishOrder.sort((a, b) => a.finishTime - b.finishTime);
    this.finishOrder.forEach((k, i) => (k.place = i + 1));
    this.updateOrder();
    this.state = "done";
  }
}

export function fmtTime(t) {
  if (!isFinite(t)) return "--:--.---";
  const m = Math.floor(t / 60), s = t - m * 60;
  return m + ":" + (s < 10 ? "0" : "") + s.toFixed(3);
}
