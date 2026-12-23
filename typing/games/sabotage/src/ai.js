// The minds. Each character owns a private "brain". Decisions use ONLY the brain, the character itself and public info.
// perceive() is the single place where world truth enters a brain, and it is limited by distance, walls and light.
import { hash } from './rng.js';
export const PERSONALITIES = {
  observant: { obs: 1, caution: .4, trust: .5, thresh: 1.5, talk: .6, coop: .6, mem: 1 }, cautious: { obs: .85, caution: .9, trust: .4, thresh: 2, talk: .4, coop: .6, mem: .9 },
  trusting: { obs: .75, caution: .2, trust: .8, thresh: 1.9, talk: .55, coop: .8, mem: .8 }, skeptical: { obs: .85, caution: .6, trust: .2, thresh: 1.35, talk: .7, coop: .5, mem: .9 },
  impulsive: { obs: .7, caution: .1, trust: .5, thresh: 1.05, talk: .75, coop: .5, mem: .7 }, talkative: { obs: .75, caution: .3, trust: .55, thresh: 1.5, talk: 1, coop: .6, mem: .8 },
  quiet: { obs: .95, caution: .5, trust: .45, thresh: 1.6, talk: .2, coop: .5, mem: 1 }, cooperative: { obs: .8, caution: .4, trust: .65, thresh: 1.6, talk: .6, coop: 1, mem: .85 },
  deceptive: { obs: .8, caution: .5, trust: .4, thresh: 1.4, talk: .7, coop: .4, mem: .85 }
};
export const DIFF = {
  beginner: { label: 'Beginner', obs: .6, noise: 1.7, cool: 23, err: 140, bold: .45 }, normal: { label: 'Normal', obs: .82, noise: 1.2, cool: 14.5, err: 110, bold: .7 },
  hard: { label: 'Hard', obs: .94, noise: .8, cool: 13.5, err: 90, bold: .85 }, expert: { label: 'Expert', obs: 1, noise: .55, cool: 12.5, err: 75, bold: 1 }
};
export function makeBrain(name, n) {
  return { p: { name, ...PERSONALITIES[name] }, susp: new Array(n).fill(0), sight: Array.from({ length: n }, () => []), trail: [], notes: [], claims: {}, visible: [], partners: [], knownOut: new Set(), seen: null, heat: new Array(n).fill(0), goal: null, eventPlan: {}, said: new Set(), wants: [], asked: new Set(), jobs: {}, social: {}, locked: {} };
}
const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
export const note = (b, n) => { b.notes.push(n); if (b.notes.length > 90) b.notes.splice(b.notes.findIndex(q => q.kind === 'sighting') < 0 ? 0 : b.notes.findIndex(q => q.kind === 'sighting'), 1); return n; };

export function perceive(sim, c) {
  const b = c.brain, range = sim.vision(c), place = sim.nav.place(c.x, c.y) || b.here; b.here = place; b.visible = [];
  const tr = b.trail[b.trail.length - 1];
  if (tr && tr.place === place) tr.to = sim.t; else { b.trail.push({ place, from: sim.t, to: sim.t }); if (b.trail.length > 60) b.trail.shift(); }
  for (const o of sim.chars) {
    if (o === c || o.out) continue; const d = Math.hypot(o.x - c.x, o.y - c.y);
    if (d > range || !sim.nav.sees(c.x, c.y, o.x, o.y)) continue;
    if (!c.human && d > range * .55 && !sim.rng.chance(b.p.obs * sim.D.obs)) continue;
    const pid = o.mask != null && !b.partners.includes(o.id) ? o.mask : o.id; // a mask fools everyone except partners
    const twin = b.visible.some(v => v.id === pid); if ((twin || (pid !== o.id && (pid === c.id || (d < 85 && sim.rng.chance(.03 * b.p.obs))))) && !b.notes.some(n => n.kind === 'masked' && n.who === pid && sim.t - n.t < 600)) { note(b, { kind: 'masked', who: pid, place, t: sim.t, src: 'seen' }); if (pid !== c.id) bump(b, pid, -1.2); }
    if (pid === c.id) continue;
    const at = sim.nav.place(o.x, o.y) || place, doing = o.doing ? o.doing.station.id : null;
    b.visible.push({ id: pid, rid: o.id, x: o.x, y: o.y, d, doing });
    const list = b.sight[pid], last = list[list.length - 1];
    if (last && last.place === at && sim.t - last.to < 60) { last.to = sim.t; if (doing) last.doing = doing; }
    else { list.push({ place: at, from: sim.t, to: sim.t, doing }); const cap = Math.round(14 * b.p.mem); if (list.length > cap) list.shift(); }
  }
  for (const inc of sim.decoys.length && c.team !== 'opp' ? sim.incidents.concat(sim.decoys) : sim.incidents) if (!inc.reported && !b.seen && Math.hypot(inc.x - c.x, inc.y - c.y) < range * .85 && sim.nav.sees(c.x, c.y, inc.x, inc.y)) b.seen = { id: inc.id, x: inc.x, y: inc.y, place: inc.place };
}
/** Someone visible left a station: did the public mission bar move at that moment? (Honest inference, can be fooled by luck.) */
export function watchedFinish(b, id, place, t, moved) {
  if (moved) { b.susp[id] = clamp(b.susp[id] - .8, -5, 9); note(b, { kind: 'cleared', who: id, place, t, src: 'seen' }); }
  else { b.susp[id] = clamp(b.susp[id] + .6, -5, 9); note(b, { kind: 'faker', who: id, place, t, src: 'seen' }); }
}
export const witnessed = (b, actor, victim, place, t) => { if (b.partners.includes(actor)) return; b.susp[actor] = 9; b.sure = actor; note(b, { kind: 'witness', who: actor, victim, place, t, src: 'seen' }); };

/* ---------- choosing what to do while the match runs ---------- */
export function decide(c, pub, k) { return c.brain.partners.length || c.team === 'opp' ? decideOpp(c, pub, k) : decideCrew(c, pub, k); }
const goStation = (st, c, dur, extra = {}) => ({ kind: 'work', x: st.x + ((c.id % 3) - 1) * 20, y: st.y + (c.id % 2) * 8, station: st, dur, ...extra });
function decideCrew(c, pub, k) {
  const b = c.brain, r = k.rng;
  if (b.seen && !pub.jam) return { kind: 'report', x: b.seen.x, y: b.seen.y + 26, inc: b.seen.id };
  if (pub.event) {
    const e = pub.event; let plan = b.eventPlan[e.id];
    if (plan === undefined) {
      const open = e.parts.map((p, i) => ({ ...p, i, d: k.dist(c, p) })).filter(p => !p.fixed).sort((a, z) => a.d - z.d)[0];
      const p = open ? (e.fatal ? (open.d < 1100 ? .95 : .55) : (open.d < 700 ? .75 : .22)) * (.6 + b.p.coop * .5) : 0; plan = b.eventPlan[e.id] = open && r.chance(p) ? open.i : -1;
    }
    if (e.pair && b.didPart === e.id) plan = -1; // two-person alarm: my half is done
    if (plan >= 0) { let part = e.parts[plan]; if (part.fixed) { const o = e.parts.find(p => !p.fixed); part = o || part; } if (!part.fixed) return goStation(part.station, c, r.range(70, 100), { fix: part.i }); }
  }
  const near = b.visible.filter(v => !b.knownOut.has(v.id));
  if (b.sure != null && !b.knownOut.has(b.sure) && pub.briefingReady && !c.calledBriefing && !pub.event) return { kind: 'call', x: pub.button.x, y: pub.button.y };
  if (near.length === 1 && b.susp[near[0].id] > 1.3 + (1 - b.p.caution) * 2 && !(b.fledAt > pub.t - 300)) { b.fledAt = pub.t; return { kind: 'walk', x: pub.button.x + r.range(-80, 80), y: pub.button.y + 40, why: 'keep a safe distance' }; }
  if (b.ping && pub.t - b.ping.t < 200 && b.ping.marks.length) { const rm = pub.rooms.find(q => q.id === b.ping.marks[0]); b.ping.marks = []; if (rm) return { kind: 'walk', x: rm.x, y: rm.y + 20, why: 'follow the signal' }; }
  const left = c.tasks.filter(t => !t.done && !(b.locked[t.station.room] > pub.t) && !pub.wet.includes(t.station.room));
  if (left.length) { const best = left.map(t => ({ t, s: k.dist(c, t.station) + r.range(0, pub.lost ? 2600 : 500) + (t.bias || 0) })).sort((a, z) => a.s - z.s)[0].t; return goStation(best.station, c, best.dur * (1 - (best.prog || 0)), { task: best }); }
  const buddy = near.filter(v => b.susp[v.id] < 0).sort((a, z) => a.d - z.d)[0];
  if (buddy && r.chance(b.p.coop * .5)) return { kind: 'walk', x: buddy.x + r.range(-40, 40), y: buddy.y + r.range(-20, 30), why: 'stay with a friend' };
  const rm = r.pick(pub.rooms); return { kind: 'walk', x: rm.x + r.range(-40, 40), y: rm.y + 20, wait: r.range(20, 80), why: 'patrol' };
}
function decideOpp(c, pub, k) {
  const b = c.brain, r = k.rng, near = b.visible.filter(v => !b.partners.includes(v.id));
  near.sort((a, z) => a.d - z.d); const t = near.find(v => v.id !== pub.spare), onlooker = near.find(v => v !== t); // a second person far from the target may not be watching: a real risk some personalities take
  if (c.cool <= 0 && t && (!onlooker || (near.length === 2 && onlooker.d > 300 + b.p.caution * 150 && b.p.name !== 'cautious'))) { if (r.chance(k.D.bold)) return { kind: 'hunt', target: t.id, x: t.x, y: t.y, lost: 0, began: pub.t }; }
  if (b.seen && !b.fresh && r.chance(b.p.name === 'deceptive' ? .5 : .28)) return { kind: 'report', x: b.seen.x, y: b.seen.y + 26, inc: b.seen.id };
  if (pub.event && r.chance(b.p.coop * .3)) { const p = r.pick(pub.event.parts); return goStation(p.station, c, r.range(50, 90), { fake: true }); }
  // cover job: prefer rooms where a lone crew member was seen recently, otherwise anything believable
  const lone = b.sight.map((l, id) => ({ id, s: l[l.length - 1] })).filter(o => o.s && !b.partners.includes(o.id) && !b.knownOut.has(o.id) && pub.t - o.s.to < 400);
  let pool = pub.jobs; if (lone.length && c.cool < 200 && r.chance(.5 + k.D.bold * .4)) { const q = r.pick(lone).s.place, m = pool.filter(s => s.room === q); if (m.length) pool = m; }
  if (b.avoid) { const m = pool.filter(s => s.room !== b.avoid); if (m.length) pool = m; b.avoid = null; }
  const pick = pool.map(s => ({ s, d: k.dist(c, s) + r.range(0, 900) })).sort((a, z) => a.d - z.d)[0].s; b.fresh = false;
  return goStation(pick, c, r.range(100, 170), { fake: true });
}
/** Should this saboteur press the disruption button now? Uses public progress and its own view only. */
export function wantsEvent(c, pub, k) {
  const b = c.brain, r = k.rng, alone = b.visible.filter(v => !b.partners.includes(v.id)).length; if (alone > 1) return null;
  const late = pub.done / Math.max(1, pub.total); if (!r.chance((.14 + late * .2) * k.D.bold)) return null;
  const big = r.chance(.35 + late * .3), l = pub.events.filter(e => e.fatal === big); return l.length ? r.pick(l).type : null;
}

/* ---------- briefings: evidence, claims, contradictions and votes ---------- */
export const trailAt = (b, t) => { let best = null, bd = 1e9; for (const s of b.trail) { const g = t < s.from ? s.from - t : t > s.to ? t - s.to : 0; if (g < bd || (g === bd && s.to - s.from > best.to - best.from)) { bd = g; best = s; } } return best; };
/** Could `id` have been at the incident? Compares my sightings with walking time. */
export function placeCheck(b, id, m, k) {
  let near = 0, clear = 0, s0 = null, c0 = null;
  for (const s of b.sight[id]) {
    const gap = m.t < s.from ? s.from - m.t : m.t > s.to ? m.t - s.to : 0;
    if (s.place === m.place && gap < 160) { const v = 1 - gap / 200; if (v > near) { near = v; s0 = s; } }
    else { const travel = k.travel(s.place, m.place) * .85; if (gap + m.err < travel) { const v = clamp((travel - gap - m.err) / 120, .3, 1); if (v > clear) { clear = v; c0 = s; } } }
  }
  return near && clear < .8 ? { near, s: s0 } : clear ? { clear, s: c0 } : {};
}
const trustOf = (b, id) => clamp(1 / (1 + Math.exp(b.susp[id] - .4)) + (b.p.trust - .5) * .4, .05, 1);
export const bump = (b, id, v) => { const cur = b.social[id] || 0, nv = clamp(cur + v, -2.2, 2.8); b.social[id] = nv; b.susp[id] = clamp(b.susp[id] + nv - cur, -5, 9); };
/** Skill results a character may bring to a briefing: how much it wants to say them. */
const TELL = { doorlog: 1.8, falsified: 14, verified: 4, pattern: 3.2, saved: 6, shielded: 5, masked: 4.5, cutter: 12 };
const push = (b, w, st) => { const key = st.kind + ':' + (st.about ?? '') + ':' + (st.to ?? ''); if (b.said.has(key)) return; b.said.add(key); b.wants.push({ w, st }); };

export function openBriefing(c, m, pub, k) {
  const b = c.brain, r = k.rng; b.social = {}; b.wants = []; b.said = new Set(); b.asked = new Set(); b.heat.fill(0); b.claims = {}; b.conflict = {};
  for (const id of pub.active) if (id !== c.id) {
    if (m.place) { const chk = placeCheck(b, id, m, k); if (chk.near) { if (c.team !== 'opp') b.susp[id] = clamp(b.susp[id] + 1.25 * chk.near, -5, 9); if (!b.partners.includes(id)) push(b, 2.2 * chk.near, { kind: 'near', about: id, place: m.place, t: clamp(m.t, chk.s.from, chk.s.to) }); } else if (chk.clear && c.team !== 'opp') { b.susp[id] = clamp(b.susp[id] - 1.1 * chk.clear, -5, 9); b.alibi = b.alibi || {}; b.alibi[id] = chk.s; } }
    if (m.trace && c.team !== 'opp') b.susp[id] = clamp(b.susp[id] + (pub.types[id] === m.trace ? .4 : -.8), -5, 9);
  }
  if (m.by === c.id) { if (m.kind === 'incident') { push(b, 20, { kind: 'found', victim: m.victims[0], place: m.place, t: m.t }); if (m.trace) push(b, 9, { kind: 'trace', trace: m.trace }); } else push(b, 20, { kind: 'call' }); }
  for (const n of b.notes) if (!n.told && !b.knownOut.has(n.who)) {
    if (n.kind === 'witness') push(b, 15, { kind: 'witness', about: n.who, victim: n.victim, place: n.place, t: n.t });
    if (TELL[n.kind] && (n.kind !== 'doorlog' || (m.place === n.place && Math.abs(n.t - m.t) < 260))) { push(b, TELL[n.kind], { kind: n.kind, about: n.who, place: n.place, t: n.t, n: n.n, of: n.of, back: n.by }); if (n.kind === 'doorlog' && c.team !== 'opp') bump(b, n.who, .5); }
    if (n.kind === 'faker' && b.susp[n.who] > .4) push(b, 1.6, { kind: 'faker', about: n.who, place: n.place, t: n.t });
  }
  if (c.team === 'opp') { // cover story: name a believable crew member, never a partner
    const c1 = pub.active.filter(i => i !== c.id && !b.partners.includes(i)).map(i => ({ i, s: b.sight[i].filter(s => s.place === m.place).length * 1.5 + b.susp[i] * .4 + (m.trace === pub.types[i] ? .7 : 0) + r.next() })).sort((a, z) => z.s - a.s)[0];
    b.frame = c1?.i; if (b.frame != null && r.chance(b.p.name === 'deceptive' ? .7 : .35)) push(b, 1.2, { kind: 'accuse', about: b.frame }); if (b.frame != null && m.place && r.chance(b.p.name === 'deceptive' ? .7 : .45)) push(b, 2, { kind: pub.rules === 'advanced' && r.chance(.3) ? 'doorlog' : 'near', about: b.frame, place: m.place, t: Math.max(0, m.t + r.int(-60, 40)), lie: true });
  }
}
const claimFor = (c, m, pub, k) => {
  const b = c.brain, r = k.rng, t = m.t, tr = trailAt(b, t); let place = tr ? tr.place : b.here;
  if (c.team === 'opp' && m.place && k.travel(place, m.place) < m.err + 120) { // lie: somewhere quiet, preferably a room it really visited
    const own = b.trail.filter(s => s.place !== m.place && !/^(hall|link)/.test(s.place) && Math.min(Math.abs(s.from - t), Math.abs(s.to - t)) < 500).sort((a, z) => Math.min(Math.abs(a.from - t), Math.abs(a.to - t)) - Math.min(Math.abs(z.from - t), Math.abs(z.to - t))), close = pub.rooms.map(q => q.id).filter(q => q !== m.place).sort((a, z) => k.travel(a, m.place) - k.travel(z, m.place)).slice(0, 4);
    place = own.length && r.chance(.75) ? own[0].place : r.pick(close);
  }
  const jobs = pub.jobs.filter(j => j.room === place); const mine = c.tasks.find(q => q.station.room === place);
  return { kind: jobs.length ? 'claimJob' : 'claim', place, t, job: (mine ? mine.station : jobs[0])?.label };
};
/** What a character says when someone puts a question to them. */
export function answer(c, q, m, pub, k) {
  const b = c.brain, r = k.rng;
  if (q === 'askWhere' || q === 'askTask') { const cl = b.myClaim && b.myClaim.m === m.id ? b.myClaim : { ...claimFor(c, m, pub, k), m: m.id }; b.myClaim = cl; return { ...cl }; }
  if (q === 'askWho') { const w = c.team === 'opp' ? (r.chance(.4) ? b.frame : null) : pub.active.find(id => id !== c.id && b.sight[id].some(s => s.from <= m.t + 40 && s.to >= m.t - 40)); return w != null ? { kind: 'backup', about: w } : { kind: 'alone' }; }
  if (q === 'askExplain') return { kind: r.chance(c.team === 'opp' ? .55 : .3) ? 'mistake' : 'defend' };
  return { kind: 'defend' };
}
/** Every listener updates its own private belief from a public statement. */
export function hear(c, st, m, pub, k) {
  const b = c.brain, by = st.by, a = st.about; if (by === c.id) return;
  const opp = c.team === 'opp', tw = by == null ? 1 : trustOf(b, by), me = a === c.id;
  const adds = { witness: 3, near: .7, contradict: 1.1, missing: .5, faker: .6, accuse: .35, vouch: -.7, cleared: -.9, clear: -.25, doorlog: .7, falsified: 2.4, verified: -.7, pattern: st.n ? .5 + .4 * (st.n - 1) : -.6, saved: -1.6, shielded: -1.2, masked: -.9, tip: .5, cutter: 2.2 };
  if (a != null && adds[st.kind] !== undefined) {
    b.heat[a] += adds[st.kind];
    if (me) { if (!opp && adds[st.kind] > 0 && by != null) bump(b, by, st.kind === 'witness' ? 2.6 : .35); if (adds[st.kind] > .3) push(b, 4 + adds[st.kind], { kind: 'defend' }); }
    else if (!opp) {
      let v = adds[st.kind] * tw;
      if (st.kind === 'witness') { const chk = m.place ? placeCheck(b, a, m, k) : {}; if (chk.clear > .5) { bump(b, by, 1.4); v *= .3; push(b, 5, { kind: 'contradict', about: a, place: chk.s.place, t: clamp(m.t, chk.s.from, chk.s.to), vs: by }); } }
      if ((st.kind === 'near' || st.kind === 'tip' || st.kind === 'doorlog') && b.alibi?.[a]) v *= .2;
      bump(b, a, v); if (b.susp[a] > 1.6 && adds[st.kind] > .5) push(b, .9, { kind: 'agree', about: a }); else if (st.kind === 'accuse' && b.susp[a] < 0) push(b, .8, { kind: 'doubt' });
    } else if (b.partners.includes(a) && adds[st.kind] > .5 && k.rng.chance(.25)) push(b, 1, { kind: 'doubt' });
  }
  if (st.kind === 'claim' || st.kind === 'claimJob') {
    b.claims[by] = st; let odd = false;
    for (const s of b.sight[by]) {
      const gap = st.t < s.from ? s.from - st.t : st.t > s.to ? st.t - s.to : 0;
      if (s.place !== st.place && gap + 30 < k.travel(s.place, st.place) * .7) { odd = true; if (!opp) { bump(b, by, 1.7); b.conflict[by] = true; } if (!b.partners.includes(by)) push(b, 6, { kind: 'contradict', about: by, place: s.place, t: clamp(st.t, s.from, s.to) }); break; }
      if (s.place === st.place && gap < 40) { odd = true; if (!opp) bump(b, by, -.6); if (!opp || b.partners.includes(by)) push(b, 1.4, { kind: 'vouch', about: by, place: s.place, t: clamp(st.t, s.from, s.to) }); break; }
    }
    if (!odd) { const w = trailAt(b, st.t); if (w && w.place === st.place && !w.place.startsWith('hall') && !w.place.startsWith('link') && w.from < st.t - 50 && w.to > st.t + 50) { if (!opp) bump(b, by, .9); push(b, 3.5, { kind: 'missing', about: by, place: st.place, t: st.t }); } else if (!opp && st.place === m.place) bump(b, by, .4); }
    if (!opp && b.alibi?.[by] && b.susp[by] < -.5 && k.rng.chance(.3)) push(b, .8, { kind: 'clear', about: by });
  }
}
/** The next thing this character would like to say, or null. */
export function wantsToSay(c, m, pub, k) {
  const b = c.brain; let best = null; for (const w of b.wants) if (!best || w.w > best.w) best = w;
  const talk = .5 + b.p.talk;
  if (!best || best.w < 1) {
    const open = pub.active.filter(i => i !== c.id && !b.claims[i] && !m.asked.has(i) && !b.partners.includes(i));
    if (open.length && k.rng.chance(.5)) { const a = open.sort((x, y) => b.susp[y] - b.susp[x])[0]; const w = { w: 1 + Math.max(0, b.susp[a]) * .4, st: { kind: 'askWhere', about: a, t: m.t, ask: true } }; if (!best || w.w > best.w) best = w; }
  }
  if (!best && k.rng.chance(.15) && !b.said.has('more')) { b.said.add('more'); best = { w: .5, st: { kind: 'more' } }; }
  return best ? { score: best.w * talk + k.rng.next() * .8, item: best } : null;
}
/** Something learned during the briefing itself, ready to be said. */
export function tellNow(c, n) { push(c.brain, TELL[n.kind] || 2, { kind: n.kind, about: n.who, place: n.place, t: n.t, n: n.n, of: n.of }); }
export const didSay = (b, item) => { const i = b.wants.indexOf(item); if (i >= 0) b.wants.splice(i, 1); if (item.st.kind === 'witness' || item.st.kind === 'faker' || TELL[item.st.kind]) for (const n of b.notes) if (n.kind === item.st.kind && n.who === item.st.about) n.told = true; };

export function chooseVote(c, m, pub, k) {
  const b = c.brain, r = k.rng, opts = pub.active.filter(i => i !== c.id);
  if (c.team === 'opp') {
    const hot = opts.map(i => ({ i, h: b.heat[i] })).sort((a, z) => z.h - a.h), top = hot[0], safe = hot.find(o => !b.partners.includes(o.i));
    if (b.partners.includes(top?.i) && top.h > 3 && r.chance(.6)) return { vote: top.i, why: 'keeping my cover' };
    if (safe && safe.h > .9) return { vote: safe.i, why: 'steering the vote' }; return { vote: null, why: 'blending in' };
  }
  const crit = pub.oppMax * 2 + 1 >= pub.active.length, noisy = opts.map(i => ({ i, s: b.susp[i] + (r.next() + r.next() - 1) * k.D.noise })).sort((a, z) => z.s - a.s), top = noisy[0], gap = top.s - (noisy[1]?.s ?? -1);
  const need = b.p.thresh - (crit ? .75 : 0) - Math.min(.4, gap * .2);
  if (top.s >= need) { const why = b.sure === top.i ? 'saw it happen' : b.conflict[top.i] ? 'their story did not match' : 'most evidence points there'; return { vote: top.i, why }; }
  return { vote: null, why: 'not enough evidence' };
}
/** After the scan reveals a side, reconsider everyone who spoke for or against. */
export function learnResult(c, out, wasOpp, votes, m) {
  const b = c.brain; if (c.team === 'opp') return;
  for (const [id, v] of Object.entries(votes)) { const i = +id; if (i === c.id) continue; if (v === out) b.susp[i] = clamp(b.susp[i] + (wasOpp ? -.6 : .3), -5, 9); }
  for (const l of m.lines) if (l.about === out && l.by != null && l.by !== c.id) { if (l.kind === 'witness') b.susp[l.by] = clamp(b.susp[l.by] + (wasOpp ? -2.5 : 3.5), -5, 9); if (l.kind === 'vouch' && wasOpp) b.susp[l.by] = clamp(b.susp[l.by] + .8, -5, 9); }
  if (b.sure === out) b.sure = null; for (let i = 0; i < b.susp.length; i++) if (i !== b.sure) b.susp[i] *= .88;
}
export { hash };
