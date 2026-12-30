// Surface textures painted by code when a level loads: floor slabs, sand, snowy stone, packed earth and metal panels.
import { THREE } from './geo.js';
import { rng, clamp, lerp } from '../util.js';

const S = 512;
function noiser(seed) {
  const r = rng(seed), T = new Float32Array(65536); for (let i = 0; i < T.length; i++) T[i] = r();
  const at = (x, y, p) => T[(((y % p) + p) % p * 251 + ((x % p) + p) % p * 7 + p * 131) & 65535];
  const n = (x, y, p) => { const i = Math.floor(x), j = Math.floor(y); let u = x - i, v = y - j; u = u * u * (3 - 2 * u); v = v * v * (3 - 2 * v); return lerp(lerp(at(i, j, p), at(i + 1, j, p), u), lerp(at(i, j + 1, p), at(i + 1, j + 1, p), u), v); };
  /** Repeating cloud noise; f = whole number of bumps across the picture */
  return { fbm: (u, v, f, o = 4) => { let s = 0, a = .5, m = 0; for (let k = 0; k < o; k++) { s += a * n(u * f, v * f, f); m += a; a *= .5; f *= 2; } return s / m; }, r: (i, j) => at(i, j, 256), rand: r };
}
const hex = h => { const c = parseInt(h.slice(1), 16); return [c >> 16, (c >> 8) & 255, c & 255]; };
const mix = (a, b, t) => [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)];
const st = (a, b, x) => { x = clamp((x - a) / (b - a), 0, 1); return x * x * (3 - 2 * x); };

/** Slab pattern: rows of stones with uneven widths. Returns [edge distance, stone id]. */
function slabs(N, rows, cols, jitter) {
  return (u, v) => { const y = v * rows, j = Math.floor(y), fy = y - j, sh = N.r(j, 3) * .8, x = u * cols + sh; let i = Math.floor(x), fx = x - i; const w = k => (N.r(((k % cols) + cols) % cols, j + 40) - .5) * jitter; const a = w(i), b = 1 + w(i + 1); let L = fx - a, R = b - fx; if (L < 0) { i--; R = -L; L = 1; } else if (R < 0) { i++; L = -R; R = 1; } return [Math.min(L * S / cols, R * S / cols, fy * S / rows, (1 - fy) * S / rows), ((i % cols) + cols) % cols + j * 37]; };
}
function cells(N, f) {
  return (u, v) => { const x = u * f, y = v * f, i = Math.floor(x), j = Math.floor(y); let a = 9, b = 9, id = 0; for (let q = -1; q < 2; q++) for (let p = -1; p < 2; p++) { const m = ((i + p) % f + f) % f, n = ((j + q) % f + f) % f, dx = i + p + N.r(m, n + 90) - x, dy = j + q + N.r(m + 60, n) - y, d = Math.sqrt(dx * dx + dy * dy); if (d < a) { b = a; a = d; id = m + n * 31; } else if (d < b) b = d; } return [(b - a), id]; };
}

const KINDS = {
  flag(N) { const P = slabs(N, 5, 4, .45), g = hex('#7aa544'); return (u, v) => { const w = N.fbm(u, v, 8, 3) - .5, [d, id] = P((u + w * .012 + 1) % 1, (v + w * .02 + 1) % 1), t = N.r(id, 5), n = N.fbm(u, v, 32, 3), e = st(2, 9, d); let c = mix(hex('#cfc3a6'), hex('#efe6d0'), t); c = mix(c, hex('#b8a98c'), st(.55, .8, N.fbm(u, v, 6)) * .45); c = c.map(q => q * (.9 + n * .2)); const moss = st(.5, .62, N.fbm(u + .3, v, 5, 4)); c = mix(mix(hex('#8d8064'), g, moss), c, e); return [c, e * .8 + n * .12 + t * .1, .86 - .12 * e, 0]; }; },
  sand(N) { const P = slabs(N, 4, 4, .3); return (u, v) => { const [d, id] = P(u, v), t = N.r(id, 7), n = N.fbm(u, v, 40, 3), e = st(1, 8, d), dr = st(.46, .6, N.fbm(u, v, 4, 4)), rip = Math.sin((v * 26 + N.fbm(u, v, 5, 2) * 5) * 6.283) * .5 + .5; const s = mix(hex('#e8b97c'), hex('#dba568'), t).map(q => q * (.92 + n * .16)); const stone = mix(hex('#a26e41'), s, e), sand = mix(hex('#f3d49b'), hex('#e7c083'), rip * .6).map(q => q * (.95 + n * .1)); return [mix(stone, sand, dr), lerp(e * .8 + t * .1, .75 + rip * .12, dr), .92, 0]; }; },
  frost(N) { const P = slabs(N, 5, 5, .4); return (u, v) => { const [d, id] = P(u, v), t = N.r(id, 9), n = N.fbm(u, v, 40, 3), e = st(1, 8, d), sn = st(.5, .6, N.fbm(u, v, 5, 5) + (1 - e) * .1); const s = mix(hex('#8496b0'), hex('#a3b4ca'), t).map(q => q * (.9 + n * .2)), c = mix(mix(hex('#5d6e88'), s, e), hex('#f1f7ff'), sn); return [c, lerp(e * .7 + t * .1, .95 + n * .1, sn), lerp(.45, .95, sn), 0]; }; },
  dirt(N) { const P = cells(N, 9); return (u, v) => { const w = N.fbm(u, v, 8, 2) * .02, [d, id] = P((u + w) % 1, (v + w) % 1), n = N.fbm(u, v, 40, 3), big = N.fbm(u, v, 4, 4), t = N.r(id, 2), show = st(.42, .56, big + (t - .5) * .16), e = st(.05, .2, d) * show; const dirt = mix(hex('#b08e62'), hex('#cba874'), n), stone = mix(hex('#a49b86'), hex('#c4bba4'), t).map(q => q * (.88 + n * .24)); let c = mix(dirt, stone, e); const m = st(.56, .68, N.fbm(u + .4, v + .2, 6, 4)); c = mix(c, hex('#7c9a48'), m * .75 * (1 - e * .5)); return [c, e * .8 + n * .2 + m * .15, .93, 0]; }; },
  panel(N) { return (u, v) => { const g = 4, x = u * g, y = v * g, i = Math.floor(x), j = Math.floor(y), fx = x - i, fy = y - j, d = Math.min(fx, 1 - fx, fy, 1 - fy) * S / g, t = N.r(i, j + 20), n = N.fbm(u, v, 64, 2), e = st(1, 5, d), inner = Math.min(Math.abs(fx - .5), Math.abs(fy - .5)) * S / g, sub = t > .62 ? st(.5, 2.5, inner) : 1, bolt = Math.hypot(Math.min(fx, 1 - fx) - .09, Math.min(fy, 1 - fy) - .09) * S / g; let c = mix(hex('#5b638c'), hex('#7a83ad'), t).map(q => q * (.93 + n * .14)); c = mix(hex('#23274a'), c, e * (.4 + .6 * sub)); if (bolt < 4) c = c.map(q => q * 1.25); const line = (i % 2 === 0 && Math.abs(fx) * S / g < 1.6) || (j % 4 === 0 && fy * S / g < 1.6) ? 1 : 0; return [c, e * .8 * (.6 + .4 * sub) + (bolt < 4 ? .2 : 0), .36 + n * .12 + (1 - e) * .3, line]; }; },
};
const cache = new Map();
export function floorMaps(kind, aniso = 8) {
  if (cache.has(kind)) return cache.get(kind);
  const N = noiser(kind.length * 97 + kind.charCodeAt(0)), F = KINDS[kind](N), al = new Uint8Array(S * S * 4), H = new Float32Array(S * S), nr = new Uint8Array(S * S * 4), glow = new Uint8Array(S * S * 4); let any = 0;
  for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) { const k = y * S + x, [c, h, r, g] = F(x / S, y / S); al[k * 4] = clamp(c[0], 0, 255); al[k * 4 + 1] = clamp(c[1], 0, 255); al[k * 4 + 2] = clamp(c[2], 0, 255); al[k * 4 + 3] = 255; H[k] = h; nr[k * 4 + 3] = clamp(r * 255, 0, 255); if (g) { any = 1; glow[k * 4] = glow[k * 4 + 1] = glow[k * 4 + 2] = 255 * g; } glow[k * 4 + 3] = 255; }
  for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) { const k = y * S + x, dx = H[y * S + (x + 1) % S] - H[y * S + (x + S - 1) % S], dy = H[((y + 1) % S) * S + x] - H[((y + S - 1) % S) * S + x], l = Math.hypot(dx * 3, dy * 3, 1); nr[k * 4] = (-dx * 3 / l * .5 + .5) * 255; nr[k * 4 + 1] = (-dy * 3 / l * .5 + .5) * 255; nr[k * 4 + 2] = (1 / l * .5 + .5) * 255; }
  const mk = (d, srgb) => { const t = new THREE.DataTexture(d, S, S); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = aniso; if (srgb) t.colorSpace = THREE.SRGBColorSpace; t.needsUpdate = true; return t; };
  const o = { map: mk(al, true), normal: mk(nr), glow: any ? mk(glow) : null }; cache.set(kind, o); return o;
}
let grain; /** Soft grey noise used to break up flat walls and hills */
export function grainMap() { if (grain) return grain; const N = noiser(5), n = 256, d = new Uint8Array(n * n * 4); for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const k = (y * n + x) * 4, a = N.fbm(x / n, y / n, 6, 5), b = N.fbm(x / n + .5, y / n, 24, 3); d[k] = a * 255; d[k + 1] = b * 255; d[k + 2] = 0; d[k + 3] = 255; } grain = new THREE.DataTexture(d, n, n); grain.wrapS = grain.wrapT = THREE.RepeatWrapping; grain.magFilter = THREE.LinearFilter; grain.minFilter = THREE.LinearMipmapLinearFilter; grain.generateMipmaps = true; grain.needsUpdate = true; return grain; }
export { noiser };
