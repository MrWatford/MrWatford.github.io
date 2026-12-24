// Small line icons for the printable pages (drawn here, no outside files).
const s = d => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
export const ICON = {
  globe: s('<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c2.8 3 2.8 15 0 18M12 3c-2.8 3-2.8 15 0 18"/>'),
  compare: s('<path d="M7 4v16M17 4v16M3 8h8M13 16h8"/><path d="M5 6 3 8l2 2M19 14l2 2-2 2"/>'),
  print: s('<path d="M6 9V3h12v6"/><rect x="3" y="9" width="18" height="8" rx="2"/><path d="M6 14h12v7H6z"/>'),
  book: s('<path d="M4 5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2z"/><path d="M4 19V5"/>'),
  mountain: s('<path d="m3 20 6-10 4 6 2-3 6 7z"/><path d="m8 12 1.5 1.5L11 12"/>'),
  scroll: s('<path d="M8 3h11v15a3 3 0 0 1-3 3H6a3 3 0 0 1-3-3v-2h5"/><path d="M8 3a2 2 0 0 0-2 2v11"/><path d="M11 8h5M11 12h5"/>'),
  leaf: s('<path d="M5 19c0-9 6-14 15-15-1 9-6 15-15 15z"/><path d="M5 19 14 10"/>'),
  star: s('<path d="m12 3 2.6 5.6 6 .7-4.5 4.1 1.2 6L12 16.5 6.7 19.4l1.2-6L3.4 9.3l6-.7z"/>'),
  words: s('<path d="M4 6h16M4 12h10M4 18h7"/><path d="m16 15 2 4 2-4"/>'),
  quiz: s('<circle cx="12" cy="12" r="9"/><path d="M9.5 9.5a2.5 2.5 0 1 1 3.5 2.3c-.7.3-1 .9-1 1.7"/><path d="M12 17h.01"/>'),
  source: s('<path d="M4 4h10l6 6v10H4z"/><path d="M14 4v6h6M8 14h8M8 17h5"/>'),
  pin: s('<path d="M12 21s-7-6.2-7-11.5a7 7 0 0 1 14 0C19 14.8 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5"/>'),
  facts: s('<rect x="4" y="3" width="16" height="18" rx="2"/><path d="M8 8h8M8 12h8M8 16h5"/>'),
  people: s('<circle cx="9" cy="8" r="3"/><path d="M3 20c0-3.3 2.7-6 6-6s6 2.7 6 6"/><circle cx="17" cy="9" r="2.3"/><path d="M15.5 14.4A5 5 0 0 1 21 19"/>'),
  wave: s('<path d="M2 9c2 0 2-2 4-2s2 2 4 2 2-2 4-2 2 2 4 2 2-2 4-2M2 15c2 0 2-2 4-2s2 2 4 2 2-2 4-2 2 2 4 2 2-2 4-2"/>'),
  swap: s('<path d="M7 7h13l-3-3M17 17H4l3 3"/>'),
  ruler: s('<path d="m3 17 14-14 4 4L7 21z"/><path d="m7 13 2 2M10 10l2 2M13 7l2 2"/>'),
  eye: s('<path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>')
};
export const COMPASS = `<svg class="wp-compass" viewBox="0 -7 40 47" aria-hidden="true"><circle cx="20" cy="20" r="17" fill="rgba(4,10,8,.55)" stroke="#e9c46f" stroke-width="1"/><path d="M20 5 23 20 20 35 17 20z" fill="#e9c46f"/><path d="M20 5 23 20H17z" fill="#fff3cf"/><path d="M5 20 20 17 35 20 20 23z" fill="rgba(233,196,111,.55)"/><text x="20" y="-1.2" font-size="5" text-anchor="middle" fill="#fff3cf" font-family="Georgia,serif" font-weight="700">N</text></svg>`;
