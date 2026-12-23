// Builds a mystery with exactly one answer. Used by Detective and Daily Mystery. No page code, so tests can check every case.
import { makeRng } from './rng.js';
export const KITS = { belt: { name: 'a tool belt', mark: 'three small scuffs in a row, the kind a tool belt leaves' }, case: { name: 'a sample case', mark: 'a square dent, the kind a sample case leaves' }, reel: { name: 'a cable reel', mark: 'a round smear, the kind a cable reel leaves' } };
export const HANDS = ['left', 'right'];
const PRINT = { human: 'smooth boot prints. A specialist wears those', explorer: 'deep trail-boot prints. An explorer wears those', robot: 'thin tread lines. A robot makes those' };
/** what: the missing thing. why: the harmless reason behind it. */
export const STORIES = [
  { id: 'core', name: 'The Missing Beacon Core', what: 'beacon core', open: 'The beacon went quiet. Someone took its core and hid it.', why: 'scratched the core by accident and wanted to polish it before anyone saw' },
  { id: 'log', name: 'The Blank Logbook', what: 'logbook', open: 'The logbook on the desk is a blank copy. Someone hid the real one.', why: 'spilled juice on one page and hoped to copy it out again' },
  { id: 'cake', name: 'The Vanishing Cake', what: 'cake box', open: 'The party cake is gone, box and all, one hour before the party.', why: 'wanted to add one more surprise to the top and lost track of time' },
  { id: 'chart', name: 'The Lost Star Chart', what: 'star chart', open: 'The frame on the wall is empty. Someone took the old star chart out of it.', why: 'borrowed it to settle a friendly argument and was too shy to say so' },
  { id: 'bell', name: 'The Silent Bell', what: 'bell clapper', open: 'The shift bell will not ring. Its clapper has been taken.', why: 'only wanted one quiet morning' },
  { id: 'seed', name: 'The Empty Seed Tray', what: 'seed tray', open: 'The prize seeds were in their tray this morning. Now the whole tray is gone.', why: 'thought the seeds were too cold and moved them, then forgot to tell anyone' },
  { id: 'key', name: 'The Swapped Key Card', what: 'master key card', open: 'The master key card is a fake made of cardboard. The real one is hidden.', why: 'lost a bet about whether anyone would notice' },
  { id: 'trophy', name: 'The Trophy That Walked Away', what: 'trophy', open: 'The crew games trophy has left its shelf without help from any legs.', why: 'was sure the winning score was added up wrong' }
];
const clockOf = m => `${Math.floor(m / 60)}:${String(m % 60).padStart(2, '0')}`;
const DIRS = { west: (r, a) => a.cx - r.cx, east: (r, a) => r.cx - a.cx, north: (r, a) => a.cy - r.cy, south: (r, a) => r.cy - a.cy }, GAP = 130;
export const fitsTag = (room, tag) => DIRS[tag.dir](room, tag.of) > 60; // rooms in the same row or column do not count
const LEVEL = { beginner: { n: 5, hand: false, herrings: 1, tries: 3, hints: 4 }, normal: { n: 6, hand: false, herrings: 1, tries: 2, hints: 2 }, hard: { n: 7, hand: true, herrings: 2, tries: 2, hints: 0 }, expert: { n: 8, hand: true, herrings: 2, tries: 1, hints: 0 } };
export const caseSize = d => LEVEL[d].n;

/** people: [{id, name, type}]. Returns a complete case, or throws if the map cannot hold one. */
export function makeCase({ map, seed, difficulty = 'normal', people, story }) {
  const L = LEVEL[difficulty], byRoom = {}; for (const s of map.stations) if (s.task) (byRoom[s.room] ||= []).push(s);
  const rooms = map.regions.filter(r => byRoom[r.id]), base = makeRng(seed);
  const st = STORIES.find(s => s.id === story) || base.pick(STORIES);
  for (let go = 0; go < 4000; go++) {
    const r = makeRng(seed * 13 + go * 7919 + 1), room = r.pick(rooms), others = rooms.filter(q => q !== room), when = r.int(9, 16) * 60 + r.int(2, 11) * 5;
    const S = people.map(p => ({ ...p, kit: r.pick(Object.keys(KITS)), hand: r.chance(.4) ? 'left' : 'right', was: r.pick(others).id })), who = r.pick(S); who.was = room.id;
    // who the door record puts in the room at the time: the culprit and two or three people who really did pass through
    const passed = r.shuffle(S.filter(s => s !== who)).slice(0, S.length > 5 ? 3 : 2), record = r.shuffle([who, ...passed]);
    const tests = [{ id: 'print', ok: s => s.type === who.type }, { id: 'mark', ok: s => s.kit === who.kit }, { id: 'door', ok: s => record.includes(s) }]; if (L.hand) tests.push({ id: 'latch', ok: s => s.hand === who.hand });
    const left = list => S.filter(s => list.every(t => t.ok(s)));
    if (left(tests).length !== 1) continue; if (L.hand) { let quick = 0; tests.forEach((a, i) => tests.forEach((b, j) => { if (j > i && left([a, b]).length < 2) quick++; })); const mates = S.filter(s => s.type === who.type).length; if (quick > 1 || (mates > 2 && r.chance(.75))) continue; } // Hard and Expert: at most one lucky pair of clues is enough, and big crew types are not picked more often
    if (tests.some(t => left([t]).length < 2)) continue; // no single clue is ever enough
    // stories: everyone tells the truth except the culprit, and one innocent person who mixes up two rooms
    const says = {}, lie = r.pick(others.filter(q => !passed.some(p => p.was === q.id))); for (const s of S) says[s.id] = s === who ? lie.id : s.was;
    const muddled = L.herrings > 1 ? r.pick(S.filter(s => s !== who && !record.includes(s))) : null; if (L.herrings > 1 && !muddled) continue; if (muddled) says[muddled.id] = r.pick(others.filter(q => q.id !== muddled.was && q !== lie)).id;
    // where it is hidden: compass clues that leave a single room
    const hide = r.pick(others), tags = []; let open = others.slice(); const all = r.shuffle(rooms.filter(q => q !== hide).flatMap(of => Object.keys(DIRS).map(dir => ({ dir, of: { id: of.id, name: of.name, cx: of.cx, cy: of.cy } })))).filter(t => DIRS[t.dir](hide, t.of) > GAP);
    while (open.length > 1 && tags.length < 3) { const best = all.filter(t => !tags.includes(t)).map(t => ({ t, n: open.filter(q => q.id !== t.of.id && fitsTag(q, t)).length })).filter(q => q.n >= 1 && q.n < open.length).sort((a, b) => tags.length === 2 ? a.n - b.n : Math.abs(a.n - open.length * .35) - Math.abs(b.n - open.length * .35))[0]; if (!best) break; tags.push(best.t); open = open.filter(q => q.id !== best.t.of.id && fitsTag(q, best.t)); }
    if (open.length !== 1 || open[0] !== hide || tags.length < 2) continue;
    // place the clues at real stations: two in the room itself, the rest spread out
    const T = clockOf(when), spots = r.shuffle(others).map(q => r.pick(byRoom[q.id])), near = r.shuffle(byRoom[room.id]), nm = id => map.regions.find(q => q.id === id).name, list = [];
    const put = (id, title, text, extra = {}) => { const s = extra.here && near.length ? near.shift() : spots.shift(); if (s) list.push({ id, title, text, station: s, room: s.room, panel: !!extra.panel, herring: !!extra.herring }); return !!s; }; let ok = true;
    ok &&= put('print', 'Floor scan', `Someone stood right where the ${st.what} used to be. The floor shows ${PRINT[who.type]}.`, { here: true });
    ok &&= put('mark', 'A mark on the wall', `Next to the empty spot is ${KITS[who.kit].mark}. Ask people what they carry.`, { here: true });
    ok &&= put('door', 'Door record', `In the half hour before ${T}, only these people went into the ${room.name}: ${record.map(s => s.name).join(', ')}.`, { panel: true });
    if (L.hand) ok &&= put('latch', 'The latch', `The latch was turned the hard way round. Only a ${who.hand}-handed person would do that. Ask people which hand they use.`);
    ok &&= put('claim', 'Second door record', `Nobody named ${who.name} was in ${nm(lie.id)} at ${T}. The door there was watched all day.`, { panel: true });
    tags.forEach((t, i) => { ok &&= put('tag' + i, `Tracker ping ${i + 1}`, `The ${st.what} has a tracker tag. It pinged once from a room ${t.dir} of ${t.of.name}.`, { panel: i === 1 }); });
    const red = S.filter(s => s !== who && s.type !== who.type)[0] || passed[0]; ok &&= put('dust', 'A lost glove', `This glove belongs to ${red.name}. It is covered in dust, so it was lost days ago.`, { herring: true }); if (muddled) put('mixup', 'A lunch receipt', `${muddled.name} was in ${nm(muddled.was)} at ${T}, with a snack. They told you something else, but they simply mixed up the rooms.`, { herring: true });
    if (!ok) continue;
    const saw = {}; for (const s of S) { const p = S.filter(o => o !== s && o !== who && s !== who && o.was === s.was); saw[s.id] = p.length ? p[0].id : null; }
    return { seed, map: map.id, difficulty, story: st, room: room.id, when, clock: T, suspects: S.map(s => ({ ...s, says: says[s.id], saw: saw[s.id] })), record: record.map(s => s.id), clues: list, tags, culprit: who.id, lie: lie.id, hide: hide.id, rooms: others.map(q => q.id), tries: L.tries, hints: L.hints, need: [...tests.map(t => t.id), ...tags.map((_, i) => 'tag' + i)], hand: L.hand };
  }
  throw new Error('no case for ' + map.id + ' ' + seed);
}
/** Who still fits the clues in hand. This is the honest solver used by hints, the analyst tool and the tests. */
export function suspectsLeft(k, found) { const w = k.suspects.find(s => s.id === k.culprit); return k.suspects.filter(s => (!found.has('print') || s.type === w.type) && (!found.has('mark') || s.kit === w.kit) && (!found.has('door') || k.record.includes(s.id)) && (!found.has('latch') || s.hand === w.hand)).map(s => s.id); }
export function roomsLeft(k, map, found) { return k.rooms.filter(id => { const q = map.regions.find(r => r.id === id); return k.tags.every((t, i) => !found.has('tag' + i) || (q.id !== t.of.id && fitsTag(q, t))); }); }

/* ---------- the daily set-up: everything comes from the date ---------- */
export const TOOLS = { navigator: { name: 'Navigator', gives: 'Your map shows where every clue is.' }, security: { name: 'Security Officer', gives: 'You start with the first door record.' }, analyst: { name: 'Analyst', gives: 'Your notebook counts how many people still fit.' }, detective: { name: 'Detective', gives: 'You can check one person’s story.' }, engineer: { name: 'Engineer', gives: 'You read every clue without a panel.' } };
export const DARES = { first: 'Get it right on the first try', fast: 'Solve it in under 6 minutes', few: 'Read 7 clues or fewer', talk: 'Talk to every person first' };
export const dateKey = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
export function dailyPlan(key, maps) {
  const [y, m, d] = key.split('-').map(Number), day = Math.round(Date.UTC(y, m - 1, d) / 864e5), r = makeRng(day * 7 + 3), ids = Object.keys(maps);
  return { key, seed: day * 101 + 17, map: ids[day % ids.length], story: STORIES[(day * 3 + 1) % STORIES.length].id, tool: r.pick(Object.keys(TOOLS)), dare: r.pick(Object.keys(DARES)), dim: r.chance(.4), difficulty: r.pick(['normal', 'normal', 'hard']) };
}
