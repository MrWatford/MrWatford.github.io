// Mr. Watford, the guide: an animated character with captions. Reading out loud is off until a student turns it on.
import { Watford } from './watford.js?v=6';
import { LINES, keyOf } from './lines.js?v=6';
// how he stands for each kind of moment: [left arm up, right arm up, eyebrows up, waving, head tilt]
const MOOD = { idle: [0, 0, 0], welcome: [0, 78, 4, 1], explain: [6, 6, 2], point: [0, 34, 4], think: [0, 0, 6, 0, -5], hint: [0, 62, 6, 0, 3], encourage: [22, 22, 4], celebrate: [84, 84, 6, 1] };
const pickVoice = () => { try { const v = speechSynthesis.getVoices().filter(x => x.localService && /^en/i.test(x.lang)); return v.find(x => /alex|daniel|aaron|david|guy|google us/i.test(x.name)) || v.find(x => /^en[-_]US/i.test(x.lang)) || v[0]; } catch (e) { return null; } };
export class Guide {
  constructor({ el, still, live, snd, store }) {
    Object.assign(this, { still, live, snd, store }); this.on = false; this.small = store.get('guide') ? store.get('guide') === 'small' : innerWidth < 640; this.arms = [0, 0, 0, 0]; this.mood = 'idle'; this.t = 0; this.open = 0; this.text = '';
    const r = this.root = el('bx-guide', `<button type="button" class="g-fig" aria-label="Mr. Watford. Hide or show his words."></button><div class="g-box"><span class="caption-tag">Mr. Watford</span><p class="g-text"></p><div class="g-row"><button type="button" data-g="voice" aria-pressed="false">Read to me</button><button type="button" data-g="again">Say again</button><button type="button" data-g="skip">Skip</button><button type="button" data-g="small">Hide</button></div></div>`); this.fig = r.querySelector('.g-fig'); this.p = r.querySelector('.g-text'); this.man = new Watford(this.fig);
    r.addEventListener('click', (e) => { const k = e.target.closest('[data-g]')?.dataset.g; if (k === 'voice') this.voice(!this.on); else if (k === 'again') this.say(this.text, this.mood, true); else if (k === 'skip') this.finish(); else if (k === 'small') this.tuck(true); else if (e.target.closest('.g-fig')) this.tuck(!this.small); else if (e.target.closest('.g-text')) this.finish(); });
    window.speechSynthesis?.getVoices(); this.paint(); this.tuck(this.small, true); let last = 0; const loop = (n) => { requestAnimationFrame(loop); const busy = this.typing || this.speaking || this.moving, gap = busy ? 45 : 140; if (n - last < gap || document.hidden || !r.isConnected || !this.fig.offsetParent) return; const dt = Math.min(.2, (n - last) / 1000); last = n; if (this.still() && this.painted === this.mood) return; this.t += dt; this.paint(dt); }; requestAnimationFrame(loop);
  }
  /** Put him in a place on the page. big: the large version on the tab pages. */
  mount(host, big) { if (this.root.parentNode !== host) host.append(this.root); this.root.classList.toggle('big', !!big); this.root.classList.toggle('small', this.small && !big); this.painted = null; }
  tuck(v, quiet) { this.small = v; if (!quiet) { this.store.set('guide', v ? 'small' : 'big'); if (v) this.hush(); } this.root.classList.toggle('small', v && !this.root.classList.contains('big')); this.fig.setAttribute('aria-expanded', !v); }
  voice(v) { this.on = v; const b = this.root.querySelector('[data-g=voice]'); if (b) { b.setAttribute('aria-pressed', v); b.textContent = v ? 'Voice on' : 'Read to me'; } if (v) this.say(this.text, this.mood, true); else { const q = this.queue; this.hush(); if (q) this.say(...q); } }
  /** Say something. The words always show; the voice only plays if the student asked for it. */
  say(text, mood = 'explain', again, read) {
    if (!text) return; this.queue = null; const same = text === this.text && !again; this.text = text; if (read || !again) this.read = read; this.set(mood); if (same && !this.typing) return; clearInterval(this.typing); this.typing = 0; this.hush(); this.live?.(text.replace(/<[^>]+>/g, '')); const s = this.p, plain = text.replace(/<[^>]+>/g, '');
    if (this.still() || this.small) s.textContent = plain; else { let i = 0; s.innerHTML = ''; const a = document.createElement('span'), b = document.createElement('span'); b.style.opacity = 0; b.setAttribute('aria-hidden', 'true'); s.append(a, b); b.textContent = plain; this.typing = setInterval(() => { i += 2; a.textContent = plain.slice(0, i); b.textContent = plain.slice(i); if (i >= plain.length) this.finish(true); }, 34); }
    this.root.classList.toggle('busy', !!this.typing); if (this.on) this.speak((this.read || plain).replace(/<[^>]+>/g, ''));
  }
  /** Say this once the line he is reading out loud is done. Anything newer replaces it. */
  then(text, mood) { if (this.on && this.clip) this.queue = [text, mood]; else this.say(text, mood); }
  /** Play the recorded storyteller voice. A line with no recording uses the computer's own voice. */
  speak(t) {
    const k = keyOf(t); if (!LINES.has(k)) return this.robot(t);
    const a = this.clip = new Audio(new URL(`../assets/voice/${k}.m4a?v=1`, import.meta.url)), end = () => { if (this.clip !== a) return; this.clip = this.ear = null; this.speaking = false; this.quiet(false); if (!this.typing) this.root.classList.remove('busy'); if (this.queue) this.say(...this.queue); else if (this.line) { const l = this.line; this.line = ''; this.speak(l); } };
    a.onplaying = () => { if (this.clip !== a) return; this.speaking = true; this.quiet(true); this.root.classList.add('busy'); }; a.onended = end; a.onerror = () => { if (this.clip === a) { end(); this.robot(t); } };
    try { const c = this.ac ||= new AudioContext(); c.resume?.(); const n = c.createAnalyser(); n.fftSize = 1024; c.createMediaElementSource(a).connect(n); n.connect(c.destination); this.ear = n; this.buf ||= new Float32Array(1024); } catch (e) { this.ear = null; }
    a.play().catch(() => end());
  }
  /** Read trip words out loud without showing them in his box. soft: wait for the line before it to finish. */
  narrate(text, soft) { const t = text.replace(/<[^>]+>/g, ''); if (soft && this.clip) { this.line = t; return; } this.hush(); this.speak(t); }
  /** Pause the voice, or let it go on. */
  hold(v) { const a = this.clip; if (a) { if (v) a.pause(); else a.play().catch(() => { }); } try { v ? speechSynthesis.pause() : speechSynthesis.resume(); } catch (e) { } }
  /** How loud he is right now, 0 to 1, so his mouth follows the voice. */
  loud() { if (!this.ear || !this.speaking) return null; this.ear.getFloatTimeDomainData(this.buf); let s = 0; for (const x of this.buf) s += x * x; return Math.min(1, Math.max(0, (Math.sqrt(s / this.buf.length) - .012) * 7.5)); }
  robot(t) { const v = pickVoice(); if (!v) return; const u = new SpeechSynthesisUtterance(t); u.voice = v; u.rate = .97; u.onstart = () => { this.speaking = true; this.quiet(true); this.root.classList.add('busy'); }; u.onend = u.onerror = () => { this.speaking = false; this.quiet(false); if (!this.typing) this.root.classList.remove('busy'); }; speechSynthesis.speak(u); }
  /** Turn other sounds down while he talks. */
  quiet(v) { const s = this.snd; if (s?.on && s.out) s.out.gain.setTargetAtTime(v ? .12 : .5, s.c.currentTime, .1); }
  hush() { this.line = ''; const a = this.clip; if (a) { this.clip = this.ear = null; a.pause(); a.removeAttribute('src'); } if (this.speaking || (window.speechSynthesis && speechSynthesis.speaking)) { try { speechSynthesis.cancel(); } catch (e) { } } if (this.speaking) { this.speaking = false; this.quiet(false); } }
  finish(auto) { clearInterval(this.typing); this.typing = 0; this.p.textContent = this.text.replace(/<[^>]+>/g, ''); if (!auto) this.hush(); if (!this.speaking) this.root.classList.remove('busy'); }
  stop() { this.finish(); }
  set(m) { this.mood = MOOD[m] ? m : 'explain'; this.moving = true; this.painted = null; this.root.dataset.mood = this.mood; }
  paint(dt = 0) {
    const [l, r, brow, waving, tilt = 0] = MOOD[this.mood], calm = this.still(), talk = !calm && (this.typing || this.speaking), k = calm ? 1 : Math.min(1, dt * 7), to = [l, r, brow, tilt]; let gap = 0; this.arms = this.arms.map((v, i) => { gap = Math.max(gap, Math.abs(to[i] - v)); return v + (to[i] - v) * k; }); this.moving = gap > .5 || (waving && this.t % 9 < 3);
    const t = this.t, w = waving && !calm && t % 9 < 3 ? Math.sin(t * 9) * 11 : 0, s = (i) => calm ? 0 : Math.sin(t * 1.3 + i) * 1.8, [a, b, c, d] = this.arms; const hear = this.loud(), m = talk ? hear !== null ? .3 + hear * .9 : .4 + .65 * Math.abs(Math.sin(t * 11) * .6 + Math.sin(t * 17.3) * .4) : 1; this.open = this.open ? this.open + (m - this.open) * .7 : 1;
    this.man.pose({ left: a + s(0) + (l > 60 ? w : 0), right: b + s(1) + (r > 60 ? w : 0), brow: c, tilt: d + (talk ? Math.sin(t * 1.7) * 1.4 : calm ? 0 : Math.sin(t * .8) * .6), mouth: Math.abs(this.open - 1) < .03 ? 1 : this.open, blink: !calm && t % 3.7 < .14 && t > 1 ? 1 : 0, bob: calm ? 0 : Math.sin(t * 2.1) * 2 }); this.painted = this.mood;
  }
}
