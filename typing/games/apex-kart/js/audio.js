// Apex Kart Racing — the whole sound system.
// Every sound here is made by the browser's Web Audio system from scratch
// (oscillators = simple tones, noise = soft static hiss). There are NO sound files.
//
// How it is wired:
//   sound -> bus (music / sfx / engine / ambient) -> master -> compressor -> speakers
// Each bus is a volume knob (a GainNode) so the settings menu can change them separately.
// Every public function goes through safe(): if audio is not ready it quietly does nothing,
// and a sound problem can never crash the game.

let ctx = null;          // the AudioContext (made on the first click or key press)
let bus = null;          // { master, music, sfx, engine, ambient } volume knobs
let noiseBuf = null;     // 2 seconds of white noise, shared by every noisy sound
let loops = null;        // always-running loops (drift, gravel, crowd, wind) that start silent
const vols = { master: 0.8, music: 0.5, sfx: 0.9, engine: 0.7, ambient: 0.5 };
let muted = false;       // classroom mute
let paused = false;      // game paused: engines, drift, gravel and ambience fade out
const voices = new Map(); // engine voice for each kart id (0 = player)
const state = { drift: false, stage: 0, offroad: false, amb: null };
let hitTimes = [];       // when recent crash sounds played (to stop sound spam)
let lastHorn = -1, lastMove = -1, ambTimer = 0;
let mus = { name: null, song: null, gain: null, timer: null, step: 0, next: 0 }; // music state

// ---------- engine voice profiles ----------
// osc: list of [oscillator shape, detune in cents] (-1200 = one octave lower)
// base: idle pitch (Hz), range: how much the pitch climbs at top speed, gears: number of soft upshifts
// f0 / fk: lowpass filter start and how much it opens, gain: loudness, whine: electric wobble
export const ENGINE_VOICES = {
  classic:      { osc: [['sawtooth', 0], ['square', -1200], ['sawtooth', 6]],  base: 70,  range: 1.6, gears: 4, f0: 320, fk: 1400, gain: 1 },
  speedster:    { osc: [['sawtooth', 0], ['sawtooth', 10], ['triangle', 1200]], base: 92,  range: 2.0, gears: 5, f0: 450, fk: 2000, gain: 0.9 },
  offroad:      { osc: [['square', 0], ['sawtooth', -8], ['square', -1200]],    base: 55,  range: 1.3, gears: 4, f0: 260, fk: 1000, gain: 1.0 },
  heavy:        { osc: [['sawtooth', 0], ['square', -1200], ['triangle', 5]],   base: 44,  range: 1.1, gears: 3, f0: 200, fk: 800,  gain: 1.1 },
  experimental: { osc: [['sine', 0], ['triangle', 1200], ['sine', 1902]],       base: 180, range: 2.6, gears: 1, f0: 1200, fk: 2600, gain: 0.7, whine: true },
};

// ---------- small helpers ----------

const clamp01 = (v) => Math.min(1, Math.max(0, Number(v) || 0));
const now = () => ctx.currentTime;

// Smoothly slide a setting toward a new value (no pops or clicks).
function glide(param, value, smooth = 0.08) {
  param.setTargetAtTime(value, now(), smooth);
}

// Run a sound function only when audio is ready; never let a sound error break the game.
function safe(fn) {
  if (!ctx || !bus) return;
  try { fn(); } catch (e) { /* ignore sound problems */ }
}

// Allow at most about 15 crash/bump sounds per second.
function allowHit() {
  const t = now();
  hitTimes = hitTimes.filter((x) => t - x < 1);
  if (hitTimes.length >= 15) return false;
  hitTimes.push(t);
  return true;
}

// Play one short tone. freqEnd lets the pitch slide (for whooshes and blips).
function tone(freq, { type = 'sine', dur = 0.15, vol = 0.2, freqEnd = null, attack = 0.005, at = 0, dest = bus.sfx } = {}) {
  const t = now() + at;
  const osc = ctx.createOscillator();
  const g = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t);
  if (freqEnd) osc.frequency.exponentialRampToValueAtTime(Math.max(20, freqEnd), t + dur);
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(Math.max(0.0002, vol), t + attack);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  osc.connect(g).connect(dest);
  osc.start(t);
  osc.stop(t + dur + 0.05);
}

// Play one short burst of filtered noise (thuds, whooshes, gravel).
function noiseBurst({ dur = 0.2, vol = 0.2, filter = 'lowpass', freq = 1000, freqEnd = null, Q = 1, at = 0, attack = 0.005, dest = bus.sfx } = {}) {
  const t = now() + at;
  const src = ctx.createBufferSource();
  src.buffer = noiseBuf;
  const f = ctx.createBiquadFilter();
  f.type = filter;
  f.Q.value = Q;
  f.frequency.setValueAtTime(freq, t);
  if (freqEnd) f.frequency.exponentialRampToValueAtTime(Math.max(20, freqEnd), t + dur);
  const g = ctx.createGain();
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(Math.max(0.0002, vol), t + attack);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  src.connect(f).connect(g).connect(dest);
  src.start(t, Math.random() * 1.5);
  src.stop(t + dur + 0.05);
}

// A never-ending noise layer that starts silent; other code fades it in and out.
function noiseLoop(filter, freq, Q, dest) {
  const src = ctx.createBufferSource();
  src.buffer = noiseBuf;
  src.loop = true;
  const f = ctx.createBiquadFilter();
  f.type = filter;
  f.frequency.value = freq;
  f.Q.value = Q;
  const g = ctx.createGain();
  g.gain.value = 0;
  src.connect(f).connect(g).connect(dest);
  src.start(0, Math.random() * 1.9); // random start so layers don't sound identical
  return { src, f, g };
}

// A musical note with a soft start and end (used by music and fanfares).
function note(dest, freq, t, dur, { type = 'sawtooth', vol = 0.05, attack = 0.01, release = 0.08, cutoff = 2000, detune = 0 } = {}) {
  const o = ctx.createOscillator(), g = ctx.createGain(), f = ctx.createBiquadFilter();
  o.type = type; o.frequency.value = freq; o.detune.value = detune;
  f.type = 'lowpass'; f.frequency.value = cutoff;
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(vol, t + attack);
  g.gain.setValueAtTime(vol, Math.max(t + attack, t + dur - release));
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(f).connect(g).connect(dest);
  o.start(t); o.stop(t + dur + 0.05);
}

// Simple drum sounds: a kick (falling low tone), snare (noise) or hi-hat (high hiss).
function drum(dest, kind, t, k = 1) {
  if (kind === 'kick') {
    const o = ctx.createOscillator(), g = ctx.createGain();
    o.frequency.setValueAtTime(130, t); o.frequency.exponentialRampToValueAtTime(42, t + 0.14);
    g.gain.setValueAtTime(0.3 * k, t); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.2);
    o.connect(g).connect(dest); o.start(t); o.stop(t + 0.25);
    return;
  }
  const hat = kind === 'hat';
  const src = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain();
  src.buffer = noiseBuf;
  f.type = hat ? 'highpass' : 'bandpass'; f.frequency.value = hat ? 7000 : 1800; f.Q.value = hat ? 0.7 : 0.9;
  const v = (hat ? 0.03 : 0.12) * k, d = hat ? 0.04 : 0.13;
  g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(0.0001, t + d);
  src.connect(f).connect(g).connect(dest); src.start(t, Math.random() * 1.5); src.stop(t + d + 0.02);
}

// ---------- engine voices (one per kart) ----------

// Turn speed into engine pitch. Inside each "gear" the revs climb, then drop a little
// when the next gear starts (a soft upshift). Electric (1 gear) just climbs smoothly.
function revFreq(p, sp, throttle, air) {
  const s = Math.min(0.999, sp);
  const pos = s * p.gears, frac = pos - Math.floor(pos);
  const rpm = p.gears > 1 ? 0.84 + 0.28 * frac : 0.85 + 0.3 * s;
  return p.base * (1 + s * p.range) * rpm * (1 + throttle * 0.06) * (air ? 1.1 : 1);
}

// Build a new engine voice. The player (id 0) gets 3 oscillators + a boost roar layer;
// AI karts get just 2 oscillators to save computer power.
function makeVoice(id, key) {
  const p = ENGINE_VOICES[key];
  const rich = id === 0;
  const filt = ctx.createBiquadFilter();
  filt.type = 'lowpass'; filt.frequency.value = p.f0; filt.Q.value = rich ? 3 : 1.5;
  const g = ctx.createGain();
  g.gain.value = 0;
  filt.connect(g).connect(bus.engine);
  const oscs = (rich ? p.osc : p.osc.slice(0, 2)).map(([type, det]) => {
    const o = ctx.createOscillator();
    o.type = type; o.detune.value = det; o.frequency.value = p.base;
    o.connect(filt); o.start();
    return o;
  });
  const v = { key, p, oscs, filt, g, seen: now(), wob: 0 };
  if (rich) {
    v.boostLow = noiseLoop('lowpass', 280, 1, bus.engine);    // boost roar
    v.boostHiss = noiseLoop('bandpass', 2200, 0.8, bus.engine); // boost whoosh
  }
  return v;
}

// Fade a voice out, then stop and unplug it.
function killVoice(v) {
  const t = now();
  v.g.gain.setTargetAtTime(0, t, 0.08);
  for (const o of v.oscs) o.stop(t + 0.6);
  for (const n of [v.boostLow, v.boostHiss]) if (n) { n.g.gain.setTargetAtTime(0, t, 0.08); n.src.stop(t + 0.6); }
  setTimeout(() => { try { v.g.disconnect(); if (v.boostLow) { v.boostLow.g.disconnect(); v.boostHiss.g.disconnect(); } } catch (e) { /* gone */ } }, 1200);
}

// Fade every engine voice to silence (used when the game pauses).
function hushVoices() {
  for (const v of voices.values()) {
    glide(v.g.gain, 0, 0.1);
    if (v.boostLow) { glide(v.boostLow.g.gain, 0, 0.1); glide(v.boostHiss.g.gain, 0, 0.1); }
  }
}

// ---------- the always-on loops (drift, gravel, crowd, wind) ----------

const STAGE_HZ = [0, 660, 880, 1175]; // sparkle pitch for drift stage 1, 2, 3

function buildLoops() {
  // Drift sparkle: a soft tone with a gentle wobble (tremolo) that rises each stage.
  const so = ctx.createOscillator(), sg = ctx.createGain(), lfo = ctx.createOscillator(), depth = ctx.createGain();
  so.type = 'triangle'; so.frequency.value = STAGE_HZ[1];
  sg.gain.value = 0; depth.gain.value = 0;
  lfo.frequency.value = 9;
  lfo.connect(depth).connect(sg.gain);
  so.connect(sg).connect(bus.sfx);
  so.start(); lfo.start();
  return {
    drift: noiseLoop('bandpass', 1000, 1.4, bus.sfx),   // tire slide hiss (soft, not shrill)
    driftLow: noiseLoop('lowpass', 450, 0.7, bus.sfx),  // body of the slide
    spark: { osc: so, g: sg, depth },
    gravel: noiseLoop('lowpass', 200, 0.8, bus.sfx),    // low off-road rumble
    gravelHi: noiseLoop('bandpass', 2400, 1, bus.sfx),  // small stones crackle
    crowd: [350, 800, 1600].map((fr) => ({ ...noiseLoop('bandpass', fr, 0.8, bus.ambient), swell: 1 })),
    roar: noiseLoop('bandpass', 750, 0.6, bus.ambient), // crowd cheer (used by cheer())
    wind: noiseLoop('bandpass', 450, 0.7, bus.ambient),
    whistle: noiseLoop('bandpass', 1400, 6, bus.ambient),
  };
}

// Set the crowd/wind loudness. Slow "gusts" make the wind rise and fall.
function applyAmb() {
  const live = !paused, t = now(), m = state.amb;
  for (const layer of loops.crowd) glide(layer.g.gain, live && m === 'stadium' ? 0.05 * layer.swell : 0, 0.7);
  const gust = 0.5 + 0.5 * Math.sin(t * 0.37) * Math.sin(t * 0.11 + 1);
  glide(loops.wind.g.gain, live && m === 'wind' ? 0.15 + 0.2 * gust : 0, 0.5);
  glide(loops.wind.f.frequency, 350 + 400 * gust, 0.5);
  glide(loops.whistle.g.gain, live && m === 'wind' ? 0.008 + 0.012 * gust : 0, 0.6);
}

// Update every looping sound to match the current drift / off-road / pause settings.
function refreshLoops() {
  if (!loops) return;
  const live = !paused;
  const d = live && state.drift;
  const st = d ? state.stage : 0;
  glide(loops.drift.g.gain, d ? 0.05 : 0, 0.06);
  glide(loops.driftLow.g.gain, d ? 0.06 : 0, 0.06);
  glide(loops.drift.f.frequency, 950 + st * 150, 0.1);
  const sv = st > 0 ? 0.008 + st * 0.005 : 0;
  glide(loops.spark.g.gain, sv, 0.08);
  glide(loops.spark.depth.gain, sv * 0.5, 0.08);
  if (st > 0) glide(loops.spark.osc.frequency, STAGE_HZ[st], 0.05);
  const o = live && state.offroad;
  glide(loops.gravel.g.gain, o ? 0.3 : 0, 0.08);
  glide(loops.gravelHi.g.gain, o ? 0.02 : 0, 0.08);
  applyAmb();
}

// Rising three-note chime when the drift reaches a new stage.
function stageChime(st) {
  const b = STAGE_HZ[st] || 660;
  tone(b, { type: 'triangle', dur: 0.25, vol: 0.1 });
  tone(b * 1.5, { type: 'triangle', dur: 0.25, vol: 0.08, at: 0.06 });
  tone(b * 2, { dur: 0.35, vol: 0.05, at: 0.12 });
}

// A friendly horn: a few tones through a soft filter with a gentle start and end.
function hornNote(freqs, at, dur, { type = 'square', cutoff = 1400, vol = 0.08, slide = 1 } = {}) {
  const t = now() + at;
  const f = ctx.createBiquadFilter(), g = ctx.createGain();
  f.type = 'lowpass'; f.frequency.value = cutoff;
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(vol, t + 0.02);
  g.gain.setValueAtTime(vol, t + dur - 0.05);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  f.connect(g).connect(bus.sfx);
  for (const fr of freqs) {
    const o = ctx.createOscillator();
    o.type = type;
    o.frequency.setValueAtTime(fr, t);
    if (slide !== 1) o.frequency.exponentialRampToValueAtTime(fr * slide, t + dur);
    o.connect(f); o.start(t); o.stop(t + dur + 0.05);
  }
}

function applyVolumes() {
  glide(bus.master.gain, muted ? 0 : vols.master, 0.05);
  for (const name of ['music', 'sfx', 'engine', 'ambient']) glide(bus[name].gain, vols[name], 0.05);
}

// ---------- music (all original, made from simple synth parts) ----------
// The music is played in "steps" (16 steps = one bar of 4 beats).
// A timer runs every 25 ms and schedules the next few notes slightly ahead of time,
// so the beat stays steady even if the game has a slow frame.

const hz = (semis) => 261.63 * Math.pow(2, semis / 12); // semitones away from middle C
const MENU_CHORDS = [[0, 4, 7], [-3, 0, 4], [-7, -3, 0], [-5, -1, 2]]; // bright, happy major feel
const RACE_CHORDS = [[-3, 0, 4], [-7, -3, 0], [0, 4, 7], [-5, -1, 2]]; // driving minor feel
const RACE_LEAD = [2, null, 1, null, 2, null, 0, 1, null, 2, null, 1, 0, null, null, null]; // original riff

function menuStep(dest, step, t, sx) {
  const bar = Math.floor(step / 16), s = step % 16, ch = MENU_CHORDS[bar % 4];
  if (s === 0) for (const n of ch) for (const d of [-6, 6]) note(dest, hz(n), t, sx * 16, { vol: 0.016, attack: 0.2, release: 0.5, cutoff: 1500, detune: d }); // pad
  if (s % 2 === 0) note(dest, hz(ch[0] - 24), t, sx * 1.8, { type: 'triangle', vol: 0.09, cutoff: 600, release: 0.04 }); // bass
  if (bar >= 1 && s % 2 === 0) { // light arpeggio
    const a = [0, 1, 2, 1, 0, 2, 1, 2][s / 2];
    note(dest, hz(ch[a] + 12), t, sx * 1.6, { type: 'square', vol: 0.011, cutoff: 2400, release: 0.05 });
  }
  if (s === 0 || s === 8 || (bar % 2 === 1 && s === 10)) drum(dest, 'kick', t, 0.8);
  if (s === 4 || s === 12) drum(dest, 'snare', t, 0.7);
  if (s % 2 === 0) drum(dest, 'hat', t, 0.8);
}

function raceStep(dest, step, t, sx) {
  const bar = Math.floor(step / 16), s = step % 16, ch = RACE_CHORDS[bar % 4];
  if (s === 0) for (const n of ch) note(dest, hz(n), t, sx * 16, { vol: 0.013, attack: 0.1, release: 0.4, cutoff: 1800, detune: 5 }); // pad
  if (s % 2 === 0) note(dest, hz(ch[0] - 24 + (s % 4 === 2 ? 12 : 0)), t, sx * 1.7, { vol: 0.05, cutoff: 700, release: 0.04 }); // pulsing bass
  const li = RACE_LEAD[s];
  if (bar >= 2 && li !== null) note(dest, hz(ch[li] + 12), t, sx * 1.5, { type: 'triangle', vol: 0.035, cutoff: 3000, release: 0.05 }); // lead
  if (s % 4 === 0) drum(dest, 'kick', t, 0.85);
  if (s === 4 || s === 12) drum(dest, 'snare', t, 0.8);
  drum(dest, 'hat', t, s % 2 ? 0.5 : 0.9);
}

const SONGS = { menu: { bpm: 112, play: menuStep }, race: { bpm: 144, play: raceStep } };

function victoryJingle(dest, t) {
  const rise = [0, 4, 7, 12, 16], step = 0.13; // a major arpeggio going up
  rise.forEach((n, i) => note(dest, hz(n), t + i * step, 0.3, { vol: 0.06, cutoff: 2400 }));
  const end = t + rise.length * step;
  for (const n of [12, 16, 19, 24]) for (const d of [-7, 7]) note(dest, hz(n), end, 2.2, { vol: 0.035, attack: 0.04, release: 1.1, cutoff: 3000, detune: d }); // big final chord
  note(dest, hz(-12), end, 2.2, { type: 'triangle', vol: 0.12, cutoff: 600, release: 1 });
  [0, 0.5, 0.75, 1].forEach((k) => drum(dest, 'kick', end + k * 0.4));
}

// Schedule every note that should start in the next 0.12 seconds.
function tick() {
  if (!ctx || !mus.gain || !mus.song) return;
  try {
    const sx = 60 / mus.song.bpm / 4; // length of one step in seconds
    while (mus.next < now() + 0.12) { mus.song.play(mus.gain, mus.step++, mus.next, sx); mus.next += sx; }
  } catch (e) { /* ignore */ }
}

function stopTimer() {
  if (mus.timer) { clearInterval(mus.timer); mus.timer = null; }
}

function startMusic(name) {
  stopTimer();
  mus.song = null;
  if (mus.gain) { // fade the old song out, then unplug it
    const old = mus.gain;
    old.gain.setTargetAtTime(0.0001, now(), 0.3);
    setTimeout(() => { try { old.disconnect(); } catch (e) { /* gone */ } }, 2000);
    mus.gain = null;
  }
  if (!name) return;
  const g = ctx.createGain();
  g.connect(bus.music);
  mus.gain = g;
  if (name === 'victory') { victoryJingle(g, now() + 0.05); return; }
  mus.song = SONGS[name]; mus.step = 0; mus.next = now() + 0.06;
  tick();
  mus.timer = setInterval(tick, 25);
}

// ---------- the public API the game uses ----------

export const Audio = {
  // Call on the first click or key press (browsers block sound before that).
  // Optionally pass an existing AudioContext (or an OfflineAudioContext for testing).
  init(ctxIn) {
    try {
      if (ctxIn) { // start fresh on the given context
        stopTimer(); ctx = null; bus = null; loops = null; hitTimes = []; voices.clear();
        mus = { name: mus.name === 'victory' ? null : mus.name, song: null, gain: null, timer: null, step: 0, next: 0 };
      }
      if (ctx) {
        if (ctx.state === 'suspended' && ctx.resume) ctx.resume();
        return;
      }
      if (ctxIn) ctx = ctxIn;
      else {
        if (typeof window === 'undefined') return;
        const AC = window.AudioContext || window.webkitAudioContext;
        if (!AC) return;
        ctx = new AC();
      }

      // Gentle compressor keeps loud moments (big boost + fanfare) from distorting.
      const comp = ctx.createDynamicsCompressor();
      comp.threshold.value = -18; comp.knee.value = 12; comp.ratio.value = 4;
      comp.attack.value = 0.01; comp.release.value = 0.25;
      comp.connect(ctx.destination);

      const master = ctx.createGain();
      master.connect(comp);
      bus = { master };
      for (const name of ['music', 'sfx', 'engine', 'ambient']) {
        bus[name] = ctx.createGain();
        bus[name].gain.value = vols[name];
        bus[name].connect(master);
      }
      master.gain.value = muted ? 0 : vols.master;

      // Fill the shared noise buffer with random values (white noise).
      noiseBuf = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate);
      const data = noiseBuf.getChannelData(0);
      for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;

      loops = buildLoops();
      refreshLoops();
      if (!ctxIn && ctx.state === 'suspended') ctx.resume();
      if (mus.name && mus.name !== 'victory') startMusic(mus.name); // only if music() was asked for
    } catch (e) {
      ctx = null; bus = null; loops = null; // no sound, but the game keeps working
    }
  },

  // Each value 0..1, any subset. Saved even before init() so menu settings apply later.
  setVolumes(v = {}) {
    for (const name of ['master', 'music', 'sfx', 'engine', 'ambient']) if (v[name] !== undefined) vols[name] = clamp01(v[name]);
    safe(applyVolumes);
  },

  // Classroom mute: master goes to 0; unmuting brings back the saved master volume.
  mute(on) {
    muted = !!on;
    safe(applyVolumes);
  },

  // Paused: engines, drift, gravel and ambience fade out. Menu sounds and music still work.
  pause(on) {
    paused = !!on;
    safe(() => { if (paused) hushVoices(); refreshLoops(); });
  },

  // Called every frame with up to 8 karts: { id, voice, speed01, throttle01, boost, airborne, gain01 }.
  engines(list) {
    safe(() => {
      const t = now();
      const seen = new Set();
      const arr = Array.isArray(list) ? list.slice(0, 8) : [];
      for (const e of arr) {
        if (!e) continue;
        const id = Number(e.id) || 0;
        const key = ENGINE_VOICES[e.voice] ? e.voice : 'classic';
        let v = voices.get(id);
        if (v && v.key !== key) { killVoice(v); voices.delete(id); v = null; } // kart changed engine
        if (!v) { v = makeVoice(id, key); voices.set(id, v); }
        seen.add(id);
        v.seen = t;
        const p = v.p, sp = clamp01(e.speed01), th = clamp01(e.throttle01), boost = !!e.boost;
        const player = id === 0;
        let f = revFreq(p, sp, th, !!e.airborne);
        if (p.whine) { v.wob += 0.15; f *= 1 + Math.sin(v.wob) * 0.004; } // electric shimmer
        for (const o of v.oscs) glide(o.frequency, f, 0.07);
        glide(v.filt.frequency, p.f0 + p.fk * (sp * 0.5 + th * 0.5) + (boost ? 700 : 0), 0.08);
        let vol = player ? 0.06 + sp * 0.05 + th * 0.035 : (0.03 + sp * 0.03 + th * 0.015) * clamp01(e.gain01);
        if (paused) vol = 0;
        glide(v.g.gain, vol * p.gain, 0.1);
        if (v.boostLow) {
          glide(v.boostLow.g.gain, boost && !paused ? 0.18 : 0, 0.07);
          glide(v.boostHiss.g.gain, boost && !paused ? 0.03 + sp * 0.02 : 0, 0.07);
        }
      }
      // Karts that are no longer in the list fade out, and are removed after 2 seconds.
      for (const [id, v] of voices) {
        if (seen.has(id)) continue;
        glide(v.g.gain, 0, 0.12);
        if (v.boostLow) { glide(v.boostLow.g.gain, 0, 0.1); glide(v.boostHiss.g.gain, 0, 0.1); }
        if (t - v.seen > 2) { killVoice(v); voices.delete(id); }
      }
    });
  },

  // Drifting: soft tire slide loop. Stage 1/2/3 adds a rising sparkle tone,
  // with a chime each time a new stage is reached.
  drift(on, stage = 0) {
    const st = Math.max(0, Math.min(3, Math.floor(Number(stage) || 0)));
    const prev = state.drift ? state.stage : 0;
    state.drift = !!on;
    state.stage = on ? st : 0;
    safe(() => {
      if (on && st > prev && !paused) stageChime(st);
      refreshLoops();
    });
  },

  // Boost fires: level 1 small, 2 medium, 3 big (whoosh + rumble).
  boost(level = 1) {
    safe(() => {
      const L = Math.max(1, Math.min(3, Math.floor(Number(level) || 1)));
      noiseBurst({ dur: 0.35 + L * 0.15, vol: 0.15 + L * 0.1, filter: 'bandpass', freq: 300, freqEnd: 2000 + L * 900, Q: 0.8, attack: 0.03 });
      tone(110 - L * 15, { type: 'triangle', freqEnd: 40, dur: 0.3 + L * 0.15, vol: 0.12 + L * 0.06, attack: 0.02 });
      if (L >= 2) noiseBurst({ dur: 0.5 + L * 0.2, vol: 0.12 * L, filter: 'lowpass', freq: 260, freqEnd: 90, attack: 0.03 });
      if (L === 3) tone(220, { type: 'triangle', freqEnd: 660, dur: 0.4, vol: 0.05, attack: 0.03 });
    });
  },

  // Boost pad: a zippy rising "zing".
  boostPad() {
    safe(() => {
      tone(600, { type: 'triangle', freqEnd: 1500, dur: 0.18, vol: 0.12 });
      tone(900, { type: 'triangle', freqEnd: 2200, dur: 0.16, vol: 0.06, at: 0.05 });
      noiseBurst({ dur: 0.25, vol: 0.1, filter: 'bandpass', freq: 1200, freqEnd: 4000, Q: 0.8, attack: 0.02 });
    });
  },

  // Draft (slipstream) boost: an airy falling whoosh with a soft rising tone.
  slipstream() {
    safe(() => {
      noiseBurst({ dur: 0.6, vol: 0.14, filter: 'bandpass', freq: 2500, freqEnd: 900, Q: 0.5, attack: 0.08 });
      tone(440, { freqEnd: 880, dur: 0.4, vol: 0.04, attack: 0.05 });
    });
  },

  // Kart hits a wall: thud + low clunk. Stronger hit = louder.
  wallHit(strength = 0.5) {
    safe(() => {
      const k = clamp01(strength);
      if (k < 0.03 || !allowHit()) return;
      noiseBurst({ dur: 0.25, vol: 0.08 + k * 0.25, filter: 'lowpass', freq: 1200, freqEnd: 200 });
      tone(90, { freqEnd: 45, dur: 0.22, vol: 0.08 + k * 0.18 });
      if (k > 0.5) tone(260, { type: 'triangle', freqEnd: 180, dur: 0.08, vol: 0.05 * k });
    });
  },

  // Kart bumps another kart: a softer, bouncy "bonk".
  bump(strength = 0.5) {
    safe(() => {
      const k = clamp01(strength);
      if (k < 0.03 || !allowHit()) return;
      tone(150, { type: 'triangle', freqEnd: 80, dur: 0.12, vol: 0.07 + k * 0.14 });
      noiseBurst({ dur: 0.1, vol: 0.04 + k * 0.08, filter: 'bandpass', freq: 900, Q: 1 });
    });
  },

  // Jump: small upward chirp + whoosh.
  jump() {
    safe(() => {
      tone(300, { type: 'triangle', freqEnd: 600, dur: 0.15, vol: 0.07 });
      noiseBurst({ dur: 0.22, vol: 0.12, filter: 'bandpass', freq: 500, freqEnd: 1800, Q: 0.9, attack: 0.02 });
    });
  },

  // Landing: thud, heavier for bigger drops.
  land(strength = 0.5) {
    safe(() => {
      const k = clamp01(strength);
      if (k < 0.03 || !allowHit()) return;
      tone(100, { freqEnd: 45, dur: 0.2, vol: 0.07 + k * 0.2 });
      noiseBurst({ dur: 0.15, vol: 0.05 + k * 0.12, filter: 'lowpass', freq: 700 });
    });
  },

  // Driving on grass/dirt: low gravel rumble loop on or off.
  offroad(on) {
    state.offroad = !!on;
    safe(refreshLoops);
  },

  // Turbo cell collected: bright two-note sparkle.
  pickup() {
    safe(() => {
      tone(1046, { type: 'triangle', dur: 0.15, vol: 0.1 });
      tone(1568, { type: 'triangle', dur: 0.22, vol: 0.09, at: 0.07 });
      tone(2093, { dur: 0.25, vol: 0.03, at: 0.07 });
    });
  },

  // Respawn: gentle rising shimmer.
  recover() {
    safe(() => {
      [523, 659, 784, 1046, 1318].forEach((f, i) => tone(f, { dur: 0.5, vol: 0.05, at: i * 0.06, attack: 0.02 }));
      noiseBurst({ dur: 0.6, vol: 0.04, filter: 'highpass', freq: 3000, freqEnd: 7000, attack: 0.1 });
    });
  },

  // 3, 2, 1 = short beep. go() = higher, longer tone.
  countdown(n) {
    safe(() => {
      if (!(n > 0)) { Audio.go(); return; }
      tone(660, { type: 'triangle', dur: 0.2, vol: 0.22, attack: 0.01 });
      tone(1320, { dur: 0.2, vol: 0.05, attack: 0.01 });
    });
  },
  go() {
    safe(() => {
      tone(1320, { type: 'triangle', dur: 0.6, vol: 0.24, attack: 0.01 });
      tone(1980, { dur: 0.5, vol: 0.05, attack: 0.01 });
    });
  },

  // Lap complete: two-note chime.
  lap() {
    safe(() => {
      tone(784, { type: 'triangle', dur: 0.25, vol: 0.14 });
      tone(1175, { type: 'triangle', dur: 0.45, vol: 0.14, at: 0.12 });
    });
  },

  // Final lap: short dramatic fanfare (three quick notes, then a held chord).
  finalLap() {
    safe(() => {
      const t = now() + 0.02, d = bus.sfx;
      [523, 659, 784].forEach((f, i) => note(d, f, t + i * 0.12, 0.14, { vol: 0.07, cutoff: 2500 }));
      for (const f of [1046, 1318, 1568]) note(d, f, t + 0.38, 0.8, { vol: 0.045, cutoff: 3000, release: 0.4 });
      note(d, 131, t + 0.38, 0.8, { type: 'triangle', vol: 0.12, cutoff: 600, release: 0.4 });
      drum(d, 'kick', t + 0.38, 1);
    });
  },

  // Race finished: 1st = triumphant, 2nd/3rd = happy, 4th or lower = gentle.
  finish(place = 1) {
    safe(() => {
      const t = now() + 0.02, d = bus.sfx, p = Number(place) || 1;
      if (p === 1) {
        [523, 659, 784, 1046, 1318].forEach((f, i) => note(d, f, t + i * 0.11, 0.2, { vol: 0.07, cutoff: 3000 }));
        for (const f of [1046, 1318, 1568, 2093]) for (const dt of [-7, 7]) note(d, f, t + 0.6, 1.6, { vol: 0.03, cutoff: 3500, release: 0.8, detune: dt });
        note(d, 131, t + 0.6, 1.6, { type: 'triangle', vol: 0.14, cutoff: 600, release: 0.8 });
        [0, 0.3, 0.45, 0.6].forEach((k) => drum(d, 'kick', t + 0.6 + k));
      } else if (p <= 3) {
        [523, 659, 784, 1046].forEach((f, i) => note(d, f, t + i * 0.12, 0.2, { type: 'triangle', vol: 0.1, cutoff: 3000 }));
        for (const f of [784, 1046, 1318]) note(d, f, t + 0.5, 0.9, { type: 'triangle', vol: 0.06, release: 0.5 });
      } else {
        [392, 523, 659].forEach((f, i) => note(d, f, t + i * 0.2, 0.6, { type: 'sine', vol: 0.09, attack: 0.03, release: 0.3 }));
      }
    });
  },

  // Menu sounds: tiny and quiet.
  uiMove() {
    safe(() => {
      if (now() - lastMove < 0.03) return; // no machine-gun clicks when a key is held
      lastMove = now();
      tone(1200, { dur: 0.035, vol: 0.04 });
    });
  },
  uiSelect() {
    safe(() => {
      tone(880, { type: 'triangle', dur: 0.07, vol: 0.09 });
      tone(1320, { type: 'triangle', dur: 0.1, vol: 0.08, at: 0.05 });
    });
  },
  uiBack() {
    safe(() => tone(700, { type: 'triangle', freqEnd: 450, dur: 0.1, vol: 0.08 }));
  },

  // Four friendly horns: 0 beep-beep, 1 rising toot, 2 bicycle bell, 3 deep truck honk.
  horn(kind = 0) {
    safe(() => {
      if (now() - lastHorn < 0.3) return;
      lastHorn = now();
      const k = (Math.floor(Number(kind) || 0) % 4 + 4) % 4;
      if (k === 0) { hornNote([440, 554], 0, 0.12); hornNote([440, 554], 0.17, 0.18); }
      else if (k === 1) hornNote([330, 660], 0, 0.35, { type: 'triangle', cutoff: 2000, vol: 0.12, slide: 1.5 });
      else if (k === 2) { for (const at of [0, 0.16]) { tone(1760, { dur: 0.4, vol: 0.06, at }); tone(2640, { dur: 0.3, vol: 0.025, at }); } }
      else hornNote([196, 247], 0, 0.55, { type: 'sawtooth', cutoff: 900, vol: 0.07 });
    });
  },

  // Background soundscape: 'stadium' (crowd murmur with swells), 'wind', or null (off).
  ambience(kind) {
    state.amb = kind === 'stadium' || kind === 'wind' ? kind : null;
    safe(refreshLoops);
  },

  // Crowd cheer swell (for example at the finish). strength 0..1.
  cheer(strength = 1) {
    safe(() => {
      if (!loops) return;
      const t = now(), k = clamp01(strength), peak = 0.08 + 0.3 * k;
      const rg = loops.roar.g.gain;
      rg.cancelScheduledValues(t);
      rg.setValueAtTime(rg.value, t);
      rg.linearRampToValueAtTime(peak, t + 0.4);
      rg.setValueAtTime(peak, t + 1.4);
      rg.setTargetAtTime(0, t + 1.4, 0.6);
    });
  },

  // Background music: 'menu', 'race' (both loop), 'victory' (plays once), or null (fade out).
  // Nothing plays until init() has run AND this has been called.
  music(name) {
    const want = name === 'menu' || name === 'race' || name === 'victory' ? name : null;
    if (want && want !== 'victory' && want === mus.name && mus.gain) return; // already playing
    mus.name = want;
    safe(() => startMusic(want));
  },

  // Per-frame housekeeping: crowd swells, wind gusts and gravel crackle.
  update(dt) {
    safe(() => {
      if (!loops) return;
      ambTimer -= Number(dt) || 0;
      if (ambTimer <= 0) { // every few seconds the crowd voices pick new loudness (slow swells)
        ambTimer = 1 + Math.random() * 2;
        const big = Math.random() < 0.2;
        for (const layer of loops.crowd) layer.swell = big ? 1.4 + Math.random() * 0.4 : 0.6 + Math.random() * 0.6;
      }
      applyAmb();
      if (state.offroad && !paused) glide(loops.gravelHi.g.gain, 0.01 + Math.random() * 0.02, 0.03);
    });
  },
};
