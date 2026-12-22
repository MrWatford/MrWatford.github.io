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
  const W = extra.width || 1280, S = [], E = [], T = [], grounds = [], roofs = []; let n = 0;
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
    // o: { ice: true } slippery, { snow: true } slow, { id } so ice can be thawed or frozen later, { wet: true } starts thawed
    floor: (x0, x1, top = F, o = {}) => grounds.push([x0, x1, top, [], o]),
    ice: (x0, x1, top = F, o = {}) => grounds.push([x0, x1, top, [], { ice: true, ...o }]),
    snow: (x0, x1, top = F, o = {}) => grounds.push([x0, x1, top, [], { snow: true, ...o }]),
    // a free-standing block of ice that act 'melt' can remove (o.time = seconds to melt)
    block: (id, x, y, w, h, o = {}) => ent({ type: 'ice', id, melts: true, x, y, w, h, ...o }),
    wind: (id, x, y, w, h, force, o = {}) => ent({ type: 'wind', id, x, y, w, h, force, ...o }),
    // an icicle hangs in plain sight; with `at` it falls
    icicle: (x, at, o = {}) => { const id = o.id || nid('ici'); ent({ type: 'icicle', id, x, y: o.y ?? C, w: o.w || 24, h: o.h || 56 }); if (at !== undefined && at !== null) on(at, { t: id, a: 'fall', ...(o.d ? { d: o.d } : {}) }); return id; },
    // a snowball rolls in and grows
    ball: (x, y, vx, at, o = {}) => { const id = nid('ball'), size = o.size || 32; ent({ type: 'roller', sneak: true, snow: true, id, x, y: y - size, size, vx, grow: o.grow ?? 16, max: o.max || 60 }); on(at, { t: id, a: 'release', ...(o.d ? { d: o.d } : {}) }); return id; },
    // a wall of snow that chases the runner
    avalanche: (x0, x1, speed, at, o = {}) => { const id = o.id || nid('ava'); ent({ type: 'slider', id, style: 'avalanche', dir: speed < 0 ? 'left' : 'right', hazard: true, solid: false, lin: true, hidden: true, x: x0, y: C, w: o.w || 200, h: 640, to: [x1, C], dur: Math.abs((x1 - x0) / speed) }); on(at, { t: id, a: 'go', ...(o.d ? { d: o.d } : {}) }); return id; },
    box: (x, y, w, h) => S.push([x, y, w, h]),
    // ---- gravity (World 5). Ceilings are floors too: once a room calls roof(), only the listed pieces of ceiling exist.
    roof: (x0, x1, bottom = C) => roofs.push([x0, x1, bottom, []]),
    // a piece of ceiling flies off
    rdrop: (x0, x1, at, o = {}) => { const g = roofs.find(q => q[0] <= x0 && q[1] >= x1); g[3].push([x0, x1]); return slider('rdrop', at, o.d, { id: o.id, plain: true, x: x0, y: 0, w: x1 - x0, h: g[2], to: [x0, -260], dur: o.dur ?? 0.36, ...(o.back !== undefined ? { back: o.back, backDur: 0.4 } : {}) }); },
    // a gap in the ceiling with visible spikes
    rpit: (x0, x1) => { S.push([x0, 0, x1 - x0, 24]); ent({ type: 'spikes', dir: 'down', x: x0, y: 24, w: x1 - x0 }); },
    // spikes pop out of the ceiling / out of a wall (side 'l' or 'r', from height y0 to y1)
    cpop: (x0, x1, at, o = {}) => k.pop(x0, x1, at, { top: C, ...o, dir: 'down' }),
    wpop: (side, y0, y1, at, o = {}) => { const id = o.id || nid('wp'); ent({ type: 'spikes', id, hidden: true, dir: side === 'r' ? 'left' : 'right', x: o.x ?? (side === 'r' ? W - 60 : 40), y: y0, w: 20, h: y1 - y0 });
      on(at, { t: id, a: 'show', ...(o.d ? { d: o.d } : {}) }, ...(o.off ? [{ t: id, a: 'hide', d: (o.d || 0) + o.off }] : [])); return id; },
    // field: gravity points dir while inside; line: passing through changes gravity for good
    field: (id, x, y, w, h, dir, o = {}) => ent({ type: 'field', id, x, y, w, h, dir, ...o }),
    line: (id, x, to, o = {}) => ent({ type: 'flip', id, x, y: o.y ?? C, w: 12, h: o.h ?? F - C, to, ...(o.hidden ? { hidden: true } : {}) }),
    // the room itself changes gravity
    turn: (at, to, o = {}) => on(at, { t: '@grav', a: 'set', p: { to, ...(o.scale ? { scale: o.scale } : {}) }, ...(o.d ? { d: o.d } : {}) }),
    orbit: (id, cx, cy, r, w, speed, phase = 0) => ent({ type: 'orbit', id, cx, cy, r, w, speed, phase }),
    // a saw that rolls along the ceiling
    croll: (x, vx, at, o = {}) => { const id = nid('roll'); ent({ type: 'roller', sneak: true, up: true, id, x, y: C, size: o.size || 34, vx }); on(at, { t: id, a: 'release', ...(o.d ? { d: o.d } : {}) }); return id; },
    cexit: (x, bottom = C, o = {}) => ent({ type: 'exit', id: 'exit', flip: true, x, y: bottom, ...o }),
    cfake: (x, bottom = C, o = {}) => ent({ type: 'exit', id: o.id || nid('fake'), flip: true, decoy: true, real: true, x, y: bottom }),
    // a pit with visible spikes at the bottom
    pit: (x0, x1) => { S.push([x0, 680, x1 - x0, 40]); ent({ type: 'spikes', x: x0, y: 660, w: x1 - x0 }); },
    // floor between x0 and x1 falls away
    drop: (x0, x1, at, o = {}) => { const g = grounds.find(q => q[0] <= x0 && q[1] >= x1 && (o.top === undefined || q[2] === o.top)); const top = g[2]; g[3].push([x0, x1]);
      return slider('drop', at, o.d, { ...(g[4].ice ? { ice: true } : {}), ...(g[4].snow ? { snow: true } : {}), id: o.id, x: x0, y: top, w: x1 - x0, h: 720 - top, to: [x0, 900], dur: o.dur ?? 0.36, ...(o.back !== undefined ? { back: o.back, backDur: 0.4 } : {}) }); },
    // a loose slab that falls (or goes anywhere) when set off
    slab: (x, y, w, at, o = {}) => slider('slab', at, o.d, { id: o.id, x, y, w, h: o.h || 20, to: o.to || [x, 900], dur: o.dur ?? 0.4, lin: o.lin, ...(o.ice ? { ice: true } : {}), ...(o.back !== undefined ? { back: o.back, backDur: o.backDur ?? 0.4 } : {}) }),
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
  const solids = [[0, 0, 40, 720], [W - 40, 0, 40, 720]]; if (!roofs.length) solids.push([0, 0, W, C]);
  for (const [x0, x1, b, cuts] of roofs) { let x = x0; for (const [a, z] of cuts.sort((p, q) => p[0] - q[0])) { if (a > x) solids.push([x, 0, a - x, b]); x = z; } if (x1 > x) solids.push([x, 0, x1 - x, b]); }
  for (const [x0, x1, top, cuts, o] of grounds) {
    const frosty = o.ice || o.snow, put = (a, b) => { if (!frosty) solids.push([a, top, b - a, 720 - top]); else E.unshift({ type: 'ice', ...(o.id ? { id: o.id } : {}), x: a, y: top, w: b - a, h: 720 - top, ...(o.snow ? { snow: true } : {}), ...(o.wet ? { wet: true } : {}) }); };
    let x = x0; for (const [a, b] of cuts.sort((p, q) => p[0] - q[0])) { if (a > x) put(x, a); x = b; } if (x1 > x) put(x, x1);
  }
  return { world, id, num, name, difficulty, camera: W > 1280 ? 'scroll' : 'fixed', width: W, height: 720, spawn, solids: [...solids, ...S], entities: E, triggers: T, hints, solution, ...extra };
}
