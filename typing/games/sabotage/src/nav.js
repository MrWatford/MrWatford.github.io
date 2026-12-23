// Collision mask, line of sight and path finding, all built from the same map shapes so they always agree.
const M = 5, N = 20; // fine mask cell, navigation cell
export const RADIUS = 14;
const inPoly = (p, x, y) => { let c = false; for (let i = 0, j = p.length - 1; i < p.length; j = i++) { const [a, b] = p[i], [d, e] = p[j]; if ((b > y) !== (e > y) && x < (d - a) * (y - b) / (e - b) + a) c = !c; } return c; };

export class Nav {
  constructor(map) {
    this.map = map; this.mw = Math.ceil(map.w / M); this.mh = Math.ceil(map.h / M);
    this.walk = new Uint8Array(this.mw * this.mh); this.sight = new Uint8Array(this.mw * this.mh); this.regionAt = new Uint8Array(this.mw * this.mh).fill(255);
    const up = map.wallH / M | 0;
    map.regions.forEach((r, ri) => {
      for (let j = Math.floor(r.y / M); j < (r.y + r.h) / M; j++) for (let i = Math.floor(r.x / M); i < (r.x + r.w) / M; i++) {
        if (!inPoly(r.poly, i * M + M / 2, j * M + M / 2)) continue;
        const k = j * this.mw + i; this.walk[k] = 1;
        const old = this.regionAt[k]; if (old === 255 || map.regions[old].kind === 'pass') this.regionAt[k] = ri;
        for (let u = 0; u <= up; u++) { const q = k - u * this.mw; if (q >= 0) this.sight[q] = 1; }
      }
    });
    for (const p of map.props) if (!p.soft) this.stamp(p, 0);
    this.lids = new Uint8Array(this.mw * this.mh); this.closed = new Set(); this.doorBits = new Uint8Array(this.mw * this.mh); this.version = 0; this.fields = new Map();
    this.nw = Math.ceil(map.w / N); this.nh = Math.ceil(map.h / N); this.buildGrid();
  }
  stamp(p, v) {
    const cx = p.x + p.w / 2, cy = p.y + p.d / 2;
    for (let y = p.y; y < p.y + p.d; y += M) for (let x = p.x; x < p.x + p.w; x += M) {
      if (p.oval && ((x - cx) / (p.w / 2)) ** 2 + ((y - cy) / (p.d / 2)) ** 2 > 1) continue;
      this.walk[(y / M | 0) * this.mw + (x / M | 0)] = v;
    }
  }
  /** Automatic doors block sight while nobody stands near them (walking through is always allowed). */
  setLid(door, shut) { const top = door.axis === 'h' ? door.y - this.map.wallH : door.lid, end = door.axis === 'h' ? door.y + door.h : top + 10; for (let y = top; y < end; y += M) for (let x = door.x; x < door.x + door.w; x += M) this.lids[(y / M | 0) * this.mw + (x / M | 0)] = shut ? 1 : 0; }
  setDoor(door, shut) {
    if (shut === this.closed.has(door.id)) return;
    shut ? this.closed.add(door.id) : this.closed.delete(door.id);
    const top = door.y - this.map.wallH;
    for (let y = door.y - (door.axis === 'h' ? this.map.wallH : 0); y < door.y + door.h; y += M) for (let x = door.x; x < door.x + door.w; x += M) this.doorBits[(y / M | 0) * this.mw + (x / M | 0)] = shut ? 1 : 0;
    void top; this.version++; this.fields.clear(); this.buildGrid();
  }
  open(x, y) { const k = (y / M | 0) * this.mw + (x / M | 0); return this.walk[k] === 1 && !this.doorBits[k]; }
  free(x, y, r = RADIUS) { const d = r * .71; return this.open(x - r, y) && this.open(x + r, y) && this.open(x, y - r * .7) && this.open(x, y + r * .7) && this.open(x - d, y - d * .7) && this.open(x + d, y - d * .7) && this.open(x - d, y + d * .7) && this.open(x + d, y + d * .7); }
  buildGrid() { this.grid = new Uint8Array(this.nw * this.nh); for (let j = 0; j < this.nh; j++) for (let i = 0; i < this.nw; i++) this.grid[j * this.nw + i] = this.free(i * N + N / 2, j * N + N / 2, RADIUS + 1) ? 1 : 0; }
  region(x, y) { const k = this.regionAt[(y / M | 0) * this.mw + (x / M | 0)]; return k === 255 || k === undefined ? null : this.map.regions[k]; }
  /** Room or hall id for a spot; doorways count as the room they lead to. */
  place(x, y) { const r = this.region(x, y); return r ? (r.kind === 'pass' ? r.of : r.id) : null; }
  sees(x0, y0, x1, y1) {
    const d = Math.hypot(x1 - x0, y1 - y0), n = Math.ceil(d / 6);
    for (let i = 1; i < n; i++) { const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n, k = (y / M | 0) * this.mw + (x / M | 0); if (!this.sight[k] || this.doorBits[k] || this.lids[k]) return false; }
    return true;
  }
  /** Distance a sight ray travels before a wall (used to draw the light shape). */
  ray(x, y, ax, ay, max) { const hit = d => { const k = ((y + ay * d) / M | 0) * this.mw + ((x + ax * d) / M | 0); return !this.sight[k] || this.doorBits[k] || this.lids[k]; }; let d = 0; while (d < max) { d += 8; if (hit(d)) { while (d > 1 && hit(d)) d -= 1; return d; } } return max; }
  nearCell(x, y) {
    const ci = x / N | 0, cj = y / N | 0; let best = -1, bd = 1e9;
    for (let r = 0; r < 6; r++) { for (let j = cj - r; j <= cj + r; j++) for (let i = ci - r; i <= ci + r; i++) { if (Math.max(Math.abs(i - ci), Math.abs(j - cj)) !== r) continue; const k = j * this.nw + i; if (this.grid[k]) { const d = Math.hypot(i * N + N / 2 - x, j * N + N / 2 - y); if (d < bd) { bd = d; best = k; } } } if (best >= 0) return best; }
    return -1;
  }
  /** Walking-distance field toward one goal (cached until a door changes). */
  field(gx, gy) {
    const goal = this.nearCell(gx, gy); if (goal < 0) return null;
    let f = this.fields.get(goal); if (f) return f;
    if (this.fields.size > 160) this.fields.delete(this.fields.keys().next().value);
    f = new Float32Array(this.nw * this.nh).fill(1e9); f[goal] = 0;
    const heap = [[0, goal]], w = this.nw, g = this.grid;
    const push = e => { let i = heap.push(e) - 1; while (i) { const p = (i - 1) >> 1; if (heap[p][0] <= e[0]) break; heap[i] = heap[p]; i = p; } heap[i] = e; };
    const pop = () => { const t = heap[0], e = heap.pop(); if (heap.length) { let i = 0; for (;;) { let c = 2 * i + 1; if (c >= heap.length) break; if (c + 1 < heap.length && heap[c + 1][0] < heap[c][0]) c++; if (heap[c][0] >= e[0]) break; heap[i] = heap[c]; i = c; } heap[i] = e; } return t; };
    while (heap.length) {
      const [d, k] = pop(); if (d > f[k] + .01) continue;
      for (const [o, c] of [[1, 1], [-1, 1], [w, 1], [-w, 1], [w + 1, 1.42], [w - 1, 1.42], [-w + 1, 1.42], [-w - 1, 1.42]]) {
        const q = k + o; if (!g[q]) continue;
        if (c > 1 && !(g[k + (o > 0 ? w : -w)] && g[k + (((o + w * 2) % w) === 1 ? 1 : -1)])) continue;
        const nd = d + c * N; if (nd < f[q] - .01) { f[q] = nd; push([nd, q]); }
      }
    }
    this.fields.set(goal, f); return f;
  }
  dist(x, y, gx, gy) { const f = this.field(gx, gy), k = this.nearCell(x, y); return f && k >= 0 ? f[k] : 1e9; }
  clearWalk(x0, y0, x1, y1) { const n = Math.ceil(Math.hypot(x1 - x0, y1 - y0) / 8); for (let i = 1; i <= n; i++) if (!this.free(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, RADIUS + .5)) return false; return true; }
  path(x, y, gx, gy) {
    const f = this.field(gx, gy); if (!f) return null; let k = this.nearCell(x, y); if (k < 0 || f[k] >= 1e9) return null;
    const pts = [], w = this.nw; let guard = 0;
    while (f[k] > 0 && guard++ < 2000) {
      let b = k, bv = f[k];
      for (const o of [1, -1, w, -w, w + 1, w - 1, -w + 1, -w - 1]) if (f[k + o] < bv) { bv = f[k + o]; b = k + o; }
      if (b === k) break; k = b; pts.push([(k % w) * N + N / 2, (k / w | 0) * N + N / 2]);
    }
    if (this.free(gx, gy)) pts.push([gx, gy]);
    // pull the string tight so characters walk natural lines instead of a grid
    const out = []; let cx = x, cy = y, i = 0;
    while (i < pts.length) { let j = Math.min(pts.length - 1, i + 26); while (j > i && !this.clearWalk(cx, cy, pts[j][0], pts[j][1])) j--; out.push(pts[j]); [cx, cy] = pts[j]; i = j + 1; }
    return out;
  }
  /** Move with sliding along walls (including slanted ones). */
  slide(c, dx, dy) {
    if (this.free(c.x + dx, c.y + dy)) { c.x += dx; c.y += dy; return; }
    const m = Math.hypot(dx, dy);
    if (dx && this.free(c.x + dx, c.y)) { c.x += dx; return; } if (dy && this.free(c.x, c.y + dy)) { c.y += dy; return; }
    for (const s of [.7, -.7]) { const nx = Math.abs(dx) > Math.abs(dy) ? dx * .7 : m * s, ny = Math.abs(dx) > Math.abs(dy) ? m * s : dy * .7; if (this.free(c.x + nx, c.y + ny)) { c.x += nx; c.y += ny; return; } }
  }
}
