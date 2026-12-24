/* Explorer Passport core — shared by World Explorer and (later) the Science departments.
 * Plain script (no modules) so any page can include it:  <script src="…/js/explorer/passport-core.js"></script>
 * Exposes window.ExplorerPassport.
 *
 * Storage: localStorage key "mw-explorer.v1" (separate from the old History key
 * "history-explorer.passport.v1", which this file NEVER writes).
 * Everything stays in this browser. Nothing is sent anywhere.
 */
(function () {
  'use strict';
  var KEY = 'mw-explorer.v1';
  var VERSION = 1;
  var DEFAULT_SETTINGS = {
    difficulty: 'investigator',      // explorer | investigator | researcher
    guide: true,                      // optional guide tips
    sound: { muted: true, master: 0.8, effects: 0.7, ambience: 0.5, music: 0.5, narration: 1 },
    motion: 'auto',                   // auto | reduce | full
    graphics: 'auto',                 // auto | high | balanced | low
    units: 'km',                      // km | mi
    skipIntro: false,
    view2d: false
  };
  var listeners = [];
  var memory = null;                  // used when storage is blocked
  var available = true;

  function clone(o) { return JSON.parse(JSON.stringify(o)); }
  function fresh() {
    return { version: VERSION, created: new Date().toISOString(), profile: { nickname: '', avatar: 'compass', equipped: { cover: 'forest' } },
      settings: clone(DEFAULT_SETTINGS), completions: {}, awards: {}, journal: [] };
  }
  function merge(base, extra) {
    var out = clone(base);
    if (extra && typeof extra === 'object') Object.keys(extra).forEach(function (k) {
      if (out[k] && typeof out[k] === 'object' && !Array.isArray(out[k])) out[k] = merge(out[k], extra[k]);
      else if (extra[k] !== undefined) out[k] = extra[k];
    });
    return out;
  }
  function valid(s) {
    return s && typeof s === 'object' && s.version === VERSION && s.completions && typeof s.completions === 'object' &&
      s.awards && typeof s.awards === 'object' && Array.isArray(s.journal);
  }
  function read() {
    if (memory) return memory;
    var raw;
    try { raw = localStorage.getItem(KEY); } catch (e) { available = false; memory = fresh(); return memory; }
    if (raw === null) return fresh();
    try {
      var s = JSON.parse(raw);
      if (!valid(s)) throw new Error('bad shape');
      s.settings = merge(DEFAULT_SETTINGS, s.settings);
      return s;
    } catch (e) {
      // Keep the damaged copy so nothing is silently thrown away, then start clean.
      try { localStorage.setItem(KEY + '.damaged-' + Date.now(), raw); } catch (e2) {}
      return fresh();
    }
  }
  function write(s) {
    s.updated = new Date().toISOString();
    if (memory) { memory = s; return true; }
    try { localStorage.setItem(KEY, JSON.stringify(s)); return true; }
    catch (e) { available = false; memory = s; return false; }
  }
  function emit(type, detail) {
    listeners.forEach(function (fn) { try { fn(type, detail); } catch (e) {} });
    try { window.dispatchEvent(new CustomEvent('explorer:' + type, { detail: detail })); } catch (e) {}
  }

  function eventId(e) { return [e.dept, e.activity, e.mission].filter(Boolean).join(':'); }
  var ID = /^[a-z0-9][a-z0-9.\-]*$/, WORD = /^[a-zA-Z0-9\-]{1,30}$/;
  /** The explorer character: only known fields with short plain ids are ever saved. */
  function cleanLook(inc, base) {
    var o = {}; base = base && typeof base === 'object' ? base : {}; inc = inc && typeof inc === 'object' ? inc : {};
    ['skin', 'hair', 'hairColor', 'outfit', 'hat', 'gear', 'scene'].forEach(function (k) { var v = inc[k] !== undefined ? inc[k] : base[k]; if (typeof v === 'string' && WORD.test(v)) o[k] = v; });
    o.glasses = !!(inc.glasses !== undefined ? inc.glasses : base.glasses); return o;
  }

  var api = {
    KEY: KEY, VERSION: VERSION,
    /** true when progress can be saved in this browser */
    canSave: function () { read(); return available && !memory; },

    getSettings: function () { return read().settings; },
    setSettings: function (patch) {
      var s = read(); s.settings = merge(s.settings, patch); write(s); emit('settings', s.settings); return s.settings;
    },
    /** Reduced motion: user setting first, then the device preference. */
    reducedMotion: function () {
      var m = read().settings.motion;
      if (m === 'reduce') return true;
      if (m === 'full') return false;
      return !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
    },

    /**
     * Record a verified completion. Call ONLY after the student has met the activity's real criteria.
     * event = { v:1, dept, activity, mission?, difficulty?, condition, score?, max?, observations?, awards?:[ids] }
     * Returns { status: 'earned' | 'already' | 'invalid', id, newAwards: [ids], saved: bool }
     * The same dept+activity+mission never earns twice (reloads, retries and imports are safe).
     */
    complete: function (e) {
      if (!e || e.v !== 1 || !ID.test(e.dept || '') || !ID.test(e.activity || '') || (e.mission && !ID.test(e.mission)) || !e.condition)
        return { status: 'invalid', newAwards: [], saved: false };
      var s = read(), id = eventId(e), now = new Date().toISOString(), prev = s.completions[id];
      var rec = { at: prev ? prev.at : now, last: now, attempts: (prev ? prev.attempts : 0) + 1,
        difficulty: e.difficulty || s.settings.difficulty, condition: String(e.condition).slice(0, 120) };
      if (typeof e.score === 'number') { rec.score = e.score; rec.best = Math.max(e.score, prev && prev.best || 0); }
      if (typeof e.max === 'number') rec.max = e.max;
      if (Array.isArray(e.observations)) rec.observations = e.observations.slice(0, 12).map(function (o) { return String(o).slice(0, 200); });
      var newAwards = [];
      (e.awards || []).forEach(function (a) {
        if (!ID.test(a) || s.awards[a]) return;
        s.awards[a] = { at: now, from: id }; newAwards.push(a);
      });
      rec.awards = (prev && prev.awards || []).concat(newAwards);
      s.completions[id] = rec;
      if (!prev) { // one journal line per first completion
        var reg = window.ExplorerRegistry && newAwards.length && window.ExplorerRegistry.get(newAwards[0]);
        var j = e.journal || {};
        s.journal.unshift({ id: id, at: now, title: String(j.title || (reg && reg.title) || e.activity).slice(0, 80),
          place: String(j.place || (reg && reg.place) || '').slice(0, 80), dept: e.dept, award: newAwards[0] || null, note: '' });
        if (s.journal.length > 300) s.journal.length = 300;
      }
      var saved = write(s);
      var out = { status: prev ? 'already' : 'earned', id: id, newAwards: newAwards, saved: saved && !memory };
      emit('complete', { event: e, result: out });
      return out;
    },
    isComplete: function (id) { return !!read().completions[id]; },
    completion: function (id) { return read().completions[id] || null; },
    hasAward: function (id) { return !!read().awards[id]; },
    awards: function () { return clone(read().awards); },
    completions: function () { return clone(read().completions); },
    /** listen(fn(type, detail)) — type is 'complete' or 'settings' */
    listen: function (fn) { listeners.push(fn); return function () { listeners = listeners.filter(function (f) { return f !== fn; }); }; },
    // ---------- profile ----------
    profile: function () { return clone(read().profile); },
    setProfile: function (patch) {
      var s = read(), p = s.profile;
      if (patch.nickname !== undefined) p.nickname = String(patch.nickname).replace(/[<>]/g, '').trim().slice(0, 24);
      if (patch.avatar) p.avatar = String(patch.avatar).slice(0, 20);
      if (patch.cover) p.equipped.cover = String(patch.cover).slice(0, 20);
      if (patch.look) p.look = cleanLook(patch.look, p.look);
      ['frame', 'paper'].forEach(function (k) { if (WORD.test(patch[k] || '')) p.equipped[k] = patch[k]; });
      if (Array.isArray(patch.pins)) p.pins = patch.pins.filter(function (x) { return WORD.test(x); }).slice(0, 3);
      if (Array.isArray(patch.seen)) p.seen = patch.seen.filter(function (x) { return /^[a-zA-Z0-9.\-]{1,60}$/.test(x); }).slice(0, 400);
      write(s); emit('profile', clone(p)); return clone(p);
    },
    // ---------- journal ----------
    journal: function () { return clone(read().journal); },
    /** Add a place to the journal WITHOUT an award or a completion. Returns true if added, false if invalid or already there. */
    addJournal: function (e) {
      if (!e || !/^[a-z0-9][a-z0-9:.\-]*$/.test(e.id || '') || !ID.test(e.dept || '') || !e.title) return false;
      var s = read(); if (s.journal.some(function (x) { return x.id === e.id; })) return false;
      s.journal.unshift({ id: e.id, at: new Date().toISOString(), title: String(e.title).slice(0, 80), place: String(e.place || '').slice(0, 80),
        dept: e.dept, award: null, note: String(e.note || '').slice(0, 280) });
      if (s.journal.length > 300) s.journal.length = 300;
      write(s); emit('journal', {}); return true;
    },
    setNote: function (id, text) {
      var s = read(), e = s.journal.filter(function (x) { return x.id === id; })[0]; if (!e) return false;
      e.note = String(text || '').slice(0, 280); write(s); emit('journal', {}); return true;
    },
    // ---------- old History Explorer stamps (READ ONLY — never written) ----------
    legacyStamps: function () {
      try {
        var raw = localStorage.getItem('history-explorer.passport.v1'); if (!raw) return [];
        var st = JSON.parse(raw); return st && st.version === 1 && Array.isArray(st.stamps) ? st.stamps.filter(function (x) { return typeof x === 'string'; }) : [];
      } catch (e) { return []; }
    },
    /** Every earned award id: new ones plus old History stamps as "legacy.<id>". */
    allEarned: function () {
      var a = Object.keys(read().awards);
      this.legacyStamps().forEach(function (id) { a.push('legacy.' + id); });
      return a;
    },
    count: function () { return this.allEarned().length; },
    // ---------- backup / restore / reset ----------
    exportData: function () {
      var s = clone(read()); s.exported = new Date().toISOString(); s.app = 'Mr. Watford Explorer Passport';
      s.note = 'Old History Explorer stamps stay in their own place and are not part of this file.';
      return JSON.stringify(s, null, 1);
    },
    /** Merges a backup into this browser. Never removes anything already earned. */
    importData: function (text) {
      var inc; try { inc = JSON.parse(text); } catch (e) { return { ok: false, why: 'That file is not a passport backup.' }; }
      if (!valid(inc)) return { ok: false, why: 'That file is not a passport backup.' };
      var s = read(), added = 0;
      Object.keys(inc.completions).forEach(function (id) {
        var c = inc.completions[id];
        if (!/^[a-z0-9:.\-]+$/.test(id) || !c || typeof c !== 'object') return;
        if (!s.completions[id]) { s.completions[id] = { at: String(c.at || ''), last: String(c.last || c.at || ''), attempts: +c.attempts || 1, difficulty: String(c.difficulty || ''), condition: String(c.condition || '').slice(0, 120), score: typeof c.score === 'number' ? c.score : undefined, max: typeof c.max === 'number' ? c.max : undefined, awards: (c.awards || []).filter(function (a) { return ID.test(a); }) }; added++; }
      });
      Object.keys(inc.awards).forEach(function (a) { if (ID.test(a) && !s.awards[a]) { s.awards[a] = { at: String(inc.awards[a].at || ''), from: String(inc.awards[a].from || '') }; added++; } });
      var have = {}; s.journal.forEach(function (j) { have[j.id] = 1; });
      inc.journal.forEach(function (j) { if (j && j.id && !have[j.id]) s.journal.push({ id: String(j.id), at: String(j.at || ''), title: String(j.title || '').slice(0, 80), place: String(j.place || '').slice(0, 80), dept: String(j.dept || ''), award: j.award && ID.test(j.award) ? j.award : null, note: String(j.note || '').slice(0, 280) }); });
      s.journal.sort(function (a, b) { return a.at < b.at ? 1 : -1; });
      if (inc.profile && !s.profile.nickname && inc.profile.nickname) s.profile.nickname = String(inc.profile.nickname).replace(/[<>]/g, '').slice(0, 24);
      if (inc.profile && inc.profile.look && !s.profile.look) s.profile.look = cleanLook(inc.profile.look);
      if (inc.profile && Array.isArray(inc.profile.pins) && !s.profile.pins) s.profile.pins = inc.profile.pins.filter(function (x) { return WORD.test(x); }).slice(0, 3);
      write(s); emit('external', {}); return { ok: true, added: added };
    },
    /** Clears ONLY the new passport. A copy is kept under a backup key first. Old History stamps are not touched. */
    resetAll: function () {
      try { var raw = localStorage.getItem(KEY); if (raw) localStorage.setItem(KEY + '.backup', raw); localStorage.removeItem(KEY); } catch (e) {}
      memory = null; emit('external', {}); return true;
    },
    _reset: function () { memory = null; available = true; try { localStorage.removeItem(KEY); } catch (e) {} }
  };
  // Keep tabs in sync.
  try {
    window.addEventListener('storage', function (ev) { if (ev.key === KEY) emit('external', {}); });
  } catch (e) {}
  window.ExplorerPassport = api;
})();
