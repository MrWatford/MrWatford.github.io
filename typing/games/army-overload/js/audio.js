// All sound is made by code as the game plays: no recordings, nothing downloaded.
export class Sound {
  constructor() { this.vol = .7; this.mute = false; this.last = {}; this.live = 0; }
  start() { if (this.c) { if (this.c.state === 'suspended') this.c.resume(); return; } const A = window.AudioContext || window.webkitAudioContext; if (!A) return; try { const c = this.c = new A(); this.out = c.createGain(); const k = c.createDynamicsCompressor(); k.threshold.value = -16; k.ratio.value = 5; this.out.connect(k).connect(c.destination); this.level();
      const n = c.sampleRate * 2, b = this.noise = c.createBuffer(1, n, c.sampleRate), d = b.getChannelData(0); for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1;
      const mk = (type, f, q) => { const s = c.createBufferSource(), l = c.createBiquadFilter(), g = c.createGain(); s.buffer = b; s.loop = true; l.type = type; l.frequency.value = f; l.Q.value = q; g.gain.value = 0; s.connect(l).connect(g).connect(this.out); s.start(); return g; }; this.march = mk('lowpass', 210, .8); this.clash = mk('bandpass', 1500, .7);
      } catch { this.c = null; } }
  level() { if (this.out) this.out.gain.setTargetAtTime(this.mute ? 0 : this.vol * .9, this.c.currentTime, .03); }
  /** Stops a crowd from playing the same sound hundreds of times at once. */
  gate(k, gap) { const t = performance.now(); if (!this.c || this.mute || t - (this.last[k] || 0) < gap) return false; this.last[k] = t; return true; }
  tone(f, t0, len, v, type = 'triangle', slide = 0) { const c = this.c, o = c.createOscillator(), g = c.createGain(), t = c.currentTime + t0; o.type = type; o.frequency.setValueAtTime(f, t); if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(30, f * slide), t + len); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + .008); g.gain.exponentialRampToValueAtTime(.0008, t + len); o.connect(g).connect(this.out); o.start(t); o.stop(t + len + .02); }
  hiss(t0, len, v, f, q = 1, type = 'bandpass') { const c = this.c, s = c.createBufferSource(), l = c.createBiquadFilter(), g = c.createGain(), t = c.currentTime + t0; s.buffer = this.noise; l.type = type; l.frequency.value = f; l.Q.value = q; g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.0008, t + len); s.connect(l).connect(g).connect(this.out); s.start(t, Math.random()); s.stop(t + len); }
  click() { if (this.gate('c', 40)) { this.tone(520, 0, .07, .16, 'square', .7); this.tone(1040, .012, .05, .06); } }
  deploy() { if (this.gate('d', 200)) { this.hiss(0, .09, .1, 420, 1.4); this.tone(150, 0, .1, .12, 'sine', .6); } }
  gateHit(g, extra) { if (extra < 0 ? !this.gate('bad', 130) : !this.gate('good', 75)) return; if (extra < 0) { this.tone(240, 0, .16, .09, 'sawtooth', .5); return; } this.pitch = performance.now() - (this.pT || 0) < 600 ? Math.min(14, (this.pitch || 0) + 1) : 0; this.pT = performance.now(); const S = [0, 2, 4, 7, 9], n = this.pitch, f = 392 * 2 ** ((S[n % 5] + 12 * Math.floor(n / 5)) / 12); this.tone(f, 0, .22, .13); this.tone(f * 2, .02, .16, .05, 'sine'); }
  hit() { if (this.gate('h', 45)) { this.hiss(0, .05, .1 + Math.random() * .05, 1300 + Math.random() * 1600, 3); if (Math.random() < .4) this.tone(190 + Math.random() * 90, 0, .06, .07, 'square', .6); } }
  crack() { if (this.gate('k', 60)) this.hiss(0, .07, .22, 700 + Math.random() * 500, 2.5); }
  smash() { if (this.gate('s', 100)) { this.hiss(0, .5, .5, 380, .8, 'lowpass'); for (let i = 0; i < 5; i++) this.hiss(.04 + i * .05, .09, .2, 600 + Math.random() * 900, 3); this.tone(95, 0, .35, .4, 'sine', .4); } }
  base() { if (this.gate('b', 160)) { this.tone(330, 0, .12, .16, 'square', .8); this.tone(247, .1, .16, .14, 'square', .8); } }
  wave() { if (this.gate('w', 500)) { [147, 196, 220].forEach((f, i) => { this.tone(f, i * .12, .4, .16, 'sawtooth'); this.tone(f * 2, i * .12, .3, .05, 'square'); }); } }
  win() { if (this.gate('win', 500)) { [523, 659, 784, 1047, 988, 1047].forEach((f, i) => { const t = [0, .11, .22, .33, .5, .6][i]; this.tone(f, t, i === 5 ? .8 : .22, .17); this.tone(f / 2, t, .3, .09, 'square'); }); } }
  lose() { if (this.gate('lose', 500)) [392, 349, 311, 233].forEach((f, i) => this.tone(f, i * .19, i === 3 ? .7 : .25, .15, 'triangle', i === 3 ? .8 : 1)); }
  /** Background crowd rumble that follows how many soldiers are moving and fighting. */
  crowd(moving, fighting, on) { if (!this.c) return; const t = this.c.currentTime, beat = .75 + .25 * Math.sin(t * 16); this.march.gain.setTargetAtTime(on ? Math.min(.3, Math.sqrt(moving) * .0062) * beat : 0, t, .04); this.clash.gain.setTargetAtTime(on ? Math.min(.085, Math.sqrt(fighting) * .0052) * (.7 + Math.random() * .6) : 0, t, .05); }
}
