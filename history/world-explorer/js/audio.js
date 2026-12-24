// Small synthesized sound effects (no audio files). Off unless the student turns sound on.
export class Sound {
  constructor(isOn) { this.isOn = isOn; this.ctx = null; }
  ensure() {
    if (!this.ctx) { const A = window.AudioContext || window.webkitAudioContext; if (!A) return null; this.ctx = new A(); this.master = this.ctx.createGain(); this.master.gain.value = 0.35; this.master.connect(this.ctx.destination); }
    if (this.ctx.state === 'suspended') this.ctx.resume();
    return this.ctx;
  }
  tone(freq, start, dur, type = 'sine', vol = 0.5, slide) {
    const c = this.ctx, o = c.createOscillator(), g = c.createGain(), t = c.currentTime + start;
    o.type = type; o.frequency.setValueAtTime(freq, t); if (slide) o.frequency.exponentialRampToValueAtTime(slide, t + dur);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.015); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g); g.connect(this.master); o.start(t); o.stop(t + dur + 0.05);
  }
  noise(start, dur, vol = 0.2, from = 400, to = 2400) {
    const c = this.ctx, b = c.createBuffer(1, c.sampleRate * dur, c.sampleRate), d = b.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    const s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain(), t = c.currentTime + start;
    s.buffer = b; f.type = 'bandpass'; f.Q.value = 0.8; f.frequency.setValueAtTime(from, t); f.frequency.exponentialRampToValueAtTime(to, t + dur * 0.6); f.frequency.exponentialRampToValueAtTime(from, t + dur);
    g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(vol, t + dur * 0.4); g.gain.linearRampToValueAtTime(0.0001, t + dur);
    s.connect(f); f.connect(g); g.connect(this.master); s.start(t);
  }
  play(name) {
    if (!this.isOn() || !this.ensure()) return;
    switch (name) {
      case 'select': this.tone(660, 0, 0.12, 'sine', 0.25); this.tone(990, 0.05, 0.14, 'sine', 0.15); break;
      case 'good': this.tone(523, 0, 0.14, 'triangle', 0.35); this.tone(659, 0.09, 0.14, 'triangle', 0.35); this.tone(784, 0.18, 0.26, 'triangle', 0.35); break;
      case 'miss': this.tone(220, 0, 0.22, 'sine', 0.3, 160); break;
      case 'start': this.tone(392, 0, 0.12, 'triangle', 0.3); this.tone(587, 0.1, 0.2, 'triangle', 0.3); break;
      case 'stamp': this.noise(0, 0.08, 0.5, 200, 300); this.tone(110, 0, 0.18, 'sine', 0.6, 60); this.tone(784, 0.25, 0.3, 'triangle', 0.25); this.tone(1046, 0.35, 0.45, 'triangle', 0.25); break;
      case 'whoosh': this.noise(0, 1.4, 0.22, 300, 1800); break;
      case 'arrive': this.tone(587, 0, 0.18, 'sine', 0.25); this.tone(880, 0.12, 0.3, 'sine', 0.2); break;
    }
  }
}
