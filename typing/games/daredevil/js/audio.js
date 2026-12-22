// Daredevil — procedurally generated sound effects and a small original arcade loop (Web Audio, no files).
// Nothing plays until the player interacts with the page.

export class Audio {
  constructor() { this.ctx = null; this.sfxVol = 0.6; this.musicVol = 0.35; this.muted = false; this.musicOn = false; this.nextT = 0; this.stepI = 0; }
  unlock() {
    if (this.ctx) { if (this.ctx.state === 'suspended') this.ctx.resume(); return; }
    const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
    this.ctx = new AC();
    this.sfx = this.ctx.createGain(); this.mus = this.ctx.createGain();
    this.sfx.connect(this.ctx.destination); this.mus.connect(this.ctx.destination);
    this.apply();
  }
  apply() { if (!this.ctx) return; this.sfx.gain.value = this.muted ? 0 : this.sfxVol * 0.5; this.mus.gain.value = this.muted ? 0 : this.musicVol * 0.22; }
  suspend() { if (this.ctx && this.ctx.state === 'running') this.ctx.suspend(); }
  resume() { if (this.ctx && this.ctx.state === 'suspended') this.ctx.resume(); }

  tone(f0, f1, dur, type = 'square', vol = 0.5, out = this.sfx, at = 0) {
    if (!this.ctx) return; const t = this.ctx.currentTime + at;
    const o = this.ctx.createOscillator(), g = this.ctx.createGain();
    o.type = type; o.frequency.setValueAtTime(f0, t); if (f1 !== f0) o.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t + dur);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.008); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g); g.connect(out); o.start(t); o.stop(t + dur + 0.02);
  }
  noise(dur, vol = 0.3, hp = 800, at = 0) {
    if (!this.ctx) return; const t = this.ctx.currentTime + at;
    const n = Math.floor(this.ctx.sampleRate * dur), b = this.ctx.createBuffer(1, n, this.ctx.sampleRate), d = b.getChannelData(0);
    for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / n);
    const s = this.ctx.createBufferSource(), f = this.ctx.createBiquadFilter(), g = this.ctx.createGain();
    f.type = 'highpass'; f.frequency.value = hp; g.gain.value = vol; s.buffer = b; s.connect(f); f.connect(g); g.connect(this.sfx); s.start(t);
  }
  play(name) {
    switch (name) {
      case 'jump': this.tone(330, 620, 0.09, 'square', 0.18); break;
      case 'land': this.noise(0.05, 0.12, 1200); break;
      case 'spring': this.tone(220, 880, 0.18, 'triangle', 0.4); break;
      case 'die': this.tone(420, 90, 0.22, 'sawtooth', 0.25); this.noise(0.15, 0.2, 400); break;
      case 'crack': this.noise(0.06, 0.25, 2500); this.tone(900, 700, 0.04, 'square', 0.1); break;
      case 'drop': case 'fold': this.noise(0.12, 0.18, 300); break;
      case 'swing': this.noise(0.15, 0.15, 1800); break;
      case 'slam': this.noise(0.1, 0.25, 150); this.tone(90, 50, 0.12, 'square', 0.2); break;
      case 'plate': this.tone(520, 520, 0.05, 'square', 0.15); break;
      case 'good': this.tone(660, 660, 0.06, 'square', 0.18); this.tone(990, 990, 0.08, 'square', 0.18, this.sfx, 0.06); break;
      case 'bad': this.tone(200, 150, 0.16, 'square', 0.18); break;
      case 'unlock': case 'dock': this.tone(440, 440, 0.06, 'triangle', 0.3); this.tone(660, 660, 0.1, 'triangle', 0.3, this.sfx, 0.07); break;
      case 'checkpoint': [523, 659, 784].forEach((f, i) => this.tone(f, f, 0.09, 'triangle', 0.3, this.sfx, i * 0.06)); break;
      case 'win': [523, 659, 784, 1047].forEach((f, i) => this.tone(f, f, 0.12, 'square', 0.22, this.sfx, i * 0.07)); break;
      case 'rumble': this.tone(60, 40, 0.5, 'sawtooth', 0.15); break;
      case 'click': this.tone(700, 700, 0.03, 'square', 0.12); break;
      case 'creak': this.tone(180, 140, 0.12, 'triangle', 0.15); break;
      case 'decoy': this.noise(0.08, 0.2, 900); this.tone(300, 160, 0.14, 'triangle', 0.2); break;
      case 'flip': this.tone(500, 800, 0.07, 'triangle', 0.15); break;
      case 'door': this.tone(240, 360, 0.2, 'triangle', 0.18); break;
      case 'doorShut': this.noise(0.08, 0.22, 220); this.tone(140, 90, 0.1, 'square', 0.15); break;
      case 'lever': this.tone(820, 620, 0.04, 'square', 0.14); break;
      case 'phase': this.tone(380, 760, 0.1, 'sine', 0.2); break;
      case 'flip': this.tone(300, 760, 0.16, 'sine', 0.3); this.tone(760, 300, 0.2, 'triangle', 0.16); break;
      case 'field': this.tone(140, 240, 0.25, 'sine', 0.25); break;
      case 'gust': this.noise(0.5, 0.16, 500); break;
      case 'shatter': this.noise(0.12, 0.22, 3200); this.tone(1500, 900, 0.07, 'triangle', 0.12); break;
      case 'secret': [784, 988, 1175, 1568].forEach((f, i) => this.tone(f, f, 0.1, 'triangle', 0.28, this.sfx, i * 0.05)); break;
      case 'achieve': this.tone(880, 880, 0.07, 'triangle', 0.22); this.tone(1320, 1320, 0.12, 'triangle', 0.22, this.sfx, 0.07); break;
      case 'jam': this.noise(0.1, 0.25, 600); this.tone(160, 120, 0.2, 'square', 0.2); this.tone(500, 500, 0.06, 'square', 0.15, this.sfx, 0.12); break;
    }
  }

  // ---- music: a short original loop per world, scheduled ahead in small chunks ----
  // Same structure for every world; key, tempo, lead line and timbre change so each world sounds like itself.
  startMusic(world = 1) {
    if (!this.ctx) return;
    if (this.musicOn && this.world === world) return;
    this.world = world; this.musicOn = true; this.nextT = this.ctx.currentTime + 0.1; this.stepI = 0;
  }
  stopMusic() { this.musicOn = false; }
  tick() {
    if (!this.ctx || !this.musicOn || this.ctx.state !== 'running') return;
    const W = MUSIC[(this.world || 1) - 1] || MUSIC[0];
    const spb = 60 / W.bpm / 2; // eighth notes
    const mf = m => 440 * Math.pow(2, (m - 69 + W.key) / 12);
    while (this.nextT < this.ctx.currentTime + 0.25) {
      const i = this.stepI, at = this.nextT - this.ctx.currentTime;
      const b = W.bass[Math.floor(i / 2) % W.bass.length]; if (b && i % 2 === 0) this.tone(mf(b), mf(b), spb * 1.6, 'triangle', 0.5, this.mus, at);
      const l = W.lead[i % W.lead.length]; if (l && Math.floor(i / 32) % 2 === 1) this.tone(mf(l), mf(l), spb * 0.9, W.wave, 0.18, this.mus, at);
      if (W.tick && i % 4 === 2) this.tone(mf(93), mf(93), 0.02, 'square', 0.05, this.mus, at);
      this.nextT += spb; this.stepI++;
    }
  }
}

const MUSIC = [
  { bpm: 128, key: 0, wave: 'square', bass: [45, 45, 57, 45, 43, 43, 55, 43, 41, 41, 53, 41, 43, 43, 55, 47],
    lead: [69, 0, 72, 74, 0, 72, 69, 0, 67, 0, 69, 72, 0, 74, 76, 0, 77, 0, 76, 74, 0, 72, 74, 0, 71, 0, 72, 74, 0, 76, 0, 0] },
  { bpm: 118, key: -3, wave: 'triangle', bass: [48, 48, 55, 48, 45, 45, 52, 45, 41, 41, 48, 41, 43, 43, 50, 43],
    lead: [72, 0, 76, 0, 79, 76, 0, 72, 74, 0, 77, 0, 81, 0, 79, 0, 76, 0, 74, 72, 0, 74, 76, 0, 72, 0, 0, 67, 0, 69, 72, 0] },
  { bpm: 138, key: -5, wave: 'square', tick: true, bass: [45, 0, 45, 45, 48, 0, 45, 0, 43, 0, 43, 43, 46, 0, 43, 0],
    lead: [69, 69, 0, 72, 0, 69, 0, 0, 67, 67, 0, 70, 0, 67, 0, 0, 69, 0, 72, 0, 74, 0, 75, 74, 72, 0, 70, 0, 69, 0, 0, 0] },
  { bpm: 104, key: 2, wave: 'sine', tick: true, bass: [45, 0, 52, 0, 41, 0, 48, 0, 43, 0, 50, 0, 40, 0, 47, 0],
    lead: [81, 0, 0, 76, 0, 0, 79, 0, 77, 0, 0, 72, 0, 0, 76, 0, 79, 0, 0, 74, 0, 0, 77, 0, 76, 0, 71, 0, 68, 0, 0, 0] },
  { bpm: 116, key: 0, wave: 'triangle', tick: true, bass: [41, 0, 0, 48, 0, 0, 53, 0, 39, 0, 0, 46, 0, 0, 51, 0],
    lead: [72, 0, 77, 0, 80, 0, 0, 79, 0, 0, 75, 0, 70, 0, 0, 0, 68, 0, 72, 0, 77, 0, 0, 75, 0, 0, 82, 0, 79, 0, 0, 0] },
];
