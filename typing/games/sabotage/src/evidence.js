// Turns what ONE person legitimately saw or heard into case-file cards. It never reads hidden truth.
import { clock, TRACES } from './dialogue.js';
import { EVENTS } from './sim.js';
/** Does what I saw rule out where someone says they were? */
export function conflictFor(sim, me, line) {
  if (!line.kind.startsWith('claim') || line.by === me.id || line.by == null) return null;
  for (const s of me.brain.sight[line.by]) { const gap = line.t < s.from ? s.from - line.t : line.t > s.to ? line.t - s.to : 0; if (s.place !== line.place && gap + 30 < sim.travel(s.place, line.place) * .7) return s; } return null;
}
const CRED = { trace: 'Machine record', tip: 'Not checked. It may be real or planted.', found: 'Time is an estimate', doorlog: 'They say a door record shows this', verified: 'They say they checked it', falsified: 'They say they checked it', pattern: 'They say the records show this' };
const QUIET = ['askWhere', 'askTask', 'askWho', 'askExplain', 'doubt', 'agree', 'more', 'defend', 'call', 'alone', 'mistake'];
/** My own notes, in plain words: [text, how far to trust it, looks good?, very strong?] */
const NOTE = {
  witness: (q, n) => [`You saw ${n(q.who)} set off the pulse on ${n(q.victim)}!`, 'You saw it happen.', false, true],
  cleared: (q, n) => [`${n(q.who)} finished a job near you, and the mission bar went up at the next sync.`, 'A hint. Someone else may have moved the bar.', true],
  faker: (q, n) => [`${n(q.who)} left a panel near you, but the mission bar did not move at the next sync.`, 'A hint. Someone else may have moved the bar.'],
  scan: (q, n, r) => [`${n(q.who)}'s marker: ${TRACES[q.trace]}, fired in ${r(q.place)}. Fits a ${q.trace}.`, 'You examined it. The time is exact.'],
  doorlog: (q, n, r) => [`Door record: ${n(q.who)} went into ${r(q.place)}.`, 'A machine record. A mask can fool it.'],
  verified: (q, n, r) => [`${n(q.who)} really was in ${r(q.place)}.`, 'You checked it.', true],
  falsified: (q, n, r) => [`${n(q.who)} said ${r(q.place)}, and that was false.`, 'You checked it.', false, true],
  pattern: (q, n) => [`${n(q.who)} was near ${q.n} of ${q.of} markers.`, 'From door records. Being near is not proof.', !q.n],
  saved: (q, n) => [q.by ? `${n(q.who)} rescued you.` : `You rescued ${n(q.who)}.`, 'Saboteurs do not get contained by pulses.', true],
  shielded: (q, n) => [`Your shield stopped a pulse on ${n(q.who)}.`, 'You know this for sure.', true],
  cutter: (q, n, r) => [`You saw ${n(q.who)} cut the lights in ${r(q.place)}.`, 'You saw it happen.', false, true],
  masked: (q, n, r) => [`Someone wore ${n(q.who)}'s face in ${r(q.place)}.`, 'You saw the mask slip.', true]
};
export function caseFile(sim, me) {
  const files = [], n = id => sim.chars[id].name, until = me.out ? me.outAt : Infinity; let cur = null;
  for (const l of sim.log) {
    if (l.t > until) break;
    if (l.kind === 'briefing') { cur = { title: l.why === 'call' ? `Briefing called by ${n(l.by)}` : `${l.victims.map(n).join(' and ')} ${l.victims.length > 1 ? 'were' : 'was'} contained`, place: l.place, est: l.est, who: l.victims, cards: [] }; files.push(cur); }
    else if (l.kind === 'say' && cur) {
      const s = l.line; if (QUIET.includes(s.kind)) continue; const bad = conflictFor(sim, me, s), mine = s.by === me.id, key = s.kind + s.by + s.about;
      if (cur.cards.some(q => q.key === key)) continue;
      cur.cards.push({ key, src: s.by == null || s.kind === 'trace' || s.kind === 'found' ? 'record' : 'said', by: s.by, about: s.about ?? s.by, t: s.t, place: s.place, text: s.kind === 'trace' ? `Floor scan: ${TRACES[s.trace]}. Fits a ${s.trace}, but not which one.` : s.text, cred: mine ? 'Your own words' : CRED[s.kind] || (s.kind.startsWith('claim') ? 'Their own story' : 'One person\'s word'), conflict: bad ? `You saw ${n(s.by)} in ${sim.placeName(bad.place)} at ${clock(Math.max(bad.from, Math.min(bad.to, s.t)))}.` : null });
    }
    else if (l.kind === 'vote' && cur) { cur.result = l.out === null ? 'No one was contained.' : `${n(l.out)} was contained. The scan says: ${l.opp ? 'saboteur' : 'not a saboteur'}.`; }
  }
  for (const f of files) if (f.place) for (const o of sim.chars) if (o !== me) for (const s of me.brain.sight[o.id]) { const gap = f.est < s.from ? s.from - f.est : f.est > s.to ? f.est - s.to : 0; if (s.place === f.place && gap < 200) { f.cards.unshift({ key: 'saw' + o.id, src: 'seen', about: o.id, t: Math.max(s.from, Math.min(s.to, f.est)), place: s.place, text: `You saw ${o.name} in ${sim.placeName(s.place)}.`, cred: 'You saw it. Being nearby is not proof.' }); break; } else if (gap < 50 && sim.travel(s.place, f.place) * .85 > gap + sim.D.err) { f.cards.push({ key: 'away' + o.id, src: 'seen', about: o.id, t: s.to, place: s.place, text: `You saw ${o.name} in ${sim.placeName(s.place)}, too far away to be involved.`, cred: 'You saw it. Strong alibi.', good: true }); break; } }
  const mine = me.brain.notes.filter(q => NOTE[q.kind]).map(q => { const [text, cred, good, strong] = NOTE[q.kind](q, n, p => sim.placeName(p)); return { key: q.kind + q.who + q.t, src: q.src === 'record' ? 'record' : 'seen', about: q.who, t: q.t, place: q.place, text, cred, good, strong }; });
  return { files, mine };
}
export function sightings(sim, me) { const out = []; for (const o of sim.chars) if (o !== me) for (const s of me.brain.sight[o.id]) out.push({ who: o.id, ...s }); return out.sort((a, b) => b.to - a.to); }
/** Evidence the player can put on the table right now. */
export function shareable(sim, me, m) {
  const out = [], b = me.brain, said = (kind, about) => m.lines.some(l => l.by === me.id && l.kind === kind && l.about === about);
  for (const q of b.notes) {
    if (q.kind === 'scan') { if (m.victims.includes(q.who) && !m.lines.some(l => l.kind === 'trace' && l.trace === q.trace)) out.push({ kind: 'trace', trace: q.trace, place: q.place, t: q.t }); continue; }
    if (!NOTE[q.kind] || sim.announced?.has(q.who) || said(q.kind, q.who) || q.who === me.id || (q.kind === 'doorlog' && (q.place !== m.place || Math.abs(q.t - m.t) > 500)) || out.some(o => o.kind === q.kind && o.about === q.who)) continue;
    out.push({ kind: q.kind, about: q.who, victim: q.victim, place: q.place, t: q.t, n: q.n, of: q.of, back: q.by });
  }
  if (m.place) for (const o of sim.chars) if (o !== me && !sim.announced?.has(o.id)) { const s = b.sight[o.id].find(q => q.place === m.place && Math.min(Math.abs(q.from - m.t), Math.abs(q.to - m.t)) < 200 || (q.place === m.place && q.from <= m.t && q.to >= m.t)); if (s && !said('near', o.id)) out.push({ kind: 'near', about: o.id, place: m.place, t: Math.max(s.from, Math.min(s.to, m.t)) }); }
  for (const l of m.lines) { const c = conflictFor(sim, me, l); if (c && !said('contradict', l.by)) out.push({ kind: 'contradict', about: l.by, place: c.place, t: Math.max(c.from, Math.min(c.to, l.t)) }); }
  return out;
}
/** The journal: facts I know, stories I was told, and questions still open. All of it comes from my own eyes and the briefings. */
export function journal(sim, me) {
  const cf = caseFile(sim, me), until = me.out ? me.outAt : Infinity, days = [], add = (t, type, text) => days.push({ t, type, text });
  for (const s of me.brain.trail) if (s.from <= until && s.to - s.from > 40 && s.place && !/^(hall|link)/.test(s.place)) add(s.from, 'me', `I was in ${sim.placeName(s.place)}.`);
  for (const c of cf.mine) add(c.t, 'fact', c.text);
  for (const l of sim.log) if (l.t <= until) { if (l.kind === 'event') add(l.t, 'fact', `${EVENTS[l.event].name} started.`); if (l.kind === 'eventEnd') add(l.t, 'fact', `${EVENTS[l.event].name} ended.`); }
  const open = [];
  for (const f of cf.files) {
    add(f.est, 'fact', f.place ? `${f.title} in ${sim.placeName(f.place)}. The time is an estimate.` : f.title + '.'); if (f.result) add(f.est + 1, 'fact', f.result);
    for (const c of f.cards) if (c.src === 'said' && c.by !== me.id) add(c.t || f.est, 'claim', `${sim.chars[c.by].name} said: "${c.text}"`);
    for (const c of f.cards) if (c.conflict && !sim.announced?.has(c.by)) open.push(`${sim.chars[c.by].name} said ${sim.placeName(c.place)}. ${c.conflict}`);
  }
  const last = cf.files.at(-1); const quiet = last?.place ? sim.chars.filter(o => o !== me && !sim.announced?.has(o.id) && !last.cards.some(c => c.by === o.id && /^claim/.test(c.key))).map(o => o.name) : []; if (quiet.length) open.unshift(`Have not said where they were at ${clock(last.est)}: ${quiet.join(', ')}.`);
  return { days: days.sort((a, b) => a.t - b.t), open: [...new Set(open)] };
}
