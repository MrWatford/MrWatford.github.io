// Geography Academy — shared code for the hub and all eighteen games.
// ES module. Everything runs in the browser; nothing is sent anywhere.
// Best scores live in localStorage "mw-academy.v1" (numbers only, no names).
// Badges go through the shared Explorer Passport (window.ExplorerPassport).

export const V = '3';
const BASE = new URL('../', import.meta.url);           // history/world-explorer/
export const asset = p => new URL(p, BASE).href;

export const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
export const shuffle = a => { const b = a.slice(); for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };
export const pick = a => a[Math.floor(Math.random() * a.length)];
export const sample = (a, n) => shuffle(a).slice(0, n);
export const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
export const reducedMotion = () => {
  try { if (window.ExplorerPassport) return window.ExplorerPassport.reducedMotion(); } catch (e) {}
  return !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
};

export const CONTINENTS = ['Africa', 'Asia', 'Europe', 'North America', 'South America', 'Oceania'];
export const LEVELS = ['easy', 'medium', 'hard'];
export const LEVEL_NAME = { easy: 'Easy', medium: 'Medium', hard: 'Hard' };

// ---------------------------------------------------------------- games + art
const sky = (id, a, b) => `<defs><linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient></defs><rect width="240" height="150" fill="url(#${id})"/>`;
const stars = '<g fill="#fff6d8" opacity=".7"><circle cx="20" cy="18" r="1"/><circle cx="62" cy="30" r=".8"/><circle cx="110" cy="12" r="1.1"/><circle cx="176" cy="22" r=".9"/><circle cx="214" cy="40" r="1"/><circle cx="140" cy="38" r=".7"/></g>';
export const ART = {
  'flag-detective': `<svg viewBox="0 0 240 150" aria-hidden="true">${sky('gf1', '#123a2a', '#0a1d15')}${stars}
    <path d="M0 128q60-14 120-4t120-6v32H0z" fill="#0f2c1f"/><rect x="62" y="22" width="5" height="112" rx="2" fill="#d9b35e"/><circle cx="64.5" cy="20" r="5" fill="#f3d58a"/>
    <path d="M67 28c22-8 40 8 64 0s36-6 44 0v50c-8-6-20-8-44 0s-42-8-64 0z" fill="#b8423a"/><path d="M67 45c22-8 40 8 64 0s36-6 44 0v16c-8-6-20-8-44 0s-42-8-64 0z" fill="#f4ecd8"/>
    <circle cx="104" cy="53" r="7" fill="#2f6f9a"/><g transform="translate(148 74)"><circle r="24" fill="rgba(255,250,230,.16)" stroke="#f3d58a" stroke-width="6"/><path d="M17 17l22 22" stroke="#f3d58a" stroke-width="9" stroke-linecap="round"/><path d="M-12-8a14 14 0 0 1 10-8" stroke="#fff" stroke-width="3" fill="none" stroke-linecap="round" opacity=".7"/></g></svg>`,
  'capital-match': `<svg viewBox="0 0 240 150" aria-hidden="true">${sky('gc1', '#1c3350', '#0e1a2a')}${stars}
    <path d="M0 130h240v20H0z" fill="#132a1e"/><g fill="#e7d3a1"><rect x="70" y="86" width="100" height="40"/><rect x="62" y="122" width="116" height="8"/><path d="M78 86a42 30 0 0 1 84 0z"/><rect x="116" y="38" width="8" height="20"/><circle cx="120" cy="36" r="5"/></g>
    <g fill="#b99859"><rect x="80" y="92" width="7" height="30"/><rect x="96" y="92" width="7" height="30"/><rect x="112" y="92" width="7" height="30"/><rect x="128" y="92" width="7" height="30"/><rect x="144" y="92" width="7" height="30"/><rect x="156" y="92" width="7" height="30"/></g>
    <path d="M92 60a28 22 0 0 1 56 0" fill="none" stroke="#b99859" stroke-width="3"/><g stroke="#f3d58a" stroke-width="2.5" fill="none" stroke-dasharray="5 5"><path d="M28 50q20-30 52 4"/><path d="M212 46q-20-28-50 8"/></g>
    <g fill="#f3d58a"><circle cx="28" cy="50" r="7"/><circle cx="212" cy="46" r="7"/></g><g fill="#132a1e"><circle cx="28" cy="50" r="2.5"/><circle cx="212" cy="46" r="2.5"/></g></svg>`,
  'pin-drop': `<svg viewBox="0 0 240 150" aria-hidden="true">${sky('gp1', '#16405a', '#0b2333')}
    <g stroke="rgba(255,255,255,.12)" fill="none"><path d="M0 40h240M0 75h240M0 110h240M60 0v150M120 0v150M180 0v150"/></g>
    <g fill="#4f8a5b" stroke="#a5cf8f" stroke-width="1"><path d="M24 34c14-10 40-12 52-2s6 22-4 30-6 22-16 26-20-10-26-22-18-24-6-32z"/><path d="M96 28c20-8 48-6 60 6s-4 20 8 30 2 30-12 34-22-12-30-24-34-34-26-46z"/><path d="M178 86c10-8 30-6 36 4s-4 20-18 20-26-14-18-24z"/></g>
    <path d="M66 96q40-46 82-30" fill="none" stroke="#f3d58a" stroke-width="2.5" stroke-dasharray="6 5"/>
    <g transform="translate(150 66)"><path d="M0 0c-12-14-14-20-14-26a14 14 0 0 1 28 0c0 6-2 12-14 26z" fill="#e2574c" stroke="#fff" stroke-width="2"/><circle cy="-26" r="5" fill="#fff"/></g>
    <g transform="translate(66 96)"><circle r="9" fill="none" stroke="#f3d58a" stroke-width="2.5"/><circle r="3" fill="#f3d58a"/></g></svg>`,
  'continent-sort': `<svg viewBox="0 0 240 150" aria-hidden="true">${sky('gs1', '#2a2350', '#141030')}${stars}
    <g transform="translate(120 48)"><rect x="-34" y="-24" width="68" height="44" rx="8" fill="#f4ecd8" transform="rotate(-6)"/><path d="M-20-8c8-6 18-4 22 2s-2 12 6 16-10 8-18 2-16-14-10-20z" fill="#4f8a5b" transform="rotate(-6)"/></g>
    <path d="M120 78v10" stroke="#f3d58a" stroke-width="3" stroke-dasharray="3 4"/>
    <g font-family="Georgia,serif" font-size="9" text-anchor="middle" fill="#132a1e">${[['#e9c46f', 'AF'], ['#7fd8a0', 'AS'], ['#9cc3ff', 'EU'], ['#f0a07a', 'NA'], ['#c8a2ff', 'SA'], ['#7fd2d8', 'OC']].map((c, i) => `<g transform="translate(${22 + i * 39} 112)"><path d="M-16-12h32l-4 30h-24z" fill="${c[0]}"/><text y="7">${c[1]}</text></g>`).join('')}</g>
    <g transform="translate(196 34)"><path d="M0 22c-10-6-12-14-8-22 2 6 6 6 6 2 0-6 4-10 8-14 0 8 8 10 8 20 0 8-6 14-14 14z" fill="#f08a3c"/><path d="M2 20c-4-3-4-8-2-11 2 3 4 2 4 0 2 2 4 4 4 7 0 3-3 5-6 4z" fill="#ffd36b"/></g></svg>`,
  'landmark-lookout': `<svg viewBox="0 0 240 150" aria-hidden="true">${sky('gl1', '#7a4a2a', '#2a1a14')}
    <circle cx="190" cy="40" r="16" fill="#ffd99a" opacity=".9"/><path d="M0 110l40-44 26 26 30-40 40 50 24-22 40 38 40-20v52H0z" fill="#3a2a22"/><path d="M96 52l40 50h-80z" fill="#5a4030" opacity=".6"/>
    <path d="M150 112l24-40 24 40z" fill="#d6a756"/><path d="M174 72l6 40h-6z" fill="#b2853c"/><path d="M0 128q60-10 120 0t120 0v22H0z" fill="#1f1712"/>
    <g transform="translate(58 92) rotate(-16)"><rect x="-26" y="-9" width="22" height="18" rx="6" fill="#262a2e" stroke="#f3d58a" stroke-width="2"/><rect x="4" y="-9" width="22" height="18" rx="6" fill="#262a2e" stroke="#f3d58a" stroke-width="2"/><rect x="-5" y="-4" width="10" height="8" fill="#f3d58a"/><circle cx="-15" cy="0" r="5" fill="#9cc3ff" opacity=".7"/><circle cx="15" cy="0" r="5" fill="#9cc3ff" opacity=".7"/></g></svg>`,
  vocabulary: `<svg viewBox="0 0 240 150" aria-hidden="true">${sky('gv1', '#1f3a2c', '#0e1d16')}${stars}
    <path d="M40 46q40-10 80 4 40-14 80-4v76q-40-10-80 4-40-14-80-4z" fill="#f4ecd8"/><path d="M120 50v76" stroke="#c9b27a" stroke-width="2"/><path d="M40 46q40-10 80 4v76q-40-14-80-4z" fill="#efe3c6"/>
    <g stroke="#8a7a54" stroke-width="2" stroke-linecap="round"><path d="M54 64q26-6 52 2M54 76q26-6 52 2M54 88q20-4 40 0"/></g>
    <g transform="translate(160 88)"><circle r="22" fill="none" stroke="#a77d2c" stroke-width="2.5"/><path d="M0-18l5 14 13 4-13 4-5 14-5-14-13-4 13-4z" fill="#b8423a"/><circle r="2.5" fill="#132a1e"/></g>
    <text x="72" y="112" font-family="Georgia,serif" font-size="13" fill="#5a4a2a" font-style="italic">isthmus</text></svg>`,
  'mystery-country': `<svg viewBox="0 0 240 150" aria-hidden="true">${sky('gm1', '#2b2140', '#120e1e')}${stars}
    <path d="M0 132q60-12 120-2t120-4v24H0z" fill="#1a1428"/><g transform="translate(58 34)"><rect width="80" height="96" rx="6" fill="#e9dcb8" transform="rotate(-8)"/><rect x="10" y="14" width="50" height="6" rx="3" fill="#8a7a54" transform="rotate(-8)"/><rect x="10" y="28" width="56" height="5" rx="2.5" fill="#b3a47c" transform="rotate(-8)"/><rect x="10" y="40" width="40" height="5" rx="2.5" fill="#b3a47c" transform="rotate(-8)"/><text x="28" y="80" font-family="Georgia,serif" font-size="34" fill="#7a5a12" transform="rotate(-8)">?</text></g>
    <g transform="translate(130 40)"><rect width="74" height="86" rx="6" fill="#f4ecd8" transform="rotate(7)"/><path d="M14 24c10-8 26-6 32 2s-4 18 6 24-14 12-26 4-22-20-12-30z" fill="#4f8a5b" transform="rotate(7)"/><circle cx="40" cy="40" r="4" fill="#e2574c" transform="rotate(7)"/></g>
    <g transform="translate(178 104)"><circle r="16" fill="rgba(255,250,230,.16)" stroke="#f3d58a" stroke-width="5"/><path d="M11 11l16 16" stroke="#f3d58a" stroke-width="7" stroke-linecap="round"/></g></svg>`,
  'lost-explorer': `<svg viewBox="0 0 240 150" aria-hidden="true">${sky('gx1', '#123447', '#081a24')}
    <g stroke="rgba(255,240,200,.25)" fill="none"><path d="M0 30h240M0 60h240M0 90h240M0 120h240M40 0v150M80 0v150M120 0v150M160 0v150M200 0v150"/></g><path d="M0 75h240M120 0v150" stroke="#f07060" stroke-width="2"/>
    <rect x="80" y="30" width="80" height="45" fill="rgba(255,224,138,.12)" stroke="#ffe08a" stroke-width="2" stroke-dasharray="6 4"/>
    <g transform="translate(150 54)"><path d="M0 0c-10-12-12-17-12-22a12 12 0 0 1 24 0c0 5-2 10-12 22z" fill="#e2574c" stroke="#fff" stroke-width="2"/><circle cy="-22" r="4.5" fill="#fff"/></g>
    <g transform="translate(52 112)"><circle r="22" fill="#0e2430" stroke="#f3d58a" stroke-width="2.5"/><path d="M0-18l5 13 13 5-13 5-5 13-5-13-13-5 13-5z" fill="#f3d58a"/><circle r="3" fill="#0e2430"/></g>
    <text x="172" y="22" font-family="Georgia,serif" font-size="12" fill="#ffe08a">34°N 7°W</text></svg>`,
  'country-compare': `<svg viewBox="0 0 240 150" aria-hidden="true">${sky('gk1', '#1e3a30', '#0b1a14')}${stars}
    <path d="M120 30v94M80 124h80" stroke="#d9b35e" stroke-width="5" stroke-linecap="round"/><path d="M50 52h140" stroke="#d9b35e" stroke-width="4" stroke-linecap="round" transform="rotate(-6 120 52)"/><circle cx="120" cy="28" r="7" fill="#f3d58a"/>
    <g transform="translate(52 50) rotate(-6 68 2)"><path d="M-22 0l22-36 22 36z" fill="none" stroke="#b99859" stroke-width="2"/><path d="M-26 0h52a26 12 0 0 1-52 0z" fill="#e7d3a1"/></g>
    <g transform="translate(188 46) rotate(-6 -68 6)"><path d="M-22 0l22-36 22 36z" fill="none" stroke="#b99859" stroke-width="2"/><path d="M-26 0h52a26 12 0 0 1-52 0z" fill="#e7d3a1"/></g>
    <g transform="translate(38 96)"><rect width="34" height="26" rx="3" fill="#2f6f9a"/><rect y="9" width="34" height="8" fill="#f4ecd8"/></g><g transform="translate(170 96)"><rect width="34" height="26" rx="3" fill="#b8423a"/><circle cx="17" cy="13" r="6" fill="#f3d58a"/></g></svg>`,
  'build-journey': `<svg viewBox="0 0 240 150" aria-hidden="true">${sky('gj1', '#173a54', '#0a1c2a')}${stars}
    <g fill="#4f8a5b" opacity=".85"><path d="M14 70c18-14 46-12 54 2s-8 24-24 22-40-12-30-24z"/><path d="M150 40c26-10 60-4 70 12s-10 30-34 26-50-28-36-38z"/><path d="M96 104c12-6 30-2 34 8s-10 16-22 12-22-14-12-20z"/></g>
    <path d="M40 78Q90 20 120 110T196 56" fill="none" stroke="#ffe08a" stroke-width="2.5" stroke-dasharray="7 6"/>
    <g fill="#ffe08a" stroke="#132a1e" stroke-width="2"><circle cx="40" cy="78" r="7"/><circle cx="120" cy="110" r="7"/><circle cx="196" cy="56" r="7"/></g>
    <g transform="translate(84 46) rotate(-30)"><path d="M-14 0h28l6-3-6-3h-6l-8-10h-5l4 10h-8l-3-4h-4l2 7z" fill="#f4ecd8"/></g>
    <g transform="translate(178 112)"><circle r="16" fill="#0e2430" stroke="#f3d58a" stroke-width="2"/><path d="M0-10v10l7 5" stroke="#f3d58a" stroke-width="2.5" fill="none" stroke-linecap="round"/></g></svg>`,
  'around-world': `<svg viewBox="0 0 240 150" aria-hidden="true">${sky('ga1', '#0f2f45', '#061520')}${stars}
    <circle cx="120" cy="80" r="56" fill="#1d5a80"/><g fill="#4f8a5b"><path d="M84 58c12-10 30-8 34 4s-6 18-18 18-26-12-16-22z"/><path d="M126 86c12-6 28-2 30 10s-12 18-24 14-18-18-6-24z"/><path d="M140 44c10-4 22 0 22 8s-12 10-18 8-12-12-4-16z"/></g>
    <circle cx="120" cy="80" r="56" fill="none" stroke="rgba(180,220,255,.5)" stroke-width="2"/>
    <ellipse cx="120" cy="80" rx="96" ry="30" fill="none" stroke="#ffe08a" stroke-width="2.5" stroke-dasharray="8 6" transform="rotate(-14 120 80)"/>
    <g fill="#ffe08a" stroke="#132a1e" stroke-width="2"><circle cx="30" cy="96" r="6"/><circle cx="92" cy="54" r="6"/><circle cx="150" cy="104" r="6"/><circle cx="212" cy="58" r="6"/></g>
    <g transform="translate(206 46)"><path d="M-12 6h24l-4 6h-16z" fill="#f4ecd8"/><path d="M0 6V-12l10 14H0" fill="#f3d58a"/></g></svg>`,
  championship: `<svg viewBox="0 0 240 150" aria-hidden="true">${sky('gh1', '#3a2a10', '#140e04')}${stars}
    <path d="M0 132h240v18H0z" fill="#1b1408"/><g transform="translate(120 70)"><path d="M-34-40h68v18c0 26-16 40-34 40s-34-14-34-40z" fill="#e2b54f" stroke="#9a6c1c" stroke-width="3"/><path d="M-34-30c-18 0-22 22-2 26M34-30c18 0 22 22 2 26" fill="none" stroke="#e2b54f" stroke-width="6"/>
    <rect x="-8" y="18" width="16" height="16" fill="#c99a3e"/><rect x="-26" y="34" width="52" height="12" rx="3" fill="#9a6c1c"/><path d="M0-30l5 10 11 1-8 8 2 11-10-5-10 5 2-11-8-8 11-1z" fill="#fff3cf"/></g>
    <g fill="#f3d58a" opacity=".85"><circle cx="40" cy="40" r="3"/><circle cx="200" cy="34" r="3"/><circle cx="60" cy="100" r="2"/><circle cx="186" cy="96" r="2"/></g></svg>`,
  'treasure-grid': `<svg viewBox="0 0 240 150" aria-hidden="true">${sky('gt1','#16405a','#0b2333')}<path d="M30 20l176-6 10 112-182 8z" fill="#ecd9a6"/><g stroke="#8a6c38" stroke-width="1" opacity=".7"><path d="M66 19l3 114M102 18l2 114M138 17l3 113M174 16l4 111M31 48l177-6M32 76l178-6M33 104l180-7"/></g><path d="M48 60c14-18 44-16 54-2s-6 26-20 26-44-8-34-24zM150 34c16-6 36 0 36 14s-24 16-34 8-14-18-2-22z" fill="#a9b878" stroke="#7d8a50"/><path d="M60 118q30-34 60-20t56-24" stroke="#a03c1e" stroke-width="3" stroke-dasharray="6 5" fill="none"/><path d="M168 64l18 18M186 64l-18 18" stroke="#c9301e" stroke-width="6" stroke-linecap="round"/><path d="M102 18l2 114M31 76l180-6" stroke="#c9301e" stroke-width="2.2"/></svg>`,
  'legend-reader': `<svg viewBox="0 0 240 150" aria-hidden="true">${sky('glg1','#2b4a34','#10271a')}<rect x="20" y="18" width="132" height="114" rx="6" fill="#bcd68f" stroke="#f3e7c4" stroke-width="5"/><path d="M22 90q40-24 70-6t58-12" stroke="#7a5a34" stroke-width="9" fill="none"/><path d="M22 90q40-24 70-6t58-12" stroke="#f6c55a" stroke-width="5" fill="none"/><path d="M112 20q-20 30 0 52t-14 58" stroke="#5aaed3" stroke-width="8" fill="none"/><g fill="#3f7a44"><path d="M34 62l9-20 9 20zM50 66l8-18 8 18zM128 122l8-18 8 18z"/></g><g stroke="#fff" stroke-width="2"><rect x="66" y="26" width="22" height="22" rx="5" fill="#8a5a1f"/><rect x="40" y="100" width="22" height="22" rx="5" fill="#234f8c"/></g><path d="M70 44l7-13 7 13z" fill="#fff"/><path d="M48 118v-14h4a4 4 0 0 1 0 8h-4" stroke="#fff" stroke-width="2.5" fill="none"/><rect x="164" y="30" width="60" height="90" rx="6" fill="#f7edd0"/><g stroke="#8a6c38" stroke-width="3"><path d="M190 46h24M190 66h24M190 86h24M190 104h24"/></g><rect x="171" y="39" width="13" height="13" rx="3" fill="#8a5a1f"/><rect x="171" y="59" width="13" height="13" rx="3" fill="#234f8c"/><path d="M170 86h15" stroke="#f6c55a" stroke-width="6"/><path d="M170 104h15" stroke="#5aaed3" stroke-width="6"/></svg>`,
  'clock-hopper': `<svg viewBox="0 0 240 150" aria-hidden="true"><defs><linearGradient id="gclk1" x1="0" x2="1"><stop offset="0" stop-color="#f2a65a"/><stop offset=".5" stop-color="#5b7fae"/><stop offset="1" stop-color="#0b1436"/></linearGradient></defs><rect width="240" height="150" fill="url(#gclk1)"/><g stroke="#fff" stroke-opacity=".28"><path d="M40 0v150M80 0v150M120 0v150M160 0v150M200 0v150"/></g><g fill="#fff"><circle cx="186" cy="20" r="1.4"/><circle cx="214" cy="34" r="1.2"/><circle cx="226" cy="14" r="1"/><circle cx="168" cy="34" r="1"/></g><circle cx="62" cy="84" r="38" fill="#b98a35"/><circle cx="62" cy="84" r="32" fill="#fff6dc"/><path d="M62 84V62M62 84l14 9" stroke="#3a2a12" stroke-width="5" stroke-linecap="round"/><circle cx="178" cy="84" r="38" fill="#b98a35"/><circle cx="178" cy="84" r="32" fill="#1c2b57"/><path d="M178 84V62M178 84l-15 5" stroke="#f4e6b8" stroke-width="5" stroke-linecap="round"/><path d="M70 38q50-34 98-4" stroke="#fff3cf" stroke-width="3" stroke-dasharray="6 5" fill="none"/><path d="M160 24l12 11-15 5z" fill="#fff3cf"/></svg>`,
  'climate-detective': `<svg viewBox="0 0 240 150" aria-hidden="true">${sky('gd1','#6fb3d8','#e8f3ea')}<path d="M0 90l44-44 30 30 30-38 40 50v62H0z" fill="#dfeaf2"/><path d="M0 104q50-16 100 0v46H0z" fill="#2f7445"/><path d="M100 100q70-24 140-4v54H100z" fill="#e3aa57"/><g fill="#1f5a38"><path d="M22 72l14 36H8zM50 66l16 42H34z"/></g><circle cx="204" cy="32" r="16" fill="#ffe28a"/><g transform="translate(146 78)"><circle r="32" fill="rgba(255,250,230,.35)" stroke="#8a5a1f" stroke-width="8"/><path d="M23 23l28 28" stroke="#8a5a1f" stroke-width="12" stroke-linecap="round"/><path d="M-8 18V-10q0-6 5-6t5 6V18M-8 4h-7V-6M2 6h8V-2" stroke="#2e7a46" stroke-width="6" fill="none" stroke-linecap="round"/></g></svg>`,
  'crowd-counter': `<svg viewBox="0 0 240 150" aria-hidden="true">${sky('gw1','#35503a','#142618')}<rect x="22" y="34" width="88" height="88" rx="8" fill="#9cc671"/><rect x="130" y="34" width="88" height="88" rx="8" fill="#9cc671"/>${[0,1,2,3,4,5,6,7,8,9,10,11,12,13,14,15].map(i=>`<g transform="translate(${34+i%4*21} ${50+Math.floor(i/4)*20})"><path d="M-5 10V3a5 5 0 0 1 10 0v7z" fill="${['#d9543a','#2f6fa8','#e0a32c','#7a4a93'][i*3%4]}"/><circle cy="-5" r="4.4" fill="#f0c49a"/></g>`).join('')}<g transform="translate(156 66)"><path d="M-5 10V3a5 5 0 0 1 10 0v7z" fill="#2f6fa8"/><circle cy="-5" r="4.4" fill="#f0c49a"/></g><g transform="translate(192 98)"><path d="M-5 10V3a5 5 0 0 1 10 0v7z" fill="#d9543a"/><circle cy="-5" r="4.4" fill="#8a5636"/></g></svg>`,
  'flatten-globe': `<svg viewBox="0 0 240 150" aria-hidden="true">${sky('gg1','#1c3350','#0e1a2a')}${stars}<circle cx="62" cy="74" r="42" fill="#3a86ad" stroke="#e9c46f" stroke-width="2.5"/><path d="M40 48c12-10 30-6 32 6s-14 10-14 20-16 6-20-6-6-14 2-20zM72 76c12-4 22 2 20 14s-16 14-20 4-8-14 0-18z" fill="#a9c47e"/><path d="M110 74h22M124 65l10 9-10 9" stroke="#f3d58a" stroke-width="4" fill="none" stroke-linecap="round"/><path d="M146 34q8-6 14 0t14 0 14 0 14 0 14 0v84q-7 6-14 0t-14 0-14 0-14 0-14 0z" fill="#3a86ad" stroke="#e9c46f" stroke-width="2.5"/><path d="M152 44c14-6 34-4 34 8s-14 8-14 16-14 4-18-6-6-14-2-18zM190 74c14-4 24 2 22 14s-18 18-24 6-6-18 2-20z" fill="#a9c47e"/><path d="M146 62h70M146 90h70M169 34v84M192 34v84" stroke="#fff" stroke-opacity=".3"/></svg>`
};

export const GAMES = [
  { id: 'flag-detective', title: 'Flag Detective', icon: 'flag', blurb: 'Study a flag, read its clues, and name the country it belongs to.', skill: 'Flags' },
  { id: 'capital-match', title: 'Capital Match', icon: 'column', blurb: 'Pair each country with its capital city on a matching board.', skill: 'Capitals' },
  { id: 'pin-drop', title: 'Map Pin Drop', icon: 'map', blurb: 'Drop a pin on an unlabeled map. The closer you land, the more you score.', skill: 'Map skills' },
  { id: 'continent-sort', title: 'Continent Sort', icon: 'globe', blurb: 'Race the clock to sort countries onto the right continent.', skill: 'Continents' },
  { id: 'landmark-lookout', title: 'Landmark Lookout', icon: 'mountain', blurb: 'Use real clues to find landmarks and World Heritage sites.', skill: 'Landmarks' },
  { id: 'vocabulary', title: 'Geography Vocabulary', icon: 'scroll', blurb: 'Master the words geographers use, from isthmus to archipelago.', skill: 'Vocabulary' },
  { id: 'mystery-country', title: 'Mystery Country', icon: 'magnifier', blurb: 'Unlock clues one at a time and name the country. Fewer clues, more points.', skill: 'Reasoning', set: 'expedition' },
  { id: 'lost-explorer', title: 'Lost Explorer', icon: 'compass', blurb: 'Use latitude, longitude and clues to find a lost explorer on the map.', skill: 'Coordinates', set: 'expedition' },
  { id: 'country-compare', title: 'Country Comparison', icon: 'telescope', blurb: 'Compare two countries with real numbers: size, people, mountains and more.', skill: 'Data', set: 'expedition' },
  { id: 'build-journey', title: 'Build a Journey', icon: 'plane', blurb: 'Plan a route that fits a distance or time-zone limit.', skill: 'Distance & time', set: 'expedition' },
  { id: 'around-world', title: 'Around the World', icon: 'ship', blurb: 'Lead an expedition across the continents, one stop at a time.', skill: 'Expedition', set: 'expedition' },
  { id: 'championship', title: 'Geography Championship', icon: 'star', blurb: 'Every skill in one contest. Beat your own best score.', skill: 'All skills', set: 'expedition' },
  { id: 'treasure-grid', title: 'Treasure Grid', icon: 'compass', blurb: 'Find treasure with latitude and longitude, two numbers that mark any spot.', skill: 'Coordinates', set: 'lab' },
  { id: 'legend-reader', title: 'Legend Reader', icon: 'map', blurb: 'Crack the secret code of map symbols, colors and squares.', skill: 'Map legends', set: 'lab' },
  { id: 'clock-hopper', title: 'Clock Hopper', icon: 'plane', blurb: 'Hop across time zones and set clocks around the world.', skill: 'Time zones', set: 'lab' },
  { id: 'climate-detective', title: 'Climate Detective', icon: 'leaf', blurb: 'Use weather and plant clues to solve each mystery place.', skill: 'Climate and biomes', set: 'lab' },
  { id: 'crowd-counter', title: 'Crowd Counter', icon: 'heart', blurb: 'Which countries are packed? Which have lots of room?', skill: 'Population density', set: 'lab' },
  { id: 'flatten-globe', title: 'Flatten the Globe', icon: 'globe', blurb: 'See how flat maps stretch the world, and measure with a scale.', skill: 'Projections and scale', set: 'lab' }
];
/** The first six games: the Academy Graduate medal needs all six of these (kept as it was). */
export const CORE = GAMES.filter(g => !g.set);
export const awardId = id => 'academy.' + id;
export const GRADUATE = 'academy.graduate';
export const MASTER = 'academy.master';

// ---------------------------------------------------------------- data
const cache = {};
const getJSON = p => (cache[p] ||= fetch(asset(p)).then(r => { if (!r.ok) throw new Error(p + ' ' + r.status); return r.json(); }));
const FILES = ['africa', 'asia', 'europe', 'north-america', 'oceania', 'south-america', 'territories'];

const FULL = { "Central African Rep.": "Central African Republic", "Dem. Rep. Congo": "Democratic Republic of the Congo", "Eq. Guinea": "Equatorial Guinea", "S. Sudan": "South Sudan", "Bosnia and Herz.": "Bosnia and Herzegovina", "Antigua and Barb.": "Antigua and Barbuda", "Dominican Rep.": "Dominican Republic", "St. Kitts and Nevis": "Saint Kitts and Nevis", "St. Vin. and Gren.": "Saint Vincent and the Grenadines", "Ashmore and Cartier Is.": "Ashmore and Cartier Islands", "Br. Indian Ocean Ter.": "British Indian Ocean Territory", "Fr. Polynesia": "French Polynesia", "Fr. S. Antarctic Lands": "French Southern and Antarctic Lands", "Heard I. and McDonald Is.": "Heard Island and McDonald Islands", "N. Mariana Is.": "Northern Mariana Islands", "S. Geo. and the Is.": "South Georgia and the South Sandwich Islands", "St. Pierre and Miquelon": "Saint Pierre and Miquelon", "W. Sahara": "Western Sahara", "Faeroe Is.": "Faroe Islands" };
export function niceName(n) { const s = String(n || "").trim(); return FULL[s] || s.replace(/\bIs\.$/, "Islands").replace(/\bIs\.\s/g, "Islands ").replace(/^St\.\s/, "Saint "); }

/** All country and territory profiles, each with .display, .flagUrl and .cap (first capital with a position). */
export async function loadCountries() {
  if (cache.countries) return cache.countries;
  const parts = await Promise.all(FILES.map(f => getJSON('data/countries/' + f + '.json').catch(() => ({ countries: [] }))));
  const seen = new Set(), out = [];
  parts.forEach(p => (p.countries || []).forEach(c => {
    if (!c || !c.id || seen.has(c.id)) return; seen.add(c.id);
    c.display = niceName(c.name);
    c.flagUrl = c.flag ? asset('assets/flags/' + c.flag) : null;
    c.cap = (c.capitals || []).find(x => x && x.name && typeof x.lat === 'number') || null;
    out.push(c);
  }));
  cache.countries = out;
  return out;
}
export const loadGeo = () => getJSON('data/geo/world.json');
export async function loadFeatures() {
  const [w, s] = await Promise.all([getJSON('data/features/world.json').catch(() => ({ features: [] })), getJSON('data/features/south-america.json').catch(() => ({ features: [] }))]);
  const seen = new Set();
  return [...(w.features || []), ...(s.features || [])].filter(f => f && f.id && !seen.has(f.id) && seen.add(f.id));
}
// Leave out sites whose official titles name evolution or deep-time periods (school content rule).
const SKIP_SITE = /hominid|human evolution|early man|peking man|fossil|prehistor|neolithic|pal(a)?eo(?!christian)|ice age|bronze age/i;
export const loadHeritage = () => getJSON('data/heritage.json').then(h => (h.sites || []).filter(x => !SKIP_SITE.test(x.n)));
export const loadSources = () => getJSON('data/sources.json').catch(() => ({}));

// ---------------------------------------------------------------- best scores
const KEY = 'mw-academy.v1';
function readStore() {
  try { const s = JSON.parse(localStorage.getItem(KEY) || 'null'); if (s && s.v === 1 && s.best && typeof s.best === 'object') return s; } catch (e) {}
  return { v: 1, best: {} };
}
export const Scores = {
  all() { return readStore().best; },
  best(game, level) { const b = readStore().best[game]; return b && typeof b[level] === 'number' ? b[level] : null; },
  record(game, level, score) {
    const s = readStore(); const g = s.best[game] = (s.best[game] && typeof s.best[game] === 'object') ? s.best[game] : {};
    const prev = typeof g[level] === 'number' ? g[level] : null;
    const isBest = prev === null || score > prev;
    if (isBest) { g[level] = Math.round(score); try { localStorage.setItem(KEY, JSON.stringify({ v: 1, best: s.best })); } catch (e) {} }
    return { isBest, prev };
  }
};

// ---------------------------------------------------------------- passport
export const Passport = {
  ok: () => !!window.ExplorerPassport,
  has: id => { try { return !!window.ExplorerPassport && window.ExplorerPassport.hasAward(id); } catch (e) { return false; } },
  earnedGames: () => GAMES.filter(g => Passport.has(awardId(g.id))).map(g => g.id),
  earnedCore: () => CORE.filter(g => Passport.has(awardId(g.id))).map(g => g.id),
  /** Call only after a real pass on medium or hard. */
  award(game, level, condition, score, max) {
    if (!window.ExplorerPassport) return { status: 'unavailable', newAwards: [] };
    const r = window.ExplorerPassport.complete({ v: 1, dept: 'academy', activity: game, difficulty: level, condition, score: Math.round(score), max: Math.round(max), awards: [awardId(game)] });
    let grad = null, master = null;
    if (Passport.earnedCore().length === CORE.length && !Passport.has(GRADUATE)) {
      grad = window.ExplorerPassport.complete({ v: 1, dept: 'academy', activity: 'graduate', condition: 'Earned all six Geography Academy badges', awards: [GRADUATE] });
    }
    if (Passport.earnedGames().length === GAMES.length && !Passport.has(MASTER)) {
      master = window.ExplorerPassport.complete({ v: 1, dept: 'academy', activity: 'master', condition: 'Earned all eighteen Geography Academy badges', awards: [MASTER] });
    }
    return { ...r, graduate: grad && grad.newAwards.length ? grad : null, master: master && master.newAwards.length ? master : null };
  },
  /** If all six were earned some other way (another tab, a backup), give the graduate badge. */
  checkGraduate() {
    if (!window.ExplorerPassport) return false;
    let got = false;
    if (!Passport.has(GRADUATE) && Passport.earnedCore().length === CORE.length) got = window.ExplorerPassport.complete({ v: 1, dept: 'academy', activity: 'graduate', condition: 'Earned all six Geography Academy badges', awards: [GRADUATE] }).newAwards.length > 0 || got;
    if (!Passport.has(MASTER) && Passport.earnedGames().length === GAMES.length) got = window.ExplorerPassport.complete({ v: 1, dept: 'academy', activity: 'master', condition: 'Earned all eighteen Geography Academy badges', awards: [MASTER] }).newAwards.length > 0 || got;
    return got;
  }
};

// ---------------------------------------------------------------- medal art
const ICON_FALLBACK = 'M12 2l3 7 7 .6-5.3 4.7L18.4 21 12 17.3 5.6 21l1.7-6.7L2 9.6 9 9z';
export function iconPath(name) { try { return (window.ExplorerRegistry && window.ExplorerRegistry.ICONS[name]) || ICON_FALLBACK; } catch (e) { return ICON_FALLBACK; } }
let medalN = 0;
/** tone: gold | silver | bronze | locked | grad */
export function medalSVG(icon, tone = 'gold', size = 64) {
  const n = ++medalN;
  const T = { gold: ['#fff1c1', '#e2b54f', '#9a6c1c', '#b8423a'], silver: ['#ffffff', '#c9d2da', '#7c8993', '#2f6f9a'], bronze: ['#ffd8b8', '#c9824c', '#7c4520', '#3c6e2f'],
    locked: ['#5b6a62', '#38463f', '#222c27', '#2b3530'], grad: ['#fff7d6', '#f0c75e', '#9a6c1c', '#5b3c8f'] }[tone] || [];
  return `<svg class="ac-medal-svg" viewBox="0 0 64 76" width="${size}" height="${Math.round(size * 76 / 64)}" aria-hidden="true">
    <defs><radialGradient id="md${n}" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="${T[0]}"/><stop offset=".55" stop-color="${T[1]}"/><stop offset="1" stop-color="${T[2]}"/></radialGradient></defs>
    <path d="M18 2h12l6 22H24z" fill="${T[3]}"/><path d="M34 2h12l-6 22H28z" fill="${T[3]}" opacity=".78"/>
    <circle cx="32" cy="46" r="24" fill="url(#md${n})" stroke="${T[2]}" stroke-width="2"/><circle cx="32" cy="46" r="18.5" fill="none" stroke="${T[0]}" stroke-opacity=".55" stroke-width="1.4" stroke-dasharray="2 2.4"/>
    <g transform="translate(20 34)" fill="none" stroke="${tone === 'locked' ? '#7d8b83' : T[2]}" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="${esc(iconPath(tone === 'locked' ? 'compass' : icon) || '')}"/></g>
    ${tone === 'locked' ? '<g transform="translate(40 54)"><rect x="-6" y="-2" width="12" height="10" rx="2" fill="#1a221e" stroke="#7d8b83"/><path d="M-3.5-2v-3a3.5 3.5 0 0 1 7 0v3" fill="none" stroke="#7d8b83" stroke-width="1.6"/></g>' : ''}</svg>`;
}

// ---------------------------------------------------------------- sound (off by default)
const SKEY = 'mw-academy.sound';
let actx = null;
export const Sound = {
  on() { try { return sessionStorage.getItem(SKEY) === '1'; } catch (e) { return false; } },
  set(v) { try { sessionStorage.setItem(SKEY, v ? '1' : '0'); } catch (e) {} if (v) this.play('good'); },
  play(kind) {
    if (!this.on()) return;
    try {
      actx ||= new (window.AudioContext || window.webkitAudioContext)();
      const notes = { good: [660, 880], bad: [220, 170], tick: [1200], win: [523, 659, 784, 1047], tap: [520] }[kind] || [440];
      notes.forEach((f, i) => {
        const o = actx.createOscillator(), g = actx.createGain(), t = actx.currentTime + i * 0.09;
        o.type = kind === 'bad' ? 'triangle' : 'sine'; o.frequency.value = f;
        g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(kind === 'tick' ? 0.03 : 0.07, t + 0.015); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.16);
        o.connect(g).connect(actx.destination); o.start(t); o.stop(t + 0.18);
      });
    } catch (e) {}
  }
};
export function soundToggle() {
  const b = document.createElement('button');
  b.type = 'button'; b.className = 'ac-sound';
  const paint = () => { const on = Sound.on(); b.setAttribute('aria-pressed', String(on)); b.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9h4l5-4v14l-5-4H4z"/>${on ? '<path d="M16 9a4 4 0 0 1 0 6M18.5 6.5a8 8 0 0 1 0 11"/>' : '<path d="M16 9l5 6M21 9l-5 6"/>'}</svg><span>Sound ${on ? 'on' : 'off'}</span>`; };
  b.addEventListener('click', () => { Sound.set(!Sound.on()); paint(); });
  paint(); return b;
}

// ---------------------------------------------------------------- confetti
export function confetti(host) {
  if (reducedMotion()) return;
  const c = document.createElement('canvas'); c.className = 'ac-confetti'; c.setAttribute('aria-hidden', 'true'); host.appendChild(c);
  const ctx = c.getContext('2d'), dpr = Math.min(2, window.devicePixelRatio || 1);
  const W = c.width = host.clientWidth * dpr, H = c.height = host.clientHeight * dpr;
  const cols = ['#e9c46f', '#f6dc9a', '#7fd8a0', '#9cc3ff', '#f0a07a', '#fff'];
  const P = Array.from({ length: 140 }, () => ({ x: W / 2 + (Math.random() - .5) * W * .3, y: H * .35, vx: (Math.random() - .5) * 14 * dpr, vy: (-Math.random() * 12 - 4) * dpr, r: (3 + Math.random() * 4) * dpr, a: Math.random() * 6, va: (Math.random() - .5) * .3, c: pick(cols) }));
  const t0 = performance.now();
  (function f(t) {
    const k = (t - t0) / 2800; ctx.clearRect(0, 0, W, H);
    P.forEach(p => { p.vy += .32 * dpr; p.vx *= .99; p.x += p.vx; p.y += p.vy; p.a += p.va; ctx.save(); ctx.globalAlpha = Math.max(0, 1 - k); ctx.translate(p.x, p.y); ctx.rotate(p.a); ctx.fillStyle = p.c; ctx.fillRect(-p.r, -p.r / 2, p.r * 2, p.r); ctx.restore(); });
    if (k < 1) requestAnimationFrame(f); else c.remove();
  })(t0);
}

// ---------------------------------------------------------------- multiple choice helper
/**
 * Show answer buttons and wait for one. options: [{value, html}], correct: value.
 * Keys 1–4 also answer. Returns {ok, value, timedOut}.
 */
export function askChoice(ctx, host, options, correct, { seconds = 0, cls = '' } = {}) {
  host.innerHTML = `<div class="ac-choices ${cls}" role="group" aria-label="Answer choices">${options.map((o, i) => `<button type="button" class="ac-choice" data-i="${i}"><kbd aria-hidden="true">${i + 1}</kbd><span>${o.html}</span></button>`).join('')}</div>`;
  const btns = [...host.querySelectorAll('.ac-choice')];
  return new Promise((resolve, reject) => {
    let done = false, timer = null;
    const finish = (i, timedOut) => {
      if (done) return; done = true; if (timer) timer.stop(); off();
      const ok = !timedOut && options[i].value === correct;
      btns.forEach((b, j) => { b.disabled = true; if (options[j].value === correct) b.classList.add('is-right'); else if (j === i) b.classList.add('is-wrong'); else b.classList.add('is-dim'); });
      resolve({ ok, value: timedOut ? null : options[i].value, timedOut });
    };
    btns.forEach((b, i) => b.addEventListener('click', () => finish(i, false)));
    const key = e => { if (e.target.closest && e.target.closest('input,select,textarea')) return; const n = parseInt(e.key, 10); if (n >= 1 && n <= btns.length && !e.metaKey && !e.ctrlKey && !e.altKey) { e.preventDefault(); finish(n - 1, false); } };
    const off = ctx.listen(document, 'keydown', key);
    ctx.onQuit(() => { if (!done) { done = true; reject(QUIT); } });
    if (seconds) { timer = ctx.countdown(seconds); timer.done.then(r => { if (r === 'timeout') finish(-1, true); }, () => {}); }
  });
}
export const QUIT = Symbol('quit');

// ---------------------------------------------------------------- game shell
const nf = n => Math.round(n).toLocaleString('en-US');
const flame = n => `<svg viewBox="0 0 24 30" aria-hidden="true"><path d="M12 29C5 27 2 21 4 15c1 3 3 4 4 3C7 12 10 6 15 2c-1 5 3 7 5 11 3 6-1 15-8 16z" fill="url(#acfl)"/><path d="M12 27c-3-1-5-4-4-7 1 1 2 1 2 0 0-3 2-5 4-7 0 3 3 4 3 8 0 4-2 6-5 6z" fill="#ffe08a"/><defs><linearGradient id="acfl" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#e2552c"/><stop offset="1" stop-color="#f6b13c"/></linearGradient></defs></svg><b>${n}</b>`;

export async function bootPlay() {
  const root = document.getElementById('ac-app');
  const id = new URLSearchParams(location.search).get('game');
  const meta = GAMES.find(g => g.id === id);
  if (!meta) {
    root.innerHTML = `<section class="ac-panel ac-missing"><h1 class="ac-title">Choose a game</h1><p>That game was not found. Pick one from the Academy.</p><p><a class="ac-btn" href="index.html">Go to the Geography Academy</a></p></section>`;
    return;
  }
  document.title = `${meta.title} · Geography Academy`;
  let def;
  try { def = (await import(`./games/${id}.js?v=${V}`)).default; }
  catch (e) { root.innerHTML = `<section class="ac-panel ac-missing"><h1 class="ac-title">${esc(meta.title)}</h1><p>The game could not load. Check your connection and refresh the page.</p></section>`; return; }
  new Shell(root, meta, def).setup();
}

class Shell {
  constructor(root, meta, def) {
    this.root = root; this.meta = meta; this.def = def;
    const qs = new URLSearchParams(location.search), lv = qs.get('level'), chl = qs.get('challenge');
    this.level = LEVELS.includes(lv) ? lv : 'medium'; this.continent = 'world'; this.opt = def.optDefault || null;
    const ch = challenges();
    this.challenge = chl === 'daily' && ch.daily.game.id === meta.id ? `Today’s challenge · ${ch.daily.label}` : chl === 'weekly' && ch.weekly.game.id === meta.id ? `This week’s challenge · ${ch.weekly.label}` : '';
    root.innerHTML = `<div class="ac-topbar"><a class="ac-back" href="index.html"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg>Academy</a>
      <div class="ac-topbar-title"><span class="ac-topbar-ic">${medalSVG(meta.icon, 'gold', 30)}</span><span>${esc(meta.title)}</span></div><span class="ac-topbar-sound"></span></div>
      <div class="ac-screen" id="ac-screen"></div><p class="sr-only" id="ac-live" role="status" aria-live="polite"></p>`;
    root.querySelector('.ac-topbar-sound').appendChild(soundToggle());
    this.screen = root.querySelector('#ac-screen'); this.live = root.querySelector('#ac-live');
  }
  say(t) { this.live.textContent = ''; setTimeout(() => { this.live.textContent = t; }, 30); }
  swap(html, cls) {
    const s = this.screen; s.className = 'ac-screen ' + (cls || '');
    s.innerHTML = html; if (!reducedMotion()) { s.classList.remove('ac-enter'); void s.offsetWidth; s.classList.add('ac-enter'); }
    const top = this.root.getBoundingClientRect().top; if (top < 0) window.scrollTo({ top: Math.max(0, top + window.scrollY - 8), behavior: 'auto' });
  }

  // ---------- setup screen
  setup() {
    const d = this.def, m = this.meta;
    const best = LEVELS.map(l => { const b = Scores.best(m.id, l); return `<li><span>${LEVEL_NAME[l]}</span><b>${b === null ? '—' : nf(b)}</b></li>`; }).join('');
    const earned = Passport.has(awardId(m.id));
    this.swap(`<section class="ac-setup">
      <div class="ac-setup-art"><div class="ac-art">${ART[m.id]}</div>
        <div class="ac-setup-intro"><p class="ac-eyebrow">Geography Academy · ${esc(m.skill)}</p>${this.challenge ? `<p class="ac-chal-tag">${esc(this.challenge)} · ${LEVEL_NAME[this.level]}</p>` : ''}<h1 class="ac-title">${esc(m.title)}</h1><p class="ac-lede">${esc(d.intro)}</p>
        <ol class="ac-howto">${d.howTo.map(h => `<li>${esc(h)}</li>`).join('')}</ol></div></div>
      <form class="ac-panel ac-options" id="ac-form">
        <fieldset class="ac-levels"><legend>Difficulty</legend>${LEVELS.map(l => `<label class="ac-level"><input type="radio" name="lvl" value="${l}" ${l === this.level ? 'checked' : ''}><span><b>${LEVEL_NAME[l]}</b><small>${esc(d.levels[l])}</small></span></label>`).join('')}</fieldset>
        ${d.continent !== false ? `<label class="ac-field"><span>Where in the world</span><select name="cont" id="ac-cont">${d.continent === 'required' ? '' : '<option value="world">Whole world</option>'}${CONTINENTS.map(c => `<option value="${c}" ${c === this.continent ? 'selected' : ''}>${c}</option>`).join('')}</select><small class="ac-cont-note">${esc(d.continentNote || '')}</small></label>` : ''}
        ${d.option ? `<fieldset class="ac-seg"><legend>${esc(d.option.label)}</legend>${d.option.values.map(([v, t]) => `<label><input type="radio" name="opt" value="${v}" ${v === this.opt ? 'checked' : ''}><span>${esc(t)}</span></label>`).join('')}</fieldset>` : ''}
        <div class="ac-badge-line ${earned ? 'is-earned' : ''}">${medalSVG(m.icon, earned ? 'gold' : 'locked', 40)}<p>${earned ? `<b>Badge earned.</b> See it in your <a href="../../passport/index.html#passport-map">Explorer Passport</a>.` : `<b>Earn the ${esc(m.title)} badge:</b> ${esc(d.passText)}`}</p></div>
        <button class="ac-btn ac-btn-big" type="submit">Start game<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5l11 7-11 7z"/></svg></button>
        <div class="ac-best"><h2>Your best scores</h2><ul>${best}</ul></div>
      </form></section>`, 'is-setup');
    const form = this.screen.querySelector('#ac-form'), cont = form.querySelector('#ac-cont');
    const syncCont = () => { if (!cont) return; const lvl = form.lvl.value; if (d.continentFor) { const need = d.continentFor(lvl); cont.closest('.ac-field').hidden = need === 'hidden'; } };
    form.addEventListener('change', syncCont); syncCont();
    if (cont && d.continent === 'required' && this.continent === 'world') this.continent = cont.value;
    form.addEventListener('submit', e => {
      e.preventDefault();
      this.level = form.lvl.value;
      if (cont) this.continent = cont.closest('.ac-field').hidden ? 'world' : cont.value;
      if (d.option) this.opt = form.opt.value;
      this.start();
    });
  }

  // ---------- play
  async start() {
    const d = this.def;
    this.swap(`<section class="ac-play"><div class="ac-hud ac-panel">
        <div class="ac-hud-prog"><div class="ac-prog" role="progressbar" aria-label="Progress" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0"><i></i></div><span class="ac-round"></span></div>
        <div class="ac-hud-stats"><span class="ac-score" aria-label="Score"><small>Score</small><b>0</b></span><span class="ac-streak" title="Streak" data-n="0">${flame(0)}</span>
        <span class="ac-timer" hidden><svg viewBox="0 0 36 36" aria-hidden="true"><circle cx="18" cy="18" r="15" class="ac-timer-bg"/><circle cx="18" cy="18" r="15" class="ac-timer-fg" pathLength="100"/></svg><b></b></span>
        <button type="button" class="ac-quit">Quit</button></div></div>
      <div class="ac-stage" id="ac-stage"><div class="ac-loading"><span class="ac-spin" aria-hidden="true"></span>Packing your explorer’s kit…</div></div></section>`, 'is-play');
    const scr = this.screen, stage = scr.querySelector('#ac-stage');
    const st = { score: 0, streak: 0, bestStreak: 0, right: 0, wrong: 0, missed: [] };
    const quitFns = [], cleanups = [];
    let alive = true;
    const shell = this;
    const scoreEl = scr.querySelector('.ac-score b'), streakEl = scr.querySelector('.ac-streak'), prog = scr.querySelector('.ac-prog'), round = scr.querySelector('.ac-round'), timerEl = scr.querySelector('.ac-timer');
    const bump = el => { if (reducedMotion()) return; el.classList.remove('ac-pop'); void el.offsetWidth; el.classList.add('ac-pop'); };
    const paintStreak = () => { streakEl.innerHTML = flame(st.streak); streakEl.dataset.n = st.streak; streakEl.dataset.hot = st.streak >= 5 ? '3' : st.streak >= 3 ? '2' : st.streak >= 1 ? '1' : '0'; streakEl.setAttribute('aria-label', `Streak ${st.streak}`); if (st.streak) bump(streakEl); };
    paintStreak();
    const ctx = {
      level: this.level, continent: this.continent, opt: this.opt, stage, say: t => this.say(t),
      get alive() { return alive; },
      progress(i, n, label) { const p = n ? clamp(i / n, 0, 1) * 100 : 0; prog.firstElementChild.style.width = p + '%'; prog.setAttribute('aria-valuenow', Math.round(p)); round.textContent = label || (n ? `${Math.min(i + 1, n)} of ${n}` : ''); },
      hit(base = 100, { bonus = true, streak = true } = {}) { const g = Math.round(base + (bonus ? Math.min(st.streak, 5) * base * 0.1 : 0)); st.score += g; if (streak) st.streak++; st.right++; st.bestStreak = Math.max(st.bestStreak, st.streak); scoreEl.textContent = nf(st.score); bump(scoreEl.parentNode); paintStreak(); Sound.play('good'); return g; },
      miss(base = 0, item) { st.score += Math.round(base); st.streak = 0; st.wrong++; scoreEl.textContent = nf(st.score); paintStreak(); Sound.play('bad'); if (item) st.missed.push(item); return Math.round(base); },
      /** Max points for n perfect answers worth base each (with streak bonus). */
      maxFor(n, base = 100) { let m = 0; for (let k = 0; k < n; k++) m += Math.round(base + Math.min(k, 5) * base * 0.1); return m; },
      stats: st,
      onQuit(fn) { quitFns.push(fn); }, onCleanup(fn) { cleanups.push(fn); },
      listen(t, type, fn, o) { t.addEventListener(type, fn, o); const off = () => t.removeEventListener(type, fn, o); cleanups.push(off); return off; },
      countdown(sec) {
        let left = sec, stopped = false, iv; timerEl.hidden = false;
        const fg = timerEl.querySelector('.ac-timer-fg'), lab = timerEl.querySelector('b');
        const paint = () => { fg.style.strokeDasharray = `${(left / sec) * 100} 100`; lab.textContent = Math.ceil(left); timerEl.dataset.low = left <= Math.min(5, sec / 4) ? '1' : '0'; timerEl.setAttribute('aria-label', `${Math.ceil(left)} seconds left`); };
        paint();
        const t = { stopped: false };
        t.done = new Promise((res, rej) => {
          const t0 = performance.now();
          iv = setInterval(() => { if (stopped) return; left = Math.max(0, sec - (performance.now() - t0) / 1000); paint(); if (left <= 0) { clearInterval(iv); stopped = true; res('timeout'); } }, 100);
          t.stop = () => { if (stopped) return; stopped = true; clearInterval(iv); res('stopped'); };
          quitFns.push(() => { clearInterval(iv); stopped = true; rej(QUIT); });
        });
        t.left = () => left; t.hide = () => { timerEl.hidden = true; };
        cleanups.push(() => clearInterval(iv));
        return t;
      },
      hideTimer() { timerEl.hidden = true; },
      /** Feedback card under the question; resolves when the student presses Next. */
      feedback({ ok, title, html, next = 'Next', points }) {
        const old = stage.querySelector('.ac-feedback'); if (old) old.remove();
        const box = document.createElement('div');
        box.className = 'ac-feedback ' + (ok === true ? 'is-good' : ok === false ? 'is-bad' : 'is-info');
        box.innerHTML = `<div class="ac-fb-ic" aria-hidden="true">${ok === true ? '<svg viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7"/></svg>' : ok === false ? '<svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18"/></svg>' : '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="M12 11v6M12 7.5v.5"/></svg>'}</div>
          <div class="ac-fb-body"><h2>${esc(title)}${points ? ` <span class="ac-fb-pts">+${nf(points)}</span>` : ''}</h2><div class="ac-fb-text">${html || ''}</div></div>
          <button type="button" class="ac-btn ac-fb-next">${esc(next)}<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5l7 7-7 7"/></svg></button>`;
        (stage.querySelector('.ac-fb-slot') || stage).appendChild(box);
        shell.say(`${title}${/[.!?]$/.test(title) ? "" : "."} ${box.querySelector('.ac-fb-text').textContent}`);
        const btn = box.querySelector('.ac-fb-next');
        setTimeout(() => { if (alive) btn.focus({ preventScroll: true }); box.scrollIntoView({ block: 'nearest', behavior: reducedMotion() ? 'auto' : 'smooth' }); }, 60);
        return new Promise((res, rej) => {
          btn.addEventListener('click', () => { box.remove(); res(); }, { once: true });
          quitFns.push(() => rej(QUIT));
        });
      }
    };
    const quit = () => { if (!alive) return; alive = false; quitFns.splice(0).forEach(f => { try { f(); } catch (e) {} }); cleanups.splice(0).forEach(f => { try { f(); } catch (e) {} }); };
    scr.querySelector('.ac-quit').addEventListener('click', () => { quit(); this.setup(); });
    this.abort = quit;
    let res;
    try {
      ctx.data = await d.load();
      if (!alive) return;
      stage.innerHTML = '';
      res = await d.play(ctx);
    } catch (e) {
      if (e === QUIT || !alive) return;
      console.error(e);
      stage.innerHTML = `<div class="ac-panel ac-missing"><p>Something went wrong loading this game. Refresh the page to try again.</p></div>`;
      quit(); return;
    }
    if (!alive) return;
    quit();
    this.results(res, st);
  }

  // ---------- results
  results(res, st) {
    const d = this.def, m = this.meta, lvl = this.level;
    const answered = st.right + st.wrong;
    const acc = res.accuracy ?? (answered ? st.right / answered : 0);
    const score = res.score ?? st.score, max = res.max || 0;
    const pass = !!res.pass;
    const rec = Scores.record(m.id, lvl, score);
    const tone = res.tone || (acc >= 0.9 ? 'gold' : acc >= 0.75 ? 'silver' : acc >= 0.5 ? 'bronze' : 'locked');
    const toneName = { gold: 'Gold', silver: 'Silver', bronze: 'Bronze', locked: 'Keep training' }[tone];
    let award = null;
    if (pass && lvl !== 'easy') award = Passport.award(m.id, lvl, `${res.summary} on ${LEVEL_NAME[lvl]}`, score, max || score);
    const newBadge = award && award.newAwards && award.newAwards.length;
    const grad = award && award.graduate, master = award && award.master;
    const passLine = pass && lvl === 'easy' ? `<p class="ac-res-note">You cleared the bar on Easy. Try <b>Medium</b> or <b>Hard</b> to earn the badge.</p>`
      : pass ? '' : `<p class="ac-res-note">${esc(d.passText)} Keep going. Each round makes you a sharper explorer.</p>`;
    const missed = st.missed.slice(0, 12);
    this.swap(`<section class="ac-results ${pass ? 'is-pass' : ''}">
      <div class="ac-res-hero ac-panel"><div class="ac-res-rays" aria-hidden="true"></div>
        <div class="ac-res-medal">${medalSVG(m.icon, tone, 120)}<span class="ac-res-tier ac-tier-${tone}">${toneName}</span></div>
        <div class="ac-res-main"><p class="ac-eyebrow">${esc(m.title)} · ${LEVEL_NAME[lvl]}${this.continent !== 'world' && d.continent !== false ? ' · ' + esc(this.continent) : ''}</p>
          <h1 class="ac-title">${esc(res.headline || (pass ? 'Expedition complete!' : 'Round complete'))}</h1>
          <p class="ac-res-score"><b data-count="${Math.round(score)}">${nf(score)}</b><span>${max ? 'of ' + nf(max) + ' points' : 'points'}</span></p>
          ${rec.isBest && rec.prev !== null ? '<p class="ac-newbest">New best score!</p>' : rec.isBest ? '<p class="ac-newbest">First score saved</p>' : `<p class="ac-res-note">Best on ${LEVEL_NAME[lvl]}: ${nf(rec.prev)}</p>`}
        </div></div>
      ${newBadge ? `<div class="ac-earned ac-panel">${medalSVG(m.icon, 'gold', 72)}<div><p class="ac-eyebrow">Passport badge earned</p><h2>${esc(m.title)} Badge</h2><p>It is now in your <a href="../../passport/index.html#passport-map">Explorer Passport</a>.</p></div></div>` : ''}
      ${award && award.status === 'already' ? `<div class="ac-earned ac-panel is-quiet">${medalSVG(m.icon, 'gold', 48)}<p>You already hold the ${esc(m.title)} badge. Nice work keeping your skills sharp.</p></div>` : ''}
      ${grad ? `<div class="ac-earned ac-panel is-grad">${medalSVG('star', 'grad', 84)}<div><p class="ac-eyebrow">All six badges</p><h2>Academy Graduate!</h2><p>You earned all six skill-game badges. Your graduate medal is in your <a href="../../passport/index.html#passport-map">Explorer Passport</a>.</p></div></div>` : ''}
      ${master ? `<div class="ac-earned ac-panel is-grad">${medalSVG('globe', 'grad', 84)}<div><p class="ac-eyebrow">All eighteen badges</p><h2>Academy Master!</h2><p>You earned the badge for every Geography Academy game. Your Academy Master medal is in your <a href="../../passport/index.html#passport-map">Explorer Passport</a>.</p></div></div>` : ''}
      ${award && award.status === 'unavailable' ? '<p class="ac-res-note">The passport could not load, so the badge was not saved this time.</p>' : ''}
      <ul class="ac-tiles">${(res.tiles || [['Correct', `${st.right} of ${answered}`], ['Accuracy', Math.round(acc * 100) + '%']]).concat([['Best streak', st.bestStreak]]).map(([k, v]) => `<li class="ac-panel"><small>${esc(k)}</small><b>${esc(v)}</b></li>`).join('')}</ul>
      ${passLine}
      ${res.note ? `<p class="ac-fine ac-res-src">${esc(res.note)}</p>` : ''}
      <div class="ac-res-actions"><button type="button" class="ac-btn ac-btn-big" data-act="again">Play again<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12a8 8 0 1 0 3-6.2M4 4v5h5"/></svg></button>
        <button type="button" class="ac-btn ac-btn-ghost" data-act="setup">Change settings</button><a class="ac-btn ac-btn-ghost" href="index.html">Back to the Academy</a></div>
      ${missed.length ? `<section class="ac-review ac-panel"><h2>Review what you missed</h2><ul>${missed.map(x => `<li>${x}</li>`).join('')}</ul></section>` : ''}
    </section>`, 'is-results');
    const s = this.screen;
    s.querySelector('[data-act=again]').addEventListener('click', () => this.start());
    s.querySelector('[data-act=setup]').addEventListener('click', () => this.setup());
    setTimeout(() => s.querySelector('[data-act=again]')?.focus({ preventScroll: true }), 50);
    this.say(`${res.headline || 'Round complete'}. ${nf(score)} points. ${newBadge ? 'Passport badge earned.' : ''}`);
    if (pass) { Sound.play('win'); confetti(s); }
    // Count the score up.
    const big = s.querySelector('.ac-res-score b');
    if (!reducedMotion() && score > 0) { const t0 = performance.now(); (function f(t) { const k = Math.min(1, (t - t0) / 900); big.textContent = nf(score * (1 - Math.pow(1 - k, 3))); if (k < 1) requestAnimationFrame(f); })(t0); }
  }
}

// Shared helpers for games ---------------------------------------------------
export const flagImg = (c, cls = 'ac-flag') => c.flagUrl ? `<img class="${cls}" src="${esc(c.flagUrl)}" alt="" width="160" height="120" decoding="async">` : '';
export function inCont(list, cont) { return cont && cont !== 'world' ? list.filter(c => c.cont === cont) : list.filter(c => CONTINENTS.includes(c.cont)); }

// Let the CSS honor the passport's own Motion setting too.
try { document.documentElement.classList.toggle('ac-rm', reducedMotion()); } catch (e) {}

/**
 * Land neighbors that are countries, checked both ways and against the map outlines.
 * (A few profiles list a wrong neighbor id, such as a territory with a similar name; outlines that are
 * nowhere near each other are dropped, and two known id mix-ups are corrected.) Sets c.nb = [ids].
 */
const NB_ALIAS = { 'united-states-virgin-islands': 'united-states-of-america' };
export function cleanNeighbors(countries, geo) {
  const C = countries.filter(c => c.kind === 'country'), byId = Object.fromEntries(C.map(c => [c.id, c]));
  const bb = Object.fromEntries((geo || []).filter(g => g.bb).map(g => [g.id, g.bb]));
  const touch = (a, b) => { const A = bb[a], B = bb[b]; if (!A || !B) return true; const m = 0.6; return A[0] - m <= B[2] && B[0] - m <= A[2] && A[1] - m <= B[3] && B[1] - m <= A[3]; };
  const pairs = new Map(C.map(c => [c.id, new Set()]));
  C.forEach(c => ((c.geography && c.geography.neighbors) || []).forEach(raw => {
    const id = NB_ALIAS[raw] || raw; if (!byId[id] || id === c.id || !touch(c.id, id)) return;
    pairs.get(c.id).add(id); pairs.get(id).add(c.id);
  }));
  C.forEach(c => { c.nb = [...pairs.get(c.id)].sort(); });
  return byId;
}

/**
 * Coastline facts for a profile. A few profiles store 0 km for countries that do have a coast,
 * so a lowest point on a sea or ocean (not the Caspian or the Dead Sea, which are lakes) also counts.
 * Returns { coastal, km } where km is null when no length is recorded.
 */
export function coastOf(c) {
  const g = c.geography || {}, km = +g.coastKm || 0;
  if (km > 0) return { coastal: true, km };
  const low = String((g.lowest || [])[0] || ''), m = String(g.water || '').match(/([\d.,]+) km of coastline/);
  const coastal = /\b(sea|ocean)\b/i.test(low) && !/caspian|dead sea/i.test(low);
  return { coastal, km: coastal && m ? +m[1].replace(/,/g, '') : null };
}

/**
 * Optional daily and weekly challenges, picked from the games by the date (same for everyone on that day).
 * Nothing is tracked: no streaks, no "missed" days. Daily = Medium, weekly = Hard.
 */
const dayKey = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const hash = s => { let h = 2166136261; for (const ch of s) { h ^= ch.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };
export function challenges(now = new Date()) {
  const day = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const monday = new Date(day); monday.setDate(day.getDate() - ((day.getDay() + 6) % 7));
  const sunday = new Date(monday); sunday.setDate(monday.getDate() + 6);
  const weekly = GAMES[hash('week ' + dayKey(monday)) % GAMES.length];
  let daily = GAMES[hash('day ' + dayKey(day)) % GAMES.length];
  if (daily.id === weekly.id) daily = GAMES[(GAMES.indexOf(daily) + 1) % GAMES.length];
  const fmt = (d, o) => d.toLocaleDateString('en-US', o);
  return {
    daily: { game: daily, level: 'medium', label: fmt(day, { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' }) },
    weekly: { game: weekly, level: 'hard', label: `${fmt(monday, { month: 'long', day: 'numeric' })} to ${fmt(sunday, { month: 'long', day: 'numeric', year: 'numeric' })}` }
  };
}
