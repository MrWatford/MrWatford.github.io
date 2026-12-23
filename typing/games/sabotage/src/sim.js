// The authoritative match. No drawing or page code here, so it also runs in Node for testing.
import { makeRng } from './rng.js';
import { Nav } from './nav.js';
import * as AI from './ai.js';
import { phrase, clock } from './dialogue.js';
import { ROLES, CREW_ROLES, OPP_ROLES, SKILLS, TALK_SKILLS, wantsSkill, wantsTalkSkill } from './roles.js';
import { RULES, MISSIONS, SABOTAGE, SIGHT } from './modes.js';
export { ROLES };
export const TPS = 20, DT = 1 / TPS, SPEED = 188, REACH = 62, PULSE = 66, SYNC = 15 * TPS, TRACE = 14 * TPS;
export const CAST = ['Juniper', 'Gasket', 'Marlow', 'Pixel', 'Tavi', 'Sprocket', 'Quill', 'Indigo', 'Rivet', 'Fennel', 'Osprey', 'Dynamo', 'Clover', 'Bramble', 'Tinsel', 'Zephyr', 'Cricket', 'Atlas'];
export const TYPES = ['human', 'explorer', 'robot'];
export const PACES = { quick: { label: 'Quick', tasks: 5, open: 22, cool: .68, talk: 32, vote: 18 }, standard: { label: 'Standard', tasks: 7, open: 30, cool: .85, talk: 45, vote: 24 } };
export const EVENTS = {
  blackout: { name: 'Power blackout', secs: 50, fatal: false, sab: 'The crew can barely see until the relay board is reset. You still see well.' },
  air: { name: 'Air alarm', secs: 60, fatal: true, an: true, sab: 'Two mixers must be set within 60 seconds or your side wins.', lost: 'The air alarm ran out before both mixers were set.' },
  cold: { name: 'Deep freeze', secs: 70, fatal: true, sab: 'Everyone walks slower. Two heat panels must be set within 70 seconds or your side wins.', lost: 'The deep freeze set in before both heat panels were fixed.' },
  comms: { name: 'Radio failure', secs: 40, fatal: false, sab: 'No one can report or use sensors until the antenna is aimed.' },
  lockdown: { name: 'Door lockdown', secs: 40, fatal: false, sab: 'Some doors shut. The crew must take the long way around.' },
  flood: { name: 'Flooding', secs: 45, fatal: false, sab: 'The lower deck fills with water. Walking there is slow and its jobs close.' },
  engine: { name: 'Engine failure', secs: 45, fatal: false, sab: 'The mission bar stops. The crew cannot finish the mission until the engine runs.' },
  gravity: { name: 'Gravity failure', secs: 45, fatal: false, sab: 'Everyone floats and slides. It is hard to stop, turn or stay close to a friend.' },
  falsealarm: { name: 'False alarm', secs: 60, fatal: false, sab: 'It looks like the most dangerous alarm on this map, but nothing is wrong. The crew wastes time running to it.' },
  cameras: { name: 'Camera outage', secs: 45, fatal: false, sab: 'Door sensors stop. A marker made now has no floor scan, and its time is only a rough guess.' },
  navigation: { name: 'Navigation failure', secs: 45, fatal: false, sab: 'Maps and room names go blank, so the crew wanders more.' },
  drones: { name: 'Loose drones', secs: 45, fatal: false, plural: true, sab: 'Six cleaning drones fly around. Anyone they bump walks very slowly for a moment, even you.' },
  shutdown: { name: 'Equipment shutdown', secs: 45, fatal: false, an: true, sab: 'Machines in half the rooms switch off, so their jobs close.' },
  medical: { name: 'Health monitor failure', secs: 80, fatal: true, pair: true, sab: 'Two different people must restart the two monitors within 80 seconds or your side wins.', lost: 'Time ran out before two people restarted the health monitors.' },
  evac: { name: 'Evacuation canceled', secs: 45, fatal: false, plain: true, sab: 'Every 12 seconds, one more launch check joins the crew\'s job list. In Escape, the launch clock runs twice as fast.' }
};
export const oppCount = n => n <= 7 ? 1 : n <= 12 ? 2 : 3;
const navCache = new Map(), NONE = [];

export class Sim {
  constructor({ map, count = 8, seed = 1, difficulty = 'normal', pace = 'standard', human = null, want = null, exact = false, rules = 'classic', mode = rules, opts = {} }) {
    this.modeId = mode; this.opts = opts; this.M = RULES[mode === 'custom' ? MISSIONS[opts.mission || 'jobs'].rules : mode] || {}; this.coop = !!this.M.coop; this.paceName = pace; this.rules = rules; this.clock = clock; this.decoys = []; this.locks = {}; this.jam = 0; this.planted = null; this.entries = [];
    this.map = map; this.seed = seed; this.rng = makeRng(seed); this.D = AI.DIFF[difficulty]; this.difficulty = difficulty; this.pace = { ...PACES[pace], ...(opts.jobs && { tasks: opts.jobs, plain: true }), ...(opts.talk && { talk: opts.talk }), ...(opts.vote && { vote: opts.vote }) }; this.calls = opts.calls ?? 1; this.events = this.M.events ? this.M.events(map) : opts.sab === 'off' ? [] : map.events; this.gapK = SABOTAGE[opts.sab]?.gap || 1; this.sightK = SIGHT[opts.sight]?.k || 1; if (this.M.count) count = this.M.count(this);
    if (!navCache.has(map.id)) navCache.set(map.id, new Nav(map)); this.nav = navCache.get(map.id);
    this.t = 0; this.real = 0; this.phase = 'play'; this.chars = []; this.incidents = []; this.event = null; this.eventReady = 25 * TPS; this.log = []; this.track = []; this.fx = []; this.meeting = null; this.meetings = 0; this.nextBriefing = 20 * TPS; this.done = 0; this.total = 0; this.outcome = null; this.uid = 1; this.shown = 0; this.watches = []; this.stats = { stuck: 0, taskSeconds: 0, fixes: 0, votes: 0, skips: 0 };
    this.jobs = map.stations.filter(s => s.task); this.rooms = map.regions.filter(r => r.kind === 'room'); this.button = map.stations.find(s => s.button);
    this.travelCache = {}; this.doorsOpen = {}; for (const d of map.doors) { this.nav.setDoor(d, false); this.nav.setLid(d, true); }
    const r = this.rng, names = r.shuffle(CAST), traits = r.shuffle([...Object.keys(AI.PERSONALITIES), ...Object.keys(AI.PERSONALITIES)]), looks = r.shuffle(Array.from({ length: 15 }, (_, i) => i)), spots = r.shuffle(map.spots);
    const nOpp = this.oppTotal = this.M.opp ? this.M.opp(count) : opts.opp ?? oppCount(count); const each = nOpp ? (count - nOpp) / nOpp : 5; this.coolFull = (this.M.cool?.(each, this) || 1) * (SABOTAGE[opts.sab]?.cool || 1) * this.D.cool * this.pace.cool * Math.max(.6, Math.min(2.2, 1.7 - (each - 3) * .9)) * (rules === 'advanced' ? (each >= 3.9 ? .75 : .95) : 1); // tuned with test/sim-report.mjs so no crew size is a sure win
    for (let i = 0; i < count; i++) {
      const isMe = i === 0 && human, name = isMe ? human.name || 'You' : names.filter(n => n !== human?.name)[i], color = isMe ? human.color : looks.filter(l => l !== human?.color)[i - (human ? 1 : 0)];
      const c = { id: i, name, human: !!isMe, type: isMe ? human.type : TYPES[(i + (seed % 3)) % 3], color, look: isMe ? human.look || 0 : r.int(0, 5), x: spots[i].x, y: spots[i].y, vx: 0, vy: 0, face: r.chance(.5) ? 1 : -1, dir: 'down', walk: 0, team: 'crew', role: 'explorer', out: false, tasks: [], doing: null, cool: 0, calledBriefing: this.calls < 1, called: 0, stats: { tasks: 0, fixes: 0, pulses: 0, rooms: new Set(), votesRight: 0, votesCast: 0 }, brain: AI.makeBrain(isMe ? 'observant' : traits[i], count) };
      this.chars.push(c);
    }
    let order = r.shuffle(this.chars.map(c => c.id)); // optional preferred side raises the odds; exact is for practice
    const wantTeam = ROLES[want]?.team || want; if (human && want) { const w = wantTeam === 'opp' ? exact || r.chance(.65) : false, no = wantTeam === 'crew' ? exact || r.chance(.65) : false; order = order.filter(i => i !== 0); w ? order.unshift(0) : no ? order.push(0) : order.splice(r.int(0, order.length), 0, 0); }
    const opp = order.slice(0, nOpp); for (const i of opp) Object.assign(this.chars[i], { team: 'opp', role: 'saboteur', cool: this.pace.open * TPS });
    if (rules === 'advanced') this.dealRoles(r, human && ROLES[want] && this.chars[0].team === ROLES[want].team ? want : null);
    for (const c of this.chars) {
      if (c.team === 'opp') { c.brain.partners = opp.slice(); c.cool += r.int(0, 80); }
      const seenTask = {}; const list = r.shuffle(this.jobs).sort((a, b) => 0).filter(s => (seenTask[s.task] = (seenTask[s.task] || 0) + 1) <= (each > 4.4 ? 2 : 1)).slice(0, this.pace.tasks + (this.pace.plain ? 0 : each > 4.4 ? 3 : each > 3.6 ? 2 : 0)); // crews with few saboteurs get longer lists
      c.tasks = list.map(s => ({ station: s, done: false, prog: 0, dur: r.int(190, 330), cover: c.team === 'opp' }));
      if (c.team === 'crew') this.total += c.tasks.length;
    }
    if (opts.goal && opts.goal < 100) this.total = Math.ceil(this.total * (this.goalK = opts.goal / 100)); this.M.setup?.(this, this.rng);
    this.record('start', { roles: this.chars.map(c => c.role) }); for (const c of this.chars) AI.perceive(this, c);
  }
  /** Advanced rules: every special role appears at most once; spare crew are Explorers. */
  dealRoles(r, mine) {
    const o = r.shuffle(OPP_ROLES), c = r.shuffle(CREW_ROLES.filter(k => k !== 'explorer')), first = (l, k) => { const i = l.indexOf(k); if (i >= 0) l.unshift(l.splice(i, 1)[0]); }; first(o, mine); first(c, mine);
    const crew = this.chars.filter(q => q.team === 'crew'), order = [...crew.filter(q => q.human), ...r.shuffle(crew.filter(q => !q.human))], plain = Math.max(1, Math.round(crew.length * .25)); if (mine === 'explorer') c.unshift('explorer'); else if (!mine && r.chance(.15)) c.unshift('explorer');
    order.forEach((q, i) => { q.role = i < crew.length - plain && c.length ? c.shift() : 'explorer'; }); this.chars.filter(q => q.team === 'opp').sort((a, b) => b.human - a.human).forEach(q => { q.role = o.shift(); });
    for (const q of this.chars) { const d = ROLES[q.role]; q.skillCool = 12 * TPS; q.uses = d.skill?.uses ?? Infinity; q.talkUses = d.talk?.uses ?? 0; }
  }
  /** Where someone really was at a past moment, from the recorded track. */
  placeAt(id, t) { const s = this.track[Math.max(0, Math.min(this.track.length - 1, Math.round(t / 10) - 1))]?.[id]; return s == null || s < 0 ? null : this.nav.place((s >> 10) * 4, (s & 1023) * 4); }
  /** The name this viewer sees, which a mask can change. */
  seenAs(eye, o) { return o.mask != null && eye !== o && !eye?.brain?.partners.includes(o.id) ? this.chars[o.mask] : o; }
  nameSeen(eye, o) { return this.seenAs(eye, o).name; }
  useSkill(c, arg = {}) {
    const d = ROLES[c.role]?.skill; if (!d || this.rules !== 'advanced' || c.out || this.phase !== 'play' || c.skillCool > 0 || !(c.uses > 0)) return null; const res = SKILLS[c.role](this, c, arg.id); if (!res) return null;
    c.skillCool = d.cool * TPS; c.uses--; c.stats.skills = (c.stats.skills || 0) + 1; this.record('skill', { who: c.id, role: c.role, about: arg.id, place: this.nav.place(c.x, c.y) }); return res;
  }
  useTalkSkill(c, id) {
    const m = this.meeting; if (!m || m.step !== 'talk' || this.rules !== 'advanced' || c.out || !(c.talkUses > 0) || this.chars[id]?.out || id === c.id || !TALK_SKILLS[c.role]) return null; const res = TALK_SKILLS[c.role](this, c, id, m); if (!res) return null;
    c.talkUses--; c.stats.skills = (c.stats.skills || 0) + 1; this.record('skill', { who: c.id, role: c.role, about: id }); if (!c.human) AI.tellNow(c, c.brain.notes.at(-1)); return res;
  }
  roleTeam(k) { return ROLES[k].team; }
  get me() { return this.chars[0].human ? this.chars[0] : null; }
  record(kind, data) { this.log.push({ kind, t: this.t, ...data }); }
  placeName(id) { return this.map.regions.find(r => r.id === id)?.name || 'the station'; }
  /** Walking time in ticks between two named places. */
  travel(a, b) { if (!a || !b || a === b) return 0; const key = a < b ? a + b : b + a; if (this.travelCache[key] === undefined) { const A = this.map.regions.find(r => r.id === a), B = this.map.regions.find(r => r.id === b), gap = Math.hypot(Math.max(0, Math.abs(A.cx - B.cx) - (A.w + B.w) / 2), Math.max(0, Math.abs(A.cy - B.cy) - (A.h + B.h) / 2)); this.travelCache[key] = Math.min(this.nav.dist(A.cx, A.y + A.h - 40, B.cx, B.y + B.h - 40), gap * 1.8 + 60) / SPEED * TPS; } return this.travelCache[key]; }
  /** True while nobody can report and sensors are off. */
  quiet() { return this.jam > this.t || !!this.M.quiet?.(this) || this.event?.type === 'comms'; }
  /** What this viewer thinks the alarm is. A false alarm wears the face of a real one, and only the saboteurs know. */
  alarmSeen(eye) { const e = this.event; return e && (e.face && eye?.team !== 'opp' ? e.face : e.type); }
  /** Rooms under water or without power right now. Their jobs are closed for everyone. */
  wet() { return this.event?.type === 'flood' ? this.map.flood : this.event?.off || NONE; }
  tip(type) { return (type === 'evac' ? this.nodes ? 'The launch clock runs twice as fast. ' : 'New launch checks keep joining the job list. ' : '') + (this.map.tips[type === 'falsealarm' ? this.map.fake : type] || ''); }
  vision(c) { return (this.M.vision ? this.M.vision(this, c) : this.sight(c)) * this.sightK; }
  sight(c) { const dark = this.event?.type === 'blackout'; return c.team === 'opp' ? (dark ? 330 : 420) : (dark ? 165 : 390) + (this.rules === 'advanced' && c.role === 'explorer' ? 45 : 0); }
  pub() {
    const known = this.chars.filter(c => !this.announced?.has(c.id)).map(c => c.id), e = this.event;
    const spare = this.me && ['beginner', 'normal'].includes(this.difficulty) && !this.incidents.length ? this.me.id : null; // stated in How to play: the first pulse never targets the player on these levels
    return { spare, rules: this.rules, jam: this.quiet(), wet: this.wet(), t: this.t, mode: this.M.pub?.(this) || null, events: this.events.map(k => ({ type: k, fatal: EVENTS[k].fatal })), done: this.shown, total: this.total, active: known, types: this.chars.map(c => c.type), oppMax: this.oppTotal - (this.oppFound || 0), jobs: this.openJobs(), rooms: this.rooms.map(r => ({ id: r.id, x: r.cx, y: r.cy })), button: this.button, briefingReady: this.t >= this.nextBriefing, lost: e?.type === 'navigation', event: e && { id: e.id, type: e.face || e.type, fatal: EVENTS[e.face || e.type].fatal, pair: !!EVENTS[e.type].pair, parts: e.parts.map(({ by, ...p }) => p) } };
  }
  openJobs() { const all = this.M.jobs?.(this) || this.jobs, wet = this.wet(); if (!wet.length) return all; const l = all.filter(s => !wet.includes(s.room)); return l.length ? l : this.jobs.filter(s => !wet.includes(s.room)); }
  /** Can this person use that repair panel right now? Two-person alarms never let one person do both. */
  fixable(c, s) { const e = this.event; return !!e && (e.face || e.type) === s.fix && !e.parts.find(p => p.i === s.part)?.fixed && !(EVENTS[e.type].pair && !this.coop && e.parts.some(p => p.by === c.id)); }
  kit() { return this._kit ||= { rng: this.rng, D: this.D, dist: (c, s) => this.nav.dist(c.x, c.y, s.x, s.y), travel: (a, b) => this.travel(a, b) }; }
  canSee(c, x, y) { return Math.hypot(c.x - x, c.y - y) <= this.vision(c) && this.nav.sees(c.x, c.y, x, y); }

  /* ----- actions: the human and the AI use exactly the same ones ----- */
  nearStation(c) { let best = null, bd = REACH; for (const s of this.map.stations) { const d = Math.hypot(s.x - c.x, s.y - c.y); if (d < bd && this.usable(c, s)) { bd = d; best = s; } } return best; }
  usable(c, s) { if (c.out || this.phase !== 'play') return false; if (s.fix) return this.fixable(c, s); if (s.button) return !(this.coop && !this.M.free) && !this.quiet() && !c.calledBriefing && this.t >= this.nextBriefing && !this.event; const own = this.M.usable?.(this, c, s); if (own !== undefined) return own; return !this.locked(c, s) && c.tasks.some(t => t.station === s && !t.done); }
  locked(c, s) { return !!s.task && this.wet().includes(s.room) || !!s.task && c.team !== 'opp' && this.locks[s.room] > this.t; }
  startWork(c, s, dur = 100) { if (c.out || this.phase !== 'play' || Math.hypot(s.x - c.x, s.y - c.y) > REACH + 12) return false; if (this.locked(c, s)) { if (!this.wet().includes(s.room)) c.brain.locked[s.room] = this.t + 25 * TPS; return false; } const quick = this.rules === 'advanced' && !c.human ? (c.role === 'engineer' && s.fix ? .55 : c.role === 'technician' && s.task ? .8 : 1) : 1; dur *= quick; c.doing = { station: s, t: 0, dur, key: c.brain.goal?.key }; c.dir = 'up'; return true; }
  stopWork(c) { if (c.doing) { const t = c.tasks.find(q => q.station === c.doing.station && !q.done); if (t && !c.human) t.prog = Math.min(.8, t.prog + (c.doing.t / c.doing.dur) * (1 - t.prog)); c.doing = null; } }
  finishWork(c) {
    const d = c.doing; if (!d || this.phase !== 'play' || c.out) return false; c.doing = null; const s = d.station; if (s.task) { (c.stats.solved ||= []).push(s.task); if (this.event) c.stats.brave = (c.stats.brave || 0) + 1; } // counted for achievements
    if (s.fix) { if (c.team === 'crew' || c.human) this.repair(c, s); }
    else { const t = c.tasks.find(q => q.station === s && !q.done); if (t) { t.done = true; if (c.team === 'crew') { this.done++; c.stats.tasks++; this.record('task', { who: c.id, station: s.id, place: s.room }); this.fx.push({ kind: 'done', x: s.x, y: s.y, who: c.id }); } } this.M.finish?.(this, c, s); }
    if (!s.fix && !this.coop) for (const o of this.chars) if (o !== c && !o.out && o.id !== c.mask && !o.brain.partners.includes(c.id) && Math.hypot(o.x - c.x, o.y - c.y) < 210 && this.canSee(o, c.x, c.y) && (o.human || this.rng.chance(o.brain.p.obs * this.D.obs * .6))) this.watches.push({ by: o.id, who: c.mask ?? c.id, place: s.room, t: this.t });
    this.checkEnd(); return true;
  }
  repair(c, s) {
    const e = this.event; if (!e || !this.fixable(c, s)) return false; const p = e.parts.find(q => q.i === s.part); p.fixed = true; if (e.left < 10 * TPS) c.stats.lateFix = 1; p.by = c.id; if (EVENTS[e.type].pair) c.brain.didPart = e.id; if (this.rules === 'advanced' && c.role === 'engineer') for (const q of e.parts) q.fixed = true; c.stats.fixes++; this.stats.fixes++;
    this.record('fix', { who: c.id, event: e.type, place: s.room }); this.fx.push({ kind: 'done', x: s.x, y: s.y, who: c.id }); if (e.face) this.endEvent('checked'); else if (e.parts.every(q => q.fixed)) this.endEvent('fixed'); return true;
  }
  startEvent(c, type) {
    const def = EVENTS[type]; if (!def || c.out || c.team !== 'opp' || this.phase !== 'play' || this.event || this.t < this.eventReady || !this.events.includes(type)) return false;
    const face = type === 'falsealarm' ? this.map.fake : null, secs = EVENTS[face || type].secs;
    this.event = { id: this.uid++, type, left: secs * TPS, full: secs * TPS, by: c.id, parts: this.map.stations.filter(s => s.fix === (face || type)).map(s => ({ i: s.part, x: s.x, y: s.y, station: s, fixed: false })) };
    if (face) this.event.face = face; if (type === 'shutdown') { const l = this.rng.shuffle([...new Set(this.jobs.map(s => s.room))].filter(id => !this.event.parts.some(p => p.station.room === id))); this.event.off = l.slice(0, Math.ceil(l.length / 2)); }
    if (type === 'drones') this.event.drones = Array.from({ length: 6 }, () => { const s = this.rng.pick(this.jobs); return { x: s.x, y: s.y, px: s.x, py: s.y, path: [] }; });
    this.record('event', { who: c.id, event: face || type, real: type }); this.fx.push({ kind: 'alarm', type: face || type }); for (const o of this.chars) if (!o.human && !o.doing) o.brain.goal = null; return true;
  }
  endEvent(how) { if (!this.event) return; if (this.event.type === 'lockdown') for (const d of this.map.doors) this.nav.setDoor(d, false); for (const c of this.chars) c.tangle = 0; this.record('eventEnd', { event: this.event.type, how }); this.fx.push({ kind: 'calm', type: this.event.type }); this.event = null; this.eventReady = this.t + 32 * TPS * this.gapK; this.checkEnd(); }
  target(c) { if (c.team !== 'opp' || c.out) return null; let b = null, bd = PULSE; for (const o of this.chars) if (o !== c && !o.out && o.team !== 'opp') { const d = Math.hypot(o.x - c.x, o.y - c.y); if (d < bd && this.nav.sees(c.x, c.y, o.x, o.y)) { bd = d; b = o; } } return b; }
  pulse(c, v) {
    if (!v || c.team !== 'opp' || c.out || v.out || v.team === 'opp' || c.cool > 0 || this.phase !== 'play' || Math.hypot(c.x - v.x, c.y - v.y) > PULSE + 6) return false;
    const place = this.nav.place(v.x, v.y);
    if (v.shield > this.t) { v.shield = 0; c.cool = Math.round(this.coolFull * TPS * .6); const g = this.chars[v.shieldBy]; if (g && !g.out) { AI.note(g.brain, { kind: 'shielded', who: v.id, place, t: this.t, src: 'record' }); AI.bump(g.brain, v.id, -3); } this.record('block', { who: c.id, victim: v.id, place }); this.fx.push({ kind: 'block', x: v.x, y: v.y, victim: v.id, guard: v.shieldBy }); c.brain.goal = null; for (const q of v.brain.visible) if (q.d < 120) AI.bump(v.brain, q.id, 1.5); this.onlookers(c, v, place); return true; }
    this.stopWork(v); v.out = true; v.outAt = this.t; v.how = 'pulse'; c.cool = Math.round(this.coolFull * TPS * (this.rules === 'advanced' && c.role === 'saboteur' ? .8 : 1)); c.stats.pulses++;
    const inc = { id: this.uid++, x: v.x, y: v.y, place, t: this.t, victim: v.id, by: c.id, trace: c.type, reported: false, blind: this.event?.type === 'cameras' }; this.incidents.push(inc); this.record('pulse', { who: c.id, victim: v.id, place, x: v.x, y: v.y, as: c.mask }); this.fx.push({ kind: 'pulse', x: v.x, y: v.y, who: c.id, victim: v.id });
    this.onlookers(c, v, place); c.brain.pulsedAt = this.t;
    c.brain.fresh = true; c.brain.avoid = place; c.brain.goal = null; this.checkEnd(); return true;
  }
  /** Everyone in view of a pulse sees who did it, or whose face they were wearing. */
  onlookers(c, v, place) { const who = c.mask ?? c.id; for (const o of this.chars) if (!o.out && o !== c && o !== v && !o.brain.partners.includes(c.id) && this.canSee(o, c.x, c.y)) { if (who === o.id) AI.note(o.brain, { kind: 'masked', who, place, t: this.t, src: 'seen' }); else AI.witnessed(o.brain, who, v.id, place, this.t); } }
  report(c, inc) { if (inc?.decoy) { if (c.out || this.phase !== 'play' || Math.hypot(inc.x - c.x, inc.y - c.y) > 110) return false; this.decoys = this.decoys.filter(q => q !== inc); this.record('decoyFound', { who: c.id, place: inc.place }); this.fx.push({ kind: 'fake', x: inc.x, y: inc.y, who: c.id }); return true; } if (!inc || this.quiet() || inc.reported || c.out || this.phase !== 'play' || Math.hypot(inc.x - c.x, inc.y - c.y) > 110) return false; this.openBriefing({ kind: 'incident', by: c.id, inc }); return true; }
  callBriefing(c) { if (!this.usable(c, this.button) || Math.hypot(this.button.x - c.x, this.button.y - c.y) > REACH + 60) return false; c.calledBriefing = ++c.called >= this.calls; this.openBriefing({ kind: 'call', by: c.id }); return true; }

  /* ----- briefing ----- */
  openBriefing({ kind, by, inc }) {
    const victims = this.incidents.filter(i => !i.reported); victims.forEach(i => i.reported = true); this.announced ||= new Set(); for (const i of victims) this.announced.add(i.victim);
    this.decoys = []; for (const c of this.chars) { c.mask = null; c.shield = 0; this.stopWork(c); c.brain.goal = null; c.brain.seen = null; for (const id of this.announced) c.brain.knownOut.add(id); }
    this.settleTasks(); this.meetings++;
    const first = inc || victims[0], err = Math.round(this.D.err * (first?.blind ? 1.7 : 1)), fuzz = (this.rng.next() - .5) * err * .8;
    const m = this.meeting = { id: this.uid++, kind: kind === 'roll' ? 'roll' : first ? 'incident' : 'call', by, victims: victims.map(i => i.victim), place: first?.place || null, t: first ? Math.max(0, Math.round(first.t + fuzz)) : Math.max(0, this.t - 160), err, blind: !!first?.blind, trace: first && !first.blind && kind !== 'roll' && this.t - first.t < TRACE ? first.trace : null, faded: !!first && this.t - first.t >= TRACE, step: 'intro', left: 3 * TPS, next: 0, lines: [], votes: {}, plan: {}, replies: [], asked: new Set(), result: null };
    this.phase = 'briefing'; this.record('briefing', { by, why: m.kind, victims: m.victims, place: m.place, est: m.t });
    const spots = this.map.spots; this.chars.filter(c => !c.out).forEach((c, i, a) => { const s = spots[Math.floor(i * spots.length / a.length)]; c.x = s.x; c.y = s.y; c.vx = c.vy = 0; c.dir = s.y > this.map.meet.y + 30 ? 'up' : 'down'; c.face = s.x > this.map.meet.x ? -1 : 1; });
    const pub = this.pub(), k = this.kit(); for (const c of this.chars) if (!c.out) AI.openBriefing(c, m, pub, k);
    if (m.kind === 'roll') this.addLine({ by: null, kind: 'roll', victim: m.victims[0], place: m.place, t: m.t });
    if (this.rules === 'advanced' && first) { // sensor tips: some are real, some were planted by a Trickster, and nobody is told which
      let tip = null; if (this.planted && !this.chars[this.planted.about].out) tip = this.planted.about; else if (this.rng.chance(.45)) { const l = this.entries.filter(e => e.place === first.place && e.t > first.t - 240 && e.t < first.t + 60 && !this.chars[e.id].out); if (l.length) tip = this.rng.pick(l).id; } this.planted = null; if (tip != null) this.addLine({ by: null, kind: 'tip', about: tip, place: first.place, t: m.t });
    }
    this.fx.push({ kind: 'briefing' });
  }
  addLine(st) {
    const m = this.meeting, line = { ...st, n: m.lines.length, at: this.real, text: phrase(this, st, (this.seed * 7 + m.lines.length * 13 + (st.by ?? 3) * 31 + m.id * 5) >>> 0) }; m.lines.push(line); if (st.ask) m.asked.add(st.about); if (st.kind.startsWith('claim')) m.asked.add(st.by);
    this.record('say', { who: st.by, line }); const pub = this.pub(), k = this.kit(); for (const c of this.chars) if (!c.out) AI.hear(c, line, m, pub, k);
    if (st.ask && st.about != null && !this.chars[st.about].human) m.replies.push({ who: st.about, q: st.kind, at: m.tick + 26 }); if (st.ask && this.chars[st.about]?.human) m.askMe = { kind: st.kind, by: st.by };
    return line;
  }
  /** The human picks a dialogue choice. */
  say(c, st) { const m = this.meeting; if (!m || m.step !== 'talk' || c.out || m.tick < (c.nextSay || 0)) return false; c.nextSay = m.tick + 24; m.next = Math.max(m.next, m.tick + 34); if (m.askMe && st.kind.startsWith('claim')) m.askMe = null; this.addLine({ ...st, by: c.id }); return true; }
  vote(c, id) { const m = this.meeting; if (!m || m.step !== 'vote' || c.out || m.votes[c.id] !== undefined || (id !== null && (this.chars[id]?.out || id === c.id))) return false; m.votes[c.id] = id; this.fx.push({ kind: 'vote', who: c.id }); return true; }
  stepBriefing() {
    const m = this.meeting, k = this.kit(); m.tick = (m.tick || 0) + 1; m.left--;
    if (m.step === 'intro' && m.left <= 0) { m.step = 'talk'; m.left = this.pace.talk * TPS; m.next = m.tick + 8; }
    else if (m.step === 'talk') {
      if (this.rules === 'advanced' && m.tick % 90 === 60) for (const c of this.chars) if (!c.out && !c.human && c.talkUses > 0 && ROLES[c.role].talk) { const id = wantsTalkSkill(c, m, this.pub(), k); if (id != null) this.useTalkSkill(c, id); }
      const rep = m.replies.findIndex(r => r.at <= m.tick);
      if (rep >= 0) { const r = m.replies.splice(rep, 1)[0], c = this.chars[r.who]; if (!c.out) { this.addLine({ ...AI.answer(c, r.q, m, this.pub(), k), by: c.id }); m.next = m.tick + 42; } }
      else if (m.tick >= m.next && !m.replies.length && m.left > 40) {
        let best = null; const pub = this.pub(); for (const c of this.chars) if (!c.out && !c.human && m.last !== c.id) { const w = AI.wantsToSay(c, m, pub, k); if (w && (!best || w.score > best.w.score)) best = { c, w }; }
        if (best) { AI.didSay(best.c.brain, best.w.item); m.last = best.c.id; this.addLine({ ...best.w.item.st, by: best.c.id }); m.quiet = 0; } else { m.last = null; m.quiet = (m.quiet || 0) + 1; if (m.quiet > 6 && !this.me) m.left = 0; }
        m.next = m.tick + this.rng.int(44, 66);
      }
      if (m.left <= 0) { m.step = 'vote'; m.left = this.pace.vote * TPS; const pub = this.pub(); for (const c of this.chars) if (!c.out && !c.human) m.plan[c.id] = { at: m.tick + this.rng.int(30, 200), ...AI.chooseVote(c, m, pub, k) }; }
    } else if (m.step === 'vote') {
      for (const [id, p] of Object.entries(m.plan)) if (m.votes[id] === undefined && m.tick >= p.at) this.vote(this.chars[id], p.vote);
      const act = this.chars.filter(c => !c.out); if (m.left <= 0) for (const c of act) if (m.votes[c.id] === undefined) m.votes[c.id] = null;
      if (act.every(c => m.votes[c.id] !== undefined)) this.countVotes();
    } else if (m.step === 'result' && m.left <= 0) this.closeBriefing();
  }
  countVotes() {
    const m = this.meeting, tally = {}; let skip = 0; for (const v of Object.values(m.votes)) v === null ? skip++ : tally[v] = (tally[v] || 0) + 1;
    const top = Object.entries(tally).sort((a, b) => b[1] - a[1]); let out = null; if (top.length && top[0][1] > skip && (!top[1] || top[0][1] > top[1][1])) out = +top[0][0];
    this.stats.votes++; if (out === null) this.stats.skips++;
    for (const c of this.chars) if (m.votes[c.id] != null) { c.stats.votesCast++; if (this.chars[m.votes[c.id]].team === 'opp') c.stats.votesRight++; }
    m.result = { out, tally, skip, tie: out === null && top.length > 1 && top[0][1] === top[1][1], opp: out !== null ? this.chars[out].team === 'opp' : null }; m.step = 'result'; m.left = 6 * TPS;
    this.record('vote', { votes: { ...m.votes }, why: Object.fromEntries(Object.entries(m.plan).map(([i, p]) => [i, p.why])), out, opp: m.result.opp }); this.fx.push({ kind: 'verdict', out });
  }
  closeBriefing() {
    const m = this.meeting, r = m.result;
    if (r.out !== null) { const c = this.chars[r.out]; c.out = true; c.how = 'vote'; c.outAt = this.t; this.announced ||= new Set(); this.announced.add(c.id); if (r.opp) this.oppFound = (this.oppFound || 0) + 1; for (const o of this.chars) { o.brain.knownOut.add(c.id); if (!o.out && o !== c) AI.learnResult(o, c.id, r.opp, m.votes, m); } this.settleTasks(); }
    this.meeting = null; this.phase = 'play'; this.nextBriefing = this.t + 25 * TPS; for (const c of this.chars) { if (c.team === 'opp') c.cool = Math.max(c.cool, 11 * TPS); c.brain.goal = null; } this.eventReady = Math.max(this.eventReady, this.t + 12 * TPS); if (this.event) this.event.left = Math.max(this.event.left, 35 * TPS);
    this.checkEnd();
  }
  /** Rule: when a crew member is contained, their unfinished jobs are shared out, at most two extra each, and the rest are cancelled. */
  settleTasks() {
    if (this.M.settle) return this.M.settle(this);
    for (const c of this.chars) if (c.out && c.team === 'crew' && !c.settled) { c.settled = true; const left = c.tasks.filter(t => !t.done); c.tasks = c.tasks.filter(t => t.done); const extra = {}; this.rng.shuffle(left).forEach(t => { const to = this.chars.filter(o => !o.out && o.team === 'crew' && (extra[o.id] || 0) < 2 && !o.tasks.some(q => q.station === t.station)).sort((a, b) => (a.human - b.human) || a.tasks.filter(q => !q.done).length - b.tasks.filter(q => !q.done).length)[0]; if (to) { extra[to.id] = (extra[to.id] || 0) + 1; to.tasks.push({ ...t, prog: 0 }); } }); }
    this.total = this.done + this.chars.filter(c => !c.out && c.team === 'crew').reduce((n, c) => n + c.tasks.filter(t => !t.done).length, 0); if (this.goalK) this.total = Math.ceil(this.total * this.goalK);
  }
  checkEnd() {
    if (this.outcome || this.phase !== 'play') return; if (this.M.check) return this.M.check(this); const opp = this.chars.filter(c => !c.out && c.team === 'opp').length, crew = this.chars.filter(c => !c.out && c.team === 'crew').length;
    if (!opp) this.end('crew', 'Every saboteur is in containment.'); else if (opp >= crew) this.end('opp', 'The saboteurs match the crew in number and take over.');
    else if (this.done >= this.total && this.event?.type !== 'engine') this.end('crew', 'Every mission job is finished.');
  }
  end(team, why) { if (this.outcome) return; if (this.event?.type === 'lockdown') for (const d of this.map.doors) this.nav.setDoor(d, false); this.outcome = { team, why, t: this.t }; this.phase = 'over'; this.record('end', { team, why }); this.snapshot(); this.fx.push({ kind: 'end', team }); }
  snapshot() { this.track.push(this.chars.map(c => c.out ? -1 : (c.x / 4 | 0) * 1024 + (c.y / 4 | 0))); }

  /* ----- one tick (1/20 second) ----- */
  step(input) {
    this.real++; if (this.phase === 'over') return; if (this.phase === 'briefing') return this.stepBriefing();
    this.t++; const e = this.event; if (e && --e.left <= 0) { if (EVENTS[e.type].fatal) { this.record('eventEnd', { event: e.type, how: 'expired' }); return this.end('opp', EVENTS[e.type].lost); } this.endEvent('backup power'); }
    if (this.event) this.trouble(this.event);
    if (this.M.step) { this.M.step(this); if (this.outcome) return; }
    if (this.t % 3 === 1) this.doors(); if (this.decoys.length) this.decoys = this.decoys.filter(d => d.until > this.t);
    for (const c of this.chars) {
      if (c.out) continue; if (c.cool > 0) c.cool--; if (c.skillCool > 0) c.skillCool--; if (c.mask != null && (this.t > c.maskUntil || this.chars[c.mask].out)) c.mask = null;
      if (c.human) this.driveHuman(c, input); else this.driveBot(c);
      if (this.phase !== 'play') return; if ((this.t + c.id) % 4 === 0) { AI.perceive(this, c); if (c.brain.here) c.stats.rooms.add(c.brain.here); if (c.brain.here !== c.lastPlace) { c.lastPlace = c.brain.here; if (!this.quiet() && this.event?.type !== 'cameras') this.entries.push({ id: c.mask ?? c.id, place: c.brain.here, t: this.t }); if (this.entries.length > 400) this.entries.shift(); } }
    }
    const old = !this.M.quiet?.(this) && !this.M.free && this.incidents.find(i => !i.reported && this.t - i.t > 55 * TPS); if (old) return this.openBriefing({ kind: 'roll', by: null, inc: old });
    if (this.t % SYNC === 0) this.sync();
    if (this.t % 10 === 0) this.snapshot(); if (this.t > 15 * 60 * TPS && !this.coop && !this.M.step) this.end('crew', 'The relief crew arrived. Everyone is safe.');
  }
  /** Things an alarm does as time passes: drones fly, and a canceled evacuation adds launch checks. */
  trouble(e) {
    if (e.drones) for (const d of e.drones) {
      d.px = d.x; d.py = d.y; const p = d.path[0]; if (!p) { const s = this.rng.pick(this.jobs); d.path = this.nav.path(d.x, d.y, s.x, s.y) || []; continue; }
      const q = Math.hypot(p[0] - d.x, p[1] - d.y), k = Math.min(1, 125 * DT / (q || 1)); d.x += (p[0] - d.x) * k; d.y += (p[1] - d.y) * k; if (q < 8) d.path.shift();
      for (const c of this.chars) if (!c.out && !((c.bumped ?? -1e9) > this.t - 100) && Math.hypot(c.x - d.x, c.y - d.y) < 34) { c.bumped = this.t; c.tangle = this.t + 40; this.fx.push({ kind: 'bump', who: c.id, x: c.x, y: c.y }); }
    }
    if (e.type !== 'evac') return; if (this.nodes) { if (this.count == null) this.limit--; return; }
    if (this.coop || this.M.check || e.left === e.full || (e.full - e.left) % (12 * TPS)) return;
    const c = this.chars.filter(o => !o.out && o.team === 'crew').sort((a, b) => a.tasks.filter(t => !t.done).length - b.tasks.filter(t => !t.done).length)[0], l = this.jobs.filter(s => !c.tasks.some(t => t.station === s)); if (!l.length) return;
    c.tasks.push({ station: this.rng.pick(l), done: false, prog: 0, dur: this.rng.int(190, 330) }); this.total++; this.fx.push({ kind: 'extra', who: c.id });
  }
  /** The public mission bar only updates every 15 seconds, so it hints at who is working without proving it. */
  sync() { if (this.event?.type === 'engine') { this.watches = []; return; } const moved = this.done > this.shown; this.shown = this.done; for (const w of this.watches) { const o = this.chars[w.by]; if (!o.out && !this.chars[w.who].out) AI.watchedFinish(o.brain, w.who, w.place, w.t, moved); } this.watches = []; }
  doors() { const locks = this.event?.type === 'lockdown' ? this.map.lockdown : null; for (const d of this.map.doors) { let near = false; if (!this.nav.closed.has(d.id)) for (const o of this.chars) if (!o.out && Math.abs(o.x - d.x - d.w / 2) < 72 && Math.abs(o.y - d.y - d.h / 2) < 80) { near = true; break; } if (locks && !near && locks.includes(d.id) && !this.nav.closed.has(d.id)) { this.nav.setDoor(d, true); for (const o of this.chars) o.brain.path = null; } if (near !== !!this.doorsOpen[d.id]) { this.doorsOpen[d.id] = near; this.nav.setLid(d, !near); } } }
  move(c, dx, dy, dt = DT) {
    const m = Math.hypot(dx, dy); const drift = this.event?.type === 'gravity'; if (drift) { const k = c.human ? .13 : .4; c.gx = (c.gx || 0) + ((m < .01 ? 0 : dx / Math.max(1, m)) - (c.gx || 0)) * k; c.gy = (c.gy || 0) + ((m < .01 ? 0 : dy / Math.max(1, m)) - (c.gy || 0)) * k; dx = c.gx; dy = c.gy; } else c.gx = c.gy = 0;
    if (Math.hypot(dx, dy) < .01) { c.vx = c.vy = 0; return; } const s = SPEED * (c.tangle > this.t ? .35 : 1) * (drift ? .85 : this.event?.type === 'cold' ? .8 : this.event?.type === 'flood' && this.wet().includes(this.nav.region(c.x, c.y)?.id) ? .62 : 1) * dt / Math.max(1, m), ox = c.x, oy = c.y; this.nav.slide(c, dx * s, dy * s); c.vx = (c.x - ox) / dt; c.vy = (c.y - oy) / dt;
    c.walk += Math.hypot(c.x - ox, c.y - oy); if (Math.abs(dx) > .25 * m) c.face = dx > 0 ? 1 : -1; c.dir = Math.abs(dy) > Math.abs(dx) * 1.3 ? (dy < 0 ? 'up' : 'down') : 'side';
  }
  driveHuman(c, input) { if (c.doing || !input) { c.vx = c.vy = 0; return; } this.move(c, input.x, input.y); }
  /** Hidden-side modes choose from the character's own brain and public facts; co-op modes have no secrets and plan as a team. */
  choose(c, k) { if (this.M.team) return this.M.team(this, c); const p = this.pub(); return this.M.mind?.(c, p, k) || AI.decide(c, p, k); }
  driveBot(c) {
    const b = c.brain, k = this.kit();
    if (this.rules === 'advanced' && c.skillCool <= 0 && c.uses > 0 && (this.t + c.id * 5) % 20 === 0 && ROLES[c.role].skill) { const a = wantsSkill(c, this.pub(), k); if (a) this.useSkill(c, a); }
    if (c.doing) { c.vx = c.vy = 0; if (b.seen && c.team === 'crew' && !this.quiet()) { this.stopWork(c); b.goal = null; } else if (c.team === 'opp' && c.cool <= 0 && c.doing.t % 10 === 0 && b.visible.filter(v => !b.partners.includes(v.id)).length === 1 && this.rng.chance(this.D.bold * .5)) { this.stopWork(c); b.goal = null; } else if (++c.doing.t >= c.doing.dur) { this.finishWork(c); b.goal = null; b.rest = this.t + (c.team === 'opp' ? this.rng.int(4, 24) : this.rng.int(40, 200)); } return; }
    if (b.rest > this.t) { c.vx = c.vy = 0; return; }
    if (c.team === 'opp' && !this.coop && !this.event && this.t >= this.eventReady && (this.t + c.id * 7) % 40 === 0) { const w = AI.wantsEvent(c, this.pub(), k); if (w) this.startEvent(c, w); }
    if (!b.goal || (c.team === 'crew' && b.seen && b.goal.kind !== 'report' && !this.quiet()) || (c.team === 'opp' && b.goal.kind === 'work' && c.cool <= 0 && (this.t + c.id * 3) % 12 === 0 && b.visible.length)) { const g = this.choose(c, k); if (!b.goal || g.kind !== 'work' || c.team === 'crew') { b.goal = g; b.path = null; } }
    const g = b.goal;
    if (g.kind === 'hunt') {
      const v = b.visible.find(q => q.id === g.target), others = b.visible.filter(q => q.id !== g.target && !b.partners.includes(q.id)).length;
      if (!v) g.lost++; else { g.lost = 0; if ((this.t + c.id) % 6 === 0 || !b.path) { g.x = v.x; g.y = v.y; b.path = null; } }
      if (g.lost > 45 || others > 1 || (others === 1 && b.visible.some(q => q.id !== g.target && !b.partners.includes(q.id) && q.d < 250)) || this.t - g.began > 260) { b.goal = null; return; }
      if (v) { const o = this.chars[g.target]; if (Math.hypot(o.x - c.x, o.y - c.y) < PULSE - 4) { // take one careful look around before risking it
        const eyes = this.chars.filter(q => q !== c && q !== o && !q.out && !b.partners.includes(q.id) && this.canSee(c, q.x, q.y)).length; if (eyes && !(b.p.name === 'impulsive' && this.rng.chance(.3))) { b.goal = null; b.rest = this.t + 8; return; } if (this.pulse(c, o)) return; } }
    }
    if (!b.path) { b.path = this.nav.path(c.x, c.y, g.x, g.y); b.stuckAt = this.t + 24; b.sx = c.x; b.sy = c.y; if (!b.path) { b.goal = null; b.rest = this.t + 10; this.stats.stuck++; return; } }
    if (b.path.length) {
      const [px, py] = b.path[0], dx = px - c.x, dy = py - c.y, d = Math.hypot(dx, dy); if (d < 9) { b.path.shift(); return; }
      let ax = dx / d, ay = dy / d; for (const v of b.visible) if (v.d < 60) { const o = this.chars[v.rid], ex = c.x - o.x, ey = c.y - o.y, q = Math.hypot(ex, ey) || 1; if (q < 34) { ax += ex / q * (1 - q / 34) * .9 - ey / q * .25; ay += ey / q * (1 - q / 34) * .9 + ex / q * .25; } }
      const m = Math.hypot(ax, ay) || 1, step = Math.min(1, d / (SPEED * DT)); this.move(c, ax / m * step, ay / m * step);
      if (this.t >= b.stuckAt) { if (Math.hypot(c.x - b.sx, c.y - b.sy) < 14) { b.stuckN = (b.stuckN || 0) + 1; if (b.stuckN > 2) { this.stats.stuck++; b.goal = null; b.stuckN = 0; b.rest = this.t + this.rng.int(2, 14); } b.path = null; } else { b.stuckN = 0; b.sx = c.x; b.sy = c.y; b.stuckAt = this.t + 24; } }
      return;
    }
    c.vx = c.vy = 0;
    if (g.kind === 'work') { if (g.fix !== undefined && !this.usable(c, g.station)) { b.goal = null; return; } if (!this.startWork(c, g.station, g.dur)) b.goal = null; }
    else if (g.kind === 'report') { if (this.rules === 'advanced' && ['detective', 'security', 'medic'].includes(c.role) && b.tried !== g.inc) { b.tried = g.inc; if (this.useSkill(c) && c.role === 'medic') { b.goal = null; b.seen = null; return; } } const inc = this.incidents.find(i => i.id === g.inc) || this.decoys.find(i => i.id === g.inc); if (!this.report(c, inc) || inc.decoy) { b.goal = null; b.seen = null; b.rest = this.t + 20; } }
    else if (g.kind === 'call') { if (!this.callBriefing(c)) { b.goal = null; b.rest = this.t + 20; } }
    else if (g.kind === 'walk') { b.rest = this.t + (g.wait || 10); b.goal = null; }
    else if (g.kind === 'hunt') b.path = null; else if (this.M.act?.(this, c, g)) { b.goal = null; b.rest = this.t + 20; }
  }
}
