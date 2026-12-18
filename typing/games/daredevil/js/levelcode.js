// Daredevil — Level Creator data: the custom-room format, its validator, level codes and verification.
// Pure data and functions (no DOM). Imported codes are only ever parsed as JSON and copied field by field
// into fresh objects; nothing in a code is executed, and unknown fields are dropped.
import { Room } from './sim.js';
import { replay, decodeTrace, encodeTrace } from './modes.js';

export const CODE_VERSION = 1;
export const CODE_PREFIX = 'DD1.';
export const LIMITS = { ents: 300, trig: 40, actions: 8, codeChars: 60000, name: 40, delay: 30, timer: 600, widths: [1280, 1920, 2560, 3200], height: 720 };
const GRID = 10;

// ------------------------------------------------------------------ what can be placed
// f: inspector fields. kind num | bool | sel. size: which sides can be resized. acts: actions a trigger can run on it.
// emits: events the object itself sends (so triggers can listen for them).
const num = (k, label, min, max, step, def) => ({ k, label, kind: 'num', min, max, step, def });
const bool = (k, label, def = false) => ({ k, label, kind: 'bool', def });
const sel = (k, label, opts, def) => ({ k, label, kind: 'sel', opts, def });
export const KINDS = {
  terrain: { name: 'Terrain', group: 'Build', w: 160, h: 40, size: 'wh', f: [] },
  exit: { name: 'Exit gate', group: 'Build', w: 40, h: 56, size: '', f: [bool('locked', 'Starts locked')], acts: ['unlock', 'lock'] },
  checkpoint: { name: 'Checkpoint', group: 'Build', w: 20, h: 48, size: '', f: [] },
  oneway: { name: 'Jump-through ledge', group: 'Build', w: 120, h: 12, size: 'w', f: [] },
  block: { name: 'Block', group: 'Build', w: 80, h: 80, size: 'wh', f: [bool('solid', 'Solid (off = fake wall)', true), bool('hidden', 'Starts hidden')], acts: ['show', 'hide', 'toggle'] },
  spikes: { name: 'Spikes', group: 'Hazards', w: 80, h: 20, size: 'w', f: [sel('dir', 'Points', ['up', 'down'], 'up'), bool('hidden', 'Starts hidden')], acts: ['show', 'hide'] },
  collapse: { name: 'Crumbling floor', group: 'Hazards', w: 80, h: 20, size: 'w', f: [num('delay', 'Delay before falling (s)', 0.05, 2, 0.05, 0.25), num('after', 'Falls on visit number', 1, 5, 1, 1)] },
  sink: { name: 'Sinking ledge', group: 'Hazards', w: 120, h: 20, size: 'w', f: [num('depth', 'Sinks by', 20, 240, 10, 60), num('speed', 'Sink speed', 20, 240, 10, 60)] },
  roller: { name: 'Rolling ball', group: 'Hazards', w: 36, h: 36, size: '', f: [num('size', 'Size', 24, 60, 4, 36), num('vx', 'Speed (− = left)', -420, 420, 20, -240)], acts: ['release'] },
  cylinder: { name: 'Drum dispenser', group: 'Hazards', w: 36, h: 36, size: '', f: [num('vx', 'Speed (− = left)', -360, 360, 20, -200), num('period', 'Every (s)', 1, 10, 0.5, 3), num('offset', 'First drum at (s)', 0, 10, 0.5, 1), bool('on', 'Starts running', true)], acts: ['stop', 'start'] },
  piston: { name: 'Piston', group: 'Machines', w: 80, h: 40, size: 'wh', f: [num('travel', 'Travel', 40, 600, 10, 160), num('down', 'Down (s)', 0.1, 2, 0.05, 0.35), num('hold', 'Hold (s)', 0, 3, 0.1, 0.5), num('up', 'Up (s)', 0.1, 3, 0.1, 0.6), num('rest', 'Rest (s)', 0.2, 5, 0.1, 1.2), num('phase', 'Start offset (s)', 0, 10, 0.1, 0)], acts: ['stop', 'start', 'jam', 'boost'] },
  mover: { name: 'Moving platform', group: 'Machines', w: 120, h: 20, size: 'w', path: true, f: [sel('mode', 'Moves', ['auto', 'trigger'], 'auto'), num('speed', 'Speed', 40, 400, 10, 120), num('endWait', 'Wait at ends (s)', 0, 5, 0.1, 1), sel('after', 'After arriving (trigger mode)', ['stay', 'return'], 'stay')], acts: ['go', 'back'] },
  conveyor: { name: 'Conveyor belt', group: 'Machines', w: 160, h: 20, size: 'w', f: [num('speed', 'Belt speed (− = left)', -400, 400, 20, 120)], acts: ['reverse', 'boost'] },
  spring: { name: 'Spring', group: 'Machines', w: 40, h: 14, size: '', f: [num('power', 'Power', 700, 1600, 20, 1180), bool('hidden', 'Starts hidden')], acts: ['show', 'hide'] },
  crate: { name: 'Crate', group: 'Machines', w: 60, h: 60, size: '', f: [] },
  phase: { name: 'Phase block', group: 'Machines', w: 80, h: 20, size: 'w', f: [sel('group', 'Solid in phase', ['a', 'b'], 'a')] },
  gate: { name: 'Door', group: 'Switches', w: 20, h: 120, size: 'h', f: [bool('open', 'Starts open')], acts: ['open', 'close', 'toggle'] },
  lever: { name: 'Lever', group: 'Switches', w: 24, h: 30, size: '', f: [bool('on', 'Starts on')], emits: id => ['on:' + id, 'off:' + id] },
  plate: { name: 'Pressure plate', group: 'Switches', w: 40, h: 8, size: 'w', f: [], emits: id => ['press:' + id, 'release:' + id] },
};
export const KIND_LIST = Object.keys(KINDS);
export const WHEN = {
  enter: { name: 'Runner enters an area', area: true },
  stand: { name: 'Runner stands still in an area', area: true },
  jump: { name: 'Runner jumps (in an area)', area: true },
  land: { name: 'Runner lands (in an area)', area: true },
  landOn: { name: 'Runner lands on an object', obj: ['oneway', 'block', 'collapse', 'sink', 'mover', 'conveyor', 'phase', 'crate', 'piston'] },
  press: { name: 'Pressure plate pressed', obj: ['plate'] },
  event: { name: 'Event or switch', event: true },
  time: { name: 'Timer', timer: true },
};

// ------------------------------------------------------------------ a fresh draft and the starter templates
export function newId(draft, type) {
  const base = { terrain: 't', exit: 'exit', checkpoint: 'cp', oneway: 'ledge', block: 'block', spikes: 'spk', collapse: 'crumb', sink: 'sink', roller: 'ball', cylinder: 'drum', piston: 'pist', mover: 'plat', conveyor: 'belt', spring: 'spr', crate: 'crate', phase: 'ph', gate: 'door', lever: 'lev', plate: 'pad', trig: 'tr' }[type] || 'o';
  const used = new Set([...draft.ents.map(e => e.id), ...draft.trig.map(t => t.id)]);
  for (let n = 1; ; n++) { const id = base + n; if (!used.has(id)) return id; }
}
export function makeEnt(draft, type, x, y) {
  const K = KINDS[type], e = { id: newId(draft, type), type, x, y, w: K.w, h: K.h };
  for (const f of K.f) e[f.k] = f.def;
  if (K.path) { e.ex = x + 200; e.ey = y; }
  return e;
}
const frame = (W, H) => [['t', 0, 0, W, 80], ['t', 0, 0, 40, H], ['t', W - 40, 0, 40, H]];
function blank(name, W = 1280) {
  const d = { v: CODE_VERSION, name, theme: 1, width: W, height: 720, spawn: { x: 100, y: 536 }, ents: [], trig: [] };
  for (const [, x, y, w, h] of frame(W, 720)) d.ents.push({ id: newId(d, 'terrain'), type: 'terrain', x, y, w, h });
  d.ents.push({ id: newId(d, 'terrain'), type: 'terrain', x: 0, y: 560, w: W, h: 160 });
  d.ents.push({ id: 'exit1', type: 'exit', x: W - 120, y: 504, w: 40, h: 56, locked: false });
  return d;
}
export const TEMPLATES = [
  { key: 'blank', name: 'Blank room', desc: 'Floor, walls, a start point and a gate.', make: () => blank('Untitled room') },
  { key: 'gap', name: 'Template: gap and spring', desc: 'A spiked pit and a spring to clear it. Change anything.',
    make: () => { const d = blank('Spring over the pit'); d.ents = d.ents.filter(e => !(e.type === 'terrain' && e.y === 560));
      d.ents.push({ id: 't9', type: 'terrain', x: 0, y: 560, w: 480, h: 160 }, { id: 't10', type: 'terrain', x: 800, y: 560, w: 480, h: 160 }, { id: 't11', type: 'terrain', x: 480, y: 680, w: 320, h: 40 });
      d.ents.push({ id: 'spk1', type: 'spikes', x: 480, y: 660, w: 320, h: 20, dir: 'up', hidden: false }, { id: 'spr1', type: 'spring', x: 400, y: 546, w: 40, h: 14, power: 1180, hidden: false });
      return d; } },
  { key: 'switch', name: 'Template: plate opens a door', desc: 'A trigger example: stepping on the plate opens the door for 3 seconds.',
    make: () => { const d = blank('Plate and door');
      d.ents.push({ id: 'pad1', type: 'plate', x: 520, y: 552, w: 40, h: 8 }, { id: 'door1', type: 'gate', x: 900, y: 440, w: 20, h: 120, open: false }, { id: 't9', type: 'terrain', x: 880, y: 80, w: 60, h: 360 });
      d.trig.push({ id: 'tr1', when: { type: 'press', id: 'pad1' }, do: [{ t: 'door1', a: 'open', d: 0, p: { time: 3 } }], rearm: true });
      return d; } },
];

// ------------------------------------------------------------------ cleaning (imports) and validation
const fin = v => typeof v === 'number' && Number.isFinite(v);
const cleanName = s => String(s ?? '').replace(/[\u0000-\u001f\u007f<>]/g, '').replace(/\s+/g, ' ').trim().slice(0, LIMITS.name) || 'Untitled room';
const idOk = s => typeof s === 'string' && /^[a-z][a-z0-9]{0,11}$/.test(s);
const evOk = s => typeof s === 'string' && /^[a-z0-9:_-]{1,24}$/.test(s);
// Copy only known fields into new plain objects. Never spreads untrusted objects.
export function cleanDraft(raw) {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) throw new Error('The code does not contain a room.');
  if (raw.v !== CODE_VERSION) throw new Error(fin(raw.v) && raw.v > CODE_VERSION ? 'That room was made with a newer version of the Creator.' : 'Unsupported room version.');
  if (!Array.isArray(raw.ents) || !Array.isArray(raw.trig)) throw new Error('The room is missing its objects.');
  if (raw.ents.length > LIMITS.ents) throw new Error(`Too many objects (limit ${LIMITS.ents}).`);
  if (raw.trig.length > LIMITS.trig) throw new Error(`Too many triggers (limit ${LIMITS.trig}).`);
  const d = { v: CODE_VERSION, name: cleanName(raw.name), theme: [1, 2, 3].includes(raw.theme) ? raw.theme : 1, width: raw.width, height: raw.height, spawn: { x: raw.spawn?.x, y: raw.spawn?.y }, ents: [], trig: [] };
  for (const e of raw.ents) {
    if (!e || typeof e !== 'object' || typeof e.type !== 'string' || !Object.prototype.hasOwnProperty.call(KINDS, e.type)) throw new Error('The room contains an unknown object type.');
    const K = KINDS[e.type], o = { id: e.id, type: e.type, x: e.x, y: e.y, w: e.w, h: e.h };
    for (const f of K.f) o[f.k] = f.kind === 'bool' ? !!e[f.k] : f.kind === 'sel' ? (f.opts.includes(e[f.k]) ? e[f.k] : f.def) : e[f.k];
    if (K.path) { o.ex = e.ex; o.ey = e.ey; }
    d.ents.push(o);
  }
  for (const t of raw.trig) {
    if (!t || typeof t !== 'object' || !t.when || typeof t.when !== 'object' || !Array.isArray(t.do)) throw new Error('A trigger in the room is malformed.');
    if (t.do.length > LIMITS.actions) throw new Error(`A trigger has too many actions (limit ${LIMITS.actions}).`);
    const w = t.when, o = { id: t.id, when: { type: w.type }, do: [], rearm: !!t.rearm };
    if (Array.isArray(w.rect) && w.rect.length === 4) o.when.rect = w.rect.slice(0, 4);
    for (const k of ['id', 'name', 'at', 'time', 'dir']) if (w[k] !== undefined) o.when[k] = w[k];
    if (w.grounded) o.when.grounded = true;
    if (t.ifFired !== undefined) o.ifFired = t.ifFired;
    for (const a of t.do) {
      if (!a || typeof a !== 'object') throw new Error('A trigger action is malformed.');
      const b = { d: a.d ?? 0 };
      if (a.emit !== undefined) b.emit = a.emit; else { b.t = a.t; b.a = a.a; }
      if (a.p && typeof a.p === 'object' && a.p.time !== undefined) b.p = { time: a.p.time };
      o.do.push(b);
    }
    d.trig.push(o);
  }
  return d;
}

// Full check. errors block testing and sharing; warnings are advice.
export function validateDraft(d) {
  const errors = [], warnings = [];
  const W = d.width, H = d.height;
  if (!LIMITS.widths.includes(W)) errors.push('Room width must be one of ' + LIMITS.widths.join(', ') + '.');
  if (H !== LIMITS.height) errors.push('Room height must be 720.');
  if (!fin(d.spawn.x) || !fin(d.spawn.y) || d.spawn.x < 40 || d.spawn.x > W - 58 || d.spawn.y < 0 || d.spawn.y > H - 24) errors.push('The start point must be inside the room.');
  const ids = new Map();
  let exits = 0;
  const inRange = (v, a, b) => fin(v) && v >= a && v <= b;
  for (const e of d.ents) {
    const K = KINDS[e.type];
    if (!idOk(e.id)) { errors.push(`An object has an invalid id.`); continue; }
    if (ids.has(e.id)) errors.push(`Two objects share the id "${e.id}".`);
    ids.set(e.id, e);
    if (!inRange(e.x, -40, W + 40) || !inRange(e.y, -40, H + 40)) errors.push(`${K.name} "${e.id}" is outside the room.`);
    if (!inRange(e.w, 4, W + 80) || !inRange(e.h, 4, H + 80)) errors.push(`${K.name} "${e.id}" has an invalid size.`);
    for (const f of K.f) if (f.kind === 'num' && !inRange(e[f.k], f.min, f.max)) errors.push(`${K.name} "${e.id}": ${f.label} must be ${f.min} to ${f.max}.`);
    if (K.path && (!inRange(e.ex, -40, W + 40) || !inRange(e.ey, -40, H + 40))) errors.push(`${K.name} "${e.id}" has its path end outside the room.`);
    if (e.type === 'exit') exits++;
  }
  if (exits !== 1) errors.push(exits ? 'A room needs exactly one exit gate.' : 'Place an exit gate.');
  // the start point must not be inside solid terrain
  const sp = { x: d.spawn.x, y: d.spawn.y, w: 18, h: 24 };
  const hit = (a, b) => a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
  if (d.ents.some(e => (e.type === 'terrain' || (e.type === 'block' && e.solid)) && hit(sp, e))) errors.push('The start point is inside a solid object.');
  // triggers
  const tids = new Set(), evNames = new Set(), edges = [];
  for (const e of d.ents) { const em = KINDS[e.type]?.emits; if (em && idOk(e.id)) for (const n of em(e.id)) evNames.add(n); }
  for (const t of d.trig) {
    if (!idOk(t.id)) { errors.push('A trigger has an invalid id.'); continue; }
    if (tids.has(t.id) || ids.has(t.id)) errors.push(`The id "${t.id}" is used twice.`); tids.add(t.id);
    const w = t.when, spec = WHEN[w.type];
    if (!spec) { errors.push(`Trigger "${t.id}" has an unknown condition.`); continue; }
    if (spec.area) {
      if (w.rect && !(w.rect.every(fin) && w.rect[2] >= 4 && w.rect[3] >= 4)) errors.push(`Trigger "${t.id}" has an invalid area.`);
      if (!w.rect && (w.type === 'enter' || w.type === 'stand')) errors.push(`Trigger "${t.id}" needs an area: use Draw area.`);
      if (w.type === 'stand' && !inRange(w.time, 0.2, 10)) errors.push(`Trigger "${t.id}": stand time must be 0.2 to 10 s.`);
      if (w.dir !== undefined && w.dir !== 1 && w.dir !== -1) errors.push(`Trigger "${t.id}" has an invalid direction.`);
    }
    if (spec.obj) { const o = ids.get(w.id); if (!o) errors.push(`Trigger "${t.id}" watches an object that does not exist.`); else if (!spec.obj.includes(o.type)) errors.push(`Trigger "${t.id}" cannot watch a ${KINDS[o.type].name}.`); }
    if (spec.event && !evOk(w.name)) errors.push(`Trigger "${t.id}" needs an event name (letters, numbers, : _ -).`);
    if (spec.timer) { if (!inRange(w.at, 0, LIMITS.timer)) errors.push(`Trigger "${t.id}": timer must be 0 to ${LIMITS.timer} s.`); if (t.rearm) errors.push(`Trigger "${t.id}": a timer cannot repeat.`); }
    if (t.ifFired !== undefined && !d.trig.some(x => x.id === t.ifFired && x !== t)) errors.push(`Trigger "${t.id}" depends on a trigger that does not exist.`);
    if (!t.do.length) warnings.push(`Trigger "${t.id}" does nothing yet.`);
    for (const a of t.do) {
      if (!inRange(a.d, 0, LIMITS.delay)) errors.push(`Trigger "${t.id}": delays must be 0 to ${LIMITS.delay} s.`);
      if (a.emit !== undefined) { if (!evOk(a.emit)) errors.push(`Trigger "${t.id}" sends an invalid event name.`); else evNames.add(a.emit); }
      else if (a.t === '@phase') { if (a.a !== 'toggle') errors.push(`Trigger "${t.id}": the room phase can only be switched.`); }
      else { const o = ids.get(a.t); if (!o) errors.push(`Trigger "${t.id}" acts on an object that does not exist.`); else if (!(KINDS[o.type].acts || []).includes(a.a)) errors.push(`Trigger "${t.id}": a ${KINDS[o.type].name} cannot "${a.a}".`); }
      if (a.p && !inRange(a.p.time, 0, LIMITS.delay)) errors.push(`Trigger "${t.id}": action time must be 0 to ${LIMITS.delay} s.`);
    }
    // event chain graph: listening for X and sending Y is an edge X -> Y
    const src = w.type === 'event' ? w.name : w.type === 'press' ? 'press:' + w.id : null;
    if (src) for (const a of t.do) if (a.emit) edges.push([src, a.emit]);
  }
  for (const t of d.trig) if (t.when.type === 'event' && evOk(t.when.name) && !evNames.has(t.when.name)) warnings.push(`Nothing sends the event "${t.when.name}" that trigger "${t.id}" waits for.`);
  const loop = findCycle(edges); if (loop) errors.push('Event chain loops forever: ' + loop.join(' → ') + '.');
  if (d.ents.length > LIMITS.ents) errors.push(`Too many objects (limit ${LIMITS.ents}).`);
  if (d.trig.length > LIMITS.trig) errors.push(`Too many triggers (limit ${LIMITS.trig}).`);
  return { errors: [...new Set(errors)], warnings: [...new Set(warnings)] };
}
function findCycle(edges) {
  const g = new Map(); for (const [a, b] of edges) { if (!g.has(a)) g.set(a, []); g.get(a).push(b); }
  const state = new Map(), stack = [];
  const dfs = n => {
    state.set(n, 1); stack.push(n);
    for (const m of g.get(n) || []) { if (state.get(m) === 1) return [...stack.slice(stack.indexOf(m)), m]; if (!state.get(m)) { const r = dfs(m); if (r) return r; } }
    state.set(n, 2); stack.pop(); return null;
  };
  for (const n of g.keys()) if (!state.get(n)) { const r = dfs(n); if (r) return r; }
  return null;
}

// ------------------------------------------------------------------ compile to a playable level
export function compile(d) {
  const solids = [], entities = [];
  for (const e of d.ents) {
    if (e.type === 'terrain') { solids.push([e.x, e.y, e.w, e.h]); continue; }
    const o = { id: e.id, type: e.type, x: e.x, y: e.y, w: e.w, h: e.h };
    for (const f of KINDS[e.type].f) o[f.k] = e[f.k];
    if (e.type === 'mover') { o.path = [[e.x, e.y], [e.ex, e.ey]]; if (o.mode === 'auto') delete o.after; }
    if (e.type === 'roller' || e.type === 'cylinder') { o.w = o.h = e.size ?? 36; }
    if (e.type === 'block') o.style = 'terrain';
    entities.push(o);
  }
  const triggers = d.trig.map(t => {
    const o = { id: t.id, when: { ...t.when }, do: t.do.map(a => (a.emit !== undefined ? { emit: a.emit, d: a.d } : { t: a.t, a: a.a, d: a.d, ...(a.p ? { p: { ...a.p } } : {}) })) };
    if (t.rearm) o.rearm = true; if (t.ifFired) o.ifFired = t.ifFired;
    return o;
  });
  return { id: 'custom', custom: true, name: d.name, world: d.theme, num: 0, camera: d.width > 1280 ? 'scroll' : 'fixed', width: d.width, height: d.height,
    spawn: { x: d.spawn.x, y: d.spawn.y }, solids, entities, triggers, hints: ['Made in the Level Creator.', 'No hints for custom rooms.'], solution: 'Custom room.' };
}
// a room can be built and stepped without throwing (catches anything the validator missed)
export function smokeTest(d) { try { const r = new Room(compile(d)); for (let i = 0; i < 30; i++) r.step({ left: false, right: false, jump: false }); return true; } catch (_) { return false; } }

// ------------------------------------------------------------------ hashing and verification
// The hash covers everything that affects play (not the name or theme colours).
const fnv = s => { let h = 0x811c9dc5; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 0x01000193) >>> 0; } return ('0000000' + h.toString(16)).slice(-8); };
// canonical: object keys sorted, so the same room always hashes the same however its fields were ordered
const canon = v => Array.isArray(v) ? '[' + v.map(canon).join(',') + ']' : v && typeof v === 'object' ? '{' + Object.keys(v).filter(k => v[k] !== undefined).sort().map(k => JSON.stringify(k) + ':' + canon(v[k])).join(',') + '}' : JSON.stringify(v);
export const playHash = d => fnv(canon([d.width, d.height, d.spawn, d.ents, d.trig]));
// Verification = a clear from the start with normal controls, replayed independently. Returns a record or null.
export function verifyClear(d, frames) {
  if (!frames || !frames.length) return null;
  const r = replay(compile(d), frames);
  return r.won ? { hash: playHash(d), trace: encodeTrace(frames), frames: frames.length, date: new Date().toISOString() } : null;
}
// Is a stored or imported verification still valid for this exact room? It is re-simulated, never trusted.
export function checkVerified(d, v) {
  if (!v || typeof v !== 'object' || v.hash !== playHash(d)) return false;
  const frames = decodeTrace(v.trace); if (!frames) return false;
  return replay(compile(d), frames).won;
}

// ------------------------------------------------------------------ level codes
const b64e = s => btoa(String.fromCharCode(...new TextEncoder().encode(s))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
const b64d = s => new TextDecoder().decode(Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0)));
export function encodeLevel(d, verified) {
  const payload = { ...d }; if (verified && checkVerified(d, verified)) payload.ver = { hash: verified.hash, trace: verified.trace };
  return CODE_PREFIX + b64e(JSON.stringify(payload));
}
// Accepts a DD1 code or the JSON of an exported file. Returns { draft, verified, warnings } or { error }.
export function decodeLevel(text) {
  let s = String(text ?? '').trim();
  if (!s) return { error: 'Paste a level code first.' };
  if (s.length > LIMITS.codeChars) return { error: 'That code is too long to be a Daredevil room.' };
  let raw;
  try {
    if (s.startsWith(CODE_PREFIX)) { if (!/^[A-Za-z0-9_-]+$/.test(s.slice(CODE_PREFIX.length))) return { error: 'That level code is damaged (unexpected characters).' }; raw = JSON.parse(b64d(s.slice(CODE_PREFIX.length))); }
    else if (s.startsWith('{')) { raw = JSON.parse(s); if (raw && raw.game === 'daredevil-room') raw = raw.room; }
    else if (/^DD\d+\./.test(s)) return { error: 'That code is from a newer version of the Creator.' };
    else return { error: 'That is not a Daredevil level code (codes start with DD1.).' };
  } catch (_) { return { error: 'That level code is damaged and could not be read.' }; }
  let d;
  try { d = cleanDraft(raw); } catch (e) { return { error: e.message }; }
  const v = validateDraft(d);
  if (v.errors.length) return { error: 'The room has problems: ' + v.errors.slice(0, 3).join(' ') };
  if (!smokeTest(d)) return { error: 'The room could not be built.' };
  // a claimed verification is kept only if its recording replays to a clear on this exact room
  let verified = null;
  if (raw.ver && typeof raw.ver === 'object') { const claim = { hash: String(raw.ver.hash ?? ''), trace: String(raw.ver.trace ?? '') }; if (checkVerified(d, claim)) verified = { ...claim, frames: decodeTrace(claim.trace).length, date: null, imported: true }; }
  return { draft: d, verified, warnings: v.warnings, claimed: !!raw.ver };
}
export const fileJSON = (d, verified) => JSON.stringify({ game: 'daredevil-room', room: JSON.parse(atobSafe(encodeLevel(d, verified))) }, null, 1);
function atobSafe(code) { return b64d(code.slice(CODE_PREFIX.length)); }

export const snap = v => Math.round(v / GRID) * GRID;
