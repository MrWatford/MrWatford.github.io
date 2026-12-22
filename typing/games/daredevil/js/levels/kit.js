// Room-building kit. Rooms look like plain floors; the traps are cut into them here.
// Every helper returns nothing and records solids, entities and triggers on the room being built.
// Logical room 1280 x 720; the usual floor top is y = 560 and the usual ceiling is y = 80.
//
// `at` (what sets a trap off):
//   600                 the runner's front reaches x = 600 (from either side)
//   { x: 600, dir: -1 } only while moving left (1 = right);  y: [a, b] limits it to a height band
//   { jump: [a, b] }    jumps while between a and b;   { land: [a, b] } lands there
//   { stand: [a, b], t} stands still there for t seconds
//   { on: id } lands on a piece;  { press: id } steps on a pad;  { ev: name } an event;  after: id  needs another trap first
export const F = 560, C = 80;

export function room(world, id, num, name, difficulty, build, hints, solution, extra = {}) {
  const W = extra.width || 1280, S = [], E = [], T = [], grounds = []; let n = 0;
  const nid = p => p + ++n;
  const when = at => {
    if (typeof at === 'number') at = { x: at };
    const [y0, y1] = at.y || [C, 720];
    if (at.jump) return { type: 'jump', rect: [at.jump[0], y0, at.jump[1] - at.jump[0], y1 - y0] };
    if (at.land) return { type: 'land', rect: [at.land[0], y0, at.land[1] - at.land[0], y1 - y0] };
    if (at.stand) return { type: 'stand', rect: [at.stand[0], y0, at.stand[1] - at.stand[0], y1 - y0], time: at.t ?? 0.5 };
    if (at.on) return { type: 'landOn', id: at.on };
    if (at.press) return { type: 'press', id: at.press };
    if (at.ev) return { type: 'event', name: at.ev };
    if (at.time) return { type: 'time', at: at.time };
    return { type: 'enter', rect: [at.x, y0, at.w || 8, y1 - y0], ...(at.dir ? { dir: at.dir } : {}) };
  };
  const on = (at, ...acts) => { const id = at.id || nid('t'); T.push({ id, when: when(at), ...(at.after ? { ifFired: at.after } : {}), ...(at.rearm ? { rearm: true } : {}), ...(at.honest ? { honest: true } : {}), do: acts }); return id; };
  const ent = e => { E.push(e); return e.id; };
  const slider = (p, at, d, o) => { const id = o.id || nid(p); ent({ type: 'slider', flush: true, ...o, id }); if (at !== undefined && at !== null) on(at, { t: id, a: 'go', ...(d ? { d } : {}) }); return id; };
  const k = {
    on, ent,
    floor: (x0, x1, top = F) => grounds.push([x0, x1, top, []]),
    box: (x, y, w, h) => S.push([x, y, w, h]),
    // a pit with visible spikes at the bottom
    pit: (x0, x1) => { S.push([x0, 680, x1 - x0, 40]); ent({ type: 'spikes', x: x0, y: 660, w: x1 - x0 }); },
    // floor between x0 and x1 falls away
    drop: (x0, x1, at, o = {}) => { const g = grounds.find(q => q[0] <= x0 && q[1] >= x1 && (o.top === undefined || q[2] === o.top)); const top = g[2]; g[3].push([x0, x1]);
      return slider('drop', at, o.d, { id: o.id, x: x0, y: top, w: x1 - x0, h: 720 - top, to: [x0, 900], dur: o.dur ?? 0.36, ...(o.back !== undefined ? { back: o.back, backDur: 0.4 } : {}) }); },
    // a loose slab that falls (or goes anywhere) when set off
    slab: (x, y, w, at, o = {}) => slider('slab', at, o.d, { id: o.id, x, y, w, h: o.h || 20, to: o.to || [x, 900], dur: o.dur ?? 0.4, lin: o.lin, ...(o.back !== undefined ? { back: o.back, backDur: o.backDur ?? 0.4 } : {}) }),
    // a wall shoots up out of the floor
    rise: (x, w, H, at, o = {}) => { const top = o.top ?? F; return slider('rise', at, o.d, { id: o.id, x, y: top, w, h: H + 12, to: [x, top - H], dur: o.dur ?? 0.12, ...(o.back !== undefined ? { back: o.back, backDur: 0.3 } : {}) }); },
    // a chunk of ceiling slams down
    slam: (x, w, at, o = {}) => { const bottom = o.to ?? F, h = o.h ?? 600; return slider('slam', at, o.d, { id: o.id, x, y: (o.from ?? C) - h, w, h, plain: true, to: [x, bottom - h], dur: o.dur ?? 0.22, ...(o.back !== undefined ? { back: o.back, backDur: 0.5 } : {}) }); },
    // spikes pop out of the floor (or hang down / stick out of a wall with dir)
    pop: (x0, x1, at, o = {}) => { const top = o.top ?? F, dir = o.dir || 'up', id = o.id || nid('pop');
      ent({ type: 'spikes', id, hidden: true, dir, x: x0, y: dir === 'up' ? top - 20 : top, w: x1 - x0, ...(o.h ? { h: o.h } : {}) });
      on(at, { t: id, a: 'show', ...(o.d ? { d: o.d } : {}) }, ...(o.off ? [{ t: id, a: 'hide', d: (o.d || 0) + o.off }] : [])); return id; },
    // visible spikes; hideAt pulls them in
    spikes: (x0, x1, o = {}) => ent({ type: 'spikes', id: o.id || nid('sp'), dir: o.dir || 'up', x: x0, y: (o.dir === 'down' ? (o.top ?? C) : (o.top ?? F) - 20), w: x1 - x0 }),
    // a moving wall of spikes
    teeth: (x, y, w, h, dir, to, dur, at, o = {}) => { const id = o.id || nid('teeth'); ent({ type: 'slider', id, style: 'teeth', dir, hazard: true, solid: false, lin: true, hidden: o.hidden !== false, x, y, w, h, to, dur, ...(o.back !== undefined ? { back: o.back, backDur: o.backDur ?? dur } : {}) }); on(at, { t: id, a: 'go', ...(o.d ? { d: o.d } : {}) }, ...(o.off ? [{ t: id, a: 'hide', d: (o.d || 0) + o.off }] : [])); return id; },
    // an unseen block appears in mid-air
    bonk: (x, y, w, h, at, o = {}) => { const id = o.id || nid('bonk'); ent({ type: 'block', id, x, y, w, h, hidden: true }); on(at, { t: id, a: 'show', ...(o.d ? { d: o.d } : {}) }, ...(o.off ? [{ t: id, a: 'hide', d: (o.d || 0) + o.off }] : [])); return id; },
    // a saw rolls in from the wall; it is neither drawn nor solid until then
    roll: (x, y, vx, at, o = {}) => { const id = nid('roll'); ent({ type: 'roller', sneak: true, id, x, y, size: o.size || 36, vx }); on(at, { t: id, a: 'release', ...(o.d ? { d: o.d } : {}) }); return id; },
    spring: (x, w = 40, power = 1200, top = F, o = {}) => ent({ type: 'spring', id: o.id || nid('spr'), x, y: top - 14, w, power, ...o }),
    oneway: (x, y, w) => ent({ type: 'oneway', x, y, w }),
    exit: (x, top = F, o = {}) => ent({ type: 'exit', id: 'exit', x, y: top - 56, ...o }),
    // the gate slides away
    flee: (x, top, at, o = {}) => on(at, { t: 'exit', a: 'move', p: { to: [x, top - 56], dur: o.dur ?? 0.3 }, ...(o.d ? { d: o.d } : {}) }),
    // a gate that is not a gate
    fake: (x, top = F, o = {}) => ent({ type: 'exit', id: o.id || nid('fake'), decoy: true, real: true, x, y: top - 56 }),
    plate: (id, x, top = F) => ent({ type: 'plate', id, x, y: top - 8, w: 40 }),
    press: (id, x, w, o = {}) => ent({ type: 'piston', id, x, y: 130 - 330, w, h: 330, travel: (o.top ?? F) - 130, rest: 1.2, down: 0.2, hold: 0.35, up: 0.4, ...o }),
    belt: (id, x, w, speed, top = F) => ent({ type: 'conveyor', id, x, y: top, w, speed }),
    flag: (x, top = F) => ent({ type: 'checkpoint', id: nid('cp'), x, y: top - 48 }),
  };
  let spawn = { x: 120, y: F - 24 }; k.start = (x, top = F) => { spawn = { x, y: top - 24 }; };
  build(k);
  // cut trap pieces out of the floors
  const solids = [[0, 0, 40, 720], [W - 40, 0, 40, 720], [0, 0, W, C]];
  for (const [x0, x1, top, cuts] of grounds) { let x = x0; for (const [a, b] of cuts.sort((p, q) => p[0] - q[0])) { if (a > x) solids.push([x, top, a - x, 720 - top]); x = b; } if (x1 > x) solids.push([x, top, x1 - x, 720 - top]); }
  return { world, id, num, name, difficulty, camera: W > 1280 ? 'scroll' : 'fixed', width: W, height: 720, spawn, solids: [...solids, ...S], entities: E, triggers: T, hints, solution, ...extra };
}
