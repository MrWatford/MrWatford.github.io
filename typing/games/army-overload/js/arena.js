// Turns a level description into something soldiers can walk on: solid shapes, a distance map and path maps.
// Arena coordinates: x runs left to right with 0 in the middle, y runs from the allied base (0) up to the enemy side (l).
import { clamp } from './util.js';

export const CS = 0.5;              // size of one path-map square
const PAD = 4;                      // empty squares kept around the arena

/** Reads a gate label such as "x5", "+40", "-10" or "/2". */
export function parseGate(s) {
  const op = { x: 'mul', '+': 'add', '-': 'sub', '/': 'div' }[s[0]], v = +s.slice(1);
  if (!op || !Number.isInteger(v) || v < 1) throw new Error('Bad gate value: ' + s);
  return { op, v };
}
export const gateLabel = g => ({ mul: '×', add: '+', sub: '−', div: '÷' })[g.op] + g.v;
export const gateGood = g => (g.op === 'mul' && g.v >= 1) || g.op === 'add';
/** The one rule for gate arithmetic: whole numbers only, never below zero. */
export function gateMath(g, n) {
  if (g.op === 'mul') return n * g.v;
  if (g.op === 'add') return n > 0 ? n + g.v : 0;
  if (g.op === 'sub') return Math.max(0, n - g.v);
  return Math.floor(n / g.v);
}

const segDist = (px, py, x1, y1, x2, y2) => {
  const dx = x2 - x1, dy = y2 - y1, t = clamp(((px - x1) * dx + (py - y1) * dy) / (dx * dx + dy * dy || 1), 0, 1);
  return Math.hypot(px - x1 - dx * t, py - y1 - dy * t);
};
const boxDist = (px, py, x, y, w, h) => {
  const qx = Math.abs(px - x) - w / 2, qy = Math.abs(py - y) - h / 2;
  return Math.hypot(Math.max(qx, 0), Math.max(qy, 0)) + Math.min(Math.max(qx, qy), 0);
};

export function compile(level) {
  const A = { level, l: level.l, walls: level.walls || [], blocks: level.blocks || [], pils: level.pils || [] };
  // Outline: [y, half] or [y, left, right]
  A.out = level.out.map(p => p.length === 2 ? [p[0], -p[1], p[1]] : p);
  A.w = 2 * Math.max(...A.out.map(p => Math.max(Math.abs(p[1]), Math.abs(p[2]))));
  const poly = [...A.out.map(p => [p[1], p[0]]), ...A.out.slice().reverse().map(p => [p[2], p[0]])];
  A.poly = poly;
  const inside = (x, y) => { let c = false; for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) { const a = poly[i], b = poly[j]; if ((a[1] > y) !== (b[1] > y) && x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]) c = !c; } return c; };
  /** Free space at a point: positive on open floor, negative inside something solid. */
  A.dist = (x, y) => {
    let d = 1e9;
    for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) d = Math.min(d, segDist(x, y, poly[j][0], poly[j][1], poly[i][0], poly[i][1]));
    if (!inside(x, y)) d = -d;
    for (const s of A.walls) d = Math.min(d, segDist(x, y, s[0], s[1], s[2], s[3]) - (s[4] || 1) / 2);
    for (const b of A.blocks) d = Math.min(d, boxDist(x, y, b[0], b[1], b[2], b[3]));
    for (const p of A.pils) d = Math.min(d, Math.hypot(x - p[0], y - p[1]) - p[2]);
    return d;
  };
  A.nx = Math.ceil(A.w / CS) + PAD * 2; A.ny = Math.ceil(A.l / CS) + PAD * 2;
  A.x0 = -A.w / 2 - PAD * CS; A.y0 = -PAD * CS;
  const { nx, ny } = A, sdf = A.sdf = new Float32Array(nx * ny);
  for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) sdf[j * nx + i] = A.dist(A.x0 + (i + .5) * CS, A.y0 + (j + .5) * CS);
  /** Fast version of dist() read from the saved map. */
  A.free = (x, y) => {
    let u = (x - A.x0) / CS - .5, v = (y - A.y0) / CS - .5; u = clamp(u, 0, nx - 1.001); v = clamp(v, 0, ny - 1.001);
    const i = u | 0, j = v | 0, k = j * nx + i, fx = u - i, fy = v - j;
    return (sdf[k] * (1 - fx) + sdf[k + 1] * fx) * (1 - fy) + (sdf[k + nx] * (1 - fx) + sdf[k + nx + 1] * fx) * fy;
  };
  // Gates and barricades stretch to touch the walls on both sides unless a width is given.
  const span = (x, y, w) => {
    if (w) return [x - w / 2, x + w / 2];
    let a = x, b = x; while (A.dist(a - .05, y) > .02 && a > -A.w) a -= .05; while (A.dist(b + .05, y) > .02 && b < A.w) b += .05; return [a, b];
  };
  A.gates = (level.gates || []).map((g, i) => { const [a, b] = span(g[0], g[1], g[3]); return { i, x: (a + b) / 2, y: g[1], w: b - a, a, b, ...parseGate(g[2]) }; });
  A.bars = (level.bars || []).map((g, i) => { const [a, b] = span(g[0], g[1], g[3]); return { i, x: (a + b) / 2, y: g[1], w: b - a, h: 1.3, max: g[2] }; });
  A.movs = (level.movs || []).map((m, i) => ({ i, x: m[0], y: m[1], w: m[2], dx: m[3], period: m[4], phase: m[5] || 0, h: 1.1 }));
  A.battle = level.battle ?? (Math.max(8, ...A.gates.map(g => g.y), ...A.bars.map(g => g.y)) + 3);

  A.up = field(A, y => y > A.l - 1.6, 1);
  A.down = field(A, y => y < 1.6, -1);

  // Coarser map used to find the nearest opponents
  A.hx = Math.ceil(A.w) + 2; A.hy = Math.ceil(A.l) + 2; A.hx0 = -A.w / 2 - 1; A.hy0 = -1;
  A.hpass = new Uint8Array(A.hx * A.hy);
  for (let j = 1; j < A.hy - 1; j++) for (let i = 1; i < A.hx - 1; i++) A.hpass[j * A.hx + i] = A.dist(A.hx0 + i + .5, A.hy0 + j + .5) > .22 ? 1 : 0;

  // Floor height: gentle terraces, only for looks
  const hp = level.h || [[0, 0], [A.l, 0]];
  A.height = y => { if (y <= hp[0][0]) return hp[0][1]; for (let i = 1; i < hp.length; i++) if (y <= hp[i][0]) { const t = (y - hp[i - 1][0]) / (hp[i][0] - hp[i - 1][0] || 1); return hp[i - 1][1] + (hp[i][1] - hp[i - 1][1]) * t; } return hp[hp.length - 1][1]; };
  return A;
}

/**
 * Path map to a goal row. fwd = 1 for allies (up the arena), -1 for enemies.
 * Rule: march straight ahead while the way is clear, turn only when something is in front.
 * U is the shortest route that never steps backwards; D is the plain shortest route, used where stepping back is the only way out.
 */
function field(A, goal, fwd) {
  const { nx, ny, sdf } = A, N = nx * ny, ok = k => sdf[k] > .28;
  const nb = [[1, 0, 1], [-1, 0, 1], [0, 1, 1], [0, -1, 1], [1, 1, 1.4142], [1, -1, 1.4142], [-1, 1, 1.4142], [-1, -1, 1.4142]];
  const solve = oneWay => {
    const D = new Float64Array(N).fill(1e9), heap = [];
    const push = (k, d) => { let i = heap.length; heap.push([d, k]); while (i) { const p = (i - 1) >> 1; if (heap[p][0] <= heap[i][0]) break; const t = heap[p]; heap[p] = heap[i]; heap[i] = t; i = p; } };
    const pop = () => { const top = heap[0], last = heap.pop(); if (heap.length) { heap[0] = last; let i = 0; for (;;) { let c = 2 * i + 1; if (c >= heap.length) break; if (c + 1 < heap.length && heap[c + 1][0] < heap[c][0]) c++; if (heap[c][0] >= heap[i][0]) break; const t = heap[c]; heap[c] = heap[i]; heap[i] = t; i = c; } } return top; };
    for (let j = 0; j < ny; j++) if (goal(A.y0 + (j + .5) * CS)) for (let i = 0; i < nx; i++) { const k = j * nx + i; if (ok(k)) { D[k] = 0; push(k, 0); } }
    while (heap.length) {
      const [d, k] = pop(); if (d > D[k]) continue; const i = k % nx, j = (k / nx) | 0;
      for (const [a, b, c] of nb) {
        if (oneWay && b * fwd > 0) continue;        // searching backwards from the goal, so this step would be a retreat
        const x = i + a, y = j + b; if (x < 0 || y < 0 || x >= nx || y >= ny) continue; const q = y * nx + x; if (!ok(q) || (a && b && (!ok(j * nx + x) || !ok(y * nx + i)))) continue;
        const nd = d + c * CS * (sdf[q] < .7 ? 1.5 : 1); if (nd < D[q] - 1e-9) { D[q] = nd; push(q, nd); }
      }
    }
    return D;
  };
  const D = solve(false), U = solve(true), vx = new Float32Array(N), vy = new Float32Array(N), LOOK = 5;
  for (let j = 1; j < ny - 1; j++) for (let i = 1; i < nx - 1; i++) {
    const k = j * nx + i; if (D[k] > 1e8) continue; const F = U[k] < 1e8 ? U : D;
    if (F === U) { let clear = true; for (let n = 1; n <= LOOK && clear; n++) { const q = k + fwd * nx * n; if (q < 0 || q >= N) break; if (U[q] > 1e8) clear = false; else if (U[q] === 0) break; } if (clear) { vy[k] = fwd; continue; } }
    let sx = 0, sy = 0, top = 0, tx = 0, ty = 0;     // average of every downhill neighbour gives smooth turns
    for (const [a, b, c] of nb) { const q = (j + b) * nx + i + a; if (F[q] > 1e8 || (a && b && (F[j * nx + i + a] > 1e8 || F[(j + b) * nx + i] > 1e8))) continue; const g = (F[k] - F[q]) / (c * CS); if (g > top + 1e-6) { top = g; tx = a / c; ty = b / c; } if (g > .5) { const w = g * g * g; sx += a / c * w; sy += b / c * w; } }
    if (Math.hypot(sx, sy) < .6) { sx = tx; sy = ty; }      // two equally good ways round: just pick one
    const m = Math.hypot(sx, sy) || 1; vx[k] = sx / m; vy[k] = sy / m;
  }
  // Squares inside solid edges borrow the nearest open direction so nobody freezes against a wall
  for (let pass = 0; pass < 2; pass++) for (let j = 1; j < ny - 1; j++) for (let i = 1; i < nx - 1; i++) { const k = j * nx + i; if (vx[k] || vy[k]) continue; let sx = 0, sy = 0; for (const [a, b] of nb) { const q = (j + b) * nx + i + a; sx += vx[q]; sy += vy[q]; } const m = Math.hypot(sx, sy); if (m > .1 && sdf[k] < .28) { vx[k] = sx / m; vy[k] = sy / m; } }
  return { D, vx, vy };
}
