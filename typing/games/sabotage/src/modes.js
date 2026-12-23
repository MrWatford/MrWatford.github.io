// The ten ways to play. Each rule set below plugs into sim.js through a few named hooks. No page code here.
// Hooks: opp, cool, events, setup, step, check, settle, finish, usable, vision, quiet, pub, mind (hidden-side modes: brain + public info only),
// team (co-op modes, where nobody has a secret), act, near.
import { makeCase, caseSize, dailyPlan } from './case.js';
const S = 20, secs = n => n * S;
export const MODES = {
  classic: { name: 'Classic', tag: 'Finish the jobs. Find the saboteur.', mins: '4 to 12 min', sides: true, crew: 'Finish every job, or vote every saboteur into containment.', opp: 'Match the crew in number, or let a big alarm run out.' },
  advanced: { name: 'Advanced', tag: 'Fifteen roles, each with a trick.', mins: '4 to 12 min', sides: true, crew: 'Same goal as Classic, but most people have a special skill.', opp: 'Same goal as Classic, with tricks like masks and fake markers.' },
  detective: { name: 'Detective', tag: 'One mystery. One right answer.', mins: '4 to 8 min', goal: 'Something is missing. Read the clues, talk to people, then name who took it and where it is hidden.' },
  blackout: { name: 'Blackout', tag: 'Turn the lights back on, room by room.', mins: '4 to 9 min', sides: true, crew: 'Light every marked room before the backup batteries run out, or contain every saboteur.', opp: 'Keep it dark. Cut the lights, and match the crew in number.' },
  infection: { name: 'Infection', tag: 'A computer glitch is spreading.', mins: '3 to 7 min', team: true, goal: 'Your whole team is on the same side. Protect every core before the glitch takes over most of the station.' },
  lockdown: { name: 'Lockdown', tag: 'Five emergencies. Doors that keep changing.', mins: '3 to 6 min', team: true, goal: 'Your whole team is on the same side. Finish each stage before its clock runs out. Doors change every stage.' },
  escape: { name: 'Escape', tag: 'Get the engines ready, then run.', mins: '4 to 10 min', sides: true, crew: 'Ready every system. Then get to the exit before the countdown ends. At least half the crew must make it, and more crew than saboteurs.', opp: 'Slow them down until time runs out, or leave too few of them at the exit.' },
  daily: { name: 'Daily Mystery', tag: 'Everyone gets the same case today.', mins: '4 to 8 min', goal: 'A new case every day, with a special tool and a dare. Earn up to three stars.' },
  explore: { name: 'Free Exploration', tag: 'Look around. Try anything. No clock.', mins: 'as long as you like', goal: 'Learn the game step by step, or practice any role, job or emergency.' },
  custom: { name: 'Custom Match', tag: 'You make the rules.', mins: 'you choose', sides: true, crew: 'It depends on the mission you pick.', opp: 'It depends on the mission you pick.' }
};
/** Short games for the last few minutes of class. */
export const BREAKS = [{ mins: 3, mode: 'lockdown', set: { pace: 'quick', count: 5, difficulty: 'beginner' } }, { mins: 5, mode: 'blackout', set: { pace: 'quick', count: 7, difficulty: 'normal' } }, { mins: 8, mode: 'classic', set: { pace: 'quick', count: 8, difficulty: 'normal' } }];
export const EVAC = { orbital: 'dock', frost: 'garage', deep: 'moon' };
const roomOf = (sim, id) => sim.map.regions.find(r => r.id === id), alive = (sim, team) => sim.chars.filter(c => !c.out && (!team || c.team === team));
const workRooms = sim => sim.rooms.filter(r => sim.jobs.some(j => j.room === r.id)), pickStation = (sim, room) => sim.rng.pick(sim.jobs.filter(j => j.room === room));
const go = (st, c, dur, extra = {}) => ({ kind: 'work', x: st.x + ((c.id % 3) - 1) * 20, y: st.y + (c.id % 2) * 8, station: st, dur, ...extra });

/* ---------- shared "systems": several different people must each do their part ---------- */
const needNow = (sim, n) => n.redo ? 1 : Math.max(1, Math.min(n.need, sim.needCap));
/** How many different people each system needs. Crews with many saboteurs get a lighter load. */
const share = (sim, crew, k) => { const each = crew / Math.max(1, sim.oppTotal); return Math.max(2, Math.round(crew * k * (each < 3.2 ? .62 : each < 3.6 ? .7 : 1))); };
function dealNodes(sim, rooms, need) { sim.needCap = alive(sim, 'crew').length; sim.nodes = rooms.map((r, i) => ({ id: i, station: pickStation(sim, r.id), room: r.id, need, by: [], fake: [], on: false, redo: false, shown: 0 })); nodeTasks(sim); }
function nodeTasks(sim) {
  for (const n of sim.nodes) if (!n.on && n.by.length >= needNow(sim, n)) { n.on = true; sim.fx.push({ kind: 'node', id: n.id, x: n.station.x, y: n.station.y }); sim.record('node', { place: n.room }); }
  for (const c of sim.chars) c.tasks = sim.nodes.filter(n => !n.on && !n.by.includes(c.id) && !n.fake.includes(c.id)).map(n => c.tasks.find(t => t.station === n.station && !t.done) || { station: n.station, done: false, prog: 0, dur: sim.rng.int(190, 330), bias: sim.rng.int(0, 1500), cover: c.team === 'opp' }); // everyone has their own favorite order, so the crew spreads out
  sim.total = sim.nodes.reduce((a, n) => a + needNow(sim, n), 0); sim.done = sim.nodes.reduce((a, n) => a + (n.on ? needNow(sim, n) : Math.min(n.by.length, needNow(sim, n))), 0);
}
/** Like the mission bar, the small progress marks only update every 15 seconds. */
const tally = sim => { if (sim.t % (15 * S) === 0) for (const n of sim.nodes) n.shown = n.by.length; };
const nodes = {
  finish(sim, c, s) { const n = sim.nodes.find(q => q.station === s && !q.on); if (!n) return; if (c.team === 'crew') { if (!n.by.includes(c.id)) n.by.push(c.id); } else n.fake.push(c.id); nodeTasks(sim); },
  settle(sim) { sim.needCap = alive(sim, 'crew').length; nodeTasks(sim); },
  jobs(sim) { const l = sim.nodes.filter(n => !n.on).map(n => n.station); return l.length ? l : sim.jobs; }
};
const sidesLeft = sim => { const o = alive(sim, 'opp').length, c = alive(sim, 'crew').length; if (!o) { sim.end('crew', 'Every saboteur is in containment.'); return true; } if (o >= c) { sim.end('opp', 'The saboteurs match the crew in number and take over.'); return true; } return false; };

const blackout = {
  ...nodes, cool: each => each < 3.2 ? 2.8 : each < 3.6 ? 1.6 : each > 4.5 ? .8 : 1.12, events: () => [],
  setup(sim, r) { const quick = sim.paceName === 'quick', rooms = r.shuffle(workRooms(sim)).slice(0, quick ? 6 : 8), crew = alive(sim, 'crew').length; dealNodes(sim, rooms, share(sim, crew, quick ? .5 : .62)); sim.limit = secs(quick ? 330 : 480); for (const c of sim.chars) c.cutCool = secs(35); },
  gloom(sim, eyes) { return !!eyes && !this.lit(sim, sim.nav.place(eyes.x, eyes.y)); },
  lit: (sim, place) => !!sim.nodes.find(n => n.on && n.room === place),
  vision(sim, c) { const lit = this.lit(sim, sim.nav.place(c.x, c.y)); return c.team === 'opp' ? (lit ? 420 : 300) : lit ? 390 : 185; },
  step(sim) { tally(sim); for (const c of sim.chars) if (c.cutCool > 0) c.cutCool--; if (sim.t >= sim.limit) sim.end('opp', 'The backup batteries ran out before the lights came back.'); },
  check(sim) { if (sidesLeft(sim)) return; if (sim.nodes.every(n => n.on)) sim.end('crew', 'Every room is lit again.'); },
  canCut(sim, c) { if (c.team !== 'opp' || c.out || c.cutCool > 0 || sim.phase !== 'play') return null; const n = sim.nodes.find(q => q.on && q.room === sim.nav.place(c.x, c.y)); return n && Math.hypot(n.station.x - c.x, n.station.y - c.y) < 130 ? n : null; },
  cut(sim, c) {
    const n = this.canCut(sim, c); if (!n) return false; n.on = false; n.redo = true; n.by = []; n.fake = []; c.cutCool = secs(48); c.stats.cuts = (c.stats.cuts || 0) + 1; for (const p of alive(sim, 'opp')) p.cutCool = Math.max(p.cutCool, secs(16));
    sim.record('cut', { who: c.id, place: n.room }); sim.fx.push({ kind: 'cut', place: n.room }); nodeTasks(sim);
    for (const o of sim.chars) if (!o.out && o !== c && !o.brain.partners.includes(c.id) && Math.hypot(o.x - c.x, o.y - c.y) < 380 && sim.nav.sees(o.x, o.y, c.x, c.y)) { o.brain.notes.push({ kind: 'cutter', who: c.mask ?? c.id, place: n.room, t: sim.t, src: 'seen' }); o.brain.susp[c.mask ?? c.id] = Math.min(9, o.brain.susp[c.mask ?? c.id] + 3.4); }
    return true;
  },
  pub: sim => ({ kind: 'blackout', lit: sim.nodes.filter(n => n.on).map(n => ({ room: n.room, x: n.station.x, y: n.station.y })), left: sim.limit - sim.t }),
  mind(c, pub, k) { // a saboteur who is alone may go and cut a lit room
    if (c.team !== 'opp' || c.cutCool > 0 || !pub.mode.lit.length) return null; const eyes = c.brain.visible.filter(v => !c.brain.partners.includes(v.id)).length; if (eyes > 0 || !k.rng.chance(.35 * k.D.bold + .1)) return null;
    const n = pub.mode.lit.map(l => ({ l, d: k.dist(c, l) + k.rng.range(0, 500) })).sort((a, b) => a.d - b.d)[0].l; return { kind: 'cut', x: n.x + 24, y: n.y + 14 };
  },
  act(sim, c, g) { if (g.kind !== 'cut') return false; const eyes = c.brain.visible.filter(v => !c.brain.partners.includes(v.id)).length; if (eyes || !this.cut(sim, c)) c.cutCool = Math.max(c.cutCool, secs(8)); return true; }
};

const escape = {
  ...nodes, cool: (each, sim) => (each < 3.2 ? 4.4 : each > 4.5 ? .72 : 1.08) * (sim.paceName === 'quick' && sim.oppTotal > 1 ? (sim.oppTotal * (each + 1) > 11 ? .3 : .45) : 1),
  setup(sim, r) { const quick = sim.paceName === 'quick', evac = EVAC[sim.map.id], crew = alive(sim, 'crew').length, rooms = r.shuffle(workRooms(sim).filter(q => q.id !== evac)).slice(0, quick ? (sim.chars.length > 11 ? 6 : 5) : 7); sim.evac = evac; dealNodes(sim, rooms, share(sim, crew, quick ? .8 : .68)); sim.limit = secs(quick ? 390 : 540); sim.count = null; const e = roomOf(sim, evac); sim.evacSpots = []; for (let i = 0; i < 400 && sim.evacSpots.length < 20; i++) { const x = r.range(e.x + 30, e.x + e.w - 30), y = r.range(e.y + 30, e.y + e.h - 20); if (sim.nav.free(x, y, 18) && sim.nav.place(x, y) === evac && sim.nav.dist(x, y, sim.button.x, sim.button.y) < 1e8) sim.evacSpots.push([Math.round(x), Math.round(y)]); } },
  aboard: (sim, team) => alive(sim, team).filter(c => sim.nav.place(c.x, c.y) === sim.evac),
  step(sim) {
    tally(sim); if (sim.count !== null) { if (--sim.count > 0) return; const c = this.aboard(sim, 'crew').length, o = this.aboard(sim, 'opp').length, all = alive(sim, 'crew').length, half = Math.ceil(all / 2); sim.aboard = this.aboard(sim).map(q => q.id); if (c >= half && c > o) sim.end('crew', `${c} of ${all} crew made it to ${sim.placeName(sim.evac)} in time.`); else sim.end('opp', c <= o ? 'There were not more crew than saboteurs at the exit.' : `Only ${c} of ${all} crew made it to the exit.`); return; }
    if (sim.t >= sim.limit) sim.end('opp', 'The launch window closed before every system was ready.');
  },
  check(sim) { if (sidesLeft(sim)) return; if (sim.count === null && sim.nodes.every(n => n.on) && sim.event?.type !== 'engine') { sim.count = secs(sim.paceName === 'quick' ? 40 : 45); sim.countFull = sim.count; if (sim.event) sim.endEvent('launch power'); sim.eventReady = Infinity; sim.record('launch', {}); sim.fx.push({ kind: 'launch' }); for (const c of sim.chars) if (!c.human) { sim.stopWork(c); c.brain.goal = null; c.brain.rest = 0; } } },
  quiet: sim => sim.count !== null,
  pub: sim => ({ kind: 'escape', count: sim.count, spots: sim.evacSpots, evac: sim.evac, left: sim.limit - sim.t }),
  mind(c, pub, k) { if (pub.mode.count === null) return null; if (c.team === 'opp' && c.cool <= 0 && c.brain.visible.some(v => !c.brain.partners.includes(v.id) && v.d < 200) && k.rng.chance(.3)) return null; const s = pub.mode.spots[(c.id * 7) % pub.mode.spots.length]; return c.brain.here === pub.mode.evac && Math.hypot(c.x - s[0], c.y - s[1]) < 60 ? { kind: 'walk', x: c.x, y: c.y, wait: 12, why: 'wait for the launch' } : { kind: 'walk', x: s[0], y: s[1], wait: 12, why: 'run for the exit' }; }
};

/* ---------- co-op: nobody has a secret, so the team may plan together ---------- */
const claimed = (sim, c, key) => { const id = sim.claims[key]; const o = id == null ? null : sim.chars[id]; return o && o !== c && !o.out && !o.glitch && (o.brain.goal?.key === key || o.doing?.key === key); };
const choose = (sim, c, list) => { const l = list.filter(q => !claimed(sim, c, q.key) && (!q.mine || q.mine === c.id)).map(q => ({ q, d: sim.nav.dist(c.x, c.y, q.station.x, q.station.y) - (q.first || 0) })).filter(q => q.d < 1e8).sort((a, b) => a.d - b.d)[0]?.q; if (l) sim.claims[l.key] = c.id; return l; };
const LV = { beginner: 0, normal: 1, hard: 2, expert: 3 };

const infection = {
  opp: () => 0, events: () => [], coop: true,
  setup(sim, r) {
    const lv = LV[sim.difficulty], rooms = workRooms(sim), quick = sim.paceName === 'quick'; for (const c of sim.chars) c.tasks = []; sim.claims = {}; sim.total = sim.done = 0;
    sim.zones = rooms.map(q => ({ id: q.id, name: q.name, bad: false, safe: 0, core: false, need: 0, got: 0, station: pickStation(sim, q.id), near: rooms.filter(o => o !== q).sort((a, b) => sim.travel(q.id, a.id) - sim.travel(q.id, b.id)).slice(0, 3).map(o => o.id) }));
    for (const z of r.shuffle(sim.zones).slice(0, quick ? (sim.chars.length > 11 ? 6 : 5) : 7)) { z.core = true; z.need = 3; } const start = r.shuffle(sim.zones.filter(z => !z.core)).slice(0, 2 + (lv > 1)); for (const z of start) z.bad = true;
    sim.maxBad = Math.ceil(sim.zones.length * .6); sim.gap = secs([25, 19, 16, 13.5][lv]) * (5 / sim.chars.length) ** .8; sim.nextSpread = Math.round(sim.gap); sim.nextCarry = secs(30); sim.limit = secs(quick ? 420 : 600); sim.warn = null; sim.worst = start.length; sim.cleaned = 0;
  },
  bad: sim => sim.zones.filter(z => z.bad).length,
  spread(sim, z, how) { if (!z || z.bad || z.shield || z.safe > sim.t) return false; z.bad = true; z.got = 0; sim.record('spread', { place: z.id, how }); sim.fx.push({ kind: 'glitch', place: z.id }); sim.worst = Math.max(sim.worst, this.bad(sim)); return true; },
  step(sim) {
    if (sim.t >= sim.limit) return sim.end('opp', 'Backup power ran out before every core was protected.'); const r = sim.rng; if (sim.t >= sim.nextSpread) { sim.gap = Math.max(sim.gap * .97, secs(6)); sim.nextSpread = sim.t + Math.round(sim.gap); // one new room each time, no matter how many are glitched, so it can never run away
      const next = r.shuffle(sim.zones.filter(z => !z.bad && !z.shield && z.safe <= sim.t && z.near.some(n => sim.zones.find(q => q.id === n).bad))); this.spread(sim, next[0], 'next door'); }
    if (sim.t % 10 === 0) for (const c of sim.chars) { if (c.type !== 'robot' || c.human || c.out) continue; const z = sim.zones.find(q => q.id === c.brain.here); if (c.zoneWas !== z?.id) { c.zoneWas = z?.id; c.zoneAt = sim.t; } const stay = sim.t - c.zoneAt; if (!c.glitch && z?.bad && stay > secs(11) && sim.chars.filter(o => o.glitch).length < (sim.chars.length > 5 ? 2 : 1)) { c.glitch = true; sim.stopWork(c); c.brain.goal = null; sim.record('carrier', { who: c.id }); sim.fx.push({ kind: 'carrier', who: c.id }); } else if (c.glitch && z && !z.bad && stay > secs(7) && sim.t >= sim.nextCarry && this.spread(sim, z, 'carried')) sim.nextCarry = sim.t + secs(25); }
    const n = this.bad(sim); if (n >= sim.maxBad) { sim.warn ??= secs(20); if (--sim.warn <= 0) sim.end('opp', `The glitch took ${n} rooms at once.`); } else sim.warn = null;
  },
  check(sim) { if (sim.zones.every(z => !z.core || z.shield)) sim.end('crew', 'Every core is protected. The glitch has nowhere to go.'); },
  usable(sim, c, s) { if (!s.task || c.glitch) return false; const z = sim.zones.find(q => q.station === s); return !!z && (z.bad || this.open(sim, c, z)); },
  /** Anyone can charge a core. When a player is aboard, only the player's badge can lock it in. */
  open: (sim, c, z) => z.core && !z.shield && (!sim.me || c.human || z.got < z.need - 1),
  finish(sim, c, s) { const z = sim.zones.find(q => q.station === s); if (!z) return; c.stats.tasks++; sim.fx.push({ kind: 'done', x: s.x, y: s.y, who: c.id }); if (z.bad) { z.bad = false; z.safe = sim.t + secs(22); sim.cleaned++; sim.record('clean', { who: c.id, place: z.id }); } else if (this.open(sim, c, z) && (z.got = Math.min(z.need, z.got + 1)) >= z.need) { z.shield = true; sim.record('shield', { who: c.id, place: z.id }); sim.fx.push({ kind: 'node', x: s.x, y: s.y }); } },
  near(sim, c) { if (c.glitch) return null; const o = sim.chars.filter(q => q.glitch && Math.hypot(q.x - c.x, q.y - c.y) < 74 && sim.nav.sees(c.x, c.y, q.x, q.y))[0]; return o ? { kind: 'restart', who: o.id, label: 'Restart' } : null; },
  touch(sim, c, o) { if (!o.glitch) return false; o.glitch = false; o.zoneAt = sim.t; o.brain.goal = null; c.stats.fixes++; sim.record('restart', { who: c.id, victim: o.id }); sim.fx.push({ kind: 'done', x: o.x, y: o.y, who: c.id }); return true; },
  team(sim, c) {
    const r = sim.rng; if (c.glitch) { const q = r.pick(sim.zones), p = roomOf(sim, q.id); return { kind: 'walk', x: p.cx + r.range(-60, 60), y: p.y + p.h * .72, wait: 150 }; }
    if (!c.human) { const o = this.near(sim, c); if (o) this.touch(sim, c, sim.chars[o.who]); }
    const sick = sim.chars.find(o => o.glitch); if (sick && c.type !== 'robot' && !claimed(sim, c, 'r' + sick.id) && r.chance(.5)) { sim.claims['r' + sick.id] = c.id; return { kind: 'walk', x: sick.x, y: sick.y + 10, wait: 2, key: 'r' + sick.id }; }
    const press = this.bad(sim) >= sim.maxBad - 2, l = choose(sim, c, sim.zones.filter(z => z.bad || this.open(sim, c, z)).map(z => ({ key: z.id, station: z.station, first: z.bad ? (press ? 1600 : z.core ? 700 : c.id % 2 ? 500 : -200) : 0 }))); if (l) return go(l.station, c, r.int(300, 430), { key: l.key });
    const p = r.pick(sim.rooms); return { kind: 'walk', x: p.cx, y: p.cy + 30, wait: 20 };
  }
};

export const STAGES = [
  { name: 'Power check', text: 'Reset every marked panel.', n: 3 }, { name: 'Twin locks', text: 'Two panels work as a pair. Finish both within 25 seconds.', n: 2, pair: true }, { name: 'Follow the spark', text: 'One panel wakes up at a time. Chase it.', n: 4, chain: true }, { name: 'Air sweep', text: 'More panels, fewer open doors.', n: 5 }, { name: 'Final release', text: 'Finish the last three within 35 seconds of each other.', n: 3, pair: true, last: true }
];
const lockdown = {
  opp: () => 0, events: () => [], coop: true,
  setup(sim) { const lv = LV[sim.difficulty]; for (const c of sim.chars) c.tasks = []; sim.claims = {}; sim.total = sim.done = 0; sim.lives = sim.livesFull = [4, 3, 3, 2][lv]; sim.stages = sim.paceName === 'quick' ? [STAGES[0], STAGES[1], STAGES[4]] : STAGES; sim.stage = -1; sim.rest = secs(6); sim.parts = []; sim.saved = 0; sim.missed = 0; },
  /** Shut a new set of doors, but never cut anybody or any panel off. */
  shuffleDoors(sim, n) { const b = sim.button, near = d => sim.chars.some(c => Math.abs(c.x - d.x - d.w / 2) < 110 && Math.abs(c.y - d.y - d.h / 2) < 120); for (const d of sim.map.doors) sim.nav.setDoor(d, false); let shut = 0; for (const d of sim.rng.shuffle(sim.map.doors)) { if (shut >= n) break; if (near(d)) continue; sim.nav.setDoor(d, true); if (sim.map.stations.every(s => sim.nav.dist(s.x, s.y, b.x, b.y) < 1e8) && sim.chars.every(c => sim.nav.dist(c.x, c.y, b.x, b.y) < 1e8)) shut++; else sim.nav.setDoor(d, false); } for (const c of sim.chars) { c.brain.path = null; if (!c.doing) c.brain.goal = null; } sim.shut = shut; },
  begin(sim, again) {
    const st = sim.stages[sim.stage], r = sim.rng, lv = LV[sim.difficulty]; this.shuffleDoors(sim, 2 + sim.stage + (lv > 1 ? 1 : 0)); const me = sim.me;
    if (!again) { const extra = st.pair ? 0 : Math.floor(Math.max(0, sim.chars.length - 4) / 2), rooms = r.shuffle(workRooms(sim)).slice(0, st.n + extra); sim.parts = rooms.map((q, i) => ({ id: i, station: pickStation(sim, q.id), room: q.id, done: false, at: 0, owner: null, on: !st.chain || i === 0 })); if (me) { const p = st.chain ? sim.parts.filter((_, i) => i % 2) : [sim.parts.slice().sort((a, b) => sim.nav.dist(me.x, me.y, a.station.x, a.station.y) - sim.nav.dist(me.x, me.y, b.station.x, b.station.y))[Math.min(1, sim.parts.length - 1)]]; for (const q of p) q.owner = me.id; } }
    const walk = p => (Math.min(...sim.chars.filter(c => p.owner == null || c.id === p.owner).map(c => sim.nav.dist(c.x, c.y, p.station.x, p.station.y)))) / 188, left = sim.parts.filter(p => !p.done); const need = st.chain ? left.reduce((a, p) => a + walk(p) * .62 + 13, 0) : Math.max(...left.map(walk)) * 1.25 + Math.ceil(left.length / sim.chars.length) * 16;
    sim.left = sim.leftFull = secs(Math.round(need + [30, 19, 12, 8][lv])); sim.record('stage', { n: sim.stage, name: st.name }); sim.fx.push({ kind: 'stage', name: st.name, text: st.text });
  },
  step(sim) {
    if (sim.rest > 0) { if (--sim.rest === 0) { sim.stage++; this.begin(sim); } return; } const st = sim.stages[sim.stage], win = secs(st.last ? 35 : 25);
    if (st.pair) { const first = Math.min(...sim.parts.filter(p => p.done).map(p => p.at)); if (first < Infinity && sim.t - first > win) { for (const p of sim.parts) p.done = false; sim.fx.push({ kind: 'slip' }); } sim.pairLeft = first < Infinity ? win - (sim.t - first) : null; } else sim.pairLeft = null;
    if (sim.parts.every(p => p.done)) { sim.saved += Math.round(sim.left / S); if (sim.stage === sim.stages.length - 1) return sim.end('crew', 'Every stage is clear and the doors are open.'); sim.rest = secs(7); for (const d of sim.map.doors) sim.nav.setDoor(d, false); sim.parts = []; for (const c of sim.chars) { c.brain.path = null; c.brain.goal = null; } sim.fx.push({ kind: 'clear' }); return; }
    if (--sim.left <= 0) { sim.lives--; sim.missed++; sim.fx.push({ kind: 'miss' }); sim.record('miss', { n: sim.stage }); if (sim.lives <= 0) return sim.end('opp', 'The station ran out of safety seals.'); this.begin(sim, true); }
  },
  /** On Beginner, a crew mate steps in for the player when time gets short. */
  cover: sim => sim.difficulty === 'beginner' && sim.left < sim.leftFull * .45,
  check() {},
  part(sim, c, s) { const p = sim.parts.find(q => q.station === s && !q.done && q.on); return p && (p.owner == null || p.owner === c.id || this.cover(sim)) ? p : null; },
  usable(sim, c, s) { return !!s.task && !sim.rest && !!this.part(sim, c, s); },
  finish(sim, c, s) { const p = this.part(sim, c, s); if (!p) return; p.done = true; p.at = sim.t; p.by = c.id; c.stats.tasks++; sim.fx.push({ kind: 'done', x: s.x, y: s.y, who: c.id }); sim.record('part', { who: c.id, place: s.room }); const n = sim.parts[p.id + 1]; if (sim.stages[sim.stage].chain && n) n.on = true; },
  team(sim, c) {
    const st = sim.stages[sim.stage], r = sim.rng, me = sim.me; if (!sim.rest && st) {
      const l = choose(sim, c, sim.parts.filter(p => !p.done && (p.on || st.chain) && (p.owner == null || p.owner === c.id || this.cover(sim))).map(p => ({ key: 'p' + p.id, station: p.station, part: p, first: p.on ? 900 : 0 })));
      if (l) { const wait = !l.part.on || (st.pair && me && sim.left > sim.leftFull * .4 && sim.parts.some(p => p.owner === me.id && !p.done && Math.hypot(p.station.x - me.x, p.station.y - me.y) > 260)); return wait && Math.hypot(l.station.x - c.x, l.station.y - c.y) < 60 ? { kind: 'walk', x: c.x, y: c.y, wait: 8, key: l.key } : wait ? { kind: 'walk', x: l.station.x, y: l.station.y + 10, wait: 4, key: l.key } : go(l.station, c, r.int(130, 210), { key: l.key }); }
    }
    const b = sim.button; return { kind: 'walk', x: b.x + r.range(-140, 140), y: b.y + r.range(20, 90), wait: r.int(20, 60) };
  }
};

/* ---------- mysteries ---------- */
const mystery = {
  opp: () => 0, events: () => [], coop: true, count: sim => 1 + caseSize(sim.difficulty),
  setup(sim, r) {
    for (const c of sim.chars) c.tasks = []; sim.total = sim.done = 0; const o = sim.opts; sim.kase = makeCase({ map: sim.map, seed: sim.seed, difficulty: sim.difficulty, story: o.story, people: sim.chars.slice(1).map(c => ({ id: c.id, name: c.name, type: c.type })) }); sim.found = new Set(); sim.asked = {}; sim.tries = sim.kase.tries; sim.hintsLeft = sim.kase.hints; sim.hintsUsed = 0; sim.guesses = [];
    const rooms = r.shuffle(workRooms(sim)); sim.chars.slice(1).forEach((c, i) => { const q = rooms[i % rooms.length], s = pickStation(sim, q.id); c.x = c.px = s.x + 40; c.y = c.py = s.y + 24; if (!sim.nav.free(c.x, c.y)) { c.x = c.px = s.x; c.y = c.py = s.y; } c.home = [q.id, rooms[(i + 5) % rooms.length].id]; });
    if (o.tool === 'security') sim.found.add('door');
  },
  step(sim) { if (sim.opts.dim) sim.dim = true; },
  check() {},
  vision: (sim, c) => sim.opts.dim && c.human ? 235 : c.team === 'opp' ? 420 : 390,
  gloom: sim => !!sim.opts.dim,
  clueAt: (sim, s) => sim.kase.clues.find(q => q.station === s && !sim.found.has(q.id)),
  usable(sim, c, s) { return c.human && !!s.task && !!this.clueAt(sim, s); },
  finish(sim, c, s) { const q = this.clueAt(sim, s); if (!q) return; sim.found.add(q.id); c.stats.tasks++; sim.record('clue', { id: q.id, place: q.room }); sim.fx.push({ kind: 'clue', id: q.id, x: s.x, y: s.y }); },
  near(sim, c) { if (!c.human) return null; const o = sim.chars.filter(q => q !== c && Math.hypot(q.x - c.x, q.y - c.y) < 78 && sim.nav.sees(c.x, c.y, q.x, q.y)).sort((a, b) => Math.hypot(a.x - c.x, a.y - c.y) - Math.hypot(b.x - c.x, b.y - c.y))[0]; return o ? { kind: 'talk', who: o.id, label: 'Talk' } : null; },
  team(sim, c) { const r = sim.rng, q = roomOf(sim, c.home[r.chance(.75) ? 0 : 1]), s = pickStation(sim, q.id); return { kind: 'walk', x: s.x + r.range(-50, 50), y: s.y + r.range(14, 46), wait: r.int(160, 420) }; },
  /** The final answer. Both parts must be right. */
  accuse(sim, who, room) { if (sim.outcome || sim.tries <= 0) return null; const k = sim.kase, a = who === k.culprit, b = room === k.hide; sim.guesses.push({ who, room, a, b }); sim.record('guess', { who, place: room, ok: a && b }); if (a && b) sim.end('crew', 'You solved the case.'); else if (--sim.tries <= 0) sim.end('opp', 'The case stays open. Here is what really happened.'); return { who: a, room: b }; }
};

const explore = {
  opp: () => 1, events: null, coop: true, free: true,
  setup(sim) { const me = sim.chars[0]; for (const c of sim.chars) { c.tasks = c === me ? sim.jobs.map(s => ({ station: s, done: false, prog: 0, dur: 200 })) : []; if (c !== me) { c.cool = 1e9; c.role = c.team === 'opp' ? 'saboteur' : 'explorer'; } } sim.total = 0; sim.done = 0; sim.eventReady = 0; sim.tried = new Set(); this.become(sim, sim.opts.role || 'explorer', sim.roleTeam(sim.opts.role || 'explorer')); },
  become(sim, role, team) { const me = sim.chars[0]; me.role = role; me.team = team; me.cool = 0; me.skillCool = 0; me.uses = Infinity; me.talkUses = 9; me.brain.partners = team === 'opp' ? [0] : []; me.mask = null; if (team === 'crew' && !sim.chars.some(c => c !== me && c.team === 'opp')) { sim.chars[1].team = 'opp'; sim.chars[1].role = 'saboteur'; sim.chars[1].brain.partners = [1]; } },
  step(sim) { const me = sim.chars[0]; me.uses = Infinity; me.talkUses = Math.max(me.talkUses, 3); me.skillCool = Math.min(me.skillCool, 3 * S); if (me.cool > 3 * S) me.cool = 3 * S; me.calledBriefing = false; sim.nextBriefing = 0; sim.eventReady = Math.min(sim.eventReady, sim.t + 2 * S); if (sim.event) sim.event.left = Math.max(sim.event.left, 2 * S + 1); for (const c of sim.chars) { if (!c.human) c.brain.seen = null; if (c.out && sim.t - c.outAt > secs(sim.incidents.some(i => !i.reported && i.victim === c.id) ? 60 : 5)) this.back(sim, c); for (const t of c.tasks) if (t.done && sim.t > (t.again ||= sim.t + 3 * S)) { t.done = false; t.again = 0; } } },
  back(sim, c) { const s = sim.map.spots[c.id % sim.map.spots.length]; sim.incidents = sim.incidents.filter(i => i.victim !== c.id); Object.assign(c, { out: false, how: null, outAt: null, x: s.x, y: s.y, px: s.x, py: s.y, settled: false, ghost: 0, doing: null }); sim.announced?.delete(c.id); for (const o of sim.chars) o.brain.knownOut.delete(c.id); sim.oppFound = 0; },
  marker(sim) { const me = sim.chars[0], v = sim.chars.find(c => c !== me && !c.out && c.team === 'crew'), by = sim.chars.find(c => c !== me && c.team === 'opp') || me; if (!v || sim.incidents.some(i => !i.reported)) return false; const s = sim.jobs.filter(j => { const d = sim.nav.dist(me.x, me.y, j.x, j.y); return d > 260 && d < 900; }).sort((a, b) => sim.nav.dist(me.x, me.y, a.x, a.y) - sim.nav.dist(me.x, me.y, b.x, b.y))[0] || sim.jobs[0]; v.x = s.x; v.y = s.y; v.out = true; v.outAt = sim.t; v.how = 'pulse'; const place = sim.nav.place(v.x, v.y); sim.incidents.push({ id: sim.uid++, x: v.x, y: v.y, place, t: sim.t, victim: v.id, by: by.id, trace: by.type, reported: false }); sim.record('pulse', { who: by.id, victim: v.id, place, x: v.x, y: v.y }); return place; },
  trouble(sim, type) { if (sim.event) return false; const o = sim.chars.find(c => c.team === 'opp' && !c.out) || sim.chars[0], t = o.team; o.team = 'opp'; sim.eventReady = 0; const ok = sim.startEvent(o, type); o.team = t; return ok; },
  reset(sim) { if (sim.event) sim.endEvent('reset'); for (const d of sim.map.doors) sim.nav.setDoor(d, false); sim.incidents = []; sim.decoys = []; sim.locks = {}; sim.jam = 0; for (const c of sim.chars) if (c.out) this.back(sim, c); for (const t of sim.chars[0].tasks) t.done = false; },
  check() {}, settle() {},
  finish(sim, c, s) { if (c.human && s.task) sim.tried.add(s.task); },
  vision: null,
  team(sim, c) { const r = sim.rng, s = r.pick(sim.jobs); return r.chance(.5) ? go(s, c, r.int(100, 200)) : { kind: 'walk', x: s.x + r.range(-50, 50), y: s.y + 30, wait: r.int(20, 90) }; }
};

/** Votes only: no jobs can win it. */
const hunt = { setup(sim) { sim.limit = secs(sim.paceName === 'quick' ? 420 : 600); }, step(sim) { if (sim.t >= sim.limit) sim.end('opp', 'Time ran out with a saboteur still aboard.'); }, check(sim) { sidesLeft(sim); }, pub: sim => ({ kind: 'hunt', left: sim.limit - sim.t }) };
export const RULES = { classic: {}, advanced: {}, blackout, escape, infection, lockdown, detective: mystery, daily: mystery, explore, hunt };
export const MISSIONS = { jobs: { name: 'Finish the jobs', rules: 'classic' }, lights: { name: 'Lights out', rules: 'blackout' }, escape: { name: 'Escape', rules: 'escape' }, hunt: { name: 'Votes only', rules: 'hunt' } };
export const SABOTAGE = { off: { name: 'No alarms', cool: 1.15, gap: Infinity }, calm: { name: 'Calm', cool: 1.25, gap: 1.7 }, normal: { name: 'Normal', cool: 1, gap: 1 }, wild: { name: 'Wild', cool: .78, gap: .5 } };
export const SIGHT = { near: { name: 'Short', k: .62 }, normal: { name: 'Normal', k: 1 }, far: { name: 'Long', k: 1.3 } };
export const CUSTOM = { mission: 'jobs', count: 8, opp: 2, map: 'orbital', difficulty: 'normal', pace: 'standard', rules: 'classic', want: null, exact: false, jobs: 6, goal: 100, calls: 1, talk: 45, vote: 24, sab: 'normal', sight: 'normal' };
/** Checks a custom set-up. Anything that cannot work is changed to the nearest thing that can, and every change is explained. */
export function fixCustom(raw, maps) {
  const c = { ...CUSTOM, ...raw }, notes = [], pick = (k, ok, d) => { if (!ok(c[k])) c[k] = d; };
  pick('mission', v => Object.hasOwn(MISSIONS, v), 'jobs'); pick('map', v => Object.hasOwn(maps, v), 'orbital'); pick('sab', v => Object.hasOwn(SABOTAGE, v), 'normal'); pick('sight', v => Object.hasOwn(SIGHT, v), 'normal'); pick('difficulty', v => Object.hasOwn(LV, v), 'normal'); pick('pace', v => v === 'quick' || v === 'standard', 'standard'); pick('rules', v => v === 'classic' || v === 'advanced', 'classic'); pick('goal', v => [60, 80, 100].includes(v), 100); pick('calls', v => [0, 1, 2, 3].includes(v), 1); pick('talk', v => [20, 32, 45, 60].includes(v), 45); pick('vote', v => [15, 24, 35].includes(v), 24);
  c.count = Math.max(5, Math.min(15, Math.round(+c.count) || 8)); c.opp = Math.max(1, Math.min(5, Math.round(+c.opp) || 1)); c.jobs = Math.max(2, Math.min(10, Math.round(+c.jobs) || 6)); c.exact = !!c.exact;
  const most = Math.floor((c.count - 2) / 2); if (c.opp > most) { notes.push(`${c.opp} saboteurs would win at once with ${c.count} aboard. Changed to ${most}.`); c.opp = most; }
  if (c.mission === 'lights' && c.sight !== 'normal') { notes.push('Lights out sets how far you can see, so sight went back to Normal.'); c.sight = 'normal'; }
  if (c.mission === 'lights' && c.sab !== 'normal' && c.sab !== 'off') { notes.push('Lights out has no alarms, so alarms went to No alarms.'); c.sab = 'off'; } else if (c.mission === 'lights') c.sab = 'off';
  if (c.mission !== 'jobs' && c.goal !== 100) { notes.push('Only Finish the jobs can end early, so the mission goal went back to all of it.'); c.goal = 100; }
  if (c.mission === 'hunt' && c.calls === 0 && c.sab === 'off') { notes.push('Votes only needs a way to meet, so everyone gets 1 call.'); c.calls = 1; }
  if (c.want && c.want !== 'crew' && c.want !== 'opp' && c.rules === 'classic') { notes.push('That role needs Advanced rules, so your role went to Surprise me.'); c.want = null; c.exact = false; }
  if (!c.want && c.exact) c.exact = false;
  return { c, notes };
}
export { dailyPlan };

/* ---------- scores: every mode is judged by its own goal ---------- */
export function grade(sim, me, flags = {}) {
  const o = sim.outcome, won = me ? o.team === me.team : o.team === 'crew', T = Math.round(sim.t / S), mmss = s => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`, st = me?.stats || {}, id = sim.modeId; let score = 0, facts = [], bonus = 0; const crew = me?.team !== 'opp';
  if (sim.kase) { const k = sim.kase, tries = sim.guesses.length, read = [...sim.found].filter(q => k.clues.some(c => c.id === q)).length; score = won ? Math.max(100, 1000 - (tries - 1) * 200 - sim.hintsUsed * 100 - Math.max(0, T - 240)) : 0; facts = [[mmss(T), 'time'], [`${read}/${k.clues.length}`, 'clues read'], [Object.keys(sim.asked).length, 'people questioned'], [sim.hintsUsed, 'hints'], [tries, tries === 1 ? 'answer given' : 'answers given']]; bonus = (tries === 1) + (id === 'daily' ? !!flags.dare : sim.hintsUsed === 0); }
  else if (id === 'infection') { const saved = sim.zones.filter(z => z.shield).length, all = sim.zones.filter(z => z.core).length; score = saved * 120 + (won ? 300 + (sim.maxBad - sim.worst) * 60 : 0) + (st.tasks || 0) * 15; facts = [[`${saved}/${all}`, 'cores protected'], [`${sim.worst}/${sim.maxBad}`, 'most rooms glitched'], [sim.cleaned, 'rooms cleaned'], [st.tasks || 0, 'panels by you'], [mmss(T), 'time']]; bonus = (sim.worst <= sim.maxBad - 2) + ((st.tasks || 0) + (st.fixes || 0) >= 3); }
  else if (id === 'lockdown') { const n = Math.max(0, won ? sim.stages.length : sim.stage); score = n * 150 + (won ? 200 : 0) + Math.max(0, sim.lives) * 100 + sim.saved * 4; facts = [[`${n}/${sim.stages.length}`, 'stages cleared'], [`${Math.max(0, sim.lives)}/${sim.livesFull}`, 'seals left'], [`${sim.saved} s`, 'time to spare'], [st.tasks || 0, 'panels by you'], [mmss(T), 'time']]; bonus = (sim.missed === 0) + ((st.tasks || 0) >= sim.stages.length); }
  else if (sim.M === blackout) { const lit = sim.nodes.filter(n => n.on).length, left = Math.max(0, Math.round((sim.limit - sim.t) / S)); score = crew ? lit * 80 + (won ? 250 + left : 0) + (st.votesRight || 0) * 60 : (sim.nodes.length - lit) * 70 + (won ? 300 : 0) + (st.cuts || 0) * 50 + (st.pulses || 0) * 60; facts = [[`${lit}/${sim.nodes.length}`, 'rooms lit'], [mmss(left), 'battery left'], crew ? [st.tasks || 0, 'panels by you'] : [st.cuts || 0, 'lights cut'], crew ? [`${st.votesRight}/${st.votesCast}`, 'votes on a saboteur'] : [st.pulses || 0, 'pulses']]; bonus = !me?.out + (crew ? (st.tasks || 0) >= 2 : (st.cuts || 0) + (st.pulses || 0) >= 2); }
  else if (sim.M === escape) { const ready = sim.nodes.filter(n => n.on).length, on = sim.aboard?.length || 0, meOn = !!sim.aboard?.includes(me?.id); score = crew ? ready * 80 + (won ? 250 : 0) + (meOn ? 150 : 0) + (st.votesRight || 0) * 60 : (won ? 400 : 0) + (st.pulses || 0) * 70; facts = [[`${ready}/${sim.nodes.length}`, 'systems ready'], [on, on === 1 ? 'person at the exit' : 'people at the exit'], [meOn ? 'You' : 'You did not', meOn ? 'made it out' : 'reach the exit'], crew ? [st.tasks || 0, 'panels by you'] : [st.pulses || 0, 'pulses']]; bonus = (crew ? meOn || (won && !me?.out) : !me?.out) + (crew ? (st.tasks || 0) >= 2 : (st.pulses || 0) >= 2); }
  else { score = (won ? 400 : 0) + (st.tasks || 0) * 30 + (st.fixes || 0) * 40 + (st.votesRight || 0) * 80 + (st.pulses || 0) * 70 + (me?.out ? 0 : 60); bonus = !me?.out + (crew ? (st.votesRight || 0) > 0 || (st.tasks || 0) >= 5 : (st.pulses || 0) >= 2); }
  return { won, score: Math.round(score), stars: won ? 1 + Number(bonus) : 0, facts: facts.map(([n, t]) => [n, n === 1 ? t.replace(/^people /, 'person ').replace(/^([a-z]+)s /, '$1 ').replace(/^(hint|pulse)s$/, '$1') : t]) };
}
