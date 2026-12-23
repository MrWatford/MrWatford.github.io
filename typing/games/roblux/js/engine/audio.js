// =====================================================================
// Roblux audio engine
// ---------------------------------------------------------------------
// Sound effects, ambience, and fallback music are synthesized with Web Audio.
// Three Skybreak courses lazily load their original recorded soundtracks.
//
// Signal flow:
//   one-shot voices -> sfxBus ---------\
//   music themes    -> musicBus -> musicDuck --> master -> compressor -> speakers
//   ambience beds   -> ambBus   -> ambDuck  --/
//   (sfxBus + musicDuck also feed a small shared reverb -> master)
//
// Built to be gentle on school Chromebooks: one shared noise buffer, one
// reverb, finished nodes disconnect themselves, max 24 one-shots at once.
// If Web Audio is missing or throws, the whole class quietly does nothing.
// =====================================================================

const MAX_VOICES = 24;     // cap on simultaneous one-shot sounds
const LOOKAHEAD = 0.12;    // music scheduler looks this far ahead (seconds)
const TICK_MS = 25;        // how often the music scheduler wakes up
const FADE = 1.5;          // crossfade time for music + ambience (seconds)

// ---------- small helpers ----------
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const rnd = (a, b) => a + Math.random() * (b - a);
const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
const vary = (amt) => 1 + (Math.random() * 2 - 1) * amt;   // e.g. vary(0.05) = +/-5%
const mtof = (m) => 440 * Math.pow(2, (m - 69) / 12);       // MIDI note -> Hz
const num = (v, d) => (typeof v === 'number' && isFinite(v) ? v : d);

function normalizeSettings(s = {}, prev = {}) {
  return {
    master: clamp(num(s.master, num(prev.master, 0.8)), 0, 1),
    music: clamp(num(s.music, num(prev.music, 0.6)), 0, 1),
    sfx: clamp(num(s.sfx, num(prev.sfx, 0.8)), 0, 1),
    muted: typeof s.muted === 'boolean' ? s.muted : !!prev.muted,
  };
}

// A "bell" = a sine plus two quieter inharmonic partials that fade faster.
function bell(k, off, f, dur, vol) {
  k.tone(off, dur, { f, vol, a: 0.003 });
  k.tone(off, dur * 0.6, { f: f * 2.76, vol: vol * 0.22, a: 0.002 });
  k.tone(off, dur * 0.35, { f: f * 5.4, vol: vol * 0.07, a: 0.002 });
}

// ---------------------------------------------------------------------
// ONE-SHOT SOUND RECIPES
// Each recipe gets k (a little kit: k.tone / k.noise, times are offsets
// in seconds from "now") and p (pitch multiplier from opts.pitch).
// ---------------------------------------------------------------------
const SFX = {
  'ui-hover': (k, p) => {
    k.tone(0, 0.04, { f: 2600 * p * vary(0.03), vol: 0.035, a: 0.002 });
  },
  'ui-click': (k, p) => {
    k.tone(0, 0.07, { type: 'triangle', f: 1100 * p, f2: 750 * p, vol: 0.14, a: 0.002 });
    k.noise(0, 0.025, { filter: 'highpass', f: 4000, vol: 0.04, a: 0.001 });
  },
  'ui-confirm': (k, p) => {
    k.tone(0, 0.16, { type: 'triangle', f: 659 * p, vol: 0.13 });
    k.tone(0.08, 0.28, { type: 'triangle', f: 988 * p, vol: 0.13 });
    k.tone(0.08, 0.28, { f: 1976 * p, vol: 0.03 });
  },
  'summit-warning': (k,p) => {
    k.tone(0,.22,{type:'triangle',f:440*p,vol:.081,a:.019});
    k.tone(.21,.31,{type:'triangle',f:587*p,vol:.074,a:.026});
  },
  'wildshore-cast': (k,p) => {
    k.noise(0,0.18,{filter:'bandpass',f:2100,f2:810,q:1.2,vol:.055,a:.025});
    k.tone(.10,.19,{f:420*p,f2:156*p,glide:.13,vol:.074,a:.015});
  },
  'wildshore-bite': (k,p) => {
    k.tone(0,.13,{type:'triangle',f:880*p,vol:.094,a:.007});
    k.tone(.105,.20,{type:'triangle',f:1175*p,vol:.078,a:.007});
  },
  'ui-back': (k, p) => {
    k.tone(0, 0.14, { type: 'triangle', f: 784 * p, vol: 0.12 });
    k.tone(0.07, 0.22, { type: 'triangle', f: 523 * p, vol: 0.12 });
  },
  'error': (k, p) => {
    // two low, softened "nope" notes (square wave tamed by a lowpass)
    k.tone(0, 0.14, { type: 'square', f: 233 * p, vol: 0.07, filter: 'lowpass', ff: 900 });
    k.tone(0.15, 0.24, { type: 'square', f: 196 * p, vol: 0.07, filter: 'lowpass', ff: 800 });
  },
  'jump': (k, p) => {
    const v = p * vary(0.05);
    k.tone(0, 0.16, { f: 280 * v, f2: 640 * v, glide: 0.12, vol: 0.13, a: 0.004 });
    k.noise(0, 0.1, { filter: 'bandpass', f: 1200, f2: 2600, q: 0.8, vol: 0.05, a: 0.01 });
  },
  'land': (k, p) => {
    // overall loudness comes from opts.vol (caller scales it with fall speed)
    const v = p * vary(0.06);
    k.noise(0, 0.16, { filter: 'lowpass', f: 420 * v, f2: 140, q: 0.7, vol: 0.3, a: 0.003 });
    k.tone(0, 0.14, { f: 120 * v, f2: 55, vol: 0.22, a: 0.003 });
  },
  'step-stone': (k, p) => {
    const v = p * vary(0.12);
    k.noise(0, 0.05, { filter: 'bandpass', f: 1700 * v, q: 1.4, vol: 0.07 * vary(0.2), a: 0.002 });
    k.tone(0, 0.04, { type: 'triangle', f: 180 * v, f2: 120 * v, vol: 0.04, a: 0.002 });
  },
  'step-grass': (k, p) => {
    const v = p * vary(0.15);
    k.noise(0, 0.09, { filter: 'highpass', f: 2600 * v, q: 0.6, vol: 0.045 * vary(0.2), a: 0.012 });
    k.noise(0.03, 0.05, { filter: 'bandpass', f: 4200 * v, q: 1, vol: 0.02, a: 0.005 });
  },
  'step-wood': (k, p) => {
    const v = p * vary(0.1);
    k.tone(0, 0.08, { type: 'triangle', f: 240 * v, f2: 190 * v, vol: 0.07 * vary(0.2), a: 0.002 });
    k.noise(0, 0.04, { filter: 'bandpass', f: 900 * v, q: 2, vol: 0.04, a: 0.002 });
  },
  'coin': (k, p) => {
    const v = p * vary(0.02);
    k.tone(0, 0.12, { f: 1568 * v, vol: 0.1 });
    k.tone(0.055, 0.35, { f: 2093 * v, vol: 0.11 });
    k.tone(0.055, 0.25, { f: 4186 * v, vol: 0.025 });
  },
  'token': (k, p) => {
    const notes = [1047, 1319, 1568, 2093];
    notes.forEach((f, i) => {
      const last = i === notes.length - 1;
      k.tone(i * 0.075, last ? 0.7 : 0.25, { type: 'triangle', f: f * p, vol: 0.1 });
      k.tone(i * 0.075, last ? 0.5 : 0.18, { f: f * 2 * p, vol: 0.03 });
    });
    k.noise(0.3, 0.3, { filter: 'highpass', f: 7000, vol: 0.02, a: 0.05 });
  },
  'checkpoint': (k, p) => {
    bell(k, 0, 784 * p, 0.6, 0.11);
    bell(k, 0.16, 1175 * p, 1.0, 0.12);
  },
  'portal-enter': (k, p) => {
    // a rising filtered-noise swirl with a shimmering cluster on top
    k.noise(0, 1.2, { filter: 'bandpass', f: 300, fp: 2800 * p, pk: 0.5, f2: 900, q: 2, vol: 0.12, a: 0.25 });
    [880, 1320, 1760, 2640].forEach((f, i) => {
      k.tone(i * 0.1, 1.1 - i * 0.1, { f: f * p, f2: f * 1.5 * p, vol: 0.03, a: 0.2, vib: [6 + i, 8] });
    });
  },
  'whoosh': (k, p) => {
    k.noise(0, 0.4, { filter: 'bandpass', f: 350 * p, fp: 1800 * p, pk: 0.45, f2: 500 * p, q: 1.2, vol: 0.12, a: 0.08 });
  },
  'bounce': (k, p) => {
    const v = p * vary(0.04);
    k.tone(0, 0.35, { f: 150 * v, f2: 560 * v, glide: 0.14, vol: 0.15, a: 0.004, vib: [28, 30] });
    k.tone(0, 0.12, { type: 'triangle', f: 300 * v, f2: 1100 * v, glide: 0.1, vol: 0.05, a: 0.003 });
  },
  'fall': (k, p) => {
    k.tone(0, 1.0, { f: 1300 * p, f2: 260 * p, glide: 0.9, vol: 0.07, a: 0.05, vib: [5, 10] });
  },
  'respawn': (k, p) => {
    k.tone(0, 0.12, { f: 500 * p, f2: 900 * p, glide: 0.06, vol: 0.12, a: 0.003 });
    [1760, 2217, 2637].forEach((f, i) => k.tone(0.08 + i * 0.06, 0.3, { f: f * p, vol: 0.05 }));
  },
  'countdown': (k, p) => {
    k.tone(0, 0.18, { f: 660 * p, vol: 0.14, a: 0.004 });
    k.tone(0, 0.18, { type: 'triangle', f: 660 * p, vol: 0.04, a: 0.004 });
  },
  'go': (k, p) => {
    k.tone(0, 0.4, { f: 1320 * p, vol: 0.14, a: 0.004 });
    k.tone(0, 0.4, { type: 'triangle', f: 880 * p, vol: 0.06, a: 0.004 });
  },
  'finish': (k, p) => {
    // short brassy pickup (filtered saws) into a held major chord with a bell on top
    const brass = { type: 'sawtooth', filter: 'lowpass', ff: 2000, q: 0.8, a: 0.02 };
    [523, 659, 784].forEach((f, i) => k.tone(i * 0.12, 0.2, { ...brass, f: f * p, vol: 0.07 }));
    [523, 659, 784, 1047].forEach((f) => k.tone(0.4, 1.5, { ...brass, ff: 1800, f: f * p, vol: 0.045, a: 0.03 }));
    k.tone(0.4, 1.5, { type: 'triangle', f: 1047 * p, vol: 0.07, a: 0.02 });
    bell(k, 0.4, 2093 * p, 1.2, 0.05);
  },
  'medal': (k, p) => {
    bell(k, 0, 1568 * p, 1.4, 0.12);
    [2637, 3136, 3951].forEach((f, i) => k.tone(0.1 + i * 0.08, 0.4, { f: f * p, vol: 0.04 }));
    k.noise(0, 0.6, { filter: 'highpass', f: 8000, vol: 0.015, a: 0.1 });
  },
  'crumble-warn': (k, p) => {
    // creaky wobble: buzzy saws squeezed through a narrow bandpass with vibrato
    k.tone(0, 0.55, { type: 'sawtooth', f: 95 * p, vol: 0.06, a: 0.03, filter: 'bandpass', ff: 650, q: 3, vib: [9, 14] });
    k.tone(0.25, 0.35, { type: 'sawtooth', f: 120 * p, vol: 0.04, a: 0.03, filter: 'bandpass', ff: 800, q: 3, vib: [12, 18] });
    k.noise(0, 0.5, { filter: 'bandpass', f: 900, q: 4, vol: 0.03, a: 0.05 });
  },
  'crumble': (k, p) => {
    for (let i = 0; i < 6; i++) {
      k.noise(rnd(0, 0.35), rnd(0.08, 0.16), { filter: 'lowpass', f: rnd(500, 1200) * p, q: 0.8, vol: rnd(0.08, 0.14), a: 0.003 });
    }
    k.tone(0, 0.3, { f: 90 * p, f2: 45, vol: 0.12, a: 0.004 });
  },
  'wind-gust': (k, p) => {
    k.noise(0, 1.3, { filter: 'bandpass', f: 280 * p, fp: 950 * p, pk: 0.45, f2: 380 * p, q: 1.4, vol: 0.12, a: 0.35 });
    k.noise(0.1, 1.0, { filter: 'highpass', f: 2500, q: 0.7, vol: 0.02, a: 0.3 });
  },
  'purchase': (k, p) => {
    k.tone(0, 0.08, { f: 330 * p, vol: 0.06, a: 0.002 });
    k.tone(0, 0.12, { type: 'triangle', f: 1319 * p, vol: 0.1 });
    k.tone(0.07, 0.14, { type: 'triangle', f: 1760 * p, vol: 0.1 });
    k.tone(0.14, 0.45, { type: 'triangle', f: 2637 * p, vol: 0.1 });
    k.noise(0.14, 0.35, { filter: 'highpass', f: 6000, vol: 0.03, a: 0.02 });
  },
  'equip': (k, p) => {
    // fabric swish: two soft noise sweeps
    k.noise(0, 0.18, { filter: 'bandpass', f: 1800 * p, f2: 3600 * p, q: 1, vol: 0.08, a: 0.05 });
    k.noise(0.12, 0.14, { filter: 'bandpass', f: 2500 * p, f2: 1500 * p, q: 1, vol: 0.05, a: 0.03 });
  },
  'achievement': (k, p) => {
    [523, 659, 784, 988, 1175, 1568].forEach((f, i) => {
      k.tone(i * 0.06, 0.35, { type: 'triangle', f: f * p, vol: 0.08 });
    });
    bell(k, 0.4, 2093 * p, 0.9, 0.07);
    k.noise(0.4, 0.5, { filter: 'highpass', f: 7500, vol: 0.018, a: 0.05 });
  },
  'interact': (k, p) => {
    const v = p * vary(0.02);
    k.tone(0, 0.1, { f: 880 * v, f2: 1175 * v, glide: 0.05, vol: 0.1, a: 0.003 });
  },
  // hub errands + town cart
  'stone-note': (k, p) => {
    k.tone(0, 1.1, { f: 392 * p, vol: 0.13, a: 0.006 }); k.tone(0, 0.8, { f: 784 * p, vol: 0.05, a: 0.004 }); k.tone(0, 0.35, { f: 1568 * p, vol: 0.02, a: 0.002 });
  },
  'duck': (k, p) => {
    const v = p * vary(0.06);
    k.tone(0, 0.09, { f: 620 * v, f2: 420 * v, glide: 0.07, vol: 0.09, a: 0.004 }); k.tone(0.12, 0.12, { f: 680 * v, f2: 400 * v, glide: 0.1, vol: 0.1, a: 0.004 });
  },
  'cart-bell': (k, p) => {
    for (const t of [0, 0.16]) { k.tone(t, 0.5, { f: 1760 * p, vol: 0.08, a: 0.002 }); k.tone(t, 0.3, { f: 2637 * p, vol: 0.035, a: 0.002 }); }
  },
  'splash': (k, p) => {
    k.noise(0, 0.45, { filter: 'bandpass', f: 1400 * p, f2: 600 * p, q: 0.8, vol: 0.14, a: 0.005 });
    k.noise(0, 0.25, { filter: 'highpass', f: 3000, vol: 0.05, a: 0.003 });
    for (let i = 0; i < 4; i++) {
      const f = rnd(700, 1100) * p;
      k.tone(rnd(0.05, 0.4), 0.07, { f, f2: f * 2, glide: 0.05, vol: 0.04, a: 0.002 });
    }
  },
};

// ---------------------------------------------------------------------
// MUSIC THEMES (generative, loopable)
// chords/roots/scale are MIDI note numbers. One bar = 8 eighth-note steps.
// ---------------------------------------------------------------------
const THEMES = {
  // wide, hopeful, slow: C - Am - F - G, long pads, sparse melody, no drums
  title: {
    bpm: 64,
    chords: [[48, 55, 64, 71], [45, 52, 60, 67], [41, 48, 57, 64], [43, 50, 59, 62]],
    roots: [36, 33, 29, 31],
    scale: [67, 69, 72, 74, 76, 79, 81, 84],
    mel: 0.22, lens: [2, 3, 4],
    padType: 'sawtooth', padCut: 800, padVol: 0.03,
    pluckVol: 0.075, bassPos: [0], bassLen: 8, bassVol: 0.09,
    perc: null,
  },
  // warm and cheerful, medium tempo: F - Dm - Bb - C7
  hub: {
    bpm: 96,
    chords: [[53, 57, 60, 64], [50, 57, 62, 65], [46, 53, 58, 62], [48, 52, 55, 58]],
    roots: [41, 38, 34, 36],
    scale: [65, 67, 69, 72, 74, 77, 79, 81],
    mel: 0.45, lens: [1, 1, 2, 2, 3],
    padType: 'triangle', padCut: 1400, padVol: 0.04,
    pluckVol: 0.08, bassPos: [0, 4, 6], bassLen: 1.6, bassVol: 0.1,
    perc: 'hub',
  },
  // airy, adventurous, a bit faster: D - Bm - G - A
  skybreak: {
    bpm: 118,
    chords: [[50, 57, 62, 66], [47, 54, 59, 62], [43, 50, 55, 59], [45, 52, 57, 61]],
    roots: [38, 35, 31, 33],
    scale: [74, 76, 78, 81, 83, 86, 88, 90],
    mel: 0.5, lens: [1, 1, 1, 2, 2, 3],
    padType: 'sawtooth', padCut: 1100, padVol: 0.025,
    pluckVol: 0.07, bassPos: [0, 3, 4, 7], bassLen: 1.2, bassVol: 0.09,
    perc: 'sky',
  },
  // breezy seaside stroll: G - Em - C - D, gentle and bouncy
  cove: {
    bpm: 88,
    chords: [[55, 59, 62, 67], [52, 55, 59, 64], [48, 52, 55, 60], [50, 54, 57, 62]],
    roots: [43, 40, 36, 38],
    scale: [67, 69, 71, 74, 76, 79, 81, 83],
    mel: 0.4, lens: [1, 2, 2, 3],
    padType: 'triangle', padCut: 1200, padVol: 0.035,
    pluckVol: 0.08, bassPos: [0, 3, 4], bassLen: 1.8, bassVol: 0.09,
    perc: 'hub',
  },
  // Wildshore: slow, muted wooden-pluck sound over Dm9–Bbmaj7–Fadd9–Csus4.
  wildshore: {
    bpm: 74,
    chords: [[50,57,60,64], [46,53,57,62], [41,48,57,67], [48,55,62,65]],
    roots: [38,34,41,36],
    scale: [62,64,65,67,69,72,74,76,77,79,81],
    mel: .27, lens: [2,2,3,4], padType: 'triangle', padCut: 780, padVol: .024,
    pluckVol: .047, bassPos: [0,4], bassLen: 3.2, bassVol: .056, perc: null,
  },
  // Creator Lab: light and busy, F – Dm – Bb – C, for thinking while you build.
  creator: {
    bpm: 96,
    chords: [[53, 57, 60, 67], [50, 57, 60, 65], [58, 62, 65, 69], [48, 55, 60, 64]],
    roots: [41, 38, 46, 36],
    scale: [65, 67, 69, 72, 74, 77, 79, 81],
    mel: .4, lens: [1, 2, 2, 3], padType: 'triangle', padCut: 1300, padVol: .03,
    pluckVol: .06, bassPos: [0, 4], bassLen: 1.6, bassVol: .075, perc: 'hub',
  },
  // Discovery District: bright and curious, C – Em – F – G, bubbly plucks.
  discovery: {
    bpm: 104,
    chords: [[48, 55, 64, 67], [52, 55, 59, 67], [53, 57, 60, 65], [55, 59, 62, 67]],
    roots: [36, 40, 41, 43],
    scale: [67, 69, 72, 74, 76, 79, 81, 84],
    mel: .5, lens: [1, 1, 2, 2], padType: 'triangle', padCut: 1500, padVol: .03,
    pluckVol: .07, bassPos: [0, 3, 6], bassLen: 1.4, bassVol: .085, perc: 'hub',
  },
  // Crownvale: a storybook march, D – G – Bm – A, with a singing melody.
  crownvale: {
    bpm: 92,
    chords: [[50, 57, 62, 66], [43, 50, 59, 62], [47, 54, 59, 66], [45, 52, 57, 64]],
    roots: [38, 31, 35, 33],
    scale: [66, 69, 71, 74, 76, 78, 81, 83],
    mel: .46, lens: [1, 2, 2, 3], padType: 'triangle', padCut: 1150, padVol: .034,
    pluckVol: .078, bassPos: [0, 4], bassLen: 2.4, bassVol: .09, perc: 'hub',
  },
  // Summit Rescue: a restrained alpine theme with open fifths and soft glassy plucks.
  summit: {
    bpm: 64, chords: [[50,57,62,67], [48,55,62,64], [46,53,60,65], [43,50,57,62]],
    roots: [38,36,34,31], scale: [62,65,67,69,72,74,77,79],
    mel: .17, lens: [2,3,4], padType: 'sine', padCut: 1150, padVol: .028,
    pluckVol: .056, bassPos: [0], bassLen: 4.4, bassVol: .047, perc: null,
  },
  // driving, upbeat racing theme: E minor - C - G - D, quicker bass
  volt: {
    bpm: 132,
    chords: [[52, 55, 59, 64], [48, 55, 60, 64], [43, 50, 55, 59], [50, 54, 57, 62]],
    roots: [40, 36, 31, 38],
    scale: [76, 79, 81, 83, 86, 88, 91, 93],
    mel: 0.55, lens: [1, 1, 1, 2, 2],
    padType: 'sawtooth', padCut: 1300, padVol: 0.022,
    pluckVol: 0.065, bassPos: [0, 2, 4, 6, 7], bassLen: 0.8, bassVol: 0.1,
    perc: 'sky',
  },
};
const STEPS_PER_BAR = 8;

// Write a fresh melody for one bar of a phrase (random walk on the scale,
// landing on a chord tone at the start of each bar so it never clashes).
function fillBar(def, phrase, bar, state) {
  const start = bar * STEPS_PER_BAR, end = start + STEPS_PER_BAR;
  for (let s = start; s < end; s++) phrase[s] = null;
  const chordPCs = def.chords[bar].map((m) => m % 12);
  const n = def.scale.length;
  for (let s = start; s < end;) {
    const pos = s - start;
    const chance = pos === 0 ? def.mel * 1.5 : (pos % 2 ? def.mel * 0.6 : def.mel);
    if (Math.random() < chance) {
      if (pos === 0) {
        // nearest scale note that belongs to the chord
        let best = state.idx, bestD = 99;
        def.scale.forEach((m, i) => {
          if (chordPCs.includes(m % 12) && Math.abs(i - state.idx) < bestD) { best = i; bestD = Math.abs(i - state.idx); }
        });
        state.idx = best;
      } else {
        state.idx = clamp(state.idx + pick([-2, -1, -1, 0, 1, 1, 2]), 0, n - 1);
      }
      const len = pick(def.lens);
      phrase[s] = { m: def.scale[state.idx], len };
      s += len;
    } else {
      s++;
    }
  }
}

function makePhrase(def) {
  const phrase = new Array(def.chords.length * STEPS_PER_BAR).fill(null);
  const state = { idx: Math.floor(def.scale.length / 2) };
  for (let b = 0; b < def.chords.length; b++) fillBar(def, phrase, b, state);
  return { phrase, state };
}

// =====================================================================
export const COURSE_TRACKS = Object.freeze({
  "meadow-run": "Meadow Run.mp3",
  "canyon-crossing": "Canyon Crossing.mp3",
  "stormspire-summit": "Stormspire Summit.mp3",
});

export class Audio {
  constructor(settings) {
    this.settings = normalizeSettings(settings);
    this.ctx = null;            // created on unlock() only
    this._unlocked = false;
    this._disposed = false;
    this._voices = 0;
    this._musicName = null;     // theme asked for (remembered even before unlock)
    this._music = null;         // running theme instance
    this._track = null;
    this._trackLoad = null;
    this._ambName = null;
    this._amb = null;
    this._paused = false;

    this._onVis = () => {
      if (!this.ctx || !this._unlocked || this._disposed) return;
      try {
        if (document.hidden) this.ctx.suspend().catch(() => {});
        else this.ctx.resume().catch(() => {});
      } catch (e) { /* ignore */ }
    };
    try { if (typeof document !== 'undefined') document.addEventListener('visibilitychange', this._onVis); } catch (e) { /* ignore */ }
  }

  // ---------- setup ----------
  unlock() {
    if (this._disposed) return;
    try {
      if (!this.ctx) {
        const AC = typeof window !== 'undefined' && (window.AudioContext || window.webkitAudioContext);
        if (!AC) return;
        this.ctx = new AC();
        try { this._build(); } catch (e) {
          try { Promise.resolve(this.ctx.close()).catch(() => {}); } catch (e2) { /* ignore */ }
          this.ctx = null;
          return;
        }
      }
      const hidden = typeof document !== 'undefined' && document.hidden;
      if (this.ctx.state === 'suspended' && !hidden) this.ctx.resume().catch(() => {});
      if (!this._unlocked) {
        this._unlocked = true;
        if (this._musicName) this._startRequestedMusic();
        if (this._ambName) this._startAmbience(this._ambName);
        if (this._paused) this.setPaused(true);
      }
    } catch (e) { /* stay silent */ }
  }

  _build() {
    const c = this.ctx, s = this.settings;
    this.master = c.createGain();
    this.master.gain.value = s.muted ? 0 : s.master;
    const comp = c.createDynamicsCompressor();
    comp.threshold.value = -14; comp.knee.value = 12; comp.ratio.value = 3;
    comp.attack.value = 0.01; comp.release.value = 0.25;
    const out = c.createGain(); out.gain.value = 1.7; // overall level (measured peaks stay under 0.4, so nothing distorts)
    this.master.connect(comp); comp.connect(out); out.connect(c.destination);
    this._comp = comp;

    this.musicBus = c.createGain(); this.musicBus.gain.value = s.music * 0.6;
    this.musicDuck = c.createGain();
    this.sfxBus = c.createGain(); this.sfxBus.gain.value = s.sfx;
    this.ambBus = c.createGain(); this.ambBus.gain.value = s.sfx * 0.55;   // ambience follows the sfx slider
    this.ambDuck = c.createGain();
    this.musicBus.connect(this.musicDuck); this.musicDuck.connect(this.master);
    this.sfxBus.connect(this.master);
    this.ambBus.connect(this.ambDuck); this.ambDuck.connect(this.master);

    // one shared white-noise buffer (2 s) reused by every noisy sound
    const len = Math.floor(c.sampleRate * 2);
    this.noiseBuf = c.createBuffer(1, len, c.sampleRate);
    const d = this.noiseBuf.getChannelData(0);
    for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;

    // one small synthesized reverb ("room" made of decaying noise)
    const rlen = Math.floor(c.sampleRate * 1.6);
    const ir = c.createBuffer(2, rlen, c.sampleRate);
    for (let ch = 0; ch < 2; ch++) {
      const data = ir.getChannelData(ch);
      for (let i = 0; i < rlen; i++) data[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / rlen, 3);
    }
    this.reverb = c.createConvolver();
    this.reverb.buffer = ir;
    const revOut = c.createGain(); revOut.gain.value = 0.5;
    this.reverb.connect(revOut); revOut.connect(this.master);
    const sfxSend = c.createGain(); sfxSend.gain.value = 0.15;
    const musSend = c.createGain(); musSend.gain.value = 0.3;
    this.sfxBus.connect(sfxSend); sfxSend.connect(this.reverb);
    this.musicDuck.connect(musSend); musSend.connect(this.reverb);
  }

  setVolumes(settings) {
    this.settings = normalizeSettings(settings, this.settings);
    if (!this.ctx) return;
    try {
      const s = this.settings, t = this.ctx.currentTime;
      this.master.gain.setTargetAtTime(s.muted ? 0 : s.master, t, 0.08);
      this.musicBus.gain.setTargetAtTime(s.music * 0.6, t, 0.08);
      this.sfxBus.gain.setTargetAtTime(s.sfx, t, 0.08);
      this.ambBus.gain.setTargetAtTime(s.sfx * 0.55, t, 0.08);
    } catch (e) { /* ignore */ }
  }

  // ---------- low-level building blocks ----------
  // An enveloped oscillator. Returns the time it finishes.
  // o: type, f, f2 (end freq), glide, detune, vol, a (attack), hold,
  //    filter + ff + q (optional biquad), vib: [rate Hz, depth Hz]
  _osc(dest, t, dur, o = {}) {
    const c = this.ctx;
    const a = num(o.a, 0.005);
    dur = Math.max(dur, a + 0.02);
    const vol = num(o.vol, 0.2);
    const osc = c.createOscillator();
    osc.type = o.type || 'sine';
    osc.frequency.setValueAtTime(o.f || 440, t);
    if (o.f2) osc.frequency.exponentialRampToValueAtTime(Math.max(1, o.f2), t + Math.min(dur, o.glide || dur));
    if (o.detune) osc.detune.value = o.detune;
    const g = c.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(vol, t + a);
    if (o.hold && a + o.hold < dur - 0.02) g.gain.setValueAtTime(vol, t + a + o.hold);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    const nodes = [osc, g];
    let head = osc;
    if (o.filter) {
      const bf = c.createBiquadFilter();
      bf.type = o.filter; bf.frequency.value = o.ff || 1000; bf.Q.value = num(o.q, 0.7);
      osc.connect(bf); head = bf; nodes.push(bf);
    }
    head.connect(g); g.connect(dest);
    if (o.vib) {
      const lfo = c.createOscillator(), lg = c.createGain();
      lfo.frequency.value = o.vib[0]; lg.gain.value = o.vib[1];
      lfo.connect(lg); lg.connect(osc.frequency);
      lfo.start(t); lfo.stop(t + dur + 0.05);
      nodes.push(lfo, lg);
    }
    osc.start(t); osc.stop(t + dur + 0.05);
    osc.onended = () => nodes.forEach((n) => { try { n.disconnect(); } catch (e) { /* ignore */ } });
    return t + dur + 0.05;
  }

  // An enveloped burst of filtered noise. Returns the time it finishes.
  // o: filter (type), f -> optional fp peak at fraction pk -> f2, q, vol, a
  _noise(dest, t, dur, o = {}) {
    const c = this.ctx;
    const a = num(o.a, 0.005);
    dur = Math.max(dur, a + 0.02);
    const src = c.createBufferSource();
    src.buffer = this.noiseBuf; src.loop = true;
    const bf = c.createBiquadFilter();
    bf.type = o.filter || 'bandpass'; bf.Q.value = num(o.q, 1);
    const f = o.f || 1000;
    bf.frequency.setValueAtTime(f, t);
    if (o.fp) bf.frequency.exponentialRampToValueAtTime(o.fp, t + dur * num(o.pk, 0.5));
    if (o.f2) bf.frequency.exponentialRampToValueAtTime(Math.max(20, o.f2), t + dur);
    const g = c.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(num(o.vol, 0.1), t + a);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    src.connect(bf); bf.connect(g); g.connect(dest);
    src.start(t, Math.random() * 1.5); src.stop(t + dur + 0.05);
    src.onended = () => { [src, bf, g].forEach((n) => { try { n.disconnect(); } catch (e) { /* ignore */ } }); };
    return t + dur + 0.05;
  }

  // ---------- one-shots ----------
  play(name, opts = {}) {
    if (!this.ctx || !this._unlocked || this._disposed) return;
    const recipe = SFX[name];
    if (!recipe || this._voices >= MAX_VOICES) return;
    if (typeof document !== 'undefined' && document.hidden) return;
    try {
      const c = this.ctx, t = c.currentTime + 0.01;
      const out = c.createGain();
      out.gain.value = clamp(num(opts.vol, 1), 0, 1);
      let pan = null;
      if (opts.pan && c.createStereoPanner) {
        pan = c.createStereoPanner();
        pan.pan.value = clamp(num(opts.pan, 0), -1, 1);
        out.connect(pan); pan.connect(this.sfxBus);
      } else {
        out.connect(this.sfxBus);
      }
      let end = t;
      const kit = {
        tone: (off, dur, o) => { end = Math.max(end, this._osc(out, t + off, dur, o)); },
        noise: (off, dur, o) => { end = Math.max(end, this._noise(out, t + off, dur, o)); },
      };
      recipe(kit, clamp(num(opts.pitch, 1), 0.1, 8), opts);
      this._voices++;
      setTimeout(() => {
        this._voices = Math.max(0, this._voices - 1);
        try { out.disconnect(); if (pan) pan.disconnect(); } catch (e) { /* ignore */ }
      }, (end - c.currentTime) * 1000 + 150);
    } catch (e) { /* ignore */ }
  }

  // ---------- music ----------
  setMusic(theme, worldId) {
    theme = theme && THEMES[theme] ? theme : null;
    const track = Object.hasOwn(COURSE_TRACKS, worldId) ? COURSE_TRACKS[worldId] : null;
    if (theme === this._musicName && track === this._track) return;
    this._musicName = theme;
    this._track = track;
    if (!this._unlocked || !this.ctx) return;
    try { this._startRequestedMusic(); } catch (e) { /* ignore */ }
  }

  _startRequestedMusic() {
    this._trackLoad?.abort();
    this._trackLoad = null;
    // Keep the built-in theme playing if the recording is unavailable.
    this._startMusic(this._musicName);
    if (!this._track) return;
    const c = this.ctx, controller = new AbortController();
    this._trackLoad = controller;
    const url = new URL("../../assets/music/" + encodeURIComponent(this._track), import.meta.url);
    void (async () => {
      try {
        const response = await fetch(url, { signal: controller.signal });
        if (!response.ok) return;
        const buffer = await c.decodeAudioData(await response.arrayBuffer());
        if (controller.signal.aborted || this._disposed || this._trackLoad !== controller) return;
        const now = c.currentTime, gain = c.createGain(), source = c.createBufferSource();
        source.buffer = buffer;
        source.loop = true;
        source.connect(gain);
        gain.connect(this.musicBus);
        gain.gain.setValueAtTime(0.0001, now);
        gain.gain.linearRampToValueAtTime(1, now + FADE);
        try { source.start(now); }
        catch (err) { source.disconnect(); gain.disconnect(); throw err; }
        if (this._music) this._stopMusicInst(this._music);
        this._music = { gain, source, alive: true };
      } catch (e) { /* leave the built-in theme playing */ }
      finally { if (this._trackLoad === controller) this._trackLoad = null; }
    })();
  }

  _startMusic(name) {
    const c = this.ctx, now = c.currentTime;
    if (this._music) this._stopMusicInst(this._music);
    this._music = null;
    if (!name || !THEMES[name]) return;
    const def = THEMES[name];
    const gain = c.createGain();
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(1, now + FADE);
    gain.connect(this.musicBus);
    const { phrase, state } = makePhrase(def);
    const inst = { name, def, gain, phrase, state, step: 0, nextTime: now + 0.1, alive: true, timer: null };
    this._music = inst;
    const tick = () => {
      if (!inst.alive) return;
      try { this._scheduleMusic(inst); } catch (e) { /* ignore */ }
      inst.timer = setTimeout(tick, TICK_MS);
    };
    tick();
  }

  _stopMusicInst(inst) {
    inst.alive = false;
    clearTimeout(inst.timer);
    try {
      const now = this.ctx.currentTime, g = inst.gain.gain;
      g.cancelScheduledValues(now);
      g.setValueAtTime(g.value, now);
      g.linearRampToValueAtTime(0, now + FADE);
      if (inst.source) {
        inst.source.onended = () => inst.source.disconnect();
        inst.source.stop(now + FADE);
      }
    } catch (e) { /* ignore */ }
    // notes already scheduled ring out into the fading gain, then we unplug it
    setTimeout(() => { try { inst.gain.disconnect(); } catch (e) { /* ignore */ } }, 7000);
  }

  // Lookahead scheduler: queue every step that starts within LOOKAHEAD.
  _scheduleMusic(inst) {
    const now = this.ctx.currentTime;
    const stepDur = 60 / inst.def.bpm / 2;    // eighth notes
    if (inst.nextTime < now - 0.25) inst.nextTime = now + 0.05;   // recover after a stall
    while (inst.nextTime < now + LOOKAHEAD) {
      this._musicStep(inst, inst.step, inst.nextTime, stepDur);
      inst.step++;
      inst.nextTime += stepDur;
    }
  }

  _musicStep(inst, step, t, sd) {
    const d = inst.def, out = inst.gain;
    const L = d.chords.length * STEPS_PER_BAR;
    const s = step % L, bar = Math.floor(s / STEPS_PER_BAR), pos = s % STEPS_PER_BAR;
    const barDur = sd * STEPS_PER_BAR;

    // each time the loop comes around, rewrite one bar so it never gets stale
    if (s === 0 && step > 0 && Math.random() < 0.6) {
      fillBar(d, inst.phrase, Math.floor(Math.random() * d.chords.length), inst.state);
    }

    // pad chord: two slightly detuned voices per note, soft attack, overlapping release
    if (pos === 0) {
      for (const m of d.chords[bar]) {
        for (const det of [-6, 6]) {
          this._osc(out, t, barDur * 1.15, {
            type: d.padType, f: mtof(m), detune: det, vol: d.padVol,
            a: Math.min(1.2, barDur * 0.35), hold: barDur * 0.5,
            filter: 'lowpass', ff: d.padCut, q: 0.5,
          });
        }
      }
    }
    // soft sine bass
    if (d.bassPos.includes(pos)) {
      this._osc(out, t, sd * d.bassLen, { f: mtof(d.roots[bar]), vol: d.bassVol, a: 0.02 });
    }
    // plucked melody
    const n = inst.phrase[s];
    if (n) {
      const f = mtof(n.m), dur = Math.min(sd * n.len + 0.25, 2.5);
      this._osc(out, t, dur, { type: 'triangle', f, vol: d.pluckVol, a: 0.006 });
      this._osc(out, t, dur * 0.5, { f: f * 2, vol: d.pluckVol * 0.3, a: 0.004 });
    }
    // light percussion
    if (d.perc === 'hub') {
      if (pos === 0) this._kick(out, t, 0.12);
      if (pos === 4) this._kick(out, t, 0.08);
      if (pos % 2) this._noise(out, t, 0.05, { filter: 'highpass', f: 6000, vol: 0.025, a: 0.003 });
    } else if (d.perc === 'sky') {
      if (pos === 0 || pos === 4) this._kick(out, t, 0.11);
      if (pos === 7 && Math.random() < 0.3) this._kick(out, t, 0.06);
      this._noise(out, t, 0.045, { filter: 'highpass', f: 6500, vol: pos % 2 ? 0.03 : 0.015, a: 0.002 });
      if (pos === 2 || pos === 6) this._noise(out, t, 0.06, { filter: 'bandpass', f: 2500, q: 3, vol: 0.04, a: 0.002 });
    }
  }

  _kick(out, t, vol) {
    this._osc(out, t, 0.22, { f: 120, f2: 45, glide: 0.12, vol, a: 0.003 });
  }

  // ---------- ambience ----------
  setAmbience(kind) {
    kind = kind === 'hub' || kind === 'sky' || kind === 'shore' || kind === 'wildshore' || kind === 'creek' ? kind : null;
    if (kind === this._ambName) return;
    this._ambName = kind;
    if (!this._unlocked || !this.ctx) return;
    try { this._startAmbience(kind); } catch (e) { /* ignore */ }
  }

  _startAmbience(kind) {
    const c = this.ctx, now = c.currentTime;
    if (this._amb) this._stopAmbInst(this._amb);
    this._amb = null;
    if (!kind) return;
    const gain = c.createGain();
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(1, now + FADE);
    gain.connect(this.ambBus);
    const inst = { kind, gain, nodes: [gain], sources: [], timers: [], alive: true };
    this._amb = inst;

    // a looping filtered-noise layer
    const layer = (type, f, q, vol) => {
      const src = c.createBufferSource();
      src.buffer = this.noiseBuf; src.loop = true;
      const bf = c.createBiquadFilter(); bf.type = type; bf.frequency.value = f; bf.Q.value = q;
      const g = c.createGain(); g.gain.value = vol;
      src.connect(bf); bf.connect(g); g.connect(gain);
      src.start(now, Math.random() * 1.5);
      inst.sources.push(src); inst.nodes.push(src, bf, g);
      return { filter: bf, gain: g };
    };
    // a slow sine LFO wobbling an AudioParam around its current value
    const lfo = (rate, depth, param) => {
      const o = c.createOscillator(), g = c.createGain();
      o.frequency.value = rate; g.gain.value = depth;
      o.connect(g); g.connect(param); o.start(now);
      inst.sources.push(o); inst.nodes.push(o, g);
    };
    // repeat fn every [min,max] seconds while this bed is alive and audible
    const every = (min, max, fn) => {
      const go = () => {
        if (!inst.alive) return;
        try { if (c.state === 'running' && !this._paused) fn(); } catch (e) { /* ignore */ }
        inst.timers.push(setTimeout(go, rnd(min, max) * 1000));
      };
      inst.timers.push(setTimeout(go, rnd(min, max) * 1000));
    };

    if (kind === 'creek') {
      const brook = layer('bandpass', 1070, .68, .063);
      lfo(.18, 240, brook.filter.frequency);
      lfo(.46, .021, brook.gain.gain);
      layer('lowpass', 430, .6, .034);
    } else if (kind === 'wildshore') {
      // Two quiet, continuous beds (no additional timers): beach surf and breeze through trees.
      const tide=layer('lowpass',340,.7,.12);
      lfo(.105,.055,tide.gain.gain);
      lfo(.105,105,tide.filter.frequency);
      const breeze=layer('bandpass',1280,.72,.021);
      lfo(.067,.011,breeze.gain.gain);
      lfo(.06,245,breeze.filter.frequency);
    } else if (kind === 'shore') {
      // waves: low surf that swells in and out + a soft hiss, occasional gull calls
      const surf = layer('lowpass', 420, 0.6, 0.16);
      lfo(0.09, 0.09, surf.gain.gain);
      lfo(0.09, 180, surf.filter.frequency);
      const hiss = layer('bandpass', 2200, 0.8, 0.025);
      lfo(0.09, 0.02, hiss.gain.gain);
      every(5, 12, () => {
        const t = c.currentTime + 0.05;
        let dest = gain, pan = null;
        if (c.createStereoPanner) { pan = c.createStereoPanner(); pan.pan.value = rnd(-0.9, 0.9); pan.connect(gain); dest = pan; }
        const base = rnd(1300, 1700); let end = t;
        for (let i = 0; i < 2 + Math.floor(Math.random() * 2); i++) end = this._osc(dest, t + i * rnd(0.22, 0.3), 0.18, { f: base * vary(0.05), f2: base * 0.72, glide: 0.16, vol: 0.02, a: 0.01 });
        if (pan) setTimeout(() => { try { pan.disconnect(); } catch (e) { /* ignore */ } }, (end - c.currentTime) * 1000 + 200);
      });
    } else if (kind === 'hub') {
      // crystal fountain: bright splashy band + softer low rumble
      const fount = layer('bandpass', 1400, 0.6, 0.1);
      lfo(0.3, 0.02, fount.gain.gain);
      lfo(0.17, 250, fount.filter.frequency);
      layer('lowpass', 500, 0.5, 0.06);
      // light breeze
      const breeze = layer('lowpass', 350, 0.7, 0.05);
      lfo(0.05, 150, breeze.filter.frequency);
      lfo(0.08, 0.03, breeze.gain.gain);
      // occasional little bird chirps (2-4 quick upward sweeps), panned around
      every(2.5, 7, () => {
        const t = c.currentTime + 0.05;
        let dest = gain, pan = null;
        if (c.createStereoPanner) { pan = c.createStereoPanner(); pan.pan.value = rnd(-0.8, 0.8); pan.connect(gain); dest = pan; }
        const base = rnd(2600, 4000), count = 2 + Math.floor(Math.random() * 3);
        let end = t;
        for (let i = 0; i < count; i++) {
          end = this._osc(dest, t + i * rnd(0.09, 0.13), 0.08, { f: base * vary(0.08), f2: base * 1.35, glide: 0.06, vol: 0.025, a: 0.006 });
        }
        if (pan) setTimeout(() => { try { pan.disconnect(); } catch (e) { /* ignore */ } }, (end - c.currentTime) * 1000 + 200);
      });
    } else {
      // open-sky wind: two bands whose filters slowly sweep + a low rumble
      const w1 = layer('bandpass', 500, 0.9, 0.12);
      lfo(0.06, 300, w1.filter.frequency);
      lfo(0.11, 0.06, w1.gain.gain);
      const w2 = layer('bandpass', 1500, 2, 0.04);
      lfo(0.09, 700, w2.filter.frequency);
      lfo(0.07, 0.02, w2.gain.gain);
      layer('lowpass', 180, 0.7, 0.06);
      // every so often, a bigger gust sweeps past
      every(6, 14, () => {
        this._noise(gain, c.currentTime + 0.05, rnd(1.6, 2.6), {
          filter: 'bandpass', f: 250, fp: rnd(800, 1300), pk: 0.45, f2: 350, q: 1.3, vol: 0.06, a: 0.6,
        });
      });
    }
  }

  _stopAmbInst(inst) {
    inst.alive = false;
    inst.timers.forEach(clearTimeout);
    try {
      const now = this.ctx.currentTime, g = inst.gain.gain;
      g.cancelScheduledValues(now);
      g.setValueAtTime(g.value, now);
      g.linearRampToValueAtTime(0, now + FADE);
    } catch (e) { /* ignore */ }
    setTimeout(() => {
      inst.sources.forEach((s) => { try { s.stop(); } catch (e) { /* ignore */ } });
      inst.nodes.forEach((n) => { try { n.disconnect(); } catch (e) { /* ignore */ } });
    }, FADE * 1000 + 200);
  }

  // ---------- pause ----------
  setPaused(paused) {
    this._paused = !!paused;
    if (!this.ctx) return;
    try {
      const t = this.ctx.currentTime;
      this.musicDuck.gain.setTargetAtTime(this._paused ? 0.35 : 1, t, 0.15);
      this.ambDuck.gain.setTargetAtTime(this._paused ? 0 : 1, t, 0.15);
    } catch (e) { /* ignore */ }
  }

  // ---------- car engine (continuous) ----------
  // A warm two-oscillator engine hum whose pitch follows speed; boost adds a brighter layer.
  startEngine() {
    if (!this.ctx || this._engine) return;
    try {
      const c = this.ctx, t = c.currentTime, g = c.createGain(); g.gain.value = 0; g.gain.setTargetAtTime(0.11, t, 0.3);
      const lp = c.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 700; lp.Q.value = 2;
      const o1 = c.createOscillator(), o2 = c.createOscillator(), o3 = c.createOscillator(); o1.type = 'sawtooth'; o2.type = 'square'; o3.type = 'triangle';
      o1.frequency.value = 55; o2.frequency.value = 27.5; o3.frequency.value = 110;
      const g3 = c.createGain(); g3.gain.value = 0;
      o1.connect(lp); o2.connect(lp); o3.connect(g3); g3.connect(lp); lp.connect(g); g.connect(this.sfxBus);
      o1.start(); o2.start(); o3.start();
      this._engine = { g, lp, o1, o2, o3, g3 };
    } catch (e) { this._engine = null; }
  }
  setEngine(speed01, boost = false, throttle = 1) {
    const e = this._engine; if (!e || !this.ctx) return;
    const t = this.ctx.currentTime, s = Math.max(0, Math.min(1.3, speed01)), f = 48 + s * 130;
    e.o1.frequency.setTargetAtTime(f, t, 0.06); e.o2.frequency.setTargetAtTime(f * 0.5, t, 0.06); e.o3.frequency.setTargetAtTime(f * 2.01, t, 0.06);
    e.lp.frequency.setTargetAtTime(500 + s * 1400 + (boost ? 900 : 0), t, 0.08);
    e.g3.gain.setTargetAtTime(boost ? 0.5 : 0.08 + 0.15 * throttle, t, 0.1);
    e.g.gain.setTargetAtTime(this._paused ? 0 : 0.07 + 0.06 * Math.min(1, s), t, 0.1);
  }
  stopEngine() {
    const e = this._engine; if (!e) return; this._engine = null;
    try { const t = this.ctx.currentTime; e.g.gain.setTargetAtTime(0, t, 0.08); setTimeout(() => { try { e.o1.stop(); e.o2.stop(); e.o3.stop(); e.g.disconnect(); } catch (er) { /* gone */ } }, 400); } catch (er) { /* ignore */ }
  }

  // ---------- teardown ----------
  dispose() {
    if (this._disposed) return;
    this._disposed = true;
    this._trackLoad?.abort();
    this._trackLoad = null;
    try { if (typeof document !== 'undefined') document.removeEventListener('visibilitychange', this._onVis); } catch (e) { /* ignore */ }
    if (this._music) { this._music.alive = false; clearTimeout(this._music.timer); }
    if (this._amb) { this._amb.alive = false; this._amb.timers.forEach(clearTimeout); }
    this._music = null; this._amb = null;
    if (this.ctx) {
      try { Promise.resolve(this.ctx.close()).catch(() => {}); } catch (e) { /* ignore */ }
      this.ctx = null;
    }
    this._unlocked = false;
  }
}

export default Audio;
