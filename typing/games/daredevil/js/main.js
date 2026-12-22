// Daredevil — game shell: input, fixed-step loop, screens, HUD, saving, hints, practice, rewards.
import { Room, DT, SIM_VERSION } from './sim.js';
import { Renderer, drawAvatar } from './render.js';
import { Audio } from './audio.js';
import { Store, parseImport } from './save.js';
import { WORLDS, ALL_LEVELS, BONUS_LEVELS, findLevel, nextLevel, bonusFor, WORLD_PLAN } from './levels/index.js';
import { SKINS, EFFECTS, EFFECT_SLOTS, ACHIEVEMENTS, evaluate, available, needsText, summarize, reqMet, reqText, skinById } from './rewards.js';
import { initCreator, openLibrary, reopenEditor, editorBack, editorKey, closeCode, testFinished, creatorQA } from './creator.js';
import { ACTIONS, MAX_KEYS, cleanKeys, keyMap, bindKey, unbindKey, keyLabel, keysText, readPad, HC_PALETTE } from './controls.js';
import { challengeLevel, dailyFor, utcDay, addDays, recordDaily, liveStreak, SURVIVAL, SURVIVAL_ROOMS, survivalScore, speedCategories, packInput, encodeTrace, decodeTrace, replay, fmtClock, fmtDelta } from './modes.js';

const $ = s => document.querySelector(s);
const store = new Store();
const audio = new Audio();
const canvas = $('#view');
const R = new Renderer(canvas);
// what this build actually contains: achievements for anything else are shown as "arrives with ..."
const BUILT = { worlds: WORLDS.length, modes: new Set(['Speedrun', 'Daily Dare', 'Survival Challenge', 'Level Creator']) };
const PRACTICE_SPEED = 0.6;   // practice mode runs the whole room (you included) at 60% speed

// ---------------------------------------------------------------- input
const keys = { left: false, right: false, jump: false };
const touchKeys = { left: false, right: false, jump: false };
let KEYMAP = keyMap(cleanKeys(null));   // code -> action; rebuilt from the player's bindings in applySettings
const heldCodes = new Set();
const tapped = { left: false, right: false, jump: false };   // a press released before the next simulation step still counts for one step
function releaseAll() { tapped.left = tapped.right = tapped.jump = false; heldCodes.clear(); keys.left = keys.right = keys.jump = false; touchKeys.left = touchKeys.right = touchKeys.jump = false; document.querySelectorAll('.tpad .on').forEach(b => b.classList.remove('on')); }
function recomputeKeys() { keys.left = keys.right = keys.jump = false; for (const c of heldCodes) { const k = KEYMAP[c]; if (k in keys) keys[k] = true; } }
let qaFeed = null;   // QA only (?qa=1): feeds recorded inputs through the real loop, one per simulation frame
let pad = null, padPrev = {}, padRepeat = 0, padJumpLock = false;   // controller state, read once per animation frame
const input = () => (qaFeed ? qaFeed(state.room) : { left: keys.left || tapped.left || touchKeys.left || !!pad?.left, right: keys.right || tapped.right || touchKeys.right || !!pad?.right, jump: keys.jump || tapped.jump || touchKeys.jump || (!!pad?.jump && !padJumpLock) });

window.addEventListener('keydown', e => {
  audio.unlock();
  if (state.listening) { e.preventDefault(); if (!e.repeat) captureKey(e); return; }
  if (state.mode === 'editor' && editorKey(e)) return;
  if (state.mode === 'play') {
    const act = KEYMAP[e.code];
    if (act in keys) { e.preventDefault(); if (!e.repeat) tapped[act] = true; heldCodes.add(e.code); recomputeKeys(); return; }
    if (act === 'restart') { e.preventDefault(); if (!e.repeat) restart(true); return; }
    if (e.code === 'Escape' || act === 'pause') { e.preventDefault(); pause(); return; }
    if (act === 'hint') { e.preventDefault(); showHint(); return; }
  } else {
    if (e.target?.tagName === 'TEXTAREA') return;
    if (e.code === 'Escape') { e.preventDefault(); back(); return; }
    if (state.mode === 'clear' && (e.code === 'Enter' || e.code === 'Space') && !e.repeat) { e.preventDefault(); goNext(); return; }
    if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(e.code) && document.activeElement?.tagName !== 'INPUT') e.preventDefault();
    if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.code)) moveFocus(e.code);
  }
});
window.addEventListener('keyup', e => { if (heldCodes.delete(e.code)) recomputeKeys(); });
window.addEventListener('blur', releaseAll);
document.addEventListener('visibilitychange', () => {
  releaseAll();
  if (document.hidden) { if (state.mode === 'play') pause(); audio.suspend(); store.save(); } else audio.resume();
});

// touch buttons: each pointer tracked separately, cancellation releases
const pointerKey = new Map();
document.querySelectorAll('.tpad button').forEach(b => {
  const k = b.dataset.k;
  b.addEventListener('pointerdown', e => {
    e.preventDefault(); pointerKey.set(e.pointerId, k); touchKeys[k] = true; tapped[k] = true; b.classList.add('on');
    try { b.setPointerCapture(e.pointerId); } catch (_) { /* capture is optional; up/cancel still release */ }
    audio.unlock();
  });
  const up = e => { if (pointerKey.get(e.pointerId) !== k) return; pointerKey.delete(e.pointerId); if (![...pointerKey.values()].includes(k)) { touchKeys[k] = false; b.classList.remove('on'); } };
  b.addEventListener('pointerup', up); b.addEventListener('pointercancel', up); b.addEventListener('lostpointercapture', up);
});
function moveFocus(code) {
  const scr = document.querySelector('.screen.show'); if (!scr) return;
  const items = [...scr.querySelectorAll('button:not([hidden]), a.btn, input, select')].filter(el => el.offsetParent !== null);
  if (!items.length) return;
  let i = items.indexOf(document.activeElement);
  const d = code === 'ArrowDown' || code === 'ArrowRight' ? 1 : -1;
  i = i < 0 ? 0 : (i + d + items.length) % items.length; items[i].focus();
}

// ---------------------------------------------------------------- state
const state = { mode: 'title', room: null, level: null, attempt: 1, runTime: 0, acc: 0, last: 0, prevScreen: 'title', worldTab: 1, deathsHere: 0, hintLevel: 0, msgI: 0, practice: false, cosTab: 'skin', achTab: 'all', run: null, modeKey: null, speedTab: 'level' };
const QUIPS = ['The floor changed its mind.', 'Excellent confidence. Questionable timing.', 'That looked safe.', 'Well, now you know.', 'Almost counts in spirit.', 'The room is having a day.', 'Bold. Very bold.', 'Noted for next time.'];

function palette() { if (R.settings.contrast) return HC_PALETTE; return (state.level ? WORLDS[(state.level.world || 1) - 1] || WORLDS[0] : WORLDS[0]).palette; }
const isCleared = r => r && (r.clear === 'normal' || r.clear === 'assisted');

// ---------------------------------------------------------------- rewards
function applyCosmetics() {
  const c = store.data.cosmetics;
  R.skin = skinById(c.skin); R.cos = { trail: c.trail, respawn: c.respawn, land: c.land, victory: c.victory };
}
function ownedIds() {
  const s = summarize(store.data, ALL_LEVELS, BONUS_LEVELS);
  return new Set([...SKINS.filter(k => reqMet(k.req, s, store.data)).map(k => k.id), ...EFFECTS.filter(e => reqMet(e.req, s, store.data)).map(e => e.id)]);
}
function checkAch() {
  const before = ownedIds();
  const fresh = evaluate(store.data, ALL_LEVELS, BONUS_LEVELS, BUILT);
  if (!fresh.length) return;
  store.save();
  for (const a of fresh) toast('Achievement: ' + a.name, 'ach');
  audio.play('achieve');
  const after = ownedIds(); const gained = [...after].filter(id => !before.has(id));
  if (gained.length) toast(gained.length === 1 ? `New cosmetic: ${(SKINS.find(k => k.id === gained[0]) || EFFECTS.find(e => e.id === gained[0])).name}` : `${gained.length} new cosmetics unlocked`, 'ach');
}

// ---------------------------------------------------------------- screens
function show(id) {
  document.querySelectorAll('.screen').forEach(s => s.classList.toggle('show', s.id === 's-' + id));
  const playing = id === null;
  $('#hud').hidden = !(playing || id === 'pause' || id === 'clear');
  updateTouch(playing);
  if (!playing) { const f = document.querySelector('#s-' + id + ' .btn.primary, #s-' + id + ' button, #s-' + id + ' a'); f && setTimeout(() => f.focus({ preventScroll: true }), 30); }
  if (id !== 'cosmetics') stopPreview();
}
function updateTouch(playing) {
  const t = store.data.settings.touch;
  const coarse = matchMedia('(pointer: coarse)').matches;
  $('#touch').hidden = !playing || t === 'off' || (t === 'auto' && !coarse);
}
function back() {
  if (state.mode === 'pause') return resume();
  if (state.mode === 'settings') return closeSettings();
  if (state.mode === 'keys') return openSettings(state.settingsFrom || 'title');
  if (state.mode === 'savecode') return openSettings(state.settingsFrom || 'title');
  if (state.mode === 'confirm') return show(state.prevScreen), (state.mode = state.prevScreen);
  if (state.mode === 'finish') return finishDone();
  if (state.mode === 'mode') return openModes();
  if (state.mode === 'editor') return editorBack();
  if (state.mode === 'edcode') return closeCode();
  if (state.mode === 'results') return $('#rs-buttons button:last-child')?.click();
  if (state.mode !== 'title') goTitle();
}
function goTitle() { state.mode = 'title'; state.room = null; state.run = null; R.ghost = null; state.practice = false; show('title'); audio.stopMusic(); }

document.querySelectorAll('[data-go]').forEach(b => b.addEventListener('click', () => { audio.unlock(); audio.play('click'); route(b.dataset.go); }));
function route(where) {
  if (where === 'title') return goTitle();
  if (where === 'play') return startLevel(store.data.current && findLevel(store.data.current) ? store.data.current : 'w1-01');
  if (where === 'worlds') { state.mode = 'worlds'; renderWorlds(); return show('worlds'); }
  if (where === 'settings') return openSettings('title');
  if (where === 'cosmetics') return openCosmetics();
  if (where === 'achievements') return openAchievements();
  if (where === 'modes') return openModes();
  if (where === 'creator') return openLibrary();
  return openInfo(where);
}

// honest status screens for systems that are not built yet
const INFO = {
};
function openInfo(key) {
  const d = INFO[key]; if (!d) return;
  state.mode = 'info'; $('#info-title').textContent = d.title;
  const ul = document.createElement('ul'); ul.className = 'status-list';
  for (const [name, status, ok] of d.items) {
    const li = document.createElement('li'); const b = document.createElement('b'); b.textContent = name;
    const s = document.createElement('span'); s.className = 'tag' + (ok ? ' ok' : ''); s.textContent = status; li.append(b, s); ul.append(li);
  }
  const p = document.createElement('p'); p.className = 'note'; p.textContent = 'Every trap repeats exactly. If it got you once, you know where it is.';
  $('#info-body').replaceChildren(ul, p); show('info');
}
const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };

function renderWorlds() {
  const tabs = $('#world-tabs'); tabs.replaceChildren();
  WORLD_PLAN.forEach((w, i) => {
    const b = el('button', null, `${i + 1} · ${w.name}`); b.role = 'tab';
    b.setAttribute('aria-selected', String(state.worldTab === i + 1)); if (!WORLDS[i]) b.classList.add('locked');
    b.onclick = () => { state.worldTab = i + 1; renderWorlds(); }; tabs.append(b);
  });
  const grid = $('#level-grid'); grid.replaceChildren();
  document.querySelector('.bonus-row')?.remove();
  const W = WORLDS[state.worldTab - 1];
  if (!W) { $('#world-note').textContent = `World ${state.worldTab} is in development. Its rooms are not built yet.`; return; }
  let prevDone = true;
  W.levels.forEach(L => {
    const s = store.data.levels[L.id]; const open = prevDone || (s && s.clear);
    const b = el('button', 'lv' + (L.finale ? ' finale' : '')); b.append(el('span', null, String(L.num + (L.world - 1) * 20)));
    const sm = el('small');
    if (!open) { b.classList.add('locked'); sm.textContent = 'Locked'; b.setAttribute('aria-disabled', 'true'); }
    else if (s?.clear === 'skipped') { b.classList.add('skipped'); sm.textContent = 'Skipped'; }
    else if (s?.clear === 'assisted') { b.classList.add('assisted'); sm.textContent = 'Assisted'; }
    else if (s?.clear) { b.classList.add('clear'); if (s.flawless) b.classList.add('mastery'); sm.textContent = s.best != null ? s.best.toFixed(2) + 's' : 'Clear'; }
    else sm.textContent = s?.seen ? 'Seen' : 'New';
    const state2 = !open ? 'locked' : s?.clear === 'skipped' ? 'skipped' : s?.clear === 'assisted' ? 'cleared with practice' : s?.clear ? (s.flawless ? 'cleared without failing' : 'cleared') : s?.seen ? 'seen' : 'new';
    b.append(sm); b.title = L.name; b.setAttribute('aria-label', `Room ${L.num}: ${L.name}, ${state2}`);
    if (open) b.onclick = () => { audio.play('click'); startLevel(L.id); };
    grid.append(b);
    prevDone = !!(s && s.clear);
  });
  // secret bonus cards: hidden until found, tracked apart from the 20 campaign rooms
  const row = el('div', 'bonus-row'); row.append(el('span', 'lbl', 'Secret rooms'));
  for (const B of bonusFor(W.id)) {
    const found = store.data.found[B.id], s = store.data.levels[B.id];
    const b = el('button', 'lv bonus' + (found ? '' : ' hidden'));
    if (!found) { b.append(el('span', null, '?'), el('small', null, 'Not found')); b.setAttribute('aria-label', `Secret room ${B.num}: not found yet. It is hidden in one of this world's rooms.`); b.title = 'Hidden behind a dashed hatch somewhere in this world.'; b.onclick = () => toast('Look for a dashed hatch in this world.'); }
    else {
      b.append(el('span', null, B.num), el('small', null, isCleared(s) ? (s.best != null ? s.best.toFixed(2) + 's' : 'Clear') : B.name));
      if (isCleared(s)) b.classList.add(s.clear === 'assisted' ? 'assisted' : 'clear');
      b.title = B.name; b.setAttribute('aria-label', `Secret room ${B.num}: ${B.name}${isCleared(s) ? ', cleared' : ''}`);
      b.onclick = () => { audio.play('click'); startLevel(B.id); };
    }
    row.append(b);
  }
  grid.after(row);
  const done = W.levels.filter(l => isCleared(store.data.levels[l.id])).length;
  const foundN = bonusFor(W.id).filter(b => store.data.found[b.id]).length;
  $('#world-note').textContent = `${W.name} — ${done} of ${W.levels.length} cleared · ${foundN} of 2 secret rooms found. Clear a room to unlock the next.`;
}

// ---------------------------------------------------------------- settings
function openSettings(from) {
  state.prevScreen = from; state.settingsFrom = from; state.mode = 'settings';
  const s = store.data.settings;
  $('#set-sfx').value = s.sfx; $('#set-music').value = s.music; $('#set-muted').checked = s.muted; $('#set-reduce').checked = s.reduceMotion;
  $('#set-shake').checked = s.shake; $('#set-particles').checked = s.particles; $('#set-humor').checked = s.humor; $('#set-hints').checked = s.hints; $('#set-touch').value = s.touch; $('#set-fx').checked = s.cosmeticsFx;
  $('#set-contrast').value = s.contrast; $('#set-tsize').value = s.touchSize; $('#set-tswap').checked = s.touchSwap; padNote(); fsLabel();
  show('settings');
}
function closeSettings() { if (state.settingsFrom === 'pause') { state.mode = 'pause'; show('pause'); } else goTitle(); }
$('#settings-back').onclick = closeSettings;
function applySettings() {
  const s = store.data.settings;
  audio.sfxVol = s.sfx; audio.musicVol = s.music; audio.muted = s.muted; audio.apply();
  R.settings.reduceMotion = s.reduceMotion; R.settings.shake = s.shake; R.settings.particles = s.particles; R.settings.cosmeticsFx = s.cosmeticsFx;
  document.body.classList.toggle('reduce-motion', s.reduceMotion);
  const hc = s.contrast === 'on' || (s.contrast === 'auto' && matchMedia('(prefers-contrast: more), (forced-colors: active)').matches);
  document.body.classList.toggle('hc', hc); R.settings.contrast = hc;
  const t = $('#touch'); t.classList.remove('ts-s', 'ts-m', 'ts-l'); t.classList.add('ts-' + s.touchSize); t.classList.toggle('swap', !!s.touchSwap);
  s.keys = cleanKeys(s.keys); KEYMAP = keyMap(s.keys); heldCodes.clear(); recomputeKeys();
  const rk = s.keys.restart.length ? ` (${keysText(s.keys, 'restart', ' or ')})` : '', hk = s.keys.hint[0];
  $('#hud-restart').setAttribute('aria-label', `Restart room${rk}`); $('#hud-restart').title = `Restart${rk}`;
  const pk = ['Esc', ...s.keys.pause.map(keyLabel)].join(' or '); $('#hud-pause').setAttribute('aria-label', `Pause (${pk})`); $('#hud-pause').title = `Pause (${pk})`;
  const kb = $('#hud-hint kbd'); kb.textContent = hk ? keyLabel(hk) : ''; kb.hidden = !hk;
}
for (const q of ['(prefers-contrast: more)', '(forced-colors: active)']) { try { matchMedia(q).addEventListener('change', applySettings); } catch (_) { /* old browsers: the setting still works by hand */ } }

// ---- keyboard controls screen: pick a slot, press the new key (Esc cancels, Delete/Backspace removes)
const actionName = a => ACTIONS.find(x => x[0] === a)[1];
function openKeys() { state.listening = null; state.mode = 'keys'; $('#keys-msg').textContent = ''; renderKeys(); show('keys'); }
function renderKeys(focusId) {
  const k = store.data.settings.keys, t = $('#keys-table'); t.replaceChildren();
  for (const [a, label] of ACTIONS) {
    const tr = document.createElement('tr'), th = document.createElement('th'), td = document.createElement('td');
    th.scope = 'row'; th.textContent = label; tr.append(th, td);
    const slot = (i, text, add) => {
      const b = document.createElement('button'); b.className = 'btn small keycap' + (add ? ' ghost' : ''); b.id = `kb-${a}-${i}`; b.textContent = text;
      b.setAttribute('aria-label', add ? `Add a key for ${label}` : `${label}: ${text}. Press to change or remove`);
      b.onclick = () => listen(a, i, b); td.append(b);
    };
    k[a].forEach((c, i) => slot(i, keyLabel(c), false));
    if (k[a].length < MAX_KEYS) slot(k[a].length, '+ Add', true);
    if (a === 'pause') { const n = document.createElement('span'); n.className = 'note'; n.textContent = '+ Esc (always)'; td.append(n); }
    t.append(tr);
  }
  if (focusId) document.getElementById(focusId)?.focus();
}
function listen(a, i, b) {
  document.querySelectorAll('.keycap.listening').forEach(x => x.classList.remove('listening'));
  state.listening = { a, i }; b.textContent = 'Press a key…'; b.classList.add('listening');
  const has = i < store.data.settings.keys[a].length;
  $('#keys-msg').textContent = `Press the new key for ${actionName(a)}. Esc cancels${has ? '; Delete or Backspace removes this key' : ''}.`;
}
function captureKey(e) {
  const { a, i } = state.listening; state.listening = null;
  const s = store.data.settings, msg = $('#keys-msg');
  if (e.code === 'Escape') msg.textContent = 'Cancelled. Nothing changed.';
  else if ((e.code === 'Delete' || e.code === 'Backspace') && i < s.keys[a].length) {
    const k = unbindKey(s.keys, a, i);
    if (k) { s.keys = k; msg.textContent = `Removed. ${actionName(a)}: ${keysText(k, a)}.`; } else msg.textContent = `${actionName(a)} needs at least one key.`;
  } else {
    const r = bindKey(s.keys, a, i, e.code);
    if (!r) msg.textContent = `${keyLabel(e.code)} can't be used: Esc and Tab are kept for pausing and moving between buttons.`;
    else if (r.refused) msg.textContent = `${keyLabel(e.code)} is the only key for ${actionName(r.refused)}. Give that another key first.`;
    else { s.keys = r.keys; msg.textContent = `${actionName(a)}: ${keysText(r.keys, a)}.` + (r.movedFrom ? ` (${keyLabel(e.code)} was taken from ${actionName(r.movedFrom)}.)` : ''); }
  }
  applySettings(); store.save(); renderKeys(`kb-${a}-${Math.min(i, s.keys[a].length)}`);
}
$('#set-keys').onclick = openKeys;
$('#keys-back').onclick = () => openSettings(state.settingsFrom || 'title');
$('#keys-reset').onclick = () => { store.data.settings.keys = cleanKeys(null); applySettings(); store.save(); renderKeys('keys-reset'); $('#keys-msg').textContent = 'Back to the default keys.'; };

// ---- controller: read once per frame; menus get D-pad/stick focus moves, A to press, B to go back
function padNote() { $('#set-pad').textContent = pad ? 'Controller connected: A or X jumps, Start pauses, Select restarts, Y shows a hint, B goes back.' : 'No controller detected. Connect one and press any button.'; }
function pollPad(dt) {
  const was = !!pad; pad = readPad();
  if (!pad) { padPrev = {}; if (was) { padNote(); toast('Controller disconnected'); if (state.mode === 'play') pause(); } return; }
  if (!was) { padNote(); toast('Controller connected'); }
  if (!pad.jump) padJumpLock = false;
  const edge = k => pad[k] && !padPrev[k];
  if (state.listening) { padPrev = pad; return; }
  if (state.mode === 'play') {
    if (edge('start')) pause(); else if (edge('select')) restart(true); else if (edge('y')) showHint();
  } else if (state.mode === 'editor') {
    if (edge('b')) back();
  } else {
    const dir = p => (p.up ? 'ArrowUp' : p.down ? 'ArrowDown' : p.left ? 'ArrowLeft' : p.right ? 'ArrowRight' : null);
    const d = dir(pad);
    if (d) { if (d !== dir(padPrev)) { moveFocus(d); padRepeat = 0.4; } else if ((padRepeat -= dt) <= 0) { moveFocus(d); padRepeat = 0.15; } }
    if (edge('a')) { const a = document.activeElement; if (a && a.closest('.screen.show')) { audio.unlock(); padJumpLock = true; a.click(); } }
    else if (edge('b')) back();
    else if (edge('start') && state.mode === 'pause') resume();
  }
  padPrev = pad;
}

// ---- full screen (hidden where the browser does not offer it, e.g. iPhone)
const fsOK = !!(document.fullscreenEnabled || document.webkitFullscreenEnabled);
const fsOn = () => !!(document.fullscreenElement || document.webkitFullscreenElement);
function toggleFull() {
  try {
    const p = fsOn() ? (document.exitFullscreen || document.webkitExitFullscreen).call(document) : (document.documentElement.requestFullscreen || document.documentElement.webkitRequestFullscreen).call(document.documentElement);
    p && p.catch && p.catch(() => toast('Full screen is not available here.'));
  } catch (_) { toast('Full screen is not available here.'); }
}
function fsLabel() { for (const b of [$('#set-full'), $('#p-full')]) { b.hidden = !fsOK; b.textContent = fsOn() ? 'Exit full screen' : 'Full screen'; } }
$('#set-full').onclick = toggleFull; $('#p-full').onclick = toggleFull;
for (const ev of ['fullscreenchange', 'webkitfullscreenchange']) document.addEventListener(ev, () => { fsLabel(); fit(); });
for (const [id, key, kind] of [['#set-sfx', 'sfx', 'num'], ['#set-music', 'music', 'num'], ['#set-muted', 'muted', 'bool'], ['#set-reduce', 'reduceMotion', 'bool'], ['#set-shake', 'shake', 'bool'], ['#set-particles', 'particles', 'bool'], ['#set-humor', 'humor', 'bool'], ['#set-hints', 'hints', 'bool'], ['#set-touch', 'touch', 'str'], ['#set-fx', 'cosmeticsFx', 'bool'], ['#set-contrast', 'contrast', 'str'], ['#set-tsize', 'touchSize', 'str'], ['#set-tswap', 'touchSwap', 'bool']]) {
  $(id).addEventListener('input', e => { const t = e.target; store.data.settings[key] = kind === 'num' ? +t.value : kind === 'bool' ? t.checked : t.value; applySettings(); store.save(); });
}
$('#set-reset').onclick = () => confirmBox('Erase all progress?', 'This removes cleared rooms, times, secrets, achievements, cosmetics and settings saved on this device. It cannot be undone.', () => { store.reset(); applySettings(); applyCosmetics(); goTitle(); });
function confirmBox(title, body, yes, no) {
  const from = state.mode; state.prevScreen = from; state.mode = 'confirm';
  $('#cf-title').textContent = title; $('#cf-body').textContent = body; show('confirm');
  $('#cf-yes').onclick = () => { yes(); };
  $('#cf-no').onclick = () => { state.mode = from; show(from); no && no(); };
}

// save export / import: plain text the player copies themselves; nothing leaves the device otherwise
function openSaveCode(kind) {
  state.mode = 'savecode'; const t = $('#sc-text'); $('#sc-msg').textContent = '';
  if (kind === 'export') {
    $('#sc-title').textContent = 'Export save'; $('#sc-note').textContent = 'This code holds your progress on this device. Keep it somewhere safe, or paste it into Import on another browser.';
    t.value = store.exportCode(); t.readOnly = true; $('#sc-go').textContent = 'Copy';
    $('#sc-go').onclick = async () => { t.select(); try { await navigator.clipboard.writeText(t.value); $('#sc-msg').textContent = 'Copied.'; } catch (_) { $('#sc-msg').textContent = 'Select the text and copy it yourself (Ctrl/Cmd + C).'; } };
  } else {
    $('#sc-title').textContent = 'Import save'; $('#sc-note').textContent = 'Paste a Daredevil save code. Your current progress on this device will be replaced.';
    t.value = ''; t.readOnly = false; $('#sc-go').textContent = 'Import';
    $('#sc-go').onclick = () => {
      const r = parseImport(t.value); if (r.error) { $('#sc-msg').textContent = r.error; return; }
      confirmBox('Replace your progress?', 'The imported save replaces everything saved on this device. This cannot be undone.', () => { store.replace(r.save); applySettings(); applyCosmetics(); checkAch(); goTitle(); toast('Save imported.'); });
    };
  }
  show('savecode'); setTimeout(() => t.focus(), 40);
}
$('#set-export').onclick = () => openSaveCode('export');
$('#set-import').onclick = () => openSaveCode('import');
$('#sc-close').onclick = () => openSettings(state.settingsFrom || 'title');

// ---------------------------------------------------------------- cosmetics
let prev = null;
function openCosmetics() { state.mode = 'cosmetics'; renderCosmetics(); show('cosmetics'); startPreview(); }
function renderCosmetics() {
  const own = ownedIds(), c = store.data.cosmetics, pal = WORLDS[0].palette;
  const total = SKINS.length + EFFECTS.length;
  $('#cos-count').textContent = `${own.size} of ${total} unlocked · ${SKINS.filter(k => own.has(k.id)).length} of ${SKINS.length} skins · ${EFFECTS.filter(e => own.has(e.id)).length} of ${EFFECTS.length} effects`;
  const tabs = $('#cos-tabs'); tabs.replaceChildren();
  for (const [id, name] of [['skin', 'Skins'], ...EFFECT_SLOTS]) {
    const b = el('button', null, name); b.role = 'tab'; b.setAttribute('aria-selected', String(state.cosTab === id));
    b.onclick = () => { state.cosTab = id; renderCosmetics(); }; tabs.append(b);
  }
  const grid = $('#cos-grid'); grid.replaceChildren();
  const items = state.cosTab === 'skin' ? SKINS : [{ id: 'none', name: 'None', req: { free: true } }, ...EFFECTS.filter(e => e.slot === state.cosTab)];
  const equipped = state.cosTab === 'skin' ? c.skin : c[state.cosTab];
  for (const it of items) {
    const has = it.id === 'none' || own.has(it.id);
    const b = el('button', 'cos' + (has ? '' : ' locked') + (it.id === equipped ? ' on' : ''));
    const cv = document.createElement('canvas'); cv.width = 96; cv.height = 96; b.append(cv, el('span', null, it.name));
    const g = cv.getContext('2d'); g.setTransform(3, 0, 0, 3, 48, 84);
    if (state.cosTab === 'skin') drawAvatar(g, it.id === 'classic' ? null : it, pal, { sq: 1 });
    else { drawAvatar(g, skinById(c.skin).id === 'classic' ? null : skinById(c.skin), pal, { sq: 1 }); effectIcon(g, it, pal); }
    b.setAttribute('aria-label', `${it.name}${has ? (it.id === equipped ? ', equipped' : '') : ', locked: ' + reqText(it.req)}`);
    b.onclick = () => {
      $('#cos-sel').textContent = it.name; $('#cos-req').textContent = has ? (it.id === equipped ? 'Equipped.' : 'Unlocked.') : 'To unlock: ' + reqText(it.req) + '.';
      prev.focus = it;
      if (!has) { audio.play('bad'); return; }
      audio.play('click');
      if (state.cosTab === 'skin') { if (c.skin !== it.id) { c.skin = it.id; store.bump('skinChanges'); } }
      else { c[state.cosTab] = it.id; if (it.id !== 'none') store.bump('effectEquips'); }
      store.save(); applyCosmetics(); checkAch(); renderCosmetics(); prev.focus = it;
    };
    grid.append(b);
  }
  const eq = items.find(i => i.id === equipped); $('#cos-sel').textContent = eq ? eq.name : 'None';
}
function effectIcon(g, it, pal) {
  if (it.id === 'none') return;
  g.fillStyle = pal.band; g.strokeStyle = pal.band; g.lineWidth = 1.2;
  if (it.slot === 'trail') for (let i = 1; i <= 3; i++) { g.globalAlpha = 1 - i * 0.25; g.fillRect(-9 - i * 5, -14, 3, 3); }
  else if (it.slot === 'respawn') { g.beginPath(); g.arc(0, -12, 14, 0, 7); g.stroke(); }
  else if (it.slot === 'land') { g.beginPath(); g.ellipse(0, 0, 12, 2.5, 0, 0, 7); g.stroke(); }
  else for (let i = 0; i < 6; i++) { const a = i * Math.PI / 3; g.fillRect(Math.cos(a) * 12 - 1, -30 + Math.sin(a) * 6 - 1, 2.5, 2.5); }
  g.globalAlpha = 1;
}
// live preview: the equipped skin jogging back and forth, playing the effect you are looking at
function startPreview() {
  const cv = $('#cos-preview'); const pr = new Renderer(cv); pr.settings = R.settings; pr.cos = { ...R.cos };
  prev = { pr, t: 0, last: performance.now(), raf: 0, focus: null, x: 30, dir: 1, cycle: 0 };
  const tick = now => {
    if (state.mode !== 'cosmetics') return;
    prev.raf = requestAnimationFrame(tick);
    const dt = Math.min(0.05, (now - prev.last) / 1000); prev.last = now; prev.t += dt;
    const g = pr.g, c = store.data.cosmetics, pal = WORLDS[0].palette, skin = skinById(c.skin), sc = cv.width / 96;
    const f = prev.focus, slot = f?.slot || state.cosTab;
    pr.cos = { ...R.cos }; if (f && f.slot && ownedIds().has(f.id)) pr.cos[f.slot] = f.id;
    const look = state.cosTab === 'skin' && f && !f.slot ? f : skin;
    g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = pal.bg; g.fillRect(0, 0, cv.width, cv.height);
    g.setTransform(sc, 0, 0, sc, 0, 0); g.fillStyle = pal.terrain; g.fillRect(0, 52, 96, 12);
    prev.x += prev.dir * dt * 26; if (prev.x > 70 || prev.x < 26) prev.dir *= -1;
    const fake = { player: { x: prev.x - 9, y: 28, px: prev.x - 9, py: 28 } };
    prev.cycle += dt;
    if (prev.cycle > 1.4) { prev.cycle = 0; if (slot === 'respawn') pr.spawned(fake, pal, look.id === 'classic' ? null : look); else if (slot === 'land') pr.landFx(fake, pal, look.id === 'classic' ? null : look); else if (slot === 'victory') pr.winFx(prev.x, 40, pal, look.id === 'classic' ? null : look); }
    pr.trail(prev.x, 42, dt, pal, look.id === 'classic' ? null : look, true);
    g.save(); g.translate(prev.x, 52); if (prev.dir < 0) g.scale(-1, 1);
    drawAvatar(g, look.id === 'classic' ? null : look, pal, { sq: 1, step: Math.sin(prev.t * 12) * 3 }); g.restore();
    for (let i = pr.parts.length - 1; i >= 0; i--) {
      const q = pr.parts[i]; q.t += dt; if (q.t >= q.life) { pr.parts.splice(i, 1); continue; }
      q.vy += (q.grav ?? 900) * dt; q.x += q.vx * dt * 0.4; q.y += q.vy * dt * 0.4; q.rot += dt * 8;
      const k = 1 - q.t / q.life; g.globalAlpha = q.kind === 'dust' ? k * 0.6 : Math.min(1, k * 1.5); g.fillStyle = q.color; g.strokeStyle = q.color; g.lineWidth = 1; pr.part(g, q, k);
    }
    g.globalAlpha = 1;
  };
  prev.raf = requestAnimationFrame(tick);
}
function stopPreview() { if (prev) { cancelAnimationFrame(prev.raf); } }

// ---------------------------------------------------------------- achievements and stats
function openAchievements() { state.mode = 'achievements'; renderAchievements(); show('achievements'); }
const fmtTime = s => { s = Math.round(s); const h = Math.floor(s / 3600), m = Math.floor(s / 60) % 60, x = s % 60; return h ? `${h}h ${m}m` : m ? `${m}m ${x}s` : `${x}s`; };
function renderAchievements() {
  const tabs = $('#ach-tabs'); tabs.replaceChildren();
  const cats = ['all', ...new Set(ACHIEVEMENTS.map(a => a.cat)), 'stats'];
  for (const c of cats) { const b = el('button', null, c === 'all' ? 'All' : c === 'stats' ? 'Stats' : c); b.role = 'tab'; b.setAttribute('aria-selected', String(state.achTab === c)); b.onclick = () => { state.achTab = c; renderAchievements(); }; tabs.append(b); }
  const body = $('#ach-body'); body.replaceChildren();
  const d = store.data, s = summarize(d, ALL_LEVELS, BONUS_LEVELS);
  if (state.achTab === 'stats') return renderStats(body, s);
  const avail = ACHIEVEMENTS.filter(a => available(a, BUILT)), got = ACHIEVEMENTS.filter(a => d.ach[a.id]);
  body.append(el('p', 'ach-sum', `${got.length} of ${ACHIEVEMENTS.length} earned.` + (avail.length < ACHIEVEMENTS.length ? ` ${avail.length} can be earned in this build.` : '')));
  const ul = el('ul', 'ach-list');
  s.skinsOwned = SKINS.filter(k => reqMet(k.req, s, d)).length; s.cosmeticsOwned = s.skinsOwned + EFFECTS.filter(e => reqMet(e.req, s, d)).length;
  for (const a of ACHIEVEMENTS.filter(a => state.achTab === 'all' || a.cat === state.achTab)) {
    const has = !!d.ach[a.id], ok = available(a, BUILT);
    const li = el('li', 'ach' + (has ? ' got' : '') + (ok ? '' : ' na')); const txt = el('div');
    txt.append(el('b', null, a.name), el('p', null, a.desc));
    if (has) txt.append(el('small', null, 'Earned ' + new Date(d.ach[a.id]).toLocaleDateString()));
    else if (!ok) txt.append(el('small', null, needsText(a)));
    else if (a.prog) { const [cur, max] = a.prog(s); const bar = el('div', 'bar'); const i = el('i'); i.style.width = Math.min(100, (cur / max) * 100) + '%'; bar.append(i); bar.setAttribute('role', 'progressbar'); bar.setAttribute('aria-valuenow', String(Math.min(cur, max))); bar.setAttribute('aria-valuemax', String(max)); txt.append(bar, el('small', null, `${Math.min(cur, max)} / ${max}`)); }
    li.append(el('span', 'badge'), txt); ul.append(li);
  }
  body.append(ul);
}
function renderStats(body, s) {
  const d = store.data, mains = ALL_LEVELS.map(l => d.levels[l.id]).filter(Boolean);
  const own = ownedIds();
  const items = [
    ['Rooms cleared', `${s.clears} / ${ALL_LEVELS.length}`], ['Without help', String(s.normalClears)], ['With practice', String(mains.filter(r => r.clear === 'assisted').length)], ['Skipped', String(mains.filter(r => r.clear === 'skipped').length)],
    ['Secret rooms found', `${s.found} / ${BONUS_LEVELS.length}`], ['Secret rooms cleared', String(s.bonusClears)], ['First-try clears', String(s.firstTries)], ['No-fail clears', String(Object.keys(s.flawless).length)],
    ['Attempts', String(Object.values(d.levels).reduce((n, r) => n + (r.attempts || 0), 0))], ['Failures', String(d.stats.deaths)], ['Restarts', String(d.stats.restarts)], ['Time played', fmtTime(d.stats.playTime)],
    ['Achievements', `${Object.keys(d.ach).length} / ${ACHIEVEMENTS.length}`], ['Cosmetics', `${own.size} / ${SKINS.length + EFFECTS.length}`],
  ];
  for (const W of WORLDS) { const recs = W.levels.map(l => d.levels[l.id]); const all = recs.every(r => r?.best != null && r.clear === 'normal'); items.push([`World ${W.id} best total`, all ? recs.reduce((n, r) => n + r.best, 0).toFixed(1) + 's' : '—']); }
  const dl = el('dl', 'stat-grid'); for (const [k, v] of items) { const x = el('div'); x.append(el('dt', null, k), el('dd', null, v)); dl.append(x); }
  body.append(dl, el('p', 'note', 'Stats stay on this device. "With practice" clears used slow motion; skipped rooms stay incomplete until cleared.'));
  if (d.seenFinish) { const b = el('button', 'btn small', 'Watch the ending again'); b.onclick = showFinish; body.append(b); }
}

// ---------------------------------------------------------------- play
function startLevel(id, keepAttempts = false) {
  const L = findLevel(id); if (!L) return;
  state.run = null; R.ghost = null;
  if (!keepAttempts || state.level?.id !== id) state.practice = false;
  state.level = L; state.room = new Room(L); state.mode = 'play'; state.acc = 0; state.runTime = 0;
  const rec = store.level(id); rec.seen = true; rec.attempts++; if (!L.bonus) store.data.current = id; store.save();
  state.attempt = keepAttempts ? state.attempt + 1 : 1; if (!keepAttempts) { state.deathsHere = 0; state.hintLevel = 0; }
  R.parts.length = 0; R.camX = 0; R.spawned(state.room, palette(), R.skin); R.draw(state.room, 1, palette(), 0, { snap: true });
  $('#hud-level').textContent = L.bonus ? `${L.world}-${L.num}` : `${L.world}-${String(L.num).padStart(2, '0')}`; $('#hud-name').textContent = L.bonus ? `Secret · ${L.name}` : L.name;
  $('#hintbox').hidden = true; updateHud(); show(null); document.activeElement?.blur?.();
  audio.startMusic(L.world);
}
function updateHud() {
  const run = state.run;
  document.body.classList.toggle('in-run', !!run);
  $('#p-restart').textContent = run ? RUN_RESTART[run.kind === 'speed' ? 'speed-' + run.cat : run.kind] : 'Restart room';
  $('#p-levels').textContent = run ? (run.kind === 'test' ? 'Back to editor' : 'Quit run') : 'Level select';
  if (run) { $('#hud-hint').hidden = true; $('#hud-practice').hidden = true; $('#p-practice').hidden = true; $('#p-skip').hidden = true; $('#p-hint').hidden = true; runHud(true); return; }
  $('#p-hint').hidden = false;
  $('#hud-attempt').textContent = `Attempt ${state.attempt}`;
  const offer = store.data.settings.hints && state.deathsHere >= 5;
  $('#hud-hint').hidden = !offer;
  $('#hud-practice').hidden = !state.practice;
  $('#p-practice').hidden = !(store.data.settings.hints && state.deathsHere >= 20) && !state.practice;
  $('#p-practice').textContent = state.practice ? 'Back to normal speed' : 'Practice in slow motion';
  $('#p-skip').hidden = !(store.data.settings.hints && state.deathsHere >= 30 && nextLevel(state.level.id));
}
function respawn() {
  // instant: rebuild the room from data (traps reset), keep checkpoint if one was reached
  const run = state.run;
  if (run) return runRespawn();
  const cp = state.room.checkpoint;
  state.room = new Room(state.level, { checkpoint: cp });
  state.attempt++; store.level(state.level.id).attempts++; store.save(); updateHud();
  R.spawned(state.room, palette(), R.skin);
}
function restart(manual) {
  if (state.mode !== 'play' && state.mode !== 'pause') return;
  if (state.run) return runRestart(manual);
  if (manual) store.data.stats.restarts++;
  state.room = new Room(state.level); state.attempt++; state.runTime = 0; R.parts.length = 0;
  store.level(state.level.id).attempts++; store.save(); updateHud(); R.spawned(state.room, palette(), R.skin);
  if (state.mode === 'pause') resume();
}
function pause() { if (state.mode !== 'play') return; state.mode = 'pause'; releaseAll(); updateHud(); fsLabel(); show('pause'); }
function resume() { state.mode = 'play'; state.last = performance.now(); state.acc = 0; show(null); }
$('#hud-pause').onclick = () => { audio.unlock(); pause(); };
$('#hud-restart').onclick = () => { audio.unlock(); restart(true); };
$('#hud-hint').onclick = () => showHint();
$('#p-resume').onclick = resume; $('#p-restart').onclick = () => restart(true);
$('#p-hint').onclick = () => { resume(); showHint(true); };
$('#p-levels').onclick = () => { if (state.run) return quitRun(); state.mode = 'worlds'; state.worldTab = state.level.world; renderWorlds(); show('worlds'); };
$('#p-settings').onclick = () => openSettings('pause');
$('#p-quit').onclick = goTitle;
$('#p-practice').onclick = () => {
  state.practice = !state.practice;
  toast(state.practice ? 'Practice: everything runs at 60% speed. Clears count as assisted.' : 'Back to normal speed.');
  restart(false);
};
$('#p-skip').onclick = () => confirmBox('Skip this room?', 'The next room unlocks. This one stays marked as skipped until you clear it for real.', () => {
  const rec = store.level(state.level.id); if (!rec.clear) rec.clear = 'skipped'; store.save(); startLevel(nextLevel(state.level.id).id);
});

function showHint(force) {
  if (state.mode !== 'play' || !state.level || state.run) return;
  if (!force && state.deathsHere < 5) return;
  state.hintLevel = Math.min(2, Math.max(state.hintLevel, state.deathsHere >= 10 || force ? 2 : 1));
  const h = state.level.hints.slice(0, state.hintLevel).join(' ');
  const box = $('#hintbox'); box.textContent = h; box.hidden = false;
}
// toasts queue up so achievement notices never overwrite each other
const toasts = []; let toastT = 0;
function toast(msg, kind = '') { toasts.push([msg, kind]); if (toastT <= 0) nextToast(); }
function nextToast() { const t = $('#toast'); const n = toasts.shift(); if (!n) { t.classList.remove('show'); return; } t.textContent = n[0]; t.className = 'show' + (n[1] ? ' ' + n[1] : ''); toastT = n[1] === 'ach' ? 2.2 : 1.6; }

function onCue(c) {
  if (c.name === 'lever') { store.bump('levers'); checkAch(); }
  else if (c.name === 'decoy') { store.bump('decoys'); checkAch(); }
  else if (c.name === 'checkpoint') { store.bump('checkpoints'); checkAch(); }
}
function onDeath() {
  if (state.run) return runDeath();
  state.deathsHere++; store.level(state.level.id).deaths++; store.data.stats.deaths++;
  if (state.room.cause) store.data.tally.causes[state.room.cause] = 1;
  if (store.data.settings.humor && state.deathsHere % 3 === 1 && state.deathsHere > 1) toast(QUIPS[state.msgI++ % QUIPS.length]);
  if (state.deathsHere === 5 && store.data.settings.hints) toast('A hint is available. Press H.');
  if (state.deathsHere === 20 && store.data.settings.hints) toast('Slow-motion practice is in the pause menu.');
  checkAch();
}
function onSecret() {
  const B = findLevel(state.room.secret); if (!B) return;
  const isNew = !store.data.found[B.id];
  if (isNew) store.data.found[B.id] = new Date().toISOString();
  store.save();
  toast(isNew ? `Secret room found: ${B.name}` : `Secret room: ${B.name}`, 'ach'); checkAch();
  setTimeout(() => { if (state.room?.secret === B.id) startLevel(B.id); }, 700);
}
function onWin() {
  if (state.run) return runWin();
  if (state.room.secret) return onSecret();
  const L = state.level, rec = store.level(L.id), t = state.runTime;
  const prior = rec.clear, firstClear = !isCleared(rec);
  if (state.practice) { if (prior !== 'normal') rec.clear = 'assisted'; store.bump('practiceClears'); }
  else {
    rec.clear = 'normal'; if (rec.best == null || t < rec.best) rec.best = t;
    if (firstClear && rec.attempts === 1 && prior !== 'skipped') rec.firstTry = true;
    if (state.deathsHere === 0) rec.flawless = true;
    if (prior === 'normal') store.bump('repeatClears');
    if (state.deathsHere >= 10) store.bump('comeback');
    if (state.hintLevel > 0) store.bump('hintClears');
    if (state.room.trig.some(x => x.fired && x.def.when.type === 'stand')) store.bump('standClears');
  }
  if (prior === 'skipped') store.bump('unskipped');
  store.data.stats.clears++; const n = L.bonus ? null : nextLevel(L.id); if (n) store.data.current = n.id; store.save();
  checkAch();
  setTimeout(() => {
    if (state.room?.state !== 'won') return;
    state.mode = 'clear';
    $('#c-kicker').textContent = L.bonus ? 'Secret room clear' : L.finale ? 'World complete' : firstClear ? 'Room clear' : 'Room clear again';
    $('#c-name').textContent = L.name; $('#c-time').textContent = t.toFixed(2) + 's'; $('#c-att').textContent = String(state.attempt); $('#c-best').textContent = rec.best != null ? rec.best.toFixed(2) + 's' : '—';
    const note = state.practice ? 'Cleared in practice (slow motion). It counts as an assisted clear; times are not recorded.' : L.bonus ? 'Secret rooms are counted apart from the campaign rooms.' : '';
    $('#c-note').textContent = note; $('#c-note').hidden = !note;
    $('#c-next').hidden = !n && !(isLastRoom(L) && !seenFinish());
    $('#c-next').firstChild.textContent = n ? 'Next room ' : 'Continue ';
    show('clear');
  }, 650);
}
// seenFinish holds how many worlds existed when the ending was last shown (true = the three-world build)
const seenFinish = () => { const v = store.data.seenFinish; return (v === true ? 3 : +v || 0) >= WORLDS.length; };
const isLastRoom = L => L.id === ALL_LEVELS[ALL_LEVELS.length - 1].id;
function goNext() {
  const L = state.level, n = L.bonus ? null : nextLevel(L.id);
  if (n) return startLevel(n.id);
  if (isLastRoom(L) && !seenFinish()) return showFinish();
  state.mode = 'worlds'; state.worldTab = L.world; renderWorlds(); show('worlds');
}
$('#c-next').onclick = goNext; $('#c-replay').onclick = () => startLevel(state.level.id); $('#c-levels').onclick = () => { state.mode = 'worlds'; state.worldTab = state.level.world; renderWorlds(); show('worlds'); };

// the ending: shown once after the last built room, and again from Stats on request
function showFinish() {
  const d = store.data, s = summarize(d, ALL_LEVELS, BONUS_LEVELS);
  const dl = $('#fin-stats'); dl.replaceChildren();
  for (const [k, v] of [['Rooms', `${s.clears}/${ALL_LEVELS.length}`], ['Secrets', `${s.found}/${BONUS_LEVELS.length}`], ['Failures', String(d.stats.deaths)], ['Time', fmtTime(d.stats.playTime)]]) { const x = el('div'); x.append(el('dt', null, k), el('dd', null, v)); dl.append(x); }
  const all = s.clears === ALL_LEVELS.length;
  $('#fin-title').textContent = all ? 'You beat Daredevil' : `${s.clears} of ${ALL_LEVELS.length} rooms cleared`;
  $('#fin-body').textContent = (all ? 'Every room of trick floors, honest gates, cardboard lies, very large machines, thin ice and unreliable gravity. All 100 of them, and you are still standing. Dare accepted.' : 'You made it to the last room. Skipped rooms are still waiting in level select.') + (WORLDS.length < WORLD_PLAN.length ? ` World ${WORLD_PLAN.length}, the last one, is still being built.` : '');
  state.mode = 'finish'; show('finish'); audio.play('win');
  R.winFx(640, 300, palette(), R.skin); if (all) for (const [x, y] of [[380, 240], [900, 240], [640, 180]]) R.fx(x, y, { kind: 'confetti', n: 30, life: 1.4, speed: 320, up: true });
}
function finishDone() { store.data.seenFinish = WORLDS.length; store.save(); state.mode = 'worlds'; state.worldTab = 1; renderWorlds(); show('worlds'); }
$('#fin-ok').onclick = finishDone;

// ---------------------------------------------------------------- challenge runs
// A run plays a fixed list of rooms with its own clock and records (Speedrun, Daily Dare, Survival, creator test).
// It never writes campaign records. The clock counts simulation time only: not while paused, not between rooms.
const RUN_RESTART = { 'speed-level': 'Restart attempt', 'speed-world': 'Restart room (clock keeps running)', 'speed-campaign': 'Restart room (clock keeps running)', daily: 'Restart room', survival: 'Restart room (costs a life)', test: 'Restart test' };
const modes = () => store.data.modes;
function startRun(run) {
  state.run = { i: 0, time: 0, fails: 0, restarts: 0, splits: [], trace: [], ...run };
  state.practice = false; audio.unlock(); startRunRoom();
}
function runLevels(r = state.run) { return r.levels || r.rooms.map(challengeLevel); }
function startRunRoom() {
  const r = state.run, L = runLevels()[r.i];
  state.level = L; state.room = new Room(L); state.mode = 'play'; state.acc = 0; state.runTime = 0; state.attempt = 1; state.deathsHere = 0; state.hintLevel = 0;
  r.trace = []; r.fromStart = true;
  R.parts.length = 0; R.camX = 0; R.ghost = ghostFor(r, L);
  R.spawned(state.room, palette(), R.skin); R.draw(state.room, 1, palette(), 0, { snap: true });
  $('#hud-level').textContent = L.custom ? 'Test' : `${L.world}-${String(L.num).padStart(2, '0')}`;
  $('#hud-name').textContent = `${r.label} · ${L.name}`;
  $('#hintbox').hidden = true; updateHud(); show(null); document.activeElement?.blur?.();
  audio.startMusic(L.world || 1);
}
let hudTxt = '';
function runHud(force) {
  const r = state.run; if (!r) return;
  const n = runLevels().length, room = `Room ${r.i + 1}/${n}`;
  let t;
  if (r.kind === 'speed') {
    t = (n > 1 ? room + ' · ' : '') + fmtClock(r.time);
    const pb = modes().speed[r.key];
    if (pb && n > 1 && pb.splits[r.i - 1] != null && r.i > 0) t += ' · ' + fmtDelta(r.splits[r.i - 1] - pb.splits[r.i - 1]);
  } else if (r.kind === 'daily') t = `${room} · ${fmtClock(r.time)} · Fails ${r.fails}`;
  else if (r.kind === 'survival') t = `${room} · Lives ${'■'.repeat(r.lives)}${'□'.repeat(SURVIVAL.lives - r.lives)}`;
  else t = `Attempt ${state.attempt}` + (r.fromStart ? '' : ' · from checkpoint');
  if (force || t !== hudTxt) { hudTxt = t; $('#hud-attempt').textContent = t; if (r.kind === 'survival') $('#hud-attempt').setAttribute('aria-label', `${room}, ${r.lives} of ${SURVIVAL.lives} lives left`); else $('#hud-attempt').removeAttribute('aria-label'); }
}
function freshRoom(keepCheckpoint) {
  const cp = keepCheckpoint ? state.room.checkpoint : null;
  state.room = new Room(state.level, { checkpoint: cp }); state.attempt++;
  state.run.trace = []; state.run.fromStart = !cp;
  R.parts.length = 0; R.spawned(state.room, palette(), R.skin); updateHud();
}
function runRespawn() {
  const r = state.run;
  if (r.kind === 'survival') { r.lives--; r.streak = 0; audio.play('bad'); if (r.lives <= 0) return survivalEnd(false); }
  if (r.kind === 'speed' && r.cat === 'level') { r.time = 0; return freshRoom(false); }   // a failed attempt starts over
  freshRoom(true);
}
function runRestart(manual) {
  const r = state.run;
  if (r.kind === 'survival' && manual) {
    if (state.mode === 'play') pause();
    return confirmBox('Restart this room?', `Restarting during Survival costs a life, the same as a failure. You have ${r.lives} left.`, () => {
      r.lives--; r.streak = 0; r.restarts++;
      if (r.lives <= 0) return survivalEnd(false);
      freshRoom(false); state.mode = 'play'; state.last = performance.now(); state.acc = 0; show(null);
    });
  }
  if (manual) r.restarts++;
  if (r.kind === 'speed' && r.cat === 'level') r.time = 0;
  freshRoom(false);
  if (state.mode === 'pause') resume();
}
function runDeath() {
  const r = state.run; r.fails++; state.deathsHere++;
  if (store.data.settings.humor && r.kind !== 'speed' && state.deathsHere % 3 === 1 && state.deathsHere > 1) toast(QUIPS[state.msgI++ % QUIPS.length]);
}
function runWin() {
  const r = state.run, levels = runLevels(), trace = r.trace.slice();
  r.splits.push(r.time);
  if (r.kind === 'test') return setTimeout(() => testDone(trace), 500);
  if (r.kind === 'survival') { r.cleared++; r.streak++; r.bestStreak = Math.max(r.bestStreak, r.streak); }
  if (r.kind === 'speed' && r.cat === 'level') r.lastTrace = trace;
  r.i++;
  setTimeout(() => {
    if (state.run !== r) return;
    if (r.i >= levels.length) return finishRun();
    if (r.kind === 'survival' && r.i % 5 === 0) return restStop();
    startRunRoom();
  }, 500);
}
function quitRun() {
  const r = state.run;
  if (r.kind === 'test') return backToEditor();
  confirmBox('Quit this run?', r.kind === 'survival' ? 'The run ends here and is not recorded.' : 'The run ends here. Nothing from it is recorded.', () => { state.run = null; R.ghost = null; openMode(r.kind); });
}

// results / rest screens: one layout, filled per mode
function results({ kicker, title, stats, extra, note, buttons }) {
  state.mode = 'results'; audio.stopMusic();
  $('#rs-kicker').textContent = kicker; $('#rs-title').textContent = title;
  const dl = $('#rs-stats'); dl.replaceChildren();
  for (const [k, v] of stats) { const x = el('div'); x.append(el('dt', null, k), el('dd', null, v)); dl.append(x); }
  $('#rs-extra').replaceChildren(...(extra ? [extra] : []));
  $('#rs-note').textContent = note || ''; $('#rs-note').hidden = !note;
  const bs = $('#rs-buttons'); bs.replaceChildren();
  buttons.forEach(([label, fn], i) => { const b = el('button', 'btn' + (i === 0 ? ' primary' : ''), label); b.onclick = () => { audio.play('click'); fn(); }; bs.append(b); });
  show('results');
}
function splitTable(r, pb) {
  const levels = runLevels(r); if (levels.length < 2) return null;
  const t = el('table', 'splits'); const hd = el('tr'); for (const h of ['Room', 'Split', 'Total', 'vs best']) hd.append(el('th', null, h)); t.append(hd);
  r.splits.forEach((tot, i) => {
    const tr = el('tr'), L = levels[i], seg = tot - (i ? r.splits[i - 1] : 0);
    const d = pb?.splits?.[i] != null ? tot - pb.splits[i] : null;
    tr.append(el('td', null, `${L.world}-${String(L.num).padStart(2, '0')} ${L.name}`), el('td', null, fmtClock(seg)), el('td', null, fmtClock(tot)), el('td', d == null ? null : d < 0 ? 'ahead' : 'behind', d == null ? '—' : fmtDelta(d)));
    t.append(tr);
  });
  const w = el('div', 'splits-wrap'); w.append(t); return w;
}
function finishRun() {
  const r = state.run; state.run = null; R.ghost = null;
  if (r.kind === 'speed') return speedDone(r);
  if (r.kind === 'daily') return dailyDone(r);
  if (r.kind === 'survival') return survivalEnd(true, r);
}

// ---- Level Creator test runs
function testDone(trace) {
  const r = state.run; if (!r) return;
  const info = testFinished(trace, r.fromStart);
  state.run = null; R.ghost = null;
  if (info.verified && info.first) { store.bump('verified'); store.save(); checkAch(); }
  results({ kicker: info.verified ? 'Room verified' : 'Test clear', title: r.name, stats: [['Time', fmtClock(r.time)], ['Failures', String(r.fails)]], note: info.note,
    buttons: [['Back to editor', backToEditor], ['Test again', () => startRun({ kind: 'test', levels: r.levels, name: r.name, label: 'Test' })]] });
  if (info.verified) audio.play('achieve');
}
function backToEditor() { state.run = null; R.ghost = null; state.room = null; audio.stopMusic(); reopenEditor(); }
initCreator({ show, setMode: m => { state.mode = m; }, toast, confirmBox, startTest: (level, name) => startRun({ kind: 'test', levels: [level], name, label: 'Test' }), onSaved: () => { store.bump('drafts'); store.save(); checkAch(); } });

// ---- Speedrun
function speedDone(r) {
  const m = modes(), prev = m.speed[r.key], time = r.time;
  let pb = !prev || time < prev.best - 1e-9, note = '';
  if (pb && r.cat === 'level') {
    // a Level record keeps its input recording, and only counts if an independent replay reproduces the clear
    const L = runLevels(r)[0], frames = r.lastTrace, chk = replay(L, frames);
    if (chk.won) m.speed[r.key] = { best: time, splits: r.splits.slice(), date: new Date().toISOString(), trace: encodeTrace(frames) };
    else { pb = false; note = 'This run could not be replayed exactly, so it was not saved as a record.'; }
  } else if (pb) m.speed[r.key] = { best: time, splits: r.splits.slice(), date: new Date().toISOString() };
  if (pb) { store.bump('speedPB'); ghostCache.delete(r.key); }
  store.save(); checkAch();
  const stats = [['Time', fmtClock(time)], ['Best', fmtClock(m.speed[r.key]?.best)], ['Failures', String(r.fails)]];
  if (prev) stats.splice(1, 0, ['vs previous best', fmtDelta(time - prev.best)]);
  results({ kicker: pb ? (prev ? 'New personal best' : 'First record') : 'Run complete', title: r.name, stats, extra: splitTable(r, prev),
    note: note || 'Game time only: pauses and the moment between rooms are not counted.',
    buttons: [['Run again', () => startSpeed(r.cat, r.key)], ['Speedrun menu', () => openMode('speed')]] });
  if (pb) audio.play('achieve');
}
const ghostCache = new Map();
function ghostFor(r, L) {
  if (r.kind !== 'speed' || r.cat !== 'level' || !store.data.settings.ghost) return null;
  if (ghostCache.has(r.key)) return ghostCache.get(r.key);
  const rec = modes().speed[r.key], frames = rec?.trace && decodeTrace(rec.trace);
  let ghost = null;
  if (frames) { const path = []; if (replay(L, frames, path).won) ghost = { pts: path }; }   // never shown unless it replays to a clear
  ghostCache.set(r.key, ghost); return ghost;
}
function startSpeed(cat, key) {
  const c = speedCategories(store.data)[cat].find(x => x.key === key); if (!c || !c.open) return;
  startRun({ kind: 'speed', cat, key, name: c.name, label: 'Speedrun', rooms: c.rooms });
}

// ---- Daily Dare
function dailyDone(r) {
  const m = modes();
  if (r.archive) {
    store.bump('dailyArchive'); store.save(); checkAch();
    return results({ kicker: `Archive · ${r.day}`, title: r.name, stats: [['Time', fmtClock(r.time)], ['Failures', String(r.fails)]], extra: splitTable(r),
      note: 'Archive runs are practice: they do not change your streak or your daily times.', buttons: [['Play again', () => startDaily(r.day, true)], ['Daily Dare menu', () => openMode('daily')]] });
  }
  const res = recordDaily(m, r.day, r.time, r.fails);
  store.bump('dailyDone'); store.data.tally.dailyStreakBest = Math.max(store.data.tally.dailyStreakBest || 0, m.daily.bestStreak);
  store.save(); checkAch();
  const rec = m.daily.days[r.day];
  results({ kicker: res.first ? `Daily Dare · ${r.day} · finished` : res.best ? 'New best for today' : `Daily Dare · ${r.day}`, title: r.name,
    stats: [['Time', fmtClock(r.time)], ['Failures', String(r.fails)], ['Today’s best', fmtClock(rec.time)], ['Streak', String(m.daily.streak)]], extra: splitTable(r),
    note: res.first ? 'Your first finish today counts for the streak. Play again to improve today’s best time.' : 'Your streak already counts today. Times stay on this device.',
    buttons: [['Play again', () => startDaily(r.day, false)], ['Daily Dare menu', () => openMode('daily')]] });
  if (res.first) audio.play('achieve');
}
function startDaily(day, archive) {
  const d = dailyFor(day);
  startRun({ kind: 'daily', day, archive, name: d.name, label: archive ? 'Archive ' + day : 'Daily Dare', rooms: d.rooms });
}

// ---- Survival
function startSurvival() { startRun({ kind: 'survival', name: 'Survival Challenge', label: 'Survival', rooms: SURVIVAL_ROOMS, lives: SURVIVAL.lives, cleared: 0, streak: 0, bestStreak: 0, bonus: 0 }); }
function restStop() {
  const r = state.run, band = SURVIVAL.bands[r.i / 5 - 1], next = SURVIVAL.bands[r.i / 5];
  r.bonus += r.lives * 50;
  results({ kicker: `Rest stop · ${r.i} of ${SURVIVAL_ROOMS.length} rooms`, title: `${band.name} survived`,
    stats: [['Lives left', String(r.lives)], ['Bonus', '+' + r.lives * 50], ['Score so far', String(survivalScore(r.cleared, r.bonus))]],
    note: `Next: ${next.name} (5 rooms). Take a breath; nothing is ticking here.`,
    buttons: [['Continue', () => { state.run = r; startRunRoom(); }], ['End run here', () => survivalEnd(false, r)]] });
  state.run = r;   // kept while resting
}
function survivalEnd(finished, run) {
  const r = run || state.run; state.run = null; R.ghost = null;
  if (finished) r.bonus += r.lives * 50;
  const m = modes().survival, score = survivalScore(r.cleared, r.bonus), prevBest = m.best;
  const best = score > prevBest;
  m.runs++; if (finished) m.finishes++; m.bestStreak = Math.max(m.bestStreak, r.bestStreak); m.bestRooms = Math.max(m.bestRooms, r.cleared);
  if (best) m.best = score;
  const T = store.data.tally;
  if (finished) store.bump('survivalFinish');
  T.survivalStreakBest = Math.max(T.survivalStreakBest || 0, r.bestStreak);
  if (best && prevBest > 0) store.bump('survivalBeat');
  store.save(); checkAch();
  results({ kicker: finished ? 'Survival complete' : 'Out of lives', title: best ? `New high score: ${score}` : `Score: ${score}`,
    stats: [['Rooms cleared', `${r.cleared} / ${SURVIVAL_ROOMS.length}`], ['Lives left', String(r.lives)], ['Longest streak', String(r.bestStreak)], ['High score', String(m.best)]],
    note: finished ? 'All three bands cleared. Campaign progress is never affected by Survival.' : `You reached room ${Math.min(r.i + 1, SURVIVAL_ROOMS.length)}. Campaign progress is never affected by Survival.`,
    buttons: [['Try again', startSurvival], ['Survival menu', () => openMode('survival')]] });
  audio.play(finished || best ? 'achieve' : 'bad');
}

// ---------------------------------------------------------------- modes menu and mode screens
function openModes() {
  state.mode = 'modes'; state.run = null; R.ghost = null;
  const d = store.data, m = d.modes, today = utcDay();
  const cards = [
    ['Classic Adventure', `Worlds 1–${WORLDS.length} · ${summarize(d, ALL_LEVELS, BONUS_LEVELS).clears} of ${ALL_LEVELS.length} rooms cleared`, 'The campaign. Unlimited retries.', () => route('worlds')],
    ['Daily Dare', m.daily.days[today] ? `Finished today · ${fmtClock(m.daily.days[today].time)}` : 'Today’s Dare is waiting', 'Three rooms from Worlds 1–3. New every day at 00:00 UTC.', () => openMode('daily')],
    ['Speedrun', (n => n === 1 ? '1 record' : `${n} records`)(Object.keys(m.speed).length), 'Level, world and full-campaign runs with splits and a ghost.', () => openMode('speed')],
    ['Survival Challenge', m.survival.best ? `High score ${m.survival.best}` : 'No runs yet', 'Ten lives, fifteen rooms. A failure or a restart costs a life.', () => openMode('survival')],
    ['Level Creator', 'Build, test and share rooms', 'Make your own room, verify it, and swap level codes.', () => route('creator')],
  ];
  const g = $('#mode-grid'); g.replaceChildren();
  for (const [name, status, desc, fn] of cards) {
    const b = el('button', 'mode-card'); b.append(el('b', null, name), el('span', 'mc-desc', desc), el('span', 'mc-status', status));
    b.onclick = () => { audio.play('click'); fn(); }; g.append(b);
  }
  show('modes');
}
function openMode(kind) {
  state.mode = 'mode'; state.modeKey = kind; state.run = null; R.ghost = null; audio.stopMusic();
  const body = $('#md-body'); body.replaceChildren();
  ({ daily: renderDaily, speed: renderSpeed, survival: renderSurvival })[kind](body);
  show('mode');
}
$('#md-back').onclick = () => { audio.play('click'); openModes(); };
function btn(label, fn, cls = '') { const b = el('button', 'btn ' + cls, label); b.onclick = () => { audio.play('click'); fn(); }; return b; }
function roomLine(id) { const L = findLevel(id); return `${L.world}-${String(L.num).padStart(2, '0')} ${L.name}`; }

function renderDaily(body) {
  $('#md-title').textContent = 'Daily Dare';
  const m = modes(), today = utcDay(), d = dailyFor(today), rec = m.daily.days[today];
  const now = new Date(), next = Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate() + 1), left = Math.max(0, next - now.getTime());
  const top = el('div', 'md-top');
  const info = el('div'); info.append(el('p', 'kicker', `Today · ${today} (UTC)`), el('h3', null, d.name));
  const ol = el('ol', 'md-rooms'); for (const id of d.rooms) ol.append(el('li', null, roomLine(id))); info.append(ol);
  const stat = el('dl', 'stat-grid small');
  for (const [k, v] of [['Today', rec ? fmtClock(rec.time) : 'Not finished'], ['Failures', rec ? String(rec.fails) : '—'], ['Streak', String(liveStreak(m, today))], ['Best streak', String(m.daily.bestStreak)]]) { const x = el('div'); x.append(el('dt', null, k), el('dd', null, v)); stat.append(x); }
  top.append(info, stat); body.append(top);
  body.append(el('div', 'menu row', null)); body.lastChild.append(btn(rec ? 'Play today’s Dare again' : 'Start today’s Dare', () => startDaily(today, false), 'primary'));
  body.append(el('p', 'note', `Retries are unlimited; your time and failures are counted. Your first finish each UTC day keeps the streak going; replays can only improve today’s best time. A new Dare starts at 00:00 UTC (in ${Math.floor(left / 36e5)}h ${Math.floor(left / 6e4) % 60}m). If the date changes mid-run, the run keeps the date it started on. Everything stays on this device: there is no online leaderboard.`));
  body.append(el('h3', 'md-sub', 'Archive (practice, not counted)'));
  const ar = el('div', 'md-archive');
  for (let i = 1; i <= 7; i++) { const day = addDays(today, -i), done = m.daily.days[day]; ar.append(btn(`${day}${done ? ' · ' + fmtClock(done.time) : ''}`, () => startDaily(day, true), 'small')); }
  body.append(ar);
}
function renderSpeed(body) {
  $('#md-title').textContent = 'Speedrun';
  const cats = speedCategories(store.data), m = modes();
  const tabs = el('div', 'world-tabs'); tabs.role = 'tablist';
  for (const [k, n] of [['level', 'Level'], ['world', 'World'], ['campaign', 'Campaign']]) { const b = el('button', null, n); b.role = 'tab'; b.setAttribute('aria-selected', String(state.speedTab === k)); b.onclick = () => { state.speedTab = k; openMode('speed'); }; tabs.append(b); }
  body.append(tabs);
  if (state.speedTab === 'level') {
    const g = el('label', 'tog'); const cb = document.createElement('input'); cb.type = 'checkbox'; cb.checked = store.data.settings.ghost; cb.id = 'speed-ghost';
    cb.onchange = () => { store.data.settings.ghost = cb.checked; store.save(); }; g.append(cb, document.createTextNode(' Show a ghost of my best run (recorded on this device and re-checked before it is shown)')); body.append(g);
  }
  const list = el('div', 'spd-list');
  for (const c of cats[state.speedTab]) {
    const rec = m.speed[c.key];
    const b = el('button', 'spd' + (c.open ? '' : ' locked')); b.append(el('b', null, c.name), el('span', null, c.open ? (rec ? 'Best ' + fmtClock(rec.best) : 'No record yet') : 'Locked'));
    b.setAttribute('aria-label', `${c.name}: ${c.open ? (rec ? 'best ' + fmtClock(rec.best) : 'no record yet') : 'locked. ' + c.need}`);
    b.onclick = () => { if (!c.open) { toast(c.need); audio.play('bad'); return; } audio.play('click'); startSpeed(state.speedTab, c.key); };
    list.append(b);
  }
  body.append(list);
  body.append(el('p', 'note', 'The clock counts game time only: it stops while paused and between rooms. In Level runs a failure starts the attempt over; in World and Campaign runs a failure costs time and you carry on from the checkpoint. Practice, hints and skips are off during runs, so every record is a standard run. Categories open once you have cleared their rooms in the campaign.'));
}
function renderSurvival(body) {
  $('#md-title').textContent = 'Survival Challenge';
  const s = modes().survival;
  const top = el('div', 'md-top'); const info = el('div');
  info.append(el('p', 'kicker', `${SURVIVAL.lives} lives · ${SURVIVAL_ROOMS.length} rooms · 3 rest stops`));
  const ul = el('ul', 'md-rules');
  for (const t of ['A failure costs a life. So does restarting a room (you will be asked first).', 'Each room is worth 100 points; every rest stop adds 50 per life left.', 'The same fifteen rooms, in the same order, every run.', 'Your campaign progress is never touched.']) ul.append(el('li', null, t));
  info.append(ul);
  const ol = el('ol', 'md-rooms bands'); for (const b of SURVIVAL.bands) ol.append(el('li', null, `${b.name}: ${b.rooms.map(id => findLevel(id).name).join(', ')}`)); info.append(ol);
  const stat = el('dl', 'stat-grid small');
  for (const [k, v] of [['High score', String(s.best)], ['Longest streak', String(s.bestStreak)], ['Most rooms', String(s.bestRooms)], ['Runs', String(s.runs)], ['Finished', String(s.finishes)]]) { const x = el('div'); x.append(el('dt', null, k), el('dd', null, v)); stat.append(x); }
  top.append(info, stat); body.append(top);
  body.append(el('div', 'menu row')); body.lastChild.append(btn('Start a run', startSurvival, 'primary'));
}

// ---------------------------------------------------------------- loop
let saveT = 0;
function frame(now) {
  requestAnimationFrame(frame);
  const dt = Math.min(0.1, (now - (state.last || now)) / 1000); state.last = now;
  if (toastT > 0) { toastT -= dt; if (toastT <= 0) nextToast(); }
  pollPad(dt);
  audio.tick();
  const room = state.room;
  if (!room) return;
  if (state.mode === 'play') {
    store.data.stats.playTime += dt; saveT += dt; if (saveT > 15) { saveT = 0; store.save(); }
    state.acc += state.practice ? dt * PRACTICE_SPEED : dt; let steps = 0;
    while (state.acc >= DT && steps < 5) {
      const inp = input(); const counting = room.state !== 'won';
      room.step(inp); state.acc -= DT; steps++; tapped.left = tapped.right = tapped.jump = false;
      if (state.run) { if (state.run.trace.length < 216000) state.run.trace.push(packInput(inp)); if (counting) state.run.time += DT; }
      if (room.state === 'play') state.runTime += DT;
      for (const c of room.cues) { audio.play(c.name); onCue(c); }
      R.handleCues(room.cues, room, palette()); room.cues.length = 0;
      if (room.state === 'dead' && room.deathT === 0) onDeath();
      if (room.state === 'dead' && room.deathT >= 0.32) { respawn(); break; }
      if (room.state === 'won' && room.deathT === 0) { room.deathT = 1e-6; onWin(); }
    }
    if (steps === 5) state.acc = 0;
    if (state.run) runHud();
  }
  R.draw(state.room, state.mode === 'play' ? state.acc / DT : 1, palette(), state.practice && state.mode === 'play' ? dt * PRACTICE_SPEED : dt);
}

function fit() { R.resize(); $('#rotate').hidden = !(innerHeight > innerWidth && matchMedia('(pointer: coarse)').matches); }
addEventListener('resize', fit); addEventListener('orientationchange', fit);
addEventListener('pagehide', () => store.save());
applySettings(); applyCosmetics(); fit(); show('title'); document.body.classList.remove('booting');
checkAch();   // saves from before achievements existed earn what they already deserve
requestAnimationFrame(frame);

// QA hook (only with ?qa=1): lets browser tests read room state. Not shown in the normal game.
// Local review copies only: the published site never exposes it, even with ?qa=1.
if (new URLSearchParams(location.search).get('qa') === '1' && /^(localhost|127\.0\.0\.1|\[::1\])$/.test(location.hostname)) {
  window.DaredevilQA = { state, store, startLevel, findLevel, ALL_LEVELS, BONUS_LEVELS, SIM_VERSION, input: () => input(), setKey: (k, v) => { touchKeys[k] = v; }, checkAch, renderWorlds, openMode, openModes, startSpeed, startDaily, startSurvival, modes: () => store.data.modes, feed: fn => { qaFeed = fn; }, creator: creatorQA, openLibrary, openKeys, applySettings, pad: () => pad };
}
