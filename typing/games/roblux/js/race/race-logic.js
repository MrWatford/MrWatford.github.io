// Roblux — race rules (pure JS, unit-tested): laps only count when every checkpoint gate is passed in order,
// driving backwards never adds progress, teleports/resets can't skip gates, and positions are ranked fairly.
//
// Each car keeps an "unwrapped" distance u: it grows as the car drives forward along the lap and shrinks when it
// reverses (it never jumps around the loop). Gate k of lap n sits at u = n*L + k*L/G. The finish line is u = n*L.

export const MAX_STEP = 40; // metres per update: anything bigger is a teleport/reset and is not counted as progress

export class LapTracker {
  constructor(length, laps = 3, gates = 10, startU = 0) {
    this.L = length; this.laps = laps; this.G = gates;
    this.u = startU; this.lastS = null;
    this.nextGate = 1;        // gates passed so far on this lap count from 1..G (G = finish line)
    this.lap = 0;             // completed laps
    this.started = startU >= 0; // grid starts just behind the line; crossing it starts lap 1
    this.lapStartTime = 0; this.lapTimes = []; this.finished = false; this.finishTime = null; this.time = 0;
  }
  gateU(k) { return this.lap * this.L + k * this.L / this.G; }
  // s = distance along the lap from Track.project; dt = seconds; returns events [{type:'gate'|'lap'|'finish'|'start'}]
  update(s, dt) {
    const ev = []; this.time += dt;
    if (this.finished) return ev;
    if (this.lastS == null) { this.lastS = s; return ev; }
    let d = s - this.lastS; const L = this.L;
    if (d > L / 2) d -= L; else if (d < -L / 2) d += L;
    this.lastS = s;
    if (Math.abs(d) > MAX_STEP) return ev; // a reset or jump: ignore
    this.u += d;
    if (!this.started) { if (this.u >= 0) { this.started = true; this.u = Math.max(0, this.u); this.lapStartTime = this.time; ev.push({ type: "start" }); } return ev; }
    // gates must be crossed in order (going backwards and forwards again can't skip anything)
    while (this.u >= this.gateU(this.nextGate)) {
      if (this.nextGate < this.G) { ev.push({ type: "gate", gate: this.nextGate }); this.nextGate++; continue; }
      // finish line: lap complete
      this.lap++; this.nextGate = 1; const lt = this.time - this.lapStartTime; this.lapTimes.push(lt); this.lapStartTime = this.time;
      if (this.lap >= this.laps) { this.finished = true; this.finishTime = this.time; ev.push({ type: "finish", lapTime: lt }); break; }
      ev.push({ type: "lap", lap: this.lap, lapTime: lt });
    }
    return ev;
  }
  // continuous race progress for ranking (finished cars rank by finish time)
  get progress() { return this.u; }
  get bestLap() { return this.lapTimes.length ? Math.min(...this.lapTimes) : null; }
  get currentLap() { return Math.min(this.laps, this.lap + 1); }
}

// Ranking: finished cars first (earlier finish wins), then by progress along the race.
export function rank(trackers) {
  const idx = trackers.map((t, i) => i);
  idx.sort((a, b) => { const A = trackers[a], B = trackers[b]; if (A.finished && B.finished) return A.finishTime - B.finishTime; if (A.finished) return -1; if (B.finished) return 1; return B.u + B.lap * 0 - (A.u + A.lap * 0); });
  return idx; // array of car indices in race order
}
export const ordinal = (n) => n + (["th", "st", "nd", "rd"][(n % 100 - 20) % 10] || ["th", "st", "nd", "rd"][n % 100] || "th");
