// Geography Academy — read the Köppen-Geiger climate map (Beck et al., 2023, 1991–2020, CC BY 4.0).
// The PNG is equirectangular, 0.1° per pixel. Each color is one of 30 climate classes.
import { asset } from './academy.js?v=3';

export const KG = [ // [code, plain name, [r,g,b] as drawn in the source file]
  ['Af', 'Tropical rainforest', [0, 0, 255]], ['Am', 'Tropical monsoon', [0, 120, 255]], ['Aw', 'Tropical savanna', [70, 170, 250]],
  ['BWh', 'Hot desert', [255, 0, 0]], ['BWk', 'Cold desert', [255, 150, 150]], ['BSh', 'Hot steppe (semi-dry grassland)', [245, 165, 0]], ['BSk', 'Cold steppe (semi-dry grassland)', [255, 220, 100]],
  ['Csa', 'Mediterranean, hot summer', [255, 255, 0]], ['Csb', 'Mediterranean, warm summer', [200, 200, 0]], ['Csc', 'Mediterranean, cool summer', [150, 150, 0]],
  ['Cwa', 'Mild with dry winter, hot summer', [150, 255, 150]], ['Cwb', 'Mild with dry winter, warm summer', [100, 200, 100]], ['Cwc', 'Mild with dry winter, cool summer', [50, 150, 50]],
  ['Cfa', 'Humid subtropical', [200, 255, 80]], ['Cfb', 'Mild ocean climate', [100, 255, 80]], ['Cfc', 'Cool ocean climate', [50, 200, 0]],
  ['Dsa', 'Cold winter, dry hot summer', [255, 0, 255]], ['Dsb', 'Cold winter, dry warm summer', [200, 0, 200]], ['Dsc', 'Cold winter, dry cool summer', [150, 50, 150]], ['Dsd', 'Very cold winter, dry summer', [150, 100, 150]],
  ['Dwa', 'Cold dry winter, hot summer', [170, 175, 255]], ['Dwb', 'Cold dry winter, warm summer', [90, 120, 220]], ['Dwc', 'Cold dry winter, cool summer', [75, 80, 180]], ['Dwd', 'Very cold dry winter', [50, 0, 135]],
  ['Dfa', 'Cold winter, hot summer', [0, 255, 255]], ['Dfb', 'Cold winter, warm summer', [55, 200, 255]], ['Dfc', 'Subarctic (long cold winter)', [0, 125, 125]], ['Dfd', 'Subarctic, very cold winter', [0, 70, 95]],
  ['ET', 'Tundra', [178, 178, 178]], ['EF', 'Ice cap', [102, 102, 102]]
];
export const GROUPS = {
  A: { name: 'Tropical', color: '#1f9d6b', clue: 'Hot all year. Some places are wet all year; others have a rainy season and a dry season.' },
  B: { name: 'Dry', color: '#e3a33b', clue: 'Little rain. Deserts and semi-dry grasslands, often with big temperature swings between day and night.' },
  C: { name: 'Temperate', color: '#a6cf5b', clue: 'Mild winters and warm or hot summers. Most are wet enough for farming.' },
  D: { name: 'Continental', color: '#5b9fdc', clue: 'Cold, snowy winters and warm summers, usually far from the ocean’s calming effect.' },
  E: { name: 'Polar', color: '#9fb6c9', clue: 'Cold all year: treeless tundra or permanent ice.' }
};
export const CLIMATE_SOURCE = 'Köppen-Geiger climate zones 1991–2020 (Beck et al., 2023, CC BY 4.0)';

let data = null;
export function loadClimate() {
  return data ||= new Promise((res, rej) => {
    const im = new Image();
    im.onload = () => {
      const w = im.naturalWidth, h = im.naturalHeight, c = document.createElement('canvas'); c.width = w; c.height = h;
      const g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(im, 0, 0);
      res({ w, h, px: g.getImageData(0, 0, w, h).data });
    };
    im.onerror = rej; im.src = asset('assets/textures/climate-koppen-1991-2020.png');
  });
}
const memo = new Map();
function classOf(r, g, b) {
  const key = (r << 16) | (g << 8) | b; if (memo.has(key)) return memo.get(key);
  let best = 1e9, k = 0; KG.forEach(([, , [R, G, B]], i) => { const e = (R - r) ** 2 + (G - g) ** 2 + (B - b) ** 2; if (e < best) { best = e; k = i; } });
  memo.set(key, k); return k;
}
/** Climate class at a point, searching a few pixels out if the exact spot is water. Returns null if none is near. */
export function climateAt(d, lat, lon, reach = 8) {
  const cx = Math.min(d.w - 1, Math.floor((lon + 180) / 360 * d.w)), cy = Math.min(d.h - 1, Math.floor((90 - lat) / 180 * d.h));
  for (let r = 0; r <= reach; r++) for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++) {
    if (Math.max(Math.abs(dx), Math.abs(dy)) !== r) continue;
    const x = (cx + dx + d.w) % d.w, y = cy + dy; if (y < 0 || y >= d.h) continue;
    const p = (y * d.w + x) * 4, R = d.px[p], G = d.px[p + 1], B = d.px[p + 2], A = d.px[p + 3];
    if (A < 128 || (R > 245 && G > 245 && B > 245)) continue;
    const [code, name] = KG[classOf(R, G, B)], grp = GROUPS[code[0]];
    return { code, name, group: code[0], groupName: grp.name, color: grp.color, clue: grp.clue };
  }
  return null;
}
