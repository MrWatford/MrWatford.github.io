// The fifteen secret roles. Each skill is a real change to the match, with limits and a way to answer it.
import { note, bump } from './ai.js';
const S = 20; // ticks in a second
/** skill: name, cool (seconds), uses (per match), need (what the player must do), pick (needs a person chosen), at ('play' or 'talk') */
export const ROLES = {
  explorer: { name: 'Explorer', team: 'crew', line: 'Finish missions. Compare stories. Find the saboteur.', how: ['Do the jobs on your list', 'Remember who you see, where and when', 'Report stasis markers and vote with evidence'], short: 'Sees a little farther than anyone else in Advanced rules.' },
  engineer: { name: 'Engineer', team: 'crew', line: 'When something breaks, you fix it fast.', how: ['One repair panel fixes the whole emergency', 'Your repair panels are easier', 'Do your jobs between alarms'], short: 'Fixes a whole emergency from one panel.' },
  detective: { name: 'Detective', team: 'crew', line: 'Markers and stories cannot hide from you.', how: ['Examine a marker before you report it', 'In a briefing, check if a story is true', 'You can check 2 stories in a match'], short: 'Examines markers and checks two stories.', skill: { name: 'Examine', cool: 6, need: 'Stand by a stasis marker.', at: 'play' }, talk: { name: 'Check their story', uses: 2 } },
  security: { name: 'Security Officer', team: 'crew', line: 'The doors keep a list, and you can read it.', how: ['Read the door record of the room you are in', 'It names the last people to come in', 'A mask can fool the door record'], short: 'Reads who last entered a room.', skill: { name: 'Door record', cool: 25, need: 'Stand in a room.', at: 'play' } },
  guardian: { name: 'Guardian', team: 'crew', line: 'Keep someone safe.', how: ['Shield a person near you for 20 seconds', 'A shield stops one pulse', 'You are told if it worked'], short: 'Shields one nearby person for a short time.', skill: { name: 'Shield', cool: 32, need: 'Stand near someone.', at: 'play' } },
  medic: { name: 'Medic', team: 'crew', line: 'Reach a marker in time and bring someone back.', how: ['Stand by a fresh marker to rescue the person', 'It must be under 30 seconds old', 'It works once in a match'], short: 'Rescues one freshly contained person.', skill: { name: 'Rescue', cool: 5, uses: 1, need: 'Stand by a fresh stasis marker.', at: 'play' } },
  technician: { name: 'Technician', team: 'crew', line: 'Turn it off and on again.', how: ['Reboot clears locks, jamming and small emergencies', 'It works from anywhere', 'Your jobs are a little easier'], short: 'Clears locks, jamming and small emergencies from anywhere.', skill: { name: 'Reboot', cool: 55, need: 'Something must be locked, jammed or broken.', at: 'play' } },
  navigator: { name: 'Navigator', team: 'crew', line: 'You can feel the whole station move.', how: ['Ping shows how many people are in each room', 'It also shows where a marker is', 'It never shows names'], short: 'Sees how many people are in each room.', skill: { name: 'Ping', cool: 38, need: 'Use it anywhere.', at: 'play' } },
  analyst: { name: 'Analyst', team: 'crew', line: 'One clue is luck. Three clues are a pattern.', how: ['In a briefing, compare a person with every case', 'It counts how often they were near a marker', 'You can do it once in each briefing'], short: 'Compares one person with every case so far.', talk: { name: 'Compare all cases', uses: 4 } },
  saboteur: { name: 'Saboteur', team: 'opp', line: 'Blend in. Break things. Do not get caught.', how: ['Stand at panels so you look busy', 'Set off a stasis pulse when no one is watching', 'Cause blackouts and air alarms'], short: 'Recharges the stasis pulse fastest in Advanced rules.' },
  infiltrator: { name: 'Infiltrator', team: 'opp', line: 'Borrow a face.', how: ['Wear another person’s look for 15 seconds', 'Your floor prints do not change', 'Up close, the mask flickers'], short: 'Wears someone else’s look for 15 seconds.', skill: { name: 'Mask', cool: 40, pick: true, need: 'Choose whose look to wear.', at: 'play' } },
  hacker: { name: 'Hacker', team: 'opp', line: 'Freeze their work.', how: ['Lock every job panel in the room you are in', 'The lock lasts 30 seconds', 'The door record can show you were there'], short: 'Locks all the job panels in one room.', skill: { name: 'Lock panels', cool: 42, need: 'Stand in a room with job panels.', at: 'play' } },
  trickster: { name: 'Trickster', team: 'opp', line: 'Make them look the wrong way.', how: ['Plant a false sensor tip about someone', 'It shows up at the next marker briefing', 'Real tips exist too, so nobody can be sure'], short: 'Plants a false tip for the next briefing.', skill: { name: 'False tip', cool: 45, uses: 3, pick: true, need: 'Choose who the tip will name.', at: 'play' } },
  jammer: { name: 'Jammer', team: 'opp', line: 'Silence is useful.', how: ['Jam the station radio for 20 seconds', 'No one can report or call a briefing', 'Sensors stop too'], short: 'Blocks reports and sensors for 20 seconds.', skill: { name: 'Jam radio', cool: 50, need: 'Use it anywhere.', at: 'play' } },
  decoy: { name: 'Decoy', team: 'opp', line: 'Send them running for nothing.', how: ['Drop a fake marker where you stand', 'It blinks, so careful eyes can tell', 'It vanishes when someone checks it'], short: 'Drops a fake stasis marker.', skill: { name: 'Fake marker', cool: 40, need: 'Use it anywhere.', at: 'play' } }
};
export const CREW_ROLES = Object.keys(ROLES).filter(k => ROLES[k].team === 'crew'), OPP_ROLES = Object.keys(ROLES).filter(k => ROLES[k].team === 'opp');
export const LOCK = 30 * S, MASK = 15 * S, SHIELD = 20 * S, JAM = 20 * S, FRESH = 30 * S;

const markerBy = (sim, c) => sim.incidents.find(i => !i.reported && Math.hypot(i.x - c.x, i.y - c.y) < 110);
const placed = (sim, id) => sim.placeName(id);
/** Each skill returns null when it cannot be used, or { say } with a private message for the person who used it. */
export const SKILLS = {
  detective(sim, c) { const i = markerBy(sim, c); if (!i || c.brain.notes.some(n => n.kind === 'scan' && n.inc === i.id)) return null; note(c.brain, { kind: 'scan', who: i.victim, inc: i.id, trace: i.trace, place: i.place, t: i.t, src: 'record' }); return { say: `The prints fit a ${i.trace}. It fired at exactly ${sim.clock(i.t)}.` }; },
  security(sim, c) {
    const room = sim.rooms.find(r => r.id === sim.nav.place(c.x, c.y)); if (!room || sim.quiet()) return null;
    const seen = new Set([c.id]), list = []; for (let k = sim.entries.length - 1; k >= 0 && list.length < 3; k--) { const e = sim.entries[k]; if (e.place === room.id && !seen.has(e.id)) { seen.add(e.id); list.push(e); } }
    for (const e of list) note(c.brain, { kind: 'doorlog', who: e.id, place: room.id, t: e.t, src: 'record' });
    return { say: list.length ? `${room.name} door: ${list.map(e => `${sim.chars[e.id].name} ${sim.clock(e.t)}`).join(', ')}.` : 'Nobody else has come in here.' };
  },
  guardian(sim, c) { const o = sim.chars.filter(q => q !== c && !q.out && Math.hypot(q.x - c.x, q.y - c.y) < 130 && sim.canSee(c, q.x, q.y)).sort((a, b) => Math.hypot(a.x - c.x, a.y - c.y) - Math.hypot(b.x - c.x, b.y - c.y))[0]; if (!o) return null; o.shield = sim.t + SHIELD; o.shieldBy = c.id; return { say: `Shield on ${sim.nameSeen(c, o)} for 20 seconds.` }; },
  medic(sim, c) {
    const i = markerBy(sim, c); if (!i || sim.t - i.t > FRESH) return null; const v = sim.chars[i.victim]; sim.incidents.splice(sim.incidents.indexOf(i), 1);
    Object.assign(v, { out: false, how: null, outAt: null, x: i.x, y: i.y, px: i.x, py: i.y, doing: null, shield: sim.t + 10 * S, shieldBy: c.id, ghost: 0 }); v.brain.goal = null; v.brain.seen = null;
    note(c.brain, { kind: 'saved', who: v.id, place: i.place, t: sim.t, src: 'seen' }); bump(c.brain, v.id, -4); note(v.brain, { kind: 'saved', who: c.id, place: i.place, t: sim.t, src: 'seen', by: true }); bump(v.brain, c.id, -4);
    sim.record('rescue', { who: c.id, victim: v.id, place: i.place }); sim.fx.push({ kind: 'rescue', x: i.x, y: i.y, victim: v.id }); return { say: `${v.name} is back!` };
  },
  technician(sim) { let did = false; if (sim.jam > sim.t) { sim.jam = 0; did = true; } for (const k of Object.keys(sim.locks)) if (sim.locks[k] > sim.t) { delete sim.locks[k]; did = true; } if (['blackout', 'comms', 'lockdown', 'engine', 'gravity', 'cameras', 'navigation', 'drones', 'shutdown', 'evac'].includes(sim.event?.type)) { sim.endEvent('rebooted'); did = true; } return did ? { say: 'Reboot done. Systems are clear.' } : null; },
  navigator(sim, c) { if (sim.quiet()) return null; const count = {}; for (const o of sim.chars) if (!o.out) { const p = sim.nav.place(o.x, o.y); if (p) count[p] = (count[p] || 0) + 1; } const marks = [...sim.incidents.filter(i => !i.reported), ...sim.decoys].map(i => i.place); c.brain.ping = { t: sim.t, count, marks }; return { say: marks.length ? `Stasis signal in ${placed(sim, marks[0])}!` : 'No stasis signals right now.', ping: c.brain.ping }; },
  infiltrator(sim, c, id) { const o = sim.chars[id]; if (!o || o === c || o.out || c.brain.partners.includes(id)) return null; c.mask = id; c.maskUntil = sim.t + MASK; return { say: `You look like ${o.name} for 15 seconds.` }; },
  hacker(sim, c) { const p = sim.nav.place(c.x, c.y); if (!sim.jobs.some(j => j.room === p) || sim.locks[p] > sim.t) return null; sim.locks[p] = sim.t + LOCK; return { say: `Panels in ${placed(sim, p)} are locked for 30 seconds.` }; },
  trickster(sim, c, id) { const o = sim.chars[id]; if (!o || o === c || o.out || sim.planted || c.brain.partners.includes(id)) return null; sim.planted = { about: id }; return { say: `The next marker briefing will point at ${o.name}.` }; },
  jammer(sim) { if (sim.jam > sim.t) return null; sim.jam = sim.t + JAM; sim.fx.push({ kind: 'jam' }); return { say: 'The radio is jammed for 20 seconds.' }; },
  decoy(sim, c) { const place = sim.nav.place(c.x, c.y); if (!place || sim.decoys.length) return null; sim.decoys.push({ id: sim.uid++, x: c.x, y: c.y, place, t: sim.t, decoy: true, until: sim.t + 45 * S }); return { say: 'Fake marker dropped. Walk away!' }; }
};
/** Skills used during a briefing. They write a private note, which the owner may share or keep. */
export const TALK_SKILLS = {
  detective(sim, c, id, m) {
    const cl = m.lines.filter(l => l.by === id && l.kind.startsWith('claim')).at(-1); if (!cl) return null;
    let ok = false; for (let d = -40; d <= 40; d += 10) if (sim.placeAt(id, cl.t + d) === cl.place) ok = true;
    note(c.brain, { kind: ok ? 'verified' : 'falsified', who: id, place: cl.place, t: cl.t, src: 'record', m: m.id }); bump(c.brain, id, ok ? (cl.place === m.place ? .3 : -1.3) : 3); return { say: ok ? `True. ${sim.chars[id].name} was in ${placed(sim, cl.place)}.` : `False! ${sim.chars[id].name} was not in ${placed(sim, cl.place)} then.` };
  },
  analyst(sim, c, id, m) {
    if (c.lastCompare === m.id) return null; const cases = sim.log.filter(l => l.kind === 'pulse' && sim.announced?.has(l.victim) && l.t <= sim.t); if (!cases.length) return null;
    const n = cases.filter(l => sim.entries.some(e => e.id === id && e.place === l.place && e.t > l.t - 400 && e.t < l.t + 100)).length; c.lastCompare = m.id;
    note(c.brain, { kind: 'pattern', who: id, n, of: cases.length, place: m.place, t: m.t, src: 'record', m: m.id }); bump(c.brain, id, n ? .5 + .7 * (n - 1) : -.8); return { say: `${sim.chars[id].name} was on the door record near ${n} of ${cases.length} marker${cases.length > 1 ? 's' : ''}.` };
  }
};

/* ---------- when a computer character uses its skill: only its own brain and public info ---------- */
export function wantsSkill(c, pub, k) {
  const b = c.brain, r = k.rng, others = b.visible.filter(v => !b.partners.includes(v.id)), alone = !others.length, anyone = () => { const l = pub.active.filter(i => i !== c.id && !b.partners.includes(i)); return l.length ? r.pick(l) : null; };
  switch (c.role) {
    case 'guardian': { const v = others.filter(o => o.d < 120 && b.susp[o.id] < 1); return v.length && others.length <= 3 && r.chance(.4) ? {} : null; }
    case 'technician': return pub.jam || (pub.event && !pub.event.fatal) || Object.values(b.locked).some(t => t > pub.t) ? (r.chance(.5) ? {} : null) : null;
    case 'navigator': return !pub.jam && r.chance(.12) ? {} : null;
    case 'infiltrator': return alone && c.cool < 160 && r.chance(.35) ? { id: anyone() } : null;
    case 'hacker': return others.some(o => o.doing) && r.chance(.3) ? {} : null;
    case 'trickster': return r.chance(.12) ? { id: b.frame != null && pub.active.includes(b.frame) ? b.frame : anyone() } : null;
    case 'jammer': return pub.t - (b.pulsedAt ?? -999) < 240 && r.chance(.7) ? {} : null;
    case 'decoy': return alone && c.cool < 260 && r.chance(.2) ? {} : null;
  }
  return null;
}
/** In a briefing: whom should this character check? */
export function wantsTalkSkill(c, m, pub, k) {
  const b = c.brain, l = pub.active.filter(i => i !== c.id && (c.role !== 'detective' || b.claims[i]) && !b.notes.some(n => n.m === m.id && n.who === i)).sort((x, y) => b.susp[y] - b.susp[x]); if (!l.length || !m.place) return null;
  return c.role === 'detective' && b.susp[l[0]] < .5 && !k.rng.chance(.3) ? null : l[0];
}
