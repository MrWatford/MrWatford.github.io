// The trip engine: start card, shrinking, pilot's window, looking around, stops, one job, the ride back, and two questions.
// Each trip (lungs.js and later ones) gives it a "def": the words, the little map, and a world to fly through.
import { THREE as T } from './stage.js?v=5';
import { buildShip, Cab } from './ship.js?v=5';
export const sm = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), TAU = Math.PI * 2;

const voice = () => { try { const v = speechSynthesis.getVoices().filter(x => x.localService); return v.find(x => /^en/i.test(x.lang) && /samantha|natural|aria|jenny|google us/i.test(x.name)) || v.find(x => /^en[-_]US/i.test(x.lang)) || v.find(x => /^en/i.test(x.lang)); } catch (e) { return null; } };

/** Two questions, then the stamp. */
function questions(A, def) {
  const c = A.el('bx-card'); A.ui.append(c);
  const next = (i) => { if (i >= def.questions.length) { c.remove(); A.award(def.award, { activity: def.id, mission: 'full-trip', condition: 'Finished the trip and answered 2 questions', score: 2, max: 2 }, def.endText, () => A.go(def.id)); return; } const q = def.questions[i]; A.ask(c, q.q, q.a, q.right, q.why, q.wrong, () => next(i + 1)); };
  next(0);
}

/** The same trip with pictures, for computers that cannot show 3D. */
function flatTrip(A, def) {
  const { ui, el, $ } = A, c = el('bx-card bx-flat'); let i = Math.min(def.legs.length - 1, +A.store.get('trip-' + def.id) || 0), n = 0; ui.append(c);
  const draw = () => {
    const l = def.legs[i], j = l.job && def.job, k = j ? Math.floor(n / j.need) : 0, done = !j || k >= j.parts.length;
    c.innerHTML = `<img src="assets/${def.id}-${i + 1}.jpg" alt="${l.alt}" width="960" height="540"><h2 tabindex="-1">${l.name}</h2><p>${done && j ? j.done : l.text}</p>${done ? '' : `<p><b>${j.parts[k].ask}</b></p>`}<p class="bx-say" role="status">${j ? def.counts ? `${def.counts[0]}: ${Math.min(n, j.need)} of ${j.need}. ${def.counts[1]}: ${Math.max(0, n - j.need)} of ${j.need}.` : `${Math.min(n, j.need)} of ${j.need} in, ${Math.max(0, n - j.need)} of ${j.need} out` : ''}</p><div class="bx-row2"><button type="button" class="we-btn">${done ? (i < def.legs.length - 1 ? 'Next picture' : 'Two questions') : j.parts[k].button}</button><button type="button" class="we-btn ghost">Leave</button></div>`;
    const [a, b] = c.querySelectorAll('button'); a.onclick = () => { if (!done) { n++; draw(); $('button', c).focus(); return; } i++; A.store.set('trip-' + def.id, i < def.legs.length ? String(i) : ''); if (i < def.legs.length) { draw(); $('h2', c).focus(); } else { c.remove(); questions(A, def); } }; b.onclick = () => A.go('explore');
  };
  draw(); $('h2', c).focus({ preventScroll: true }); return { pick() { }, leave() { } };
}

export async function startTrip(A, def) {
  if (!A.stage) return flatTrip(A, def);
  const S = A.stage, { ui, el, $, snd } = A, calm = A.still(), lite = S.preset === 'low', legs = def.legs; A.app.dataset.trip = '1';
  const scene = new T.Scene(), cam = new T.PerspectiveCamera(70, S.w / S.h, .5, 900); scene.background = new T.Color(0x18040a); scene.fog = new T.Fog(0x2a060c, 40, 340); scene.environment = S.scene.environment; S.locked = true;
  const W = def.build({ scene, lite, calm, S }), { ship, beams } = buildShip(), cab = new Cab(); scene.add(ship, cam); cam.add(cab.group);
  const lamp = new T.PointLight(0xffeedd, 1400, 260, 1.6), back = new T.PointLight(0xffa08a, 420, 130, 1.7), sun = new T.HemisphereLight(0xffe0d6, 0x5a1c1c, .7); scene.add(lamp, back, sun);
  // legs: the way in, one job, then the way back out
  const jobLeg = legs.findIndex(l => l.job), starts = []; let run = 0; legs.slice(0, jobLeg).forEach(l => { starts.push(run); run += l.len; });
  const legAt = (x) => { let i = 0; while (i < jobLeg - 1 && x >= starts[i + 1]) i++; return i; }, END = W.jobAt, OUT = 64, on = !!W.endAt; // "on" means the trip keeps going forward after the job
  const outU = () => on ? (d - W.outAt) / (W.endAt - W.outAt) : (END - d) / (END - OUT);
  let bank = 0, full01 = 0, beat = 0, sndT = 0, crunch = 0; let d = 26, dir = 1, state = 'in', leg = -1, t = 0, pause = false, begun = calm, launch = 0, gone = false, over = false, inside = !calm, yaw = 0, pitch = 0, stx = 0, sty = 0, intro = calm ? 1 : 0, reading = false, full = false, idle = 0, sent = 0, hold = null, tagT = 0;
  const J = def.job, all = J.need * J.parts.length;

  // ---------- on-screen pieces ----------
  const cock = el('bx-cock', `<b></b><u class="bx-mist"></u><div class="bx-hud-map" aria-hidden="true"><small>You are here</small>${def.map.svg}</div><div class="bx-hud-ox" aria-hidden="true">${def.gauge}<small class="bx-air">Air going in</small><svg viewBox="0 0 120 34"><polyline points=""/></svg></div>`), fade = el('bx-fade'), tag = el('bx-tag'); tag.hidden = true; tag.setAttribute('role', 'status'); ui.append(cock, fade, tag);
  const P = (x) => x * .74, prog = () => state === 'in' ? P(d / END) : state === 'job' ? .74 + .12 * sent / all : .86 + .14 * outU();
  const bar = el('we-bar bx-dash', `<div class="txt" role="status"></div><div class="bx-prog" aria-hidden="true"><i></i>${[...starts.slice(1).map(x => P(x / END)), .74, .86].map(x => `<u style="left:${(x * 100).toFixed(1)}%"></u>`).join('')}</div><div class="bx-row3"></div>`); ui.append(bar);
  const say = (b, s) => { $('.txt', bar).innerHTML = `<b>${b}</b><span>${s}</span>`; };
  const read = (s) => { if (!reading) return; const v = voice(); if (!v) return; speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(s.replace(/<[^>]+>/g, '')); u.voice = v; u.rate = .98; speechSynthesis.speak(u); };
  const announce = (b, s) => { say(b, s); A.live(b + '. ' + s.replace(/<[^>]+>/g, '')); if (begun) { snd.tick(); read(b + '. ' + s); } };
  const buttons = () => {
    const job = state === 'job' && sent < all, k = Math.floor(sent / J.need), r = $('.bx-row3', bar);
    r.innerHTML = `${calm || job ? '' : `<button type="button" class="we-btn ghost" data-p>${pause ? 'Go' : 'Pause'}</button>`}<button type="button" class="we-btn" data-n>${job ? J.parts[k].button : state === 'job' ? (on ? 'Ride on' : 'Ride back out') : state === 'out' ? 'Finish' : calm ? 'Next picture' : 'Next stop'}</button>${calm ? '' : `<button type="button" class="we-btn ghost" data-v>${inside ? 'Outside' : 'Inside'}</button>`}<button type="button" class="we-btn ghost" data-x>Leave</button>`;
    $('[data-x]', r).onclick = () => A.go('explore'); $('[data-n]', r).onclick = next; const p = $('[data-p]', r), v = $('[data-v]', r);
    if (p) p.onclick = () => { pause = !pause; p.textContent = pause ? 'Go' : 'Pause'; if (pause) hush(); try { pause ? speechSynthesis.pause() : speechSynthesis.resume(); } catch (e) { } };
    if (v) v.onclick = () => { blink(); setView(!inside); };
  };
  const blink = () => { if (calm) return; fade.classList.remove('run'); void fade.offsetWidth; fade.classList.add('run'); tag.hidden = true; };
  const setView = (v) => { inside = v; cock.hidden = !begun || (!v && !calm); cab.group.visible = v; beams.forEach(b => { b.visible = !v; }); ship.visible = !v; yaw = pitch = 0; const b = $('[data-v]', bar); if (b) b.textContent = v ? 'Outside' : 'Inside'; S.dirty = true; };

  // ---------- moving between stops ----------
  const still = (i) => starts[i] + (legs[i].pose ?? legs[i].len * .45);
  function next() {
    if (pause) { pause = false; buttons(); }
    if (state === 'in') { const i = legAt(d); if (i >= jobLeg - 1) { d = END; blink(); arrive(); } else { d = calm ? still(i + 1) : starts[i + 1] + 4; blink(); } if (calm) step(0); S.dirty = true; return; }
    if (state === 'job') { if (sent < all) { const k = Math.floor(sent / J.need); if (!W.send(k)) return; count(); } else goOut(); return; }
    finish();
  }
  const keep = (i) => A.store.set('trip-' + def.id, i > 0 ? String(i) : ''), kept = Math.min(jobLeg, +A.store.get('trip-' + def.id) || 0); // the last stop, so a student can come back to it
  function arrive() { if (state === 'job') return; state = 'job'; leg = jobLeg; keep(jobLeg); W.job(0); jobSay(); buttons(); $('[data-n]', bar)?.focus({ preventScroll: true }); }
  function jobSay(hint) { const k = Math.floor(sent / J.need), p = J.parts[k]; if (!p) { announce(legs[jobLeg].name, J.done); return; } const n = sent % J.need; if (n || hint) say(legs[jobLeg].name, hint || p.ask + ` <b class="bx-n">${n} of ${J.need}</b>`); else announce(legs[jobLeg].name, (k ? '' : legs[jobLeg].text + ' ') + p.ask); }
  function count() { const was = Math.floor(sent / J.need); sent++; const now = Math.floor(sent / J.need); def.hud(cock, sent); if (now !== was) { W.job(now); snd.good(); } else snd.tone([[620 + sent * 60, 0, .16, .16], [930 + sent * 80, .08, .2, .12]]); jobSay(); if (now !== was) { buttons(); $('[data-n]', bar)?.focus({ preventScroll: true }); } if (calm) step(0); S.dirty = true; }
  function goOut() { state = 'out'; leg = jobLeg + 1; if (on) d = W.outAt; else dir = -1; intro = calm ? 1 : .2; yaw = pitch = stx = sty = 0; if (calm) d = legs[leg].pose; blink(); announce(legs[leg].name, legs[leg].text); buttons(); if (calm) step(0); S.dirty = true; }
  function finish() { if (over) return; over = true; keep(0); pause = false; bar.remove(); tag.hidden = true; hush(); questions(A, def); }

  // ---------- look around by dragging, tap to learn a name ----------
  const cv = S.canvas, ray = new T.Raycaster(), nd = new T.Vector2();
  const aim = (cx, cy) => { const q = cv.getBoundingClientRect(); nd.set((cx - q.left) / q.width * 2 - 1, 1 - (cy - q.top) / q.height * 2); cam.updateMatrixWorld(); ray.setFromCamera(nd, cam); return W.what(ray.ray, d, state); };
  const tell = (id, x, y) => { const f = def.info[id]; if (!f) return; const q = cv.getBoundingClientRect(), z = S.w / q.width; tag.innerHTML = `<b>${f[0]}</b><span>${f[1]}</span>`; tag.hidden = false; tag.style.left = clamp((x - q.left) * z - tag.offsetWidth / 2, 10, S.w - tag.offsetWidth - 10) + 'px'; tag.style.top = Math.max(12, (y - q.top) * z - tag.offsetHeight - 22) + 'px'; clearTimeout(tagT); tagT = setTimeout(() => { tag.hidden = true; }, 5200); snd.tick(); };
  const tap = (x, y) => { const h = aim(x, y); if (!h) return; if (state === 'job' && sent < all) { const k = Math.floor(sent / J.need); if (h.id === J.parts[k].id) { if (W.send(k, h.i)) count(); return; } if (J.parts.some(p => p.id === h.id)) { jobSay(J.parts[k].wrong); return; } } tell(h.id, x, y); };
  const down = (e) => { hold = { x: e.clientX, y: e.clientY, yaw, pitch, m: 0 }; cv.setPointerCapture?.(e.pointerId); };
  const move = (e) => { if (!hold) return; const dx = e.clientX - hold.x, dy = e.clientY - hold.y; hold.m = Math.max(hold.m, Math.hypot(dx, dy)); if (calm || hold.m < 6) return; yaw = clamp(hold.yaw + dx * .0055, -2.9, 2.9); pitch = clamp(hold.pitch + dy * .0045, -1, 1); if (pause) step(0); S.dirty = true; };
  const upp = (e) => { if (hold && hold.m < 6 && begun && !over) tap(e.clientX, e.clientY); hold = null; };
  const hush = () => { if (snd.breath) snd.breath.forEach(g => { g.gain.cancelScheduledValues(snd.c.currentTime); g.gain.setTargetAtTime(0, snd.c.currentTime, .15); }); };
  const keys = (e) => { const k = { ArrowLeft: [.16, 0], ArrowRight: [-.16, 0], ArrowUp: [0, .12], ArrowDown: [0, -.12] }[e.key]; if (!k || calm || !begun || over) return; e.preventDefault(); yaw = clamp(yaw + k[0], -2.9, 2.9); pitch = clamp(pitch + k[1], -1, 1); idle = 0; if (pause) step(0); S.dirty = true; };
  cv.addEventListener('pointerdown', down); cv.addEventListener('pointermove', move); cv.addEventListener('pointerup', upp); document.addEventListener('keydown', keys);

  // ---------- shrinking, from the whole body down to the start ----------
  const enter = () => { if (S.view === scene) return; launch = 0; S.stop(); S.select(null); fade.style.opacity = ''; $('.bx-shrink', ui)?.remove(); S.view = scene; S.viewCam = cam; begun = true; bar.hidden = false; buttons(); setView(inside); blink(); leg = -1; snd.tone([[180, 0, .5, .3], [120, .12, .7, .3]]); };
  const begin = (quick) => {
    if (begun) return; if (launch) { if (quick === true) enter(); return; } $('.bx-start', ui)?.remove(); if (quick === true || calm) return enter(); launch = 1;
    const h = el('bx-shrink', '<p role="status"><small>Your size</small><b>5 feet tall</b></p><button type="button" class="we-btn ghost">Skip</button>'); ui.append(h); $('button', h).onclick = enter;
    const big = $('b', h), T0 = performance.now(), MS = 6200, size = [[0, '5 feet tall'], [.16, 'As small as a doll'], [.34, 'As small as an ant'], [.54, 'As small as a grain of sand'], [.76, 'Smaller than a speck of dust']]; let k0 = -1;
    S.select(def.focus.part); S.flyTo({ az: def.focus.az, el: def.focus.el, dist: def.focus.dist || 20, t: new T.Vector3(...def.focus.at) }, { ms: MS, done: () => { if (launch) enter(); } });
    const watch = () => { if (!launch || gone) return; const u = (performance.now() - T0) / MS; let k = 0; size.forEach((s, i) => { if (u >= s[0]) k = i; }); if (k !== k0) { k0 = k; big.textContent = size[k][1]; big.style.fontSize = (44 - k * 5) + 'px'; snd.tone([[640 - k * 95, 0, .22, .12], [430 - k * 60, .1, .3, .12]]); } fade.style.opacity = u > .86 ? Math.min(1, (u - .86) / .12) : ''; if (u < 1.3) requestAnimationFrame(watch); else enter(); }; watch();
  };
  if (!calm) {
    bar.hidden = true; const c = el('bx-card bx-start', `<h2 tabindex="-1">${def.title}</h2><p>${def.mission}</p><p><b>Drag</b> to steer and look around. <b>Tap</b> anything to learn its name.</p><label class="bx-row">${def.soundName || 'Breathing sounds'} <input type="checkbox" data-s></label>${voice() ? '<label class="bx-row">Read the words to me <input type="checkbox" data-r></label>' : ''}${document.fullscreenEnabled ? '<label class="bx-row">Fill the whole screen <input type="checkbox" data-f checked></label>' : ''}<div class="bx-row2">${kept ? `<button type="button" class="we-btn" data-k>Resume at stop ${kept + 1}</button>` : ''}<button type="button" class="we-btn${kept ? ' ghost' : ''}" data-g>${kept ? 'Start over' : 'Start the trip'}</button><button type="button" class="we-btn ghost">Go back</button></div>`);
    const g = $('[data-g]', c), rs = $('[data-k]', c), bk = c.querySelector('.bx-row2 button:last-child'), k = $('[data-s]', c), rd = $('[data-r]', c), fs = $('[data-f]', c); k.checked = snd.on; ui.append(c); $('h2', c).focus({ preventScroll: true }); bk.onclick = () => A.go('explore');
    if (rs) rs.onclick = () => { go = kept; g.onclick(); }; let go = 0;
    g.onclick = () => { snd.set(k.checked); reading = !!rd?.checked; if (fs?.checked && !document.fullscreenElement) cv.parentElement.requestFullscreen?.().then(() => { full = true; }).catch(() => { }); if (go) jump(go, 4); else begin(); };
  }

  // ---------- every frame ----------
  const V = new T.Vector3(), V2 = new T.Vector3(), pos = new T.Vector3(), tgt = new T.Vector3(), cc = new T.Color(), line = $('polyline', cock), airT = $('.bx-air', cock), me = $('.me', cock), mist = $('.bx-mist', cock), TR = Array(60).fill(26), B1 = new T.Vector3(), B2 = new T.Vector3(), B3 = new T.Vector3();
  // low rumbles and soft gurgles
  function belly(dt) {
    const L = snd.breath ||= [snd.loop(210, .8, 0), snd.loop(620, .7, 0), snd.loop(1500, .8, 0)], n = snd.c.currentTime; sndT -= dt; beat -= dt; const q = pause || over ? 0 : 1;
    if (sndT <= 0) { sndT = .2; const l = legAt(d); snd.wind.gain.cancelScheduledValues(n); snd.wind.gain.setTargetAtTime(.04, n, .2); L[0].gain.setTargetAtTime(q * (.3 + .3 * full01), n, .3); L[1].gain.setTargetAtTime(q * .05, n, .3); L[2].gain.setTargetAtTime(0, n, .3); if (q && l === 0 && state === 'in' && !(crunch++ % 9)) { L[2].gain.setValueAtTime(.8, n); L[2].gain.setTargetAtTime(0, n + .04, .05); } }
    if (beat <= 0 && q) { beat = .7 + Math.random() * 2.2; const f = 110 + Math.random() * 90; snd.tone([[f, 0, .13, .2], [f * 1.35, .09, .12, .16], [f * 1.8, .17, .1, .1]]); }
  }
  // any other trip: a quiet hum plus little sounds of its own
  function hum(dt) {
    const Q = def.sound, L = snd.breath ||= Q.hum.map(f => snd.loop(f, .8, 0)), n = snd.c.currentTime, q = pause || over ? 0 : 1; sndT -= dt; beat -= dt;
    if (sndT <= 0) { sndT = .2; snd.wind.gain.cancelScheduledValues(n); snd.wind.gain.setTargetAtTime(.04, n, .2); L.forEach((g, i) => g.gain.setTargetAtTime(q * Q.level[i] * (.7 + .5 * full01), n, .3)); }
    if (beat <= 0 && q) { beat = Q.every[0] + Math.random() * Q.every[1]; snd.tone(Q.blip()); }
  }
  // breath, rushing air and a soft heartbeat
  function hear(dt, air, v) {
    if (!snd.on || !snd.wind || !begun) return; if (def.gut) return belly(dt); if (def.sound) return hum(dt);
    const air2 = snd.breath ||= [snd.loop(210, .8, 0), snd.loop(620, .7, 0), snd.loop(1500, .8, 0)], n = snd.c.currentTime; sndT -= dt; beat -= dt;
    if (sndT <= 0) { sndT = .1; const q = pause || over ? 0 : 1, a = Math.abs(air), thin = 1 - clamp(W.room(d) / 42, 0, 1), sac = state === 'job' ? .45 : 1; snd.wind.gain.cancelScheduledValues(n); snd.wind.gain.setTargetAtTime(.05, n, .2); air2[0].gain.setTargetAtTime(q * a * (state === 'out' ? .9 : .5) * sac, n, .25); air2[1].gain.setTargetAtTime(q * a * (.4 + .35 * thin) * sac * (air > 0 ? 1 : .6), n, .22); air2[2].gain.setTargetAtTime(q * (air > 0 ? a * (.1 + .35 * thin) * sac : .03) + q * Math.min(.25, v * .0018), n, .2); }
    if (beat <= 0 && !pause && !over) { beat = .92; const near = .1 + .2 * sm(420, 800, d); snd.tone([[92, 0, .15, near], [64, .02, .2, near], [78, .27, .13, near * .7]]); }
  }
  function step(dt) {
    t += dt; if (begun && intro < 1) intro = Math.min(1, intro + dt / 2.6);
    // one slow breath about every five seconds; on the way out the air flows out
    const ph = (t * TAU / 5) % TAU, air = state === 'out' ? -1 : state === 'in' ? .55 + .45 * Math.sin(ph) : Math.sin(ph);
    // how full the lungs are: filling on the way in, one breath after another at the air sac, emptying on the way out
    { const go = def.flow ? .5 - .5 * Math.cos(ph) : state === 'in' ? .12 + .68 * d / END + .2 * Math.sin(ph) * (d / END + .3) : state === 'job' ? .5 - .5 * Math.cos(ph) : .1 + .8 * (d - OUT) / (END - OUT); full01 += (clamp(go, 0, 1) - full01) * (calm ? 1 : Math.min(1, dt * 3)); }
    let v = 0;
    if (!pause && !calm && !over) { if (state === 'in') { const l = legs[legAt(d)]; v = l.speed * (.75 + .5 * Math.max(0, air)) * (.35 + .65 * intro) * (.08 + .92 * sm(0, 70, END - d)); d = Math.min(END, d + v * dt); if (END - d < .6) arrive(); } else if (state === 'out') { v = legs[leg].speed * intro * (.15 + .85 * sm(0, 160, d - OUT + 20)); if (on) { v = legs[leg].speed * intro * (.2 + .8 * sm(0, 60, W.endAt - d)); d = Math.min(W.endAt, d + v * dt); if (d >= W.endAt - .8) finish(); } else { d = Math.max(OUT, d - v * dt); if (d <= OUT + .5) finish(); } } }
    if (state === 'in') { const i = legAt(d); if (i !== leg) { leg = i; if (begun) keep(i); announce(legs[i].name, legs[i].text); } }
    if (!hold) { idle += dt; if (idle > 2.2) { yaw *= Math.pow(.25, dt); pitch *= Math.pow(.25, dt); } } else idle = 0;
    const bi = $('.bx-prog i', bar); if (bi) bi.style.width = clamp(prog() * 100, 0, 100) + '%';
    hear(dt, air, v);
    // steering
    const room = Math.max(0, Math.min(W.room(d), 60) - 11) * (state === 'job' ? .25 : 1), lx = clamp(yaw * 1.5, -1, 1) * dir, ly = clamp(pitch * 1.6, -1, 1); if (!pause && !calm) { stx += (lx * room * .75 - stx) * Math.min(1, dt * 1.5); sty += (ly * room * .65 - sty) * Math.min(1, dt * 1.5); }
    const r = W.room(d + 14 * dir), sway = calm || state === 'job' ? 0 : 1, rs = Math.min(r, 34), sx = Math.sin(t * .7) * rs * .08 * sway + stx, sy = Math.sin(t * .53) * rs * .06 * sway - rs * .03 + sty, sc = clamp(r / 26, .42, 1);
    W.at(d, sx, sy, V); ship.position.copy(V); W.at(d + 12 * dir, sx, sy, V2); ship.up.copy(W.up(d)); ship.lookAt(V.clone().multiplyScalar(2).sub(V2)); ship.rotateZ(Math.sin(t * .8) * .07 * sway); ship.scale.setScalar(.92 * sc);
    if (inside) { W.at(d + 2 * dir, sx * .8, sy * .8, pos); W.at(d + 34 * dir, sx * .3, sy * .3, tgt); } else { W.at(d - 21 * Math.max(.6, sc) * dir, sx * .4, Math.min(W.room(d - 24 * dir) * .42, 8), pos); W.at(d + 26 * dir, sx * .5, sy * .3, tgt); }
    cam.position.copy(pos); cam.up.copy(W.up(d)); cam.lookAt(tgt); { // lean into the turns, like a plane
      const a = W.at(d + 34 * dir, 0, 0, B1).sub(W.at(d, 0, 0, B2)).normalize(), b = W.at(d + 80 * dir, 0, 0, B3).sub(W.at(d + 46 * dir, 0, 0, B2)).normalize(), side = a.cross(b).dot(cam.up); bank += (clamp(side * .9, -.3, .3) * sway - bank) * (calm ? 1 : Math.min(1, dt * 1.6)); }
    if (sway) { const j = Math.min(1, v / 110) * .006; cam.rotateZ(Math.sin(t * .8) * .03 + bank + Math.sin(t * 31) * j); cam.position.addScaledVector(cam.up, Math.sin(t * 23) * j * 12); } cam.rotateY(inside ? yaw : yaw * .35); cam.rotateX(inside ? pitch : pitch * .35);
    const fv = (S.w < S.h ? 78 : inside ? 70 : 62) + (1 - intro) * 30 + (state === 'out' ? 10 * intro : state === 'in' ? 5 * Math.max(0, air) - 2 : 0); if (Math.abs(fv - cam.fov) > .05) { cam.fov = fv; cam.updateProjectionMatrix(); }
    if (inside) { const z = Math.tan(cam.fov * Math.PI / 360) / Math.tan(35 * Math.PI / 180); cab.group.scale.set(z, z, 1); cab.group.position.set(-yaw * .05, -pitch * .05, 0); cab.group.rotation.z = (-Math.sin(t * .8) * .02 - bank * .3) * sway; }
    // light
    const L = W.light(d, state); lamp.intensity = L.lamp; lamp.position.copy(W.at(d + 13 * dir, 0, Math.min(r, 34) * .3, V)); { const k = inside ? sm(.25, .9, Math.hypot(yaw, pitch)) : 0; if (k) { cam.getWorldDirection(B1); lamp.position.lerp(B2.copy(cam.position).addScaledVector(B1, Math.min(14, r * .4)), k); lamp.intensity *= 1 - .8 * k * sm(200, 1100, L.lamp); } } back.position.copy(W.at(d - 16 * dir, 0, Math.min(r, 34) * .4, V)); back.intensity = L.back; sun.intensity = L.sun; scene.fog.color.copy(L.fog); scene.fog.near = L.near; scene.fog.far = L.far; scene.background.copy(L.fog); cc.set(L.cab); cab.tint(cc, t); if (mist && !calm) mist.style.opacity = (state === 'out' ? (on ? .2 : .25 + .6 * intro * sm(0, 500, END - d)) : state === 'job' ? .12 + .3 * (1 - full01) : .14 + .16 * sm(300, 1500, d)).toFixed(2);
    // the map and the breathing line
    const [mx, my] = def.map.at(d / END); me.setAttribute('cx', mx.toFixed(1)); me.setAttribute('cy', my.toFixed(1)); if (!pause) { TR.push(28 - 22 * full01); TR.shift(); line.setAttribute('points', TR.map((y, n) => n * 2 + ',' + y.toFixed(0)).join(' ')); const w = def.flow ? def.flow(state, d) : air >= 0 ? 'Air going in' : 'Air going out'; if (airT.textContent !== w) airT.textContent = w; }
    W.update({ t, dt: pause ? 0 : dt, d, v: v * dir, dir, state, air, breath: full01, cam, calm });
  }
  const fit = () => { cam.aspect = S.w / S.h; cam.setViewOffset(S.w, S.h, 0, S.h * (S.w < 640 ? .13 : .11), S.w, S.h); cam.updateProjectionMatrix(); cab.build(S.w, S.h); S.dirty = true; }; fit(); const ro = new ResizeObserver(fit); ro.observe(cv);
  def.hud(cock, 0); buttons(); setView(inside); if (calm) { d = still(0); S.view = scene; S.viewCam = cam; step(0); } else { step(0); S.view = S.viewCam = null; }
  S.extra = (now, dt) => { if (calm) return; if (!begun) { if (!launch) S.dirty = true; return; } if (pause && !over) return; step(dt); S.dirty = true; }; S.dirty = true; if (!lite) S.renderer.compile(scene, cam);
  function jump(i, o = 40) { begin(true); intro = 1; if (i < jobLeg) { state = 'in'; dir = 1; d = calm ? still(i) : starts[i] + o; } else if (i === jobLeg) { d = END; arrive(); } step(.016); S.dirty = true; }
  if (calm && kept) jump(kept);
  return {
    pick() { }, setView, begin, next, aim, tap, finish, step, look: (y, p) => { yaw = y; pitch = p; idle = -9; }, hold: (v) => { pause = v; }, W, cam,
    jump,
    get d() { return d; }, set d(x) { d = x; step(0); S.dirty = true; }, get state() { return state; }, get sent() { return sent; }, get leg() { return leg; },
    leave() { gone = true; launch = 0; hush(); S.stop(); S.select(null); try { speechSynthesis.cancel(); } catch (e) { } if (full && document.fullscreenElement) document.exitFullscreen?.(); fade.remove(); clearTimeout(tagT); cv.removeEventListener('pointerdown', down); cv.removeEventListener('pointermove', move); cv.removeEventListener('pointerup', upp); document.removeEventListener('keydown', keys); if (snd.on && snd.wind) { snd.wind.gain.cancelScheduledValues(snd.c.currentTime); snd.wind.gain.setTargetAtTime(.22, snd.c.currentTime, .2); } ro.disconnect(); S.extra = null; S.view = S.viewCam = null; S.locked = false; cab.dispose(); scene.traverse(o => { o.geometry?.dispose(); o.material?.dispose?.(); }); }
  };
}
