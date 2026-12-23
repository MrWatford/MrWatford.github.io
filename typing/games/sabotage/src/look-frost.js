// How Frostpoint looks: snowfield, snowy roofs, timber walls, plank and ice floors, falling snow.
import { INK, shade, mix, rr, fs, grad, glow } from './draw.js';
import { FROST_PROPS } from './props-frost.js';
import { hash } from './rng.js';
let trees = null;
const forest = map => { if (trees) return trees; trees = []; for (let j = -3; j < 28; j++) for (let i = -3; i < 42; i++) { const x = i * 96 + hash(i, j, 1) * 70, y = j * 92 + hash(i, j, 2) * 60; if (hash(i, j, 3) > .62) continue; if (map.regions.some(r => x > r.x - 78 && x < r.x + r.w + 78 && y > r.y - 150 && y < r.y + r.h + 160)) continue; trees.push({ x, y, w: 60, d: 40 }); } return trees.sort((a, b) => a.y - b.y); };
export const FROST_LOOK = {
  base: '#b7cbe2',
  ground(c, map, vx, vy, vw, vh) {
    c.fillStyle = '#b7cbe2'; c.fillRect(vx, vy, vw, vh);
    for (let j = Math.floor(vy / 150) - 1; j < (vy + vh) / 150 + 1; j++) for (let i = Math.floor(vx / 230) - 1; i < (vx + vw) / 230 + 1; i++) { const x = i * 230 + hash(i, j, 7) * 150, y = j * 150 + hash(i, j, 8) * 90, w = 70 + hash(i, j, 9) * 90; c.fillStyle = 'rgba(120,152,190,.32)'; c.beginPath(); c.ellipse(x + 8, y + 9, w, 20, -.05, 0, 7); c.fill(); c.fillStyle = '#d5e4f4'; c.beginPath(); c.ellipse(x, y, w, 19, -.05, 0, 7); c.fill(); c.fillStyle = '#eaf3fc'; c.beginPath(); c.ellipse(x - 8, y - 5, w * .7, 10, -.05, 0, 7); c.fill(); }
    for (const p of forest(map)) if (p.x > vx - 90 && p.x < vx + vw + 40 && p.y > vy - 60 && p.y < vy + vh + 140) { c.fillStyle = 'rgba(70,100,145,.35)'; c.beginPath(); c.ellipse(p.x + 40, p.y + 24, 42, 14, 0, 0, 7); c.fill(); FROST_PROPS.pine.draw(c, p); }
  },
  roof(sweep) { sweep(74, 'rgba(70,98,140,.5)'); sweep(66, '#22304a'); sweep(59, '#f6fbff'); sweep(44, '#dbe9f7'); sweep(30, '#c3d6ea'); sweep(20, '#4a3524'); },
  face(c, r, H, tops) {
    const wood = r.out ? '#7b5539' : r.kind === 'room' ? mix('#9a6a43', r.tint, .2) : r.kind === 'hall' ? '#a87749' : '#7a5537';
    for (const [[x0, y0], [x1, y1]] of tops) {
      const slope = y1 !== y0 ? (y1 < y0 ? .05 : -.12) : 0, quad = (t, h) => { c.beginPath(); c.moveTo(x0, y0 - t); c.lineTo(x1, y1 - t); c.lineTo(x1, y1 - t + h); c.lineTo(x0, y0 - t + h); c.closePath(); };
      quad(H, H); fs(c, shade(wood, -.3), INK, 2.5); const n = 6, k = (H - 20) / n;
      for (let i = 0; i < n; i++) { quad(H - i * k, k - 1.5); const top = Math.min(y0, y1) - H + i * k; c.fillStyle = grad(c, 0, top, 0, top + k + Math.abs(y1 - y0), shade(wood, .26 + slope), shade(wood, .03 + slope), shade(wood, -.24 + slope)); c.fill(); for (let q = Math.ceil(x0 / 90) * 90 + (i % 2) * 45; q < x1 - 10; q += 90) { const y = y0 + (y1 - y0) * (q - x0) / (x1 - x0) - H + i * k; c.strokeStyle = 'rgba(50,26,10,.32)'; c.lineWidth = 1.5; c.beginPath(); c.moveTo(q, y + 4); c.quadraticCurveTo(q + 14, y + 7, q + 30, y + 4.5); c.stroke(); } }
      quad(20, 20); fs(c, r.out ? '#6b7688' : '#57606f', null); for (let q = Math.floor(x0 / 34) * 34; q < x1; q += 34) { const a = Math.max(x0 + 2, q + 2), b = Math.min(x1 - 2, q + 32); if (b - a < 5) continue; const y = y0 + (y1 - y0) * ((a + b) / 2 - x0) / (x1 - x0); rr(c, a, y - 18, b - a, 15, 5); c.fillStyle = ['#8c96a6', '#7a8596', '#98a1ae'][Math.abs(q / 34) % 3]; c.fill(); }
      if (r.kind === 'room' && !r.out) { quad(25, 5); c.fillStyle = shade(r.tint, .1); c.fill(); }
      if (r.out) for (let q = x0 + 8; q < x1 - 8; q += 17) { const y = y0 + (y1 - y0) * (q - x0) / (x1 - x0) - H, l = 9 + hash(q | 0, 3) * 17; c.beginPath(); c.moveTo(q - 4, y); c.lineTo(q + 4, y); c.lineTo(q, y + l); c.closePath(); fs(c, '#dff3ff', 'rgba(60,100,150,.6)', 1.2); }
    }
  },
  art(c, w, H, { frame, x, y, W }) {
    const view = (X, Y, a, b) => { c.save(); rr(c, X, Y, a, b, 6); c.clip(); c.fillStyle = grad(c, 0, Y, 0, Y + b, '#132a55', '#2f6f8f', '#8fd8c4'); c.fillRect(X, Y, a, b); c.strokeStyle = 'rgba(150,255,210,.5)'; c.lineWidth = 6; c.beginPath(); for (let i = 0; i <= a; i += 8) c.lineTo(X + i, Y + 12 + Math.sin(i * .05) * 6); c.stroke(); c.fillStyle = '#e9f4ff'; c.beginPath(); c.moveTo(X, Y + b); for (let i = 0; i <= a; i += 10) c.lineTo(X + i, Y + b - 11 - Math.sin(i * .04) * 4); c.lineTo(X + a, Y + b); c.fill(); for (let i = 14; i < a - 6; i += 27) { const h = 17 + hash(i, 5) * 11; c.fillStyle = '#1f5047'; c.beginPath(); c.moveTo(X + i, Y + b - 8 - h); c.lineTo(X + i + 9, Y + b - 7); c.lineTo(X + i - 9, Y + b - 7); c.fill(); } c.restore(); rr(c, X, Y, a, b, 6); c.strokeStyle = INK; c.lineWidth = 2; c.stroke(); c.fillStyle = '#5b3c24'; c.fillRect(X + a / 2 - 2.5, Y, 5, b); c.fillStyle = '#f6fbff'; c.beginPath(); c.moveTo(X - 5, Y + b + 5); c.quadraticCurveTo(X + a * .3, Y + b - 8, X + a * .5, Y + b); c.quadraticCurveTo(X + a * .8, Y + b - 9, X + a + 5, Y + b + 5); c.fill(); };
    switch (w.type) {
      case 'window': case 'hallwin': { const n = Math.max(1, Math.round(W / 74)), s = W / n; for (let i = 0; i < n; i++) { frame(x + i * s + 4, y + 13, s - 8, 42); view(x + i * s + 4, y + 13, s - 8, 42); } return true; }
      case 'porthole': frame(x, y + 14, 46, 40); view(x, y + 14, 46, 40); return true;
      case 'frost': for (let i = 0; i < W; i += 65) { rr(c, x + i, y + 6, 61, 62, 4); fs(c, grad(c, x + i, y, x + i + 61, y + 62, '#f2fbff', '#b9def3', '#86bde0'), '#3b6d94', 2.2); c.strokeStyle = 'rgba(255,255,255,.75)'; c.lineWidth = 2; c.beginPath(); c.moveTo(x + i + 10, y + 52); c.lineTo(x + i + 34, y + 16); c.moveTo(x + i + 24, y + 56); c.lineTo(x + i + 46, y + 26); c.stroke(); } return true;
      case 'skis': for (const [i, col] of [[0, '#e8574a'], [9, '#e8574a'], [-22, '#4f8fd0'], [-13, '#4f8fd0']]) { c.strokeStyle = INK; c.lineCap = 'round'; c.lineWidth = 8; c.beginPath(); c.moveTo(x - 24 + i, y + 74); c.lineTo(x - 24 + i, y + 16); c.quadraticCurveTo(x - 24 + i, y + 8, x - 20 + i, y + 7); c.stroke(); c.strokeStyle = col; c.lineWidth = 4.4; c.stroke(); } return true;
      case 'sconce': case 'light': rr(c, x + 34, y + 20, 18, 24, 5); fs(c, '#ffe6a0', INK, 2.2); c.fillStyle = '#4a3524'; c.fillRect(x + 32, y + 42, 22, 5); glow(c, x + 43, y + 32, 80, '#ffc46a', .45); return true;
    }
    return false;
  },
  floor(c, r, { g, line, inset, x, y, w, h }) {
    const planks = (a, b, s, gap) => { g(a, b); for (let j = 0; j * s < h; j++) for (let i = -1; i * gap < w; i++) { const X = x + i * gap + (j * 67) % gap, k = hash(i, j, r.x | 0); if (k > .55) { c.fillStyle = k > .8 ? 'rgba(255,225,180,.12)' : 'rgba(60,28,8,.13)'; c.fillRect(X, y + j * s, gap, s); } } line('rgba(52,26,10,.45)', 2, () => { for (let j = 1; j * s < h; j++) { c.moveTo(x, y + j * s); c.lineTo(x + w, y + j * s); } for (let j = 0; j * s < h; j++) for (let X = x + (j * 67) % gap; X < x + w; X += gap) { c.moveTo(X, y + j * s); c.lineTo(X, y + j * s + s); } }); };
    const rug = (X, Y, a, b, col, edge, step = 22) => { rr(c, X, Y, a, b, 12); fs(c, col, INK, 2.5); rr(c, X + 9, Y + 9, a - 18, b - 18, 7); c.strokeStyle = edge; c.lineWidth = 4; c.stroke(); c.fillStyle = edge; for (let i = 26; i < a - 20; i += step) for (const q of [Y + 21, Y + b - 21]) { c.beginPath(); c.moveTo(X + i, q - 6); c.lineTo(X + i + 6, q); c.lineTo(X + i, q + 6); c.lineTo(X + i - 6, q); c.fill(); } };
    switch (r.floor) {
      case 'plank': planks('#b98350', '#94643a', 24, 160); if (r.id === 'lodge') { rug(1450, 1110, 340, 250, '#a93f38', '#ffd08a'); c.beginPath(); c.ellipse(1367, 1078, 76, 34, 0, 0, 7); fs(c, '#efe3cf', 'rgba(90,60,30,.6)', 2.5); } if (r.kind === 'hall') { if (w > h) { c.fillStyle = '#7c3a36'; c.fillRect(x, y + 30, w, h - 56); c.fillStyle = '#e0b064'; c.fillRect(x, y + 34, w, 3); c.fillRect(x, y + h - 33, w, 3); for (let i = 40; i < w; i += 90) { c.beginPath(); c.moveTo(x + i, y + h / 2 - 8); c.lineTo(x + i + 9, y + h / 2 + 2); c.lineTo(x + i, y + h / 2 + 12); c.lineTo(x + i - 9, y + h / 2 + 2); c.fill(); } } else { c.fillStyle = '#7c3a36'; c.fillRect(x + 26, y, w - 52, h); c.fillStyle = '#e0b064'; c.fillRect(x + 30, y, 3, h); c.fillRect(x + w - 33, y, 3, h); } } return true;
      case 'walk': g('#7f93ad', '#6d829e'); line('rgba(20,34,58,.35)', 2.2, () => { for (let i = x + 60; i < x + w; i += 60) { c.moveTo(i, y); c.lineTo(i, y + h); } c.moveTo(x, y + h / 2); c.lineTo(x + w, y + h / 2); }); c.fillStyle = 'rgba(225,242,255,.13)'; for (let i = 0; i < w; i += 230) { c.beginPath(); c.moveTo(x + i, y); c.lineTo(x + i + 90, y); c.lineTo(x + i + 40, y + h); c.lineTo(x + i - 50, y + h); c.fill(); } c.fillStyle = '#8fd3f0'; c.fillRect(x, y + h - 9, w, 4); return true;
      case 'pass': g('#8a6242', '#6f4c31'); for (let k = 8; k < (w > h ? w : h); k += 15) { c.fillStyle = 'rgba(35,16,6,.3)'; w > h ? c.fillRect(x + k, y, 3, h) : c.fillRect(x, y + k, w, 3); } return true;
      case 'snow': { g('#e9f2fb', '#cfdff0'); for (let i = 0; i < w * h / 5200; i++) { const X = x + hash(i, 11, r.x) * w, Y = y + hash(i, 12, r.x) * h, a = 22 + hash(i, 13) * 46; c.fillStyle = 'rgba(140,172,210,.3)'; c.beginPath(); c.ellipse(X + 3, Y + 4, a, 8, -.1, 0, 7); c.fill(); c.fillStyle = 'rgba(255,255,255,.75)'; c.beginPath(); c.ellipse(X, Y, a, 7, -.1, 0, 7); c.fill(); } const step = (X, Y, a) => { for (const s of [-6, 6]) { c.save(); c.translate(X, Y); c.rotate(a); c.beginPath(); c.ellipse(s * .9, s, 3.4, 6, 0, 0, 7); c.fillStyle = 'rgba(98,132,176,.55)'; c.fill(); c.restore(); } }; if (r.kind === 'hall') for (let i = 30; i < h; i += 34) step(x + w / 2 + Math.sin(i * .02) * 16, y + i, Math.PI + .1); else { for (let i = 0; i < 24; i++) { step(1050 + i * 26, 505 + Math.sin(i * .5) * 12, 1.5); if (i < 13) step(1295 + i * 24, 650 - i * 13, 1); if (i < 12) step(1910 - i * 16, 655 - i * 11, -1); } c.beginPath(); c.ellipse(1625, 452, 140, 56, 0, 0, 7); fs(c, '#9fb4cc', '#6c86a8', 3); c.beginPath(); c.ellipse(1625, 450, 122, 46, 0, 0, 7); c.strokeStyle = '#d5e4f4'; c.lineWidth = 3; c.setLineDash([14, 9]); c.stroke(); c.setLineDash([]); } return true; }
      case 'ice': g('#a9d6ef', '#7bb2d8'); line('rgba(255,255,255,.5)', 2, () => { for (let i = 0; i < 16; i++) { let X = x + hash(i, 21) * w, Y = y + hash(i, 22) * h; c.moveTo(X, Y); for (let k = 0; k < 3; k++) { X += (hash(i, k, 23) - .5) * 110; Y += (hash(i, k, 24) - .5) * 80; c.lineTo(X, Y); } } }); line('rgba(30,70,120,.3)', 2.4, () => { for (let i = Math.ceil(x / 100) * 100; i < x + w; i += 100) { c.moveTo(i, y); c.lineTo(i, y + h); } for (let j = Math.ceil(y / 100) * 100; j < y + h; j += 100) { c.moveTo(x, j); c.lineTo(x + w, j); } }); inset(20, 'rgba(255,255,255,.6)', 4); return true;
      case 'check': g('#efe3cf', '#d9c8ac'); for (let i = 0; i * 44 < w; i++) for (let j = 0; j * 44 < h; j++) if ((i + j) % 2) { c.fillStyle = 'rgba(190,74,62,.7)'; c.fillRect(x + i * 44, y + j * 44, 44, 44); } line('rgba(60,20,16,.25)', 1.5, () => { for (let i = 1; i * 44 < w; i++) { c.moveTo(x + i * 44, y); c.lineTo(x + i * 44, y + h); } for (let j = 1; j * 44 < h; j++) { c.moveTo(x, y + j * 44); c.lineTo(x + w, y + j * 44); } }); return true;
      case 'rug': planks('#a8744a', '#87593a', 24, 150); rug(1060, 1958, 168, 160, '#3d6f8f', '#f3e3c0', 30); return true;
    }
    return false;
  },
  /** Snow falls only over the outdoor parts, so rooms stay easy to read. */
  air(c, map, v, t, opts, fx) {
    for (const r of map.regions) if (r.out && r.x < v.x0 + v.vw && r.x + r.w > v.x0 && r.y - 90 < v.y0 + v.vh && r.y + r.h > v.y0) {
      c.save(); c.beginPath(); c.rect(r.x, r.y - map.wallH, r.w, r.h + map.wallH); c.clip(); c.fillStyle = '#fff'; const n = Math.round(r.w * r.h / (fx > 1 ? 1500 : 2600)), H = r.h + 100;
      for (let i = 0; i < n; i++) { const sp = 34 + (i % 5) * 13, X = r.x + ((hash(i, 31) * r.w + Math.sin(t * .7 + i) * 14 + t * 9) % r.w), Y = r.y - 92 + (hash(i, 32) * H + t * sp) % H; if (X < v.x0 || X > v.x0 + v.vw) continue; const s = 2.2 + (i % 4) * .8; c.globalAlpha = .75; c.fillStyle = '#7fa3d0'; c.fillRect(X + 1, Y + 1.4, s, s); c.fillStyle = '#fff'; c.globalAlpha = 1; c.fillRect(X, Y, s, s); }
      c.restore();
    }
    void opts;
  }
};
