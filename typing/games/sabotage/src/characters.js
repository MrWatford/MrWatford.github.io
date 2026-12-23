// Original crew art. Three body plans: humans (headset, jumpsuit), explorers (brimmed hat, long coat, bedroll) and robots (monitor head, treads or a wheel).
import { INK, shade, rr, fs, emblem, glow } from './draw.js';
import { HATS, OUTFITS, PATTERNS, MOVES } from './wardrobe.js';
export const COLORS = [['Tangerine', '#f07a2e'], ['Lagoon', '#1fa8a0'], ['Plum', '#8a4fc0'], ['Sunflower', '#efc02f'], ['Ocean', '#2f73d8'], ['Moss', '#5f9a3a'], ['Rosewood', '#c8435a'], ['Sky', '#6fbdf0'], ['Bubblegum', '#ee82b8'], ['Cocoa', '#90603c'], ['Mint', '#7fdcaa'], ['Slate', '#66748c'], ['Pearl', '#d9dde6'], ['Midnight', '#3a3f7a'], ['Lime', '#b4d83a']];
const SKIN = ['#f2c9a4', '#d99f73', '#a86f48', '#7a4c30', '#eab68c', '#5e3a26'], HAIR = ['#3a2418', '#14121a', '#b5622a', '#d9b25a', '#6b3a22', '#8b8f9c'];
const L = 2.3;
const limb = (c, x0, y0, x1, y1, w, col) => { c.lineCap = 'round'; c.beginPath(); c.moveTo(x0, y0); c.lineTo(x1, y1); c.strokeStyle = INK; c.lineWidth = w + L * 2; c.stroke(); c.strokeStyle = col; c.lineWidth = w; c.stroke(); };
const blob = (c, pts) => { c.beginPath(); c.moveTo(pts[0], pts[1]); for (let i = 2; i < pts.length; i += 4) c.quadraticCurveTo(pts[i], pts[i + 1], pts[i + 2], pts[i + 3]); c.closePath(); };

function face(c, x, y, skin, dir, mood, blink) { // eyes, brows and mouth
  if (dir === 'up') return; const s = dir === 'side', ox = s ? 5 : 0, e = s ? [1.5, 9] : [-5, 5];
  for (const [i, q] of e.entries()) {
    const ex = x + q + (s ? 0 : 0), w = s && i ? 2.3 : 2.9; c.fillStyle = '#fff'; c.beginPath(); c.ellipse(ex, y - .5, w, blink ? .5 : 3.5, 0, 0, 7); c.fill(); c.lineWidth = .9; c.strokeStyle = INK; c.stroke();
    if (!blink) { c.fillStyle = '#1b2033'; c.beginPath(); c.arc(ex + (s ? .9 : 0), y, 1.75, 0, 7); c.fill(); c.fillStyle = '#fff'; c.beginPath(); c.arc(ex + (s ? 1.4 : .6), y - .8, .6, 0, 7); c.fill(); }
    c.strokeStyle = INK; c.lineWidth = 1.5; c.beginPath(); const up = mood === 'worry' ? (q < x ? 1 : 1) : 0, a = mood === 'smirk' && i ? -2 : 0; c.moveTo(ex - 2.8, y - 5.6 + (mood === 'angry' ? (i ? 1.6 : -1) : up * (i ? -1.4 : 1)) + a); c.lineTo(ex + 2.8, y - 5.6 + (mood === 'angry' ? (i ? -1 : 1.6) : up * (i ? 1 : -1.4)) + a); c.stroke();
  }
  c.strokeStyle = shade(skin, -.45); c.lineWidth = 1.2; c.beginPath(); c.moveTo(x + ox * 1.1, y + 1.4); c.lineTo(x + ox * 1.1 + 1.2, y + 3); c.stroke();
  c.strokeStyle = '#5b2630'; c.lineWidth = 1.5; c.beginPath(); const mx = x + ox;
  if (mood === 'happy') { c.arc(mx, y + 4.4, 3.4, .1, 3.04); c.closePath(); c.fillStyle = '#7c2f3c'; c.fill(); } else if (mood === 'worry') c.arc(mx, y + 8, 2.6, 3.5, 5.9); else if (mood === 'smirk') { c.moveTo(mx - 3, y + 6); c.quadraticCurveTo(mx + 2, y + 7.4, mx + 4, y + 3.8); } else if (mood === 'talk') { c.ellipse(mx, y + 6, 2.3, 2, 0, 0, 7); c.fillStyle = '#7c2f3c'; c.fill(); } else c.arc(mx, y + 3, 3, .5, 2.6);
  c.stroke(); c.fillStyle = 'rgba(235,110,100,.22)'; c.beginPath(); c.arc(x + (s ? -1 : -8), y + 4, 2.4, 0, 7); c.arc(x + (s ? 11 : 8), y + 4, 2, 0, 7); c.fill();
}
function hair(c, k, col, dir) { // drawn around a head centered at 0,-60 (radius about 13)
  const s = dir === 'side', up = dir === 'up'; c.beginPath();
  if (up) { c.ellipse(0, -62, 14, k === 1 || k === 4 ? 16 : 13.5, 0, 0, 7); fs(c, col, INK, L); if (k === 4) { c.beginPath(); c.ellipse(0, -46, 5, 9, 0, 0, 7); fs(c, col, INK, L); } }
  else if (k === 0) { blob(c, [-14, -60, -16, -78, 0, -77, 16, -79, 14, -61, 11, -69, 4, -70, -4, -67, -9, -67, -12, -66, -14, -60]); fs(c, col, INK, L); }
  else if (k === 1) { blob(c, [-14, -48, -19, -78, 0, -77, 19, -78, 14, s ? -62 : -48, 12, -56, 11, -66, 0, -72, -9, -66, -11, -56, -14, -48]); fs(c, col, INK, L); }
  else if (k === 2) { for (const [x, y, r] of [[-10, -68, 6], [-4, -74, 6.5], [4, -75, 6.5], [10, -69, 6]]) { c.beginPath(); c.arc(x, y, r, 0, 7); fs(c, col, INK, L); } c.beginPath(); c.ellipse(0, -70, 11, 5, 0, 0, 7); c.fillStyle = col; c.fill(); }
  else if (k === 3) { blob(c, [-13, -62, -14, -74, -2, -74, 8, -84, 15, -72, 13, -66, 12, -63, 5, -70, -13, -62]); fs(c, col, INK, L); }
  else if (k === 4) { c.beginPath(); c.arc(s ? -9 : 0, -79, 6, 0, 7); fs(c, col, INK, L); blob(c, [-14, -58, -16, -77, 0, -76, 16, -77, 14, -60, 8, -70, 0, -70, -9, -70, -14, -58]); fs(c, col, INK, L); }
  else { blob(c, [-14, -61, -14, -76, 0, -75.5, 14, -76, 14, -62, 10, -68, 0, -69, -10, -68, -14, -61]); fs(c, col, INK, L); }
  if (!up) { c.strokeStyle = shade(col, .35); c.lineWidth = 1.5; c.beginPath(); c.arc(-2, -64, 10, 4.1, 5); c.stroke(); }
}
const tiles = new Map();
/** The crew color, or the crew color with the chosen pattern on it. */
function cloth(c, i, name, col, lt, dk) {
  if (!name || !PATTERNS[name]) return col; const k = i + name; let cv = tiles.get(k); if (!cv) { cv = document.createElement('canvas'); cv.width = cv.height = 48; const g = cv.getContext('2d'); g.fillStyle = col; g.fillRect(0, 0, 48, 48); PATTERNS[name][1](g, shade(col, .55), dk); tiles.set(k, cv); }
  const p = c.createPattern(cv, 'repeat'); p.setTransform?.(new DOMMatrix([.27, 0, 0, .27, 0, 0])); return p;
}
/** Paint the body, then the pattern and the outfit, all kept inside the body's own outline. */
function torso(c, path, fill, fit, p) { path(); fs(c, fill, INK, L); if (p.weave !== p.col || fit?.body) { c.save(); path(); c.clip(); if (p.weave !== p.col) { c.fillStyle = p.weave; c.fillRect(-22, -54, 44, 46); } fit?.body?.(c, p); c.restore(); path(); c.strokeStyle = INK; c.lineWidth = L; c.stroke(); } }
/** The crew emblem. On an outfit it sits on a badge in the crew color, so people can always be told apart. */
const patch = (c, o, x, y, r, col, fit) => { if (fit) { c.beginPath(); c.arc(x, y, r + 2.6, 0, 7); fs(c, col, INK, 1.6); } emblem(c, o.color, x, y, r, 'rgba(255,255,255,.95)'); };
/** Draw with feet at 0,0. o: {type,color,look,wear,dir,face,walk,moving,work,mood,t,id,pose} */
export function drawCharacter(c, o) {
  const col = COLORS[o.color % 15][1], dk = shade(col, -.3), lt = shade(col, .3), t = o.t || 0, side = o.dir === 'side', up = o.dir === 'up', ph = o.walk * .085, sw = o.moving ? Math.sin(ph) : 0, bob = o.moving ? Math.abs(Math.cos(ph)) * 2.6 : Math.sin(t * 2.1 + o.id) * .8, look = o.look || 0, blink = ((t * .7 + o.id * 1.37) % 3.4) < .1, w = o.wear || {}, p = { col, dk, lt, side, up, t, ex: o.type === 'explorer', bot: o.type === 'robot', weave: cloth(c, o.color % 15, w.pattern, col, lt, dk), fit: w.outfit && OUTFITS[w.outfit] ? OUTFITS[w.outfit][1] : null, hat: HATS[w.hat]?.[1], bare: w.hat === 'none', w };
  c.save(); if (side && o.face < 0) c.scale(-1, 1); c.lineJoin = 'round';
  if (!o.air) { c.fillStyle = 'rgba(4,8,18,.38)'; c.beginPath(); c.ellipse(0, 0, 19, 7, 0, 0, 7); c.fill(); }
  (o.type === 'robot' ? robot : person)(c, o, col, dk, lt, t, side, up, sw, bob, look, blink, p);
  c.restore();
}
function arms(c, o, col, glove, side, up, sw, y, spread, w = 7, t = 0) {
  const reach = o.work ? Math.sin(t * 11) * 2 : 0;
  if (o.pose) { for (const [q, s] of [[o.pose.l, -1], [o.pose.r, 1]]) { const x0 = side ? 1 : s * spread, dx = q[0] - x0, dy = q[1] - y, d = Math.hypot(dx, dy) || 1, b = Math.max(0, 26 - d) * .5; limb(c, x0, y, x0 + dx * .5 + s * b, y + dy * .5 + b * .4, w, col); limb(c, x0 + dx * .5 + s * b, y + dy * .5 + b * .4, q[0], q[1], w, col); c.beginPath(); c.arc(q[0], q[1], 4.4, 0, 7); fs(c, glove, INK, L * .9); } return; }
  if (o.cheer) { limb(c, -spread, y, -spread - 7, y - 17 + Math.sin(t * 9) * 3, w, col); limb(c, spread, y, spread + 7, y - 17 - Math.sin(t * 9) * 3, w, col); for (const s of [-1, 1]) { c.beginPath(); c.arc(s * (spread + 7), y - 20 + s * -Math.sin(t * 9) * 3, 4.4, 0, 7); fs(c, glove, INK, L * .9); } return; }
  if (o.work) { const s = up ? -1 : 1; for (const q of [-1, 1]) { limb(c, q * spread, y + 1, q * (spread - 3), y - 5 * -s * (up ? 1 : -1) + 4 * s + reach * q, w, col); c.beginPath(); c.arc(q * (spread - 3), y + 5 * s + reach * q, 4.2, 0, 7); fs(c, glove, INK, L * .9); } return; }
  if (side) { limb(c, 1, y + 1, 1 + sw * 9, y + 15 - Math.abs(sw) * 2, w, col); c.beginPath(); c.arc(1 + sw * 10, y + 17.5 - Math.abs(sw) * 2, 4.4, 0, 7); fs(c, glove, INK, L * .9); }
  else for (const s of [-1, 1]) { const q = sw * s * 3.5; limb(c, s * spread, y + 1, s * (spread + 3.5), y + 14 + q, w, col); c.beginPath(); c.arc(s * (spread + 3.8), y + 17 + q, 4.2, 0, 7); fs(c, glove, INK, L * .9); }
}
function person(c, o, col, dk, lt, t, side, up, sw, bob, look, blink, p) {
  const { fit, w } = p, skin = SKIN[w.skin ?? (look + o.id) % 6], hc = HAIR[w.tint ?? (look * 2 + o.id) % 6], ex = o.type === 'explorer', pants = ex ? '#6a5a44' : shade(col, -.45), boot = ex ? '#4a3524' : '#26324a';
  // legs and boots
  for (const s of side ? [-1, 1] : [-1, 1]) { const k = sw * s, fx = side ? k * 9 + s : s * 6.5, fy = side ? -Math.max(0, k) * 3 : -Math.max(0, k) * 5; limb(c, side ? s * 1.5 : s * 6, -21 - bob, fx, -7 + fy, 8, s < 0 && side ? shade(pants, -.2) : pants); rr(c, fx - (side ? 5 : 5.5), -9 + fy, side ? 15 : 11, 9, 4); fs(c, boot, INK, L); c.fillStyle = ex ? '#c99a55' : '#7f93b5'; c.fillRect(fx - 4, -2.6 + fy, side ? 12 : 8, 1.4); }
  c.translate(0, -bob); if (!up) fit?.back?.(c, p);
  if (ex && !up) { rr(c, side ? -20 : -17, -48, side ? 12 : 34, 23, 6); fs(c, '#8a6a42', INK, L); c.beginPath(); c.ellipse(side ? -14 : 0, -50, side ? 7 : 20, 5, 0, 0, 7); fs(c, '#c9b48a', INK, L); }
  if (side && !o.pose) { c.save(); c.translate(-2, 0); limb(c, -2, -41, -2 - sw * 9, -28, 6.5, dk); c.restore(); }
  // torso
  if (ex) { const f = o.moving ? Math.sin(o.walk * .085 * 2) * 1.5 : 0; torso(c, () => blob(c, [-12, -45, 0, -50, 12, -45, 15, -30, 15 + f, -14, 6, -11, 0, -12, -6, -11, -15 + f, -14, -15, -30, -12, -45]), c_grad(c, lt, col, dk), fit, p); if (!up && !fit?.body) { c.fillStyle = shade(col, -.42); c.beginPath(); c.moveTo(-2 + (side ? 5 : 0), -46); c.lineTo(3 + (side ? 5 : 0), -46); c.lineTo(4 + (side ? 4 : 0), -12); c.lineTo(-3 + (side ? 4 : 0), -12); c.fill(); } }
  else torso(c, () => rr(c, -13, -47, 26, 28, 9), c_grad(c, lt, col, dk), fit, p); if (!ex && !fit?.body) { c.fillStyle = '#eef2f8'; if (!up) { c.beginPath(); c.moveTo(-6 + (side ? 4 : 0), -47); c.lineTo(6 + (side ? 4 : 0), -47); c.lineTo(side ? 4 : 0, -40); c.fill(); } c.fillStyle = dk; c.fillRect(-13, -36, 3.5, 13); c.fillRect(9.5, -36, 3.5, 13); }
  if (!fit?.body) { c.fillStyle = ex ? '#4a3524' : '#f2b13e'; c.strokeStyle = INK; c.lineWidth = 1.3; rr(c, -13.5, -25, 27, 5, 2); c.fill(); c.stroke(); } if (!up && !fit?.body) { c.fillStyle = ex ? '#e0b060' : '#fff2cf'; c.fillRect(-3 + (side ? 5 : 0), -25, 6, 5); }
  if (up) fit?.back?.(c, p); fit?.over?.(c, p);
  if (up) { if (ex) { rr(c, -12, -47, 24, 24, 6); fs(c, '#8a6a42', INK, L); c.fillStyle = '#6d5232'; c.fillRect(-8, -36, 16, 10); c.beginPath(); c.ellipse(0, -49, 17, 5, 0, 0, 7); fs(c, '#c9b48a', INK, L); } else patch(c, o, 0, -34, 6.5, col, fit); }
  else patch(c, o, side ? 6 : (ex ? 8 : 6), -33, 3.7, col, fit);
  arms(c, o, p.weave, ex ? '#5a4330' : '#e8edf5', side, up, sw, -42, 13, 7, t);
  // neck, head
  if (ex && !fit?.over) { blob(c, [-11, -46, 0, -53, 11, -46, 13, -40, 0, -39, -13, -40, -11, -46]); fs(c, look % 2 ? '#e8c86a' : '#d9574a', INK, L); }
  const hx = side ? 2 : 0; c.save(); c.translate(hx, 0);
  if (!up) { rr(c, -12.5, -73, 25, 25, 11); fs(c, skin, INK, L); if (side) { c.beginPath(); c.arc(-6, -59, 3, 0, 7); fs(c, shade(skin, -.12), INK, 1.4); } face(c, 0, -60, skin, o.dir, o.mood, blink); }
  const hk = w.hair ?? (ex ? 5 : look % 6 === 5 ? 0 : look % 5); hair(c, p.hat || (ex && !p.bare) ? (hk === 1 ? 1 : 5) : hk, hc, o.dir);
  if (p.hat) { c.translate(0, -70); p.hat(c, p); } else if (p.bare) { /* no hat and no headset */ } else if (ex) { // wide trail hat with goggles
    c.beginPath(); c.ellipse(0, -70, 23, 6.5, side ? -.06 : 0, 0, 7); fs(c, '#a88350', INK, L); blob(c, [-13, -71, -13, -87, 0, -85, 13, -87, 13, -71, 0, -66, -13, -71]); fs(c, c.createLinearGradient ? '#c39c62' : '#c39c62', INK, L); c.fillStyle = col; c.beginPath(); c.moveTo(-13, -75); c.quadraticCurveTo(0, -70, 13, -75); c.lineTo(13, -71); c.quadraticCurveTo(0, -66, -13, -71); c.fill();
    if (!up) for (const q of side ? [2, 9] : [-5, 5]) { c.beginPath(); c.ellipse(q, -75, 4.6, 4, 0, 0, 7); fs(c, '#8fe6ff', '#4a3a28', 2.2); c.fillStyle = 'rgba(255,255,255,.75)'; c.beginPath(); c.arc(q - 1.4, -76.4, 1.2, 0, 7); c.fill(); }
  } else { // headset
    c.strokeStyle = INK; c.lineWidth = 5; c.beginPath(); c.arc(0, -61, 15, Math.PI * 1.02, Math.PI * 1.98); c.stroke(); c.strokeStyle = '#cfd8e6'; c.lineWidth = 2.4; c.stroke(); for (const q of side ? [-2] : [-14, 14]) { rr(c, q - 3.6, -66, 7.2, 11, 3); fs(c, col, INK, 1.8); } if (!up) { c.strokeStyle = INK; c.lineWidth = 1.8; c.beginPath(); c.moveTo(side ? -1 : -13, -56); c.quadraticCurveTo(side ? 3 : -11, -49, side ? 9 : -5, -50); c.stroke(); c.fillStyle = '#f2b13e'; c.beginPath(); c.arc(side ? 9 : -5, -50, 2, 0, 7); c.fill(); }
  }
  c.restore();
}
const c_grad = (c, a, b, d) => { const g = c.createLinearGradient(-14, -48, 14, -18); g.addColorStop(0, a); g.addColorStop(.45, b); g.addColorStop(1, d); return g; };
function robot(c, o, col, dk, lt, t, side, up, sw, bob, look, blink, p) {
  const fit = p.fit;
  const steel = '#a9b6c8', alt = look % 2; bob = o.moving ? Math.sin(o.walk * .2) * .9 : Math.sin(t * 2 + o.id) * .7;
  if (alt) { // single gyro wheel
    c.beginPath(); c.ellipse(0, -10, side ? 11 : 7, 11, 0, 0, 7); fs(c, '#2c3648', INK, L); c.beginPath(); c.arc(0, -10, 4.5, 0, 7); fs(c, steel, INK, 1.6); c.strokeStyle = '#7d8ba1'; c.lineWidth = 1.6; const r = o.walk * .09; for (let i = 0; i < 3; i++) { c.beginPath(); c.moveTo(Math.cos(r + i * 2.1) * 5, -10 + Math.sin(r + i * 2.1) * 5); c.lineTo(Math.cos(r + i * 2.1) * 9 * (side ? 1 : .6), -10 + Math.sin(r + i * 2.1) * 9); c.stroke(); } rr(c, -11, -24, 22, 8, 4); fs(c, steel, INK, L);
  } else { // twin treads
    for (const q of side ? [0] : [-10, 10]) { rr(c, q - (side ? 17 : 6), -13, side ? 34 : 12, 13, 6); fs(c, '#2c3648', INK, L); c.strokeStyle = '#5b6880'; c.lineWidth = 2; const s = (o.walk * .5) % 6; if (side) for (let i = -13 + s; i < 15; i += 6) { c.beginPath(); c.moveTo(i, -12); c.lineTo(i, -9); c.moveTo(-i, -3.5); c.lineTo(-i, -1); c.stroke(); } else for (let i = -11 + s; i < -1; i += 4) { c.beginPath(); c.moveTo(q - 5, i); c.lineTo(q + 5, i); c.stroke(); } if (side) for (const w of [-10, 0, 10]) { c.beginPath(); c.arc(w, -6.5, 3.2, 0, 7); fs(c, steel, INK, 1.2); } } rr(c, -10, -19, 20, 7, 3); fs(c, steel, INK, L);
  }
  c.translate(0, -bob); if (!up) fit?.back?.(c, p);
  if (side && !o.pose) { limb(c, -3, -39, -5 - sw * 4, -27, 4.5, shade(steel, -.3)); }
  torso(c, () => blob(c, [-14, -46, 0, -50, 14, -46, 17, -34, 11, -20, 0, -17, -11, -20, -17, -34, -14, -46]), c_grad(c, lt, col, dk), fit, p); if (!fit?.body) { c.strokeStyle = 'rgba(10,18,34,.5)'; c.lineWidth = 1.4; c.beginPath(); c.moveTo(-14, -30); c.quadraticCurveTo(0, -26, 14, -30); c.stroke(); }
  if (up) fit?.back?.(c, p); fit?.over?.(c, p);
  if (fit) patch(c, o, up ? 0 : side ? 5 : 0, up ? -34 : -36, 4.2, col, fit); else if (up) { rr(c, -8, -43, 16, 12, 3); fs(c, shade(steel, -.25), INK, 1.8); for (let i = 0; i < 3; i++) { c.fillStyle = '#22304a'; c.fillRect(-5, -40.5 + i * 3.2, 10, 1.5); } emblem(c, o.color, 0, -24.5, 3.6, 'rgba(255,255,255,.95)'); } else { c.beginPath(); c.arc(side ? 5 : 0, -37, 6.4, 0, 7); fs(c, '#13203a', INK, 1.6); emblem(c, o.color, side ? 5 : 0, -37, 3.9, '#fff'); }
  // jointed arms with grippers
  const arm = (x, s) => { const q = o.moving ? sw * s * 3 : Math.sin(t * 1.6 + s) * 1.2, lift = o.cheer ? -30 : o.work ? -9 + Math.sin(t * 12 + s) * 3 : 0, ex = x + (side ? 3 : s * 7), ey = -31 + q * .5 + lift * .4, hx = side ? x + 9 + q : x + s * 4, hy = -20 + q + lift; limb(c, x, -41, ex, ey, 4.6, steel); limb(c, ex, ey, hx, hy, 4, shade(steel, .2)); c.beginPath(); c.arc(ex, ey, 3, 0, 7); fs(c, col, INK, 1.5); c.beginPath(); c.arc(hx, hy + 3, 4.4, -.5 + (lift < 0 ? 3.1 : 0), 3.7 + (lift < 0 ? 3.1 : 0)); c.strokeStyle = INK; c.lineWidth = 5; c.stroke(); c.strokeStyle = '#f2b13e'; c.lineWidth = 2.2; c.stroke(); };
  if (o.pose) arms(c, o, steel, '#f2b13e', side, up, sw, -41, 14, 5, t); else if (side) arm(2, 1); else { arm(-14, -1); arm(14, 1); }
  // neck and monitor head
  c.fillStyle = '#5b6880'; c.strokeStyle = INK; c.lineWidth = 1.8; rr(c, -4, -53, 8, 7, 2); c.fill(); c.stroke();
  const tilt = o.moving ? sw * .04 : Math.sin(t * .9 + o.id) * .04; c.save(); c.translate(side ? 2 : 0, -52); c.rotate(tilt);
  if (!p.hat) { c.strokeStyle = INK; c.lineWidth = 3.4; c.beginPath(); c.moveTo(8, -22); c.lineTo(11, -31); c.stroke(); c.beginPath(); c.arc(11, -32, 3.4, 0, 7); const on = Math.sin(t * 3 + o.id) > 0; fs(c, on ? '#ffcf5c' : '#a7741e', INK, 1.6); }
  blob(c, look % 3 === 1 ? [-15, -4, -19, -25, 0, -25, 19, -25, 15, -4, 0, 2, -15, -4] : [-17, -2, -18, -24, -10, -24, 0, -26, 10, -24, 18, -24, 17, -2, 0, 1, -17, -2]); fs(c, p.weave !== col ? p.weave : c_grad2(c, lt, col), INK, L); for (const q of side ? [-14] : [-17, 17]) { rr(c, q - 2.5, -16, 5, 9, 2); fs(c, steel, INK, 1.6); }
  if (!up) { const ox = side ? 4 : 0; rr(c, -12 + ox, -20, side ? 22 : 24, 15, 5); fs(c, '#0b1a2c', INK, 1.8); c.fillStyle = '#68f0e0'; const m = o.mood, ey = -13.5; for (const s of [-1, 1]) { const x = ox + s * 5; if (blink) c.fillRect(x - 2.6, ey, 5.2, 1.4); else if (m === 'happy') { c.lineWidth = 2; c.strokeStyle = '#68f0e0'; c.beginPath(); c.arc(x, ey + 1.6, 2.6, 3.3, 6.1); c.stroke(); } else if (m === 'angry' || m === 'smirk') { c.beginPath(); c.moveTo(x - 3, ey - (s < 0 ? 3 : 0)); c.lineTo(x + 3, ey - (s < 0 ? 0 : 3)); c.lineTo(x + 3, ey + 2.4); c.lineTo(x - 3, ey + 2.4); c.fill(); } else { rr(c, x - 2.3, ey - 3, 4.6, m === 'worry' ? 7 : 6, 2); c.fill(); } } c.fillRect(ox - 3, -7.8, m === 'talk' && Math.sin(t * 16) > 0 ? 3 : 6, 1.3); c.fillStyle = 'rgba(255,255,255,.16)'; c.beginPath(); c.moveTo(-11 + ox, -19); c.lineTo(-2 + ox, -19); c.lineTo(-8 + ox, -6); c.lineTo(-11 + ox, -6); c.fill(); }
  else { c.fillStyle = '#22304a'; for (let i = 0; i < 3; i++) c.fillRect(-7, -17 + i * 4, 14, 1.8); }
  if (p.hat) { c.translate(0, -23); c.scale(1.18, 1.18); p.hat(c, p); } c.restore(); void dk; void glow;
}
const c_grad2 = (c, a, b) => { const g = c.createLinearGradient(-14, -24, 12, 0); g.addColorStop(0, a); g.addColorStop(.6, b); return g; };
/** Head-and-shoulders picture for menus, briefings and the journal. */
export function portrait(cv, o, bg = '#1a2a44') {
  const s = cv.width, c = cv.getContext('2d'); c.clearRect(0, 0, s, s); const g = c.createRadialGradient(s * .5, s * .35, 0, s * .5, s * .5, s * .75); g.addColorStop(0, shade(COLORS[o.color % 15][1], -.25)); g.addColorStop(1, bg); c.fillStyle = g; c.fillRect(0, 0, s, s);
  const tall = o.wear?.hat ? o.wear.hat !== 'none' : o.type === 'explorer', z = s / (tall ? 74 : 56); c.save(); c.translate(s / 2, s * (tall ? 1.5 : 1.42)); c.scale(z, z); drawCharacter(c, { mood: 'calm', ...o, dir: 'down', face: 1, walk: 0, moving: false, work: false, t: 1, id: 0 }); c.restore();
}
/** Play a victory move with the feet at 0,0. t is in seconds. */
export function victory(c, o, t) {
  const m = (MOVES[o.wear?.move] || MOVES.hop)[1](t); c.save(); c.translate(m.dx || 0, 0); const k = 1 - Math.min(.6, Math.abs(m.dy || 0) / 80); c.fillStyle = 'rgba(4,8,18,.38)'; c.beginPath(); c.ellipse(0, 0, 19 * k, 7 * k, 0, 0, 7); c.fill(); m.under?.(c); c.translate(0, (m.dy || 0) + (m.pivot || 0)); c.rotate(m.rot || 0); c.translate(0, -(m.pivot || 0));
  drawCharacter(c, { id: 0, ...o, dir: m.dir || 'down', face: m.face || 1, walk: m.walk || 0, moving: !!m.moving, work: false, cheer: false, mood: m.mood || 'happy', t, air: true, pose: m.l ? { l: m.l, r: m.r } : null }); m.over?.(c); c.restore();
}
