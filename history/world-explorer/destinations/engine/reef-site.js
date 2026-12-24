// The shape of one piece of reef, about 600 by 500 m, made in fine detail: lagoon sand with coral mounds, the reef flat,
// the crest where waves break, and the outer slope with its ridges and grooves. Plain numbers only, so tests can use it too.
const hsh = (i, j) => { const q = Math.sin(i * 127.1 + j * 311.7) * 43758.5453; return q - Math.floor(q); };
export const noise = (x, z) => { const i = Math.floor(x), j = Math.floor(z), u = x - i, v = z - j, s = u * u * (3 - 2 * u), t = v * v * (3 - 2 * v); return (hsh(i, j) * (1 - s) + hsh(i + 1, j) * s) * (1 - t) + (hsh(i, j + 1) * (1 - s) + hsh(i + 1, j + 1) * s) * t; };
const fbm = (x, z) => { const a = 0.83 * x - 0.56 * z, b = 0.56 * x + 0.83 * z; return noise(a, b) * 0.52 + noise(b * 2.07 + 5, a * 2.07) * 0.30 + noise(a * 4.3, b * 4.3 + 8) * 0.18; };
export const step = (v, a, b) => { const t = Math.max(0, Math.min(1, (v - a) / (b - a))); return t * t * (3 - 2 * t); };
/** E = a point on the reef edge, OUT = direction toward the open sea, TAN = along the edge */
export const FRAME = { E: [45, 3350], OUT: [0.887, 0.462], TAN: [-0.462, 0.887], box: [-370, 3040, 620, 500] };
/** (metres outward, metres along the edge) -> x, z */
export const place = (a, s) => [FRAME.E[0] + FRAME.OUT[0] * a + FRAME.TAN[0] * s, FRAME.E[1] + FRAME.OUT[1] * a + FRAME.TAN[1] * s];
/** The dive: outward, along, depth */
export const ROUTE = [[-236, -20, -4.6], [-214, -12, -5.8], [-194, 4, -5.9], [-172, 9, -5.0], [-150, 3, -3.4], [-120, -4, -2.3], [-82, -2, -2.3], [-42, 3, -2.4], [-12, 2, -2.7], [14, 0, -4.4], [34, -5, -8.4], [50, -20, -11.5], [58, -48, -11], [56, -82, -10.6], [50, -116, -9.8]];
/** coral mounds set by hand around the garden: outward, along, radius, height */
export const MOUNDS = [[-196, -9, 8.5, 4.3], [-185, 17, 8, 4.0], [-207, 22, 5.5, 2.6], [-176, -8, 6, 3.4], [-222, 0, 3.4, 1.5], [-224, -34, 6, 3.0], [-204, -32, 9, 4.6], [-238, 14, 4.5, 2.0], [-166, 26, 9, 4.4], [-168, -26, 8, 4.0], [-207.5, -16.5, 3.2, 1.7], [-205, 3.5, 3.0, 1.5], [-210.5, -10.2, 1.7, 0.7], [-209, 6.8, 1.8, 0.9]];
export function makeSite(base, edge) {
  const { E, OUT, TAN } = FRAME, R = ROUTE.map(([a, s]) => place(a, s)), M = MOUNDS.map(([a, s, r, h]) => [...place(a, s), r, h]);
  const route = (x, z) => { let b = 1e9; for (let i = 1; i < R.length; i++) { const [ax, az] = R[i - 1], dx = R[i][0] - ax, dz = R[i][1] - az, t = Math.max(0, Math.min(1, ((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz))); b = Math.min(b, Math.hypot(x - ax - dx * t, z - az - dz * t)); } return b; };
  const mound = (x, z) => { let b = 0, k = 0; const w = 1 + (noise(x / 3.1, z / 3.1) - 0.5) * 0.5 + (noise(x / 1.2, z / 1.2) - 0.5) * 0.18; const put = (cx, cz, r, h) => { const d = Math.hypot(x - cx, z - cz) / (r * w); if (d < 1) { const q = Math.pow(1 - d * d, 0.62) * h * (0.86 + 0.28 * noise(x / 1.7 + 9, z / 1.7)); b = Math.max(b, q); k = Math.max(k, step(1 - d, 0, 0.05)); } }; for (const m of M) put(...m); const G = 31, I = Math.floor(x / G), J = Math.floor(z / G); for (let i = I - 1; i <= I + 1; i++) for (let j = J - 1; j <= J + 1; j++) { if (hsh(i, j + 50) > 0.46) continue; const cx = (i + 0.25 + 0.5 * hsh(i + 9, j)) * G, cz = (j + 0.25 + 0.5 * hsh(i, j + 9)) * G; if (M.some(m => Math.hypot(m[0] - cx, m[1] - cz) < m[2] + 13)) continue; put(cx, cz, 3 + 5 * hsh(i + 3, j + 4), 1.2 + 3.2 * hsh(i + 5, j + 2)); } return [b, k]; };
  /** [height, how much living reef 0..1, metres outside the edge] */
  return (x, z) => {
    let h = base(x, z); const u = edge(x, z), s = (x - E[0]) * TAN[0] + (z - E[1]) * TAN[1], n1 = noise(x / 23, z / 23), n2 = noise(x / 6, z / 6), n3 = noise(x / 2.1, z / 2.1); let k = 0;
    const ks = step(u, 2, 20) * (1 - step(u, 70, 125)), t = (s + (n1 - 0.5) * 13 + (n2 - 0.5) * 3) / 19, f = Math.abs(t - Math.floor(t) - 0.5) * 2, sp = 1 - step(f, 0.52, 0.86); // ridges and grooves
    h += ks * (sp * 2.7 - 1.7 + (n3 - 0.5) * 0.9 * sp); k = Math.max(k, ks * sp * (0.65 + 0.5 * n2)); k = Math.max(k, step(u, 55, 80) * (1 - step(u, 130, 175)) * step(fbm(x / 14 + 4, z / 14), 0.44, 0.58) * 0.8);
    const kf = step(u, -150, -118) * (1 - step(u, 2, 14)); h += kf * ((n2 - 0.5) * 0.55 + (n3 - 0.5) * 0.30 - 1.0 * step(fbm(x / 26 + 3, z / 26), 0.52, 0.66) * (1 - step(u, -40, -15))); k = Math.max(k, kf * (0.30 + 0.75 * step(fbm(x / 13 + 40, z / 13), 0.40, 0.56)) * (0.75 + 0.25 * step(u, -45, -10)));
    const kb = step(u, -196, -165) * (1 - step(u, -135, -110)); k = Math.max(k, kb * step(fbm(x / 12 + 13, z / 12), 0.44, 0.56)); h += kb * step(fbm(x / 12 + 13, z / 12), 0.44, 0.60) * 1.1;
    const kl = 1 - step(u, -178, -140); if (kl > 0) { const [b, q] = mound(x, z); h += b * kl; k = Math.max(k, q * kl); } h += (n1 - 0.5) * 0.5;
    const d = route(x, z); if (d < 12 && u > -165 && u < 40) { const w = 1 - step(d, 3.2, 8.5); if (w > 0) { const y = -4.3 - Math.max(0, u) * 0.24 + (n2 - 0.5) * 0.5; if (h > y) { h += (y - h) * w; k *= 1 - w; } } }
    return [Math.min(h, -0.32), Math.min(1, k), u];
  };
}
