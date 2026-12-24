// Ocean surface currents: simplified paths drawn for this site, with moving streaks.
// Names, directions and warm/cold groups follow NOAA's "JetStream Max: Major Ocean Currents" map (checked 2026-12-22).
// The lines are a simplified drawing. Real currents wander, change width and shift with the seasons.
const NOAA = 'https://www.noaa.gov/jetstream/ocean/circulations/jetstream-max-major-ocean-currents';
const GS = 'https://oceanservice.noaa.gov/facts/gulfstreamspeed.html', GY = 'https://oceanservice.noaa.gov/education/tutorial_currents/04currents3.html', UP = 'https://oceanservice.noaa.gov/education/tutorial_currents/03coastal4.html';
const NEQ = 'Steady trade winds push this current west. Water piles up on the west side of the ocean.';
export const CURRENTS = [
  { id: 'gulf-stream', name: 'Gulf Stream', t: 'warm', wide: 0.6, p: [[-84.5, 23.9], [-81, 24], [-79.4, 26], [-79.2, 30], [-75.4, 34.4], [-70, 37.5], [-60, 39.5], [-50, 41.5]], d: 'Flows north past Florida, turns away from the coast near North Carolina, then crosses the Atlantic.', f: 'It carries more water than all of the world’s rivers put together. Its average speed is about 4 miles per hour.', s: [GS, 'NOAA: How fast is the Gulf Stream?'] },
  { id: 'north-atlantic', name: 'North Atlantic Current', t: 'warm', p: [[-48, 43], [-39, 47.5], [-29, 51], [-18.5, 56], [-10.5, 60]], d: 'Carries Gulf Stream water northeast across the Atlantic toward Europe.', f: 'Warm water from the Gulf Stream helps make winters in the British Isles and Norway milder than other places just as far north.', s: ['https://www.noaa.gov/jetstream/ocean/circulations', 'NOAA JetStream: Ocean circulations'] },
  { id: 'norwegian', name: 'Norwegian Current', t: 'warm', p: [[-3, 62.5], [3, 65], [9, 68.5], [16, 71.5], [27, 73]], d: 'Flows northeast along the coast of Norway toward the Arctic.' },
  { id: 'kuroshio', name: 'Kuroshio', t: 'warm', p: [[123, 19], [123, 23.4], [126.2, 27.5], [130.6, 30], [135.5, 32.6], [140.8, 34], [148, 36.5], [158, 37.5]], d: 'Flows north past Taiwan and Japan, then turns east.', f: 'It is the Pacific’s partner to the Gulf Stream: a strong, warm current on the west side of the ocean.', s: [GY, 'NOAA: Boundary currents'] },
  { id: 'north-pacific', name: 'North Pacific Current', t: 'warm', p: [[162, 39], [178, 41.5], [195, 43], [210, 44], [221, 45]], d: 'Flows east across the Pacific from Japan toward North America.' },
  { id: 'alaska', name: 'Alaska Current', t: 'warm', p: [[-136, 49], [-136.5, 54], [-141.5, 58.3], [-148, 59]], d: 'Curves north and then west along the coast of Canada and Alaska.' },
  { id: 'north-equatorial-pacific', name: 'North Equatorial Current', t: 'warm', p: [[-112, 14], [-135, 13.5], [-160, 13.5], [-185, 14], [-205, 14], [-230, 14.5]], d: NEQ },
  { id: 'north-equatorial-atlantic', name: 'North Equatorial Current', t: 'warm', p: [[-27, 13], [-38, 13.5], [-48, 15], [-58, 17.5]], d: NEQ },
  { id: 'south-equatorial-pacific', name: 'South Equatorial Current', t: 'warm', p: [[-88, -4.5], [-110, -5.5], [-135, -6.5], [-160, -8], [-182, -11], [-194, -14]], d: NEQ, f: 'The sea near Indonesia is about half a meter (18 inches) higher than the sea near South America.', s: [NOAA, 'NOAA JetStream Max'] },
  { id: 'south-equatorial-atlantic', name: 'South Equatorial Current', t: 'warm', p: [[3, -4], [-10, -5], [-22, -5.5], [-32, -6.5]], d: NEQ },
  { id: 'south-equatorial-indian', name: 'South Equatorial Current', t: 'warm', p: [[105, -13], [90, -13], [75, -12.5], [62, -12.5], [53, -11]], d: NEQ },
  { id: 'brazil', name: 'Brazil Current', t: 'warm', p: [[-33.5, -9], [-36.3, -14], [-37.8, -19.5], [-41, -24.5], [-46.5, -29], [-51, -35], [-52.5, -39]], d: 'Flows south along the coast of Brazil, away from the equator.' },
  { id: 'agulhas', name: 'Agulhas Current', t: 'warm', p: [[37, -25.5], [34, -28.8], [31, -32.3], [27.3, -35], [21.5, -37.5]], d: 'Flows south along the southeast coast of Africa.' },
  { id: 'east-australian', name: 'East Australian Current', t: 'warm', p: [[154.8, -20], [155.2, -25], [154.6, -30], [152.4, -35], [151.4, -39]], d: 'Flows south along the east coast of Australia.' },
  { id: 'california', name: 'California Current', t: 'cold', p: [[-131, 46], [-127, 41], [-124, 36], [-120.8, 31], [-117, 25.5], [-114, 21.5]], d: 'Flows south along the west coast of the United States toward the equator.', f: 'Cold water rising near San Francisco in summer helps make the city’s famous fog.', s: [UP, 'NOAA: Upwelling'] },
  { id: 'peru', name: 'Peru (Humboldt) Current', t: 'cold', p: [[-78, -44], [-76, -36], [-73.5, -29], [-72.8, -21.5], [-77.5, -15.5], [-82.8, -8.5], [-86, -4]], d: 'Flows north along the west coast of South America toward the equator.', f: 'Cold water full of food rises along this coast all year, so it is one of the great fishing areas of the world.', s: [UP, 'NOAA: Upwelling'] },
  { id: 'benguela', name: 'Benguela Current', t: 'cold', p: [[15, -36], [12.8, -29], [10.7, -22.5], [8.5, -16], [4, -10]], d: 'Flows north along the southwest coast of Africa toward the equator.', f: 'Cold water rises here too, and it feeds a rich fishing area.', s: [UP, 'NOAA: Upwelling'] },
  { id: 'canary', name: 'Canary Current', t: 'cold', p: [[-15, 41], [-18.6, 35], [-19.5, 29.5], [-20.8, 23], [-21.5, 17]], d: 'Flows south past northwest Africa.', f: 'It is wide and slow. The Gulf Stream, on the other side of the same ocean, is narrow and fast.', s: [GY, 'NOAA: Boundary currents'] },
  { id: 'labrador', name: 'Labrador Current', t: 'cold', p: [[-60, 67], [-59.5, 61.5], [-54.5, 56], [-50.8, 51], [-49.5, 46.5]], d: 'Flows south from the Arctic past Canada and meets the warm Gulf Stream.' },
  { id: 'east-greenland', name: 'East Greenland Current', t: 'cold', p: [[-6, 78], [-12, 74], [-18.5, 70.6], [-26, 67.8], [-35.5, 65], [-40, 61]], d: 'Carries icy Arctic water south along the east side of Greenland.' },
  { id: 'oyashio', name: 'Oyashio', t: 'cold', p: [[164.3, 54.5], [161.5, 51], [155.5, 46.5], [149, 43], [145, 40.3]], d: 'Flows southwest from the Bering Sea toward Japan, where it meets the warm Kuroshio.' },
  { id: 'west-australian', name: 'West Australian Current', t: 'cold', p: [[111.5, -37], [110.5, -31], [109.8, -25.5], [106, -20.5], [98, -18]], d: 'Flows north along the west coast of Australia toward the equator.' },
  { id: 'west-wind-drift', name: 'West Wind Drift (Antarctic Circumpolar Current)', short: 'West Wind Drift', t: 'cold', wide: 1.7, p: [[-180, -58], [-150, -57.5], [-120, -58.5], [-92, -59.5], [-66, -59], [-45, -55.5], [-20, -52], [10, -50], [40, -51], [70, -54], [100, -55], [130, -55.5], [155, -58], [180, -58]], d: 'Flows east all the way around Antarctica, pushed by strong west winds. No land blocks its path.' }
];
export const CURRENT_LINK = NOAA;
const COL = { warm: ['255,122,78', '#ff9b74'], cold: ['92,196,255', '#8fd6ff'] };
const D = Math.PI / 180;

/** Smooth path through the points (Catmull-Rom), shifted sideways by off degrees. */
function lane(p, off, n) {
  const out = [], N = p.length - 1;
  for (let k = 0; k <= n; k++) {
    const u = k / n * N, i = Math.min(N - 1, Math.floor(u)), t = u - i, a = p[Math.max(0, i - 1)], b = p[i], c = p[i + 1], d = p[Math.min(N, i + 2)];
    const f = j => 0.5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t * t + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t * t * t);
    out.push([f(0), f(1)]);
  }
  return out.map((q, k) => { const a = out[Math.max(0, k - 1)], b = out[Math.min(n, k + 1)], c = Math.cos(q[1] * D), dx = (b[0] - a[0]) * c, dy = b[1] - a[1], L = Math.hypot(dx, dy) || 1; return [q[0] - dy / L * off / Math.max(0.2, c), q[1] + dx / L * off]; });
}

export class CurrentsLayer {
  constructor(app) {
    this.app = app; this.on = false; this.t = 0; this.focus = null;
    this.canvas = document.createElement('canvas'); this.canvas.className = 'we-flow'; this.canvas.setAttribute('aria-hidden', 'true'); this.canvas.hidden = true;
    app.el.stage.insertBefore(this.canvas, app.el.labels); this.ctx = this.canvas.getContext('2d');
    this.lanes = []; let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    for (const c of CURRENTS) {
      let km = 0; c.p.forEach((q, i) => { if (i) { const o = c.p[i - 1]; km += Math.hypot((q[0] - o[0]) * Math.cos(q[1] * D), q[1] - o[1]) * 111; } }); c.km = km;
      const n = Math.max(14, Math.round(km / 170)), w = (c.wide || 1) * 0.62;
      for (const o of [-2, -1, 0, 1, 2]) this.lanes.push({ c, mid: o === 0, pts: lane(c.p, o * w * 0.5, n), n, parts: Array.from({ length: Math.max(2, Math.round(km / 1500)) }, (_, i, a) => (i + rnd() * 0.9) / 3 / Math.max(1, km / 4500)), scr: null });
    }
    this.lanes.forEach(l => { const m = l.parts.length; l.parts = l.parts.map((_, i) => (i + rnd() * 0.8) / m); });
  }
  set(on) { this.on = on; this.canvas.hidden = !on; if (!on) { this.focus = null; this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height); } this.dirty = true; }
  frame(dt, moved) {
    if (!this.on) return;
    const still = this.app.reduced() || this.paused; if (still && !moved && !this.dirty) return; this.dirty = false;
    const st = this.app.el.stage, W = st.clientWidth, H = st.clientHeight, dpr = Math.min(2, devicePixelRatio || 1), cv = this.canvas, g = this.ctx, v = this.app.view;
    if (cv.width !== Math.round(W * dpr) || cv.height !== Math.round(H * dpr)) { cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); moved = true; }
    if (moved || !this.lanes[0].scr) for (const l of this.lanes) l.scr = l.pts.map(q => { const p = v.project(q[1], ((q[0] + 540) % 360) - 180); return [p.x, p.y, p.facing]; });
    if (!still) this.t += Math.min(60, dt) / 1000;
    g.setTransform(dpr, 0, 0, dpr, 0, 0); g.clearRect(0, 0, W, H); g.lineCap = 'round'; g.lineJoin = 'round';
    const z = Math.max(0.75, Math.min(2.4, 2.9 / v.view().dist)), jump = W * 0.4;
    for (const l of this.lanes) {
      const dim = this.focus && this.focus !== l.c.id ? 0.22 : 1, rgb = COL[l.c.t][0], S = l.scr;
      if (l.mid) { g.lineWidth = 11 * z * (l.c.wide || 1); for (let i = 0; i < l.n; i++) { const a = S[i], b = S[i + 1]; if (a[2] < 0.06 || Math.abs(a[0] - b[0]) > jump) continue; const e = Math.min(1, i / 3, (l.n - i) / 3); g.strokeStyle = `rgba(${rgb},${(0.17 * dim * e * Math.min(1, a[2] * 4)).toFixed(3)})`; g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(b[0], b[1]); g.stroke(); } }
      const speed = 420 / l.c.km, tail = Math.min(0.3, 620 / l.c.km);   // map speed for reading the arrows, not the real speed
      for (const s0 of l.parts) {
        const head = (s0 + this.t * speed) % 1, at = u => { const x = u * l.n, i = Math.min(l.n - 1, Math.floor(x)), f = x - i, a = S[i], b = S[i + 1]; return Math.abs(a[0] - b[0]) > jump ? null : [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f, a[2]]; };
        const edge = Math.min(1, head * 7, (1 - head) * 7); let last = at(head), first = last, prev = null; if (!last || last[2] < 0.06) continue;
        for (let k = 1; k <= 7; k++) { const u = head - tail * k / 7; if (u < 0) break; const q = at(u); if (!q || q[2] < 0.06) break; if (k === 1) prev = q;
          g.strokeStyle = `rgba(${rgb},${(0.95 * dim * edge * (1 - k / 8) * Math.min(1, q[2] * 4)).toFixed(3)})`; g.lineWidth = (l.mid ? 2.6 : 1.6) * z * (1 - k / 11); g.beginPath(); g.moveTo(last[0], last[1]); g.lineTo(q[0], q[1]); g.stroke(); last = q; }
        if (l.mid && prev) { const an = Math.atan2(first[1] - prev[1], first[0] - prev[0]), r = 6.5 * z; g.fillStyle = `rgba(${l.c.t === 'warm' ? '255,190,160' : '190,232,255'},${(dim * edge).toFixed(3)})`; g.beginPath(); g.moveTo(first[0] + Math.cos(an) * r, first[1] + Math.sin(an) * r); g.lineTo(first[0] + Math.cos(an + 2.45) * r, first[1] + Math.sin(an + 2.45) * r); g.lineTo(first[0] + Math.cos(an - 2.45) * r, first[1] + Math.sin(an - 2.45) * r); g.fill(); }
      }
    }
  }
  near(x, y, px = 15) {
    const r = this.app.el.stage.getBoundingClientRect(); let best = null, bd = px * px;
    for (const l of this.lanes) if (l.mid && l.scr) for (const p of l.scr) { if (p[2] < 0.06) continue; const d = (p[0] - (x - r.left)) ** 2 + (p[1] - (y - r.top)) ** 2; if (d < bd) { bd = d; best = l.c; } }
    return best;
  }
  legend() { return `<h3>Ocean currents</h3><ul><li><i style="background:${COL.warm[1]}"></i><b>Warm</b> <small>moving away from the equator or along it</small></li><li><i style="background:${COL.cold[1]}"></i><b>Cold</b> <small>bringing cool water</small></li></ul><p class="we-note">Arrows show direction, not real speed. Click a current to read about it. Simplified from <a href="${NOAA}" target="_blank" rel="noopener">NOAA’s map</a>.</p>`; }
}
