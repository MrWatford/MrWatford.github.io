// Everything the player sees that belongs to one mode: pictures, goals, alerts, the notebook, the practice menu and map marks.
import { MODES, STAGES } from './modes.js';
import { KITS, TOOLS, DARES, suspectsLeft, roomsLeft } from './case.js';
import { EVENTS, TPS } from './sim.js';
import { ROLES, CREW_ROLES, OPP_ROLES } from './roles.js';
import { clock } from './dialogue.js';
import { TASKS } from './tasks.js';
import { drawMap } from './render.js';
import { h, face } from './ui.js';

const ink = '#0b1122', P = (bg, d) => `<svg viewBox="0 0 160 84" aria-hidden="true"><rect width="160" height="84" fill="${bg}"/>${d}</svg>`, g = (d, f = 'none', s = ink, w = 4) => `<path d="${d}" fill="${f}" stroke="${s}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"/>`, dude = (x, y, c, k = 1) => `<g transform="translate(${x} ${y}) scale(${k})"><path d="M-11 0v-15q0-8 11-8t11 8V0z" fill="${c}" stroke="${ink}" stroke-width="4" stroke-linejoin="round"/><circle cy="-31" r="10" fill="#f0c49a" stroke="${ink}" stroke-width="4"/><path d="M-10-34q10-14 20 0z" fill="${c}" stroke="${ink}" stroke-width="3.5"/></g>`;
/** Ten small original scenes, one for each mode. */
export const ART = {
  classic: P('#2b4470', `<path d="M0 62h160v22H0z" fill="#1b2c4d"/>${g('M18 20h44v26H18z', '#16233f')}${g('m26 38 8-9 7 6 12-10', 'none', '#6fe8d8')}${dude(56, 74, '#4a9fd8')}${dude(88, 74, '#e8a23c')}${dude(122, 74, '#d6573c')}${g('M112 28q10-9 20 0', 'none', '#fff', 3)}`),
  advanced: P('#3a2c66', `${[0, 1, 2, 3, 4].map(i => `<g transform="rotate(${(i - 2) * 13} 80 130)">${g('M64 18h32v46H64z', ['#4fae8c', '#e8a23c', '#f4f0e4', '#5f9fe0', '#d6573c'][i])}</g>`).join('')}${g('M80 27l4 8 9 1-7 6 2 9-8-4-8 4 2-9-7-6 9-1z', '#ffc255', ink, 3)}`),
  detective: P('#5a4a2c', `${g('M14 60 60 16M60 16l64 14M124 30 96 66', 'none', '#c0392b', 2.5)}${g('M6 50h26v22H6zM46 8h28v22H46zM112 18h28v24h-28z', '#f4ecd6', ink, 3)}<circle cx="60" cy="16" r="4" fill="#3b7ac0"/>${g('M126 24v10M121 29h10', 'none', '#7a5a2c', 3)}<circle cx="88" cy="50" r="17" fill="#bfe8f2" fill-opacity=".85" stroke="${ink}" stroke-width="5"/>${g('m101 63 14 14', 'none', ink, 9)}`),
  blackout: P('#070a18', `<path d="M58 10 20 84h100L82 10z" fill="#ffd98a" opacity=".22"/>${g('M58 8h24l5 9H53z', '#ffc255')}${dude(70, 76, '#4a9fd8')}<g fill="#fff" opacity=".85"><circle cx="126" cy="56" r="2.6"/><circle cx="136" cy="56" r="2.6"/></g><g fill="#ffd98a" opacity=".5"><rect x="8" y="22" width="12" height="16"/></g>`),
  infection: P('#2a1748', `${[[20, 14], [56, 14], [92, 14], [20, 46], [56, 46], [92, 46], [128, 14], [128, 46]].map(([x, y], i) => `<rect x="${x - 6}" y="${y}" width="28" height="24" rx="4" fill="${[1, 4, 5].includes(i) ? '#c04ff0' : i === 6 ? '#4fe0cf' : '#54709c'}" stroke="${ink}" stroke-width="4"/>`).join('')}<g fill="#f3d4ff"><path d="M56 19h6v6h-6zM66 28h5v5h-5zM54 54h7v5h-7zM96 50h5v6h-5zM88 60h8v5h-8z"/></g>${g('m128 26 5 5 9-10', 'none', ink, 4)}`),
  lockdown: P('#4a1f1a', `${g('M42 8h76v76H42z', '#8a97ad')}${g('M80 8v76', 'none', ink, 5)}<path d="M42 38h76v15H42z" fill="#ffc255" stroke="${ink}" stroke-width="4"/><path d="m50 53 8-15h9l-8 15zM74 53l8-15h9l-8 15zM98 53l8-15h9l-8 15z" fill="${ink}"/><circle cx="20" cy="22" r="10" fill="#ff5a3c" stroke="${ink}" stroke-width="4"/><circle cx="140" cy="22" r="10" fill="#ff5a3c" stroke="${ink}" stroke-width="4"/>`),
  escape: P('#123a4a', `<path d="M0 66h160v18H0z" fill="#0d2734"/>${g('M100 66V34q22-26 44 0v32z', '#e6edf6')}${g('M112 66V44h20v22z', '#4fe0cf')}<path d="M112 44h20v22h-20z" fill="#eafffb" opacity=".6"/>${dude(28, 76, '#e8a23c', .9)}${dude(58, 78, '#5f9fe0', .9)}${g('M76 56h12m-6-6 6 6-6 6', 'none', '#7fe9dc', 5)}`),
  daily: P('#1f5a4c', `${g('M46 16h68v58H46z', '#f7f2e2')}<path d="M46 16h68v16H46z" fill="#d6573c" stroke="${ink}" stroke-width="4"/>${g('M62 9v12M98 9v12', 'none', ink, 5)}<path d="M72 46q0-8 9-8t9 7q0 6-9 9v5M81 66v.5" fill="none" stroke="${ink}" stroke-width="6" stroke-linecap="round"/>`),
  explore: P('#3f7d9c', `<path d="M0 60q40-16 80 0t80 0v24H0z" fill="#2f6a4a"/><circle cx="104" cy="38" r="24" fill="#f7f2e2" stroke="${ink}" stroke-width="5"/>${g('m114 28-6 14-14 6 6-14z', '#d6573c', ink, 3)}${dude(40, 74, '#e8a23c')}`),
  custom: P('#2c3c5e', `${[18, 40, 62].map((y, i) => `<path d="M22 ${y}h116" stroke="${ink}" stroke-width="10" stroke-linecap="round"/><path d="M22 ${y}h${[74, 34, 96][i]}" stroke="${['#ffc255', '#4fe0cf', '#ff7a5a'][i]}" stroke-width="6" stroke-linecap="round"/><circle cx="${22 + [74, 34, 96][i]}" cy="${y}" r="9" fill="#f4f7fc" stroke="${ink}" stroke-width="4"/>`).join('')}`)
};
const STAR = on => `<svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true"><path d="m12 2 3 6.6 7.1.8-5.3 4.9 1.5 7.1L12 17.8l-6.3 3.6 1.5-7.1L1.900 9.400l7.100-.8z" fill="${on ? '#ffc255' : 'none'}" stroke="${on ? ink : '#6b80a6'}" stroke-width="2" stroke-linejoin="round"/></svg>`;
export const stars = n => h('span', { class: 'stars', role: 'img', 'aria-label': `${n} of 3 stars`, html: STAR(n > 0) + STAR(n > 1) + STAR(n > 2) });
const pips = (n, of) => `<i class="pp" aria-label="${n} of ${of}">${Array.from({ length: of }, (_, i) => `<u class="${i < n ? 'on' : ''}"></u>`).join('')}</i>`;
const li = (cls, a, b = '') => `<li class="${cls}"><span><b>${a}</b> ${b}</span></li>`, bar = (pct, cls = '') => `<div class="bar ${cls}"><i style="width:${Math.max(0, Math.min(100, pct))}%"></i></div>`;
const secs = t => Math.max(0, Math.ceil(t / TPS));

/** Goals box: [a key that changes when the box must be redrawn, a function that writes it]. Null means the usual job list. */
export function goals(sim, me, G) {
  const name = id => sim.placeName(id), role = sim.rules === 'advanced' && G.roleRow ? G.roleRow() : '';
  if (sim.nodes) {
    const dark = sim.M.lit, on = sim.nodes.filter(n => n.on).length, all = sim.nodes.length, left = clock(sim.count ?? sim.limit - sim.t), running = sim.count != null;
    return [[on, sim.nodes.map(n => [n.shown, n.redo, n.by.includes(me.id), n.fake.includes(me.id)]).join(), left, me.out, me.role].join('|'), () => `${role}<div class="h"><span>${dark ? 'Rooms lit' : 'Systems ready'}</span><span>${on} of ${all}</span></div>${bar(on / all * 100)}<div class="h sub"><span>${dark ? 'Backup batteries' : running ? 'Launch in' : 'Launch window'}</span><span>${left}</span></div>${me.out ? '<div class="note">You are in containment</div>' : me.team === 'opp' ? `<div class="note">${dark ? 'Pretend to help. Cut lights when alone.' : 'Pretend to help. Slow them down.'}</div>` : ''}<ol class="tight">${running ? li('', name(sim.evac), 'Get there now!') : sim.nodes.map(n => { const did = n.by.includes(me.id) || n.fake.includes(me.id), need = n.redo ? 1 : Math.max(1, Math.min(n.need, sim.needCap)); return `<li class="${n.on ? 'd' : did ? 'mine' : ''}"><span><b>${name(n.room)}</b> ${n.on ? (dark ? 'lit' : 'ready') : pips(Math.min(n.shown, need), need) + (did ? ' <em>your part is done</em>' : '')}</span></li>`; }).join('')}</ol>`];
  }
  if (sim.zones) {
    const bad = sim.zones.filter(z => z.bad), cores = sim.zones.filter(z => z.core), ok = cores.filter(z => z.shield).length, sick = sim.chars.filter(c => c.glitch);
    return [[bad.map(z => z.id), cores.map(z => z.got + (z.shield ? 's' : '')), sick.map(c => c.id), clock(sim.limit - sim.t)].join('|'), () => `<div class="h"><span>Glitched rooms</span><span>${bad.length} of ${sim.maxBad}</span></div>${bar(bad.length / sim.maxBad * 100, 'glitch')}<div class="h sub"><span>Cores protected</span><span>${ok} of ${cores.length}</span></div><div class="h sub"><span>Backup power</span><span>${clock(sim.limit - sim.t)}</span></div><ol class="tight">${cores.map(z => li(z.shield ? 'd' : z.bad ? 'gl' : '', name(z.id), z.shield ? 'protected' : z.bad ? 'glitched, clean it first' : pips(z.got, z.need) + (z.got === z.need - 1 ? ' <em>needs your badge</em>' : ''))).join('')}${bad.filter(z => !z.core).map(z => li('gl', name(z.id), 'glitched')).join('')}${sick.map(c => li('gl', c.name, 'needs a restart')).join('')}</ol>`];
  }
  if (sim.stages) {
    const st = sim.stages[Math.max(0, sim.stage)], n = Math.max(0, sim.stage) + 1;
    return [[sim.stage, sim.rest > 0, sim.lives, sim.parts.map(p => (p.done ? 1 : 0) + (p.on ? 'a' : 'b')).join('')].join('|'), () => `<div class="h"><span>Stage ${n} of ${sim.stages.length}</span><span class="seals" aria-label="${sim.lives} safety seals left">${'<u class="on"></u>'.repeat(Math.max(0, sim.lives))}${'<u></u>'.repeat(sim.livesFull - Math.max(0, sim.lives))}</span></div><div class="h sub"><span>${st.name}</span></div><p>${sim.rest > 0 ? 'Catch your breath. The next stage is coming.' : st.text}</p><ol class="tight">${sim.parts.map(p => li(p.done ? 'd' : !p.on ? 'off' : p.owner === me.id ? 'you' : '', name(p.room), p.done ? 'done' : !p.on ? 'asleep' : p.owner === me.id ? 'yours!' : 'anyone')).join('')}</ol>`];
  }
  if (sim.kase) {
    const k = sim.kase, o = sim.opts, got = k.clues.filter(c => sim.found.has(c.id)).length, ask = Object.keys(sim.asked).length;
    return [[got, ask, sim.tries, clock(sim.t)].join('|'), () => `<div class="h"><span>${k.story.name}</span></div><div class="h sub"><span>Time</span><span>${clock(sim.t)}</span></div><ol class="tight">${li(got === k.clues.length ? 'd' : '', 'Clues', `${got} of ${k.clues.length} found`)}${li(ask === k.suspects.length ? 'd' : '', 'People', `${ask} of ${k.suspects.length} questioned`)}${li('', 'Answers left', String(sim.tries))}${o.tool ? li('you', TOOLS[o.tool].name, TOOLS[o.tool].gives) : ''}${o.dare ? li('you', 'Dare', DARES[o.dare]) : ''}</ol>`];
  }
  if (sim.M.free) {
    const L = G.lesson(); return [[L?.i, sim.tried.size, me.role].join('|'), () => `${role}${L ? `<div class="h"><span>Lesson ${Math.min(L.i + 1, L.steps.length)} of ${L.steps.length}</span></div>${bar(L.i / L.steps.length * 100)}<p class="tip">${(G.kt || (q => q))(L.steps[Math.min(L.i, L.steps.length - 1)].text)}</p>` : '<div class="h"><span>Free Exploration</span></div><p>Nothing here can go wrong. Press Practice to try a role, a job or an emergency.</p>'}<div class="h sub"><span>Jobs tried here</span><span>${sim.tried.size} of ${new Set(sim.jobs.map(j => j.task)).size}</span></div>`];
  }
  if (sim.limit) return [[sim.shown, sim.total, me.tasks.map(t => t.done ? 1 : 0).join(''), clock(sim.limit - sim.t), me.out].join('|'), () => `${role}<div class="h"><span>Votes only</span><span>${clock(sim.limit - sim.t)}</span></div><div class="note">${me.out ? 'You are in containment' : me.team === 'opp' ? 'Stay hidden until time runs out.' : 'Jobs cannot win this. Find the saboteur.'}</div><ol class="tight">${me.tasks.map(t => li(t.done ? 'd' : '', name(t.station.room), t.station.label)).join('')}</ol>`];
  return null;
}
/** The banner at the top, when no normal alarm is showing. */
export function alert(sim, me) {
  if (sim.stages && !sim.rest && sim.stage >= 0) { const p = sim.pairLeft; return { cls: sim.left < 200 ? '' : 'dim', title: `${sim.stages[sim.stage].name} ${clock(sim.left)}`, text: p != null ? `Finish the rest within ${secs(p)} seconds!` : `${sim.parts.filter(q => q.done).length} of ${sim.parts.length} panels done. ${sim.shut} doors are shut.` }; }
  if (sim.count != null) { const all = sim.chars.filter(c => !c.out), on = all.filter(c => sim.nav.place(c.x, c.y) === sim.evac).length; return { cls: '', title: `Launch in ${clock(sim.count)}`, text: sim.nav.place(me.x, me.y) === sim.evac && !me.out ? `Stay here! ${on} people are at the exit.` : `Run to ${sim.placeName(sim.evac)}!` }; }
  if (sim.zones && sim.warn != null) return { cls: '', title: `Too many rooms! ${secs(sim.warn)}`, text: 'Clean any glitched room before this reaches zero.' };
  if (sim.nodes && sim.limit - sim.t < 60 * TPS) return { cls: '', title: `${clock(sim.limit - sim.t)} left`, text: sim.M.lit ? 'The backup batteries are nearly empty.' : 'The launch window is closing.' };
  return null;
}
/** Where the small arrow by the player should point. */
export function guide(sim, me) {
  if (!me || me.out || !(sim.nodes || sim.zones || sim.stages)) return null; if (sim.count != null) return sim.nav.place(me.x, me.y) === sim.evac ? null : { x: sim.evacSpots[0][0], y: sim.evacSpots[0][1] };
  if (me.team === 'opp') return null; const l = sim.map.stations.filter(s => s.task && sim.usable(me, s)); if (!l.length) { const o = sim.stages?.length && sim.parts?.find(p => p.owner === me.id && !p.done); return o ? o.station : null; }
  const mine = sim.parts?.find(p => p.owner === me.id && !p.done && p.on); if (mine) return mine.station;
  return l.map(s => ({ s, d: sim.nav.dist(me.x, me.y, s.x, s.y) - (sim.zones?.find(z => z.station === s)?.bad ? 500 : 0) })).sort((a, b) => a.d - b.d)[0].s;
}
/** Room colors on the map screen. */
export const mapTint = (sim, r) => sim.M.lit ? (r.kind === 'room' ? (sim.M.lit(sim, r.id) ? '#c98a24' : sim.nodes.some(n => n.room === r.id) ? '#1b2440' : null) : null) : sim.zones ? (z => z?.bad ? '#9a3fd0' : z?.shield ? '#1f8d80' : null)(sim.zones.find(z => z.id === r.id)) : sim.evac === r.id ? '#1f8d80' : sim.kase?.room === r.id ? '#a33a2a' : null;
export function mapMarks(c, sim, me, dot) {
  if (sim.nodes && sim.count == null) for (const n of sim.nodes) if (!n.on) dot(c, n.station, n.by.includes(me.id) || n.fake.includes(me.id) ? '#7f8fae' : '#ffc255', 1.2);
  if (sim.zones) { for (const z of sim.zones) if (z.bad || (z.core && !z.shield)) dot(c, z.station, z.bad ? '#f08cff' : '#4fe0cf', 1.2); for (const o of sim.chars) if (o.glitch) dot(c, o, '#fff', .9); }
  if (sim.stages) for (const p of sim.parts) if (!p.done) dot(c, p.station, !p.on ? '#66769a' : p.owner === me.id ? '#ffffff' : '#ffc255', p.owner === me.id ? 1.6 : 1.2);
  if (sim.kase) { const nav = sim.opts.tool === 'navigator'; for (const q of sim.kase.clues) if (!sim.found.has(q.id) && (nav || sim.marked?.includes(q.id))) dot(c, q.station, '#ffc255', 1.2); compass(c, sim.map); }
}
const compass = (c, map) => { const x = Math.min(...map.regions.map(r => r.x)) + 90, y = Math.max(...map.regions.map(r => r.y + r.h)) - 90; c.save(); c.translate(x, y); c.beginPath(); c.moveTo(0, -70); c.lineTo(26, 14); c.lineTo(0, 0); c.lineTo(-26, 14); c.closePath(); c.fillStyle = '#ffc255'; c.strokeStyle = ink; c.lineWidth = 10; c.stroke(); c.fill(); c.font = '900 54px "Sabotage Body", system-ui'; c.textAlign = 'center'; c.fillStyle = '#fff'; c.fillText('N', 0, 66); c.restore(); };
export const mapNote = sim => sim.M.lit ? 'Gold rooms are lit. Gold dots still need you. Gray dots are done by you.' : sim.count != null ? 'The teal room is the exit. Go!' : sim.nodes ? 'Gold dots still need you. The teal room is the exit for later.' : sim.zones ? 'Purple rooms are glitched. Teal dots are cores to protect. White dots are glitched robots.' : sim.stages ? 'White dots are yours. Gold dots are for anyone. An X is a shut door.' : sim.kase ? `The red room is where it went missing.${sim.opts.tool === 'navigator' ? ' Gold dots are clues.' : ''} North is up.` : '';

/* ---------- the mysteries ---------- */
const an = w => (/^[aeiou]/.test(w) ? 'an ' : 'a ') + w;
const TYPE = { human: 'specialist', explorer: 'explorer', robot: 'robot' };
export function clueCard(k, q) { return h('div', { class: 'evc record' }, h('span', { class: 'k' }, q.title), h('span', {}, q.text)); }
export function talk(G, id) {
  const { sim } = G, k = sim.kase, s = k.suspects.find(q => q.id === id), o = sim.chars[id], out = h('div', { class: 'talklog', role: 'log' }), know = sim.asked[id] ||= new Set(); o.brain.rest = sim.t + 60 * TPS; o.brain.goal = null;
  const put = (q, a) => { G.play('say'); out.append(h('p', { class: 'q' }, q), h('p', { class: 'a' }, a)); out.scrollTop = 1e6; G.say(a); }, room = q => sim.placeName(q);
  const B = (key, q, a) => h('button', { class: 'btn' + (know.has(key) ? ' asked' : ''), onclick: e => { know.add(key); e.currentTarget.classList.add('asked'); put(q, a()); G.hud(); } }, q);
  put('', `Hi! I am ${o.name}. ${['Ask away.', 'I heard about the ' + k.story.what + '.', 'Is this about the ' + k.story.what + '?', 'I will help if I can.'][(id + k.when) % 4]}`);
  G.popup(o.name, h('div', { class: 'talk' }, h('div', { class: 'who' }, face(o, 120), h('b', {}, an(TYPE[s.type]).replace(/^a/, 'A'))), h('div', {}, out, h('div', { class: 'picks' }, B('where', `Where were you at ${k.clock}?`, () => `I was in ${room(s.says)}. ${s.saw != null ? sim.chars[s.saw].name + ' was there too.' : 'I was on my own.'}`), B('kit', 'What do you carry?', () => `I always have ${KITS[s.kit].name} with me.`), k.hand ? B('hand', 'Which hand do you use?', () => `My ${s.hand} hand.`) : null, B('idea', 'What do you think?', () => id === k.culprit ? 'It will turn up. These things always do.' : ['Follow the clues, not the rumors.', 'Someone wanted it hidden, not broken.', 'Check who went into the room.', `I would look at what people carry.`][(id * 3 + k.when) % 4]), sim.opts.tool === 'detective' && !sim.checked ? h('button', { class: 'btn skill', onclick: e => { if (!know.has('where')) { put('Check their story', `Ask where they were first.`); return; } sim.checked = true; e.currentTarget.remove(); const p = s.says === s.was; put('Check their story', p ? `Your check says the story is true. ${o.name} was in ${room(s.was)}.` : `Your check says ${o.name} was not in ${room(s.says)}. That could be a lie, or a mix-up.`); sim.check = { id, ok: p }; } }, 'Check their story (1)') : null))), '', () => { o.brain.rest = sim.t + 60; });
}
/** The detective notebook: people, clues, map and hints in one place. */
export function notebook(G) {
  const { sim, me } = G, k = sim.kase, body = h('div', { class: 'note' }), marks = sim.marks ||= {}, NEXT = { undefined: 'clear', clear: 'prime', prime: undefined }, LAB = { undefined: 'Maybe', clear: 'Cleared', prime: 'Suspect' }; void me;
  const draw = () => {
    const left = suspectsLeft(k, sim.found), cv = h('canvas', { class: 'mapcv', width: 1000, height: 620, role: 'img', 'aria-label': 'Map with north at the top' }); drawMap(cv, sim.map, { tint: r => mapTint(sim, r), after: c => compass(c, sim.map) });
    body.replaceChildren(h('p', { class: 'open' }, `${k.story.open} It was taken from ${sim.placeName(k.room)} at ${k.clock}.`),
      h('div', { class: 'cols' }, h('div', {}, h('h3', {}, 'People'), h('div', { class: 'folk' }, k.suspects.map(s => { const a = sim.asked[s.id] || new Set(), o = sim.chars[s.id]; return h('div', { class: marks[s.id] || '' }, face(o), h('div', {}, h('b', {}, o.name), h('span', {}, `${TYPE[s.type]}${a.has('kit') ? ', ' + KITS[s.kit].name.replace(/^a /, '') : ''}${a.has('hand') ? ', ' + s.hand + '-handed' : ''}`), h('span', {}, a.has('where') ? `Says: ${sim.placeName(s.says)}` : 'Not asked yet')), h('button', { class: 'btn small', 'aria-label': `${o.name}: ${LAB[marks[s.id]]}. Press to change.`, onclick: () => { G.click(); marks[s.id] = NEXT[marks[s.id]]; draw(); } }, LAB[marks[s.id]])); })),
        sim.opts.tool === 'analyst' ? h('p', { class: 'hint' }, `Analyst count: ${left.length} ${left.length === 1 ? 'person fits' : 'people fit'} the clues you have.`) : null, sim.hintText ? h('p', { class: 'hint' }, 'Hint: ' + sim.hintText) : null,
        h('div', { class: 'opts' }, h('button', { class: 'btn go', onclick: () => { G.click(); accuse(G); } }, 'Give my answer'), k.hints ? h('button', { class: 'btn', disabled: sim.hintsLeft < 1, onclick: () => { G.click(); hint(sim); draw(); } }, `Hint (${sim.hintsLeft} left)`) : null)),
        h('div', {}, h('h3', {}, 'Clues'), sim.found.size ? h('div', { class: 'ev' }, k.clues.filter(q => sim.found.has(q.id)).map(q => clueCard(k, q))) : h('p', { class: 'empty' }, 'Nothing yet. Start in the red room on the map and look for gold rings.'), h('h3', { style: 'margin-top:.8rem' }, 'Map'), cv)));
  }; draw(); G.popup('Notebook', body, 'wide');
}
/** One honest nudge: first a clue you missed, then a person or room that cannot fit. */
export function hint(sim) {
  const k = sim.kase; if (sim.hintsLeft < 1) return; sim.hintsLeft--; sim.hintsUsed++; const miss = k.clues.find(q => k.need.includes(q.id) && !sim.found.has(q.id));
  if (miss) { (sim.marked ||= []).push(miss.id); sim.hintText = `There is a clue in ${sim.placeName(miss.room)}. It is on your map now.`; return; }
  const c = k.suspects.find(s => s.id === k.culprit), wrong = k.suspects.filter(s => s !== c && sim.marks?.[s.id] !== 'clear')[0]; const why = wrong && (wrong.type !== c.type ? `the floor scan does not fit ${wrong.name}` : wrong.kit !== c.kit ? `the wall mark does not fit ${wrong.name}` : !k.record.includes(wrong.id) ? `${wrong.name} is not on the first door record` : `${wrong.name} uses the other hand`);
  sim.hintText = why ? why[0].toUpperCase() + why.slice(1) + '.' : `The tracker pings leave ${roomsLeft(k, sim.map, sim.found).length} room. Read them with the map open.`;
}
export function accuse(G) {
  const { sim } = G, k = sim.kase; let who = null, room = null; const body = h('div', { class: 'accuse' });
  const draw = msg => body.replaceChildren(h('p', {}, `Both parts must be right. Answers left: ${sim.tries}.`), h('p', { class: msg ? 'hint' : 'sr' }, msg || ''), h('h3', {}, 'Who took it?'), h('div', { class: 'picks' }, k.suspects.map(s => h('button', { class: 'btn', 'aria-pressed': String(who === s.id), onclick: () => { G.click(); who = s.id; draw(); } }, face(sim.chars[s.id]), sim.chars[s.id].name))), h('h3', {}, `Where is the ${k.story.what} now?`), h('div', { class: 'opts' }, k.rooms.map(q => h('button', { class: 'opt', 'aria-pressed': String(room === q), onclick: () => { G.click(); room = q; draw(); } }, sim.placeName(q)))), h('p', {}, h('button', { class: 'btn go', disabled: who == null || !room, onclick: () => { const r = sim.M.accuse(sim, who, room); if (!r) return; if (sim.outcome) { G.close(); return; } G.play('verdict'); const n = r.who + r.room; draw(sim.difficulty === 'beginner' ? (r.who ? 'You have the right person, but the wrong room.' : r.room ? 'You have the right room, but the wrong person.' : 'Neither part is right. Look at the clues again.') : n === 1 ? 'One of the two parts is right.' : 'Neither part is right.'); G.hud(); } }, 'This is my answer')));
  draw(); G.popup('Solve the case', body, 'wide');
}
export function solution(sim) {
  const k = sim.kase, c = k.suspects.find(s => s.id === k.culprit), n = sim.chars[c.id].name, m = k.suspects.find(s => s.id !== k.culprit && s.says !== s.was), T = k.tags.map(t => `${t.dir} of ${t.of.name}`);
  return h('div', { class: 'box solved' }, h('h2', {}, 'What really happened'), h('div', { class: 'talk' }, h('div', { class: 'who' }, face(sim.chars[c.id], 120)), h('div', {}, h('p', {}, `${n} took the ${k.story.what} from ${sim.placeName(k.room)} at ${k.clock} and hid it in ${sim.placeName(k.hide)}. ${n} ${k.story.why}. Nobody is in trouble.`), h('ul', {}, h('li', {}, `The floor scan fits ${an(TYPE[c.type])}, and the wall mark fits ${KITS[c.kit].name}.`), h('li', {}, `${n} is on the first door record.`), k.hand ? h('li', {}, `The latch fits a ${c.hand}-handed person.`) : null, h('li', {}, `${n} said "${sim.placeName(c.says)}", but the second door record says no.`), m ? h('li', {}, `${sim.chars[m.id].name} also got a room wrong, but that was an honest mix-up.`) : null, h('li', {}, `Only ${sim.placeName(k.hide)} is ${T.slice(0, -1).join(', ')} and ${T.at(-1)}.`)))));
}

/* ---------- practice ---------- */
export const LESSON = [
  { text: 'Walk around. Use W A S D, the arrow keys or the thumb pad.', done: G => G.me.walk - (G.L.walk0 ??= G.me.walk) > 420 },
  { text: 'Open the map. Press M or the map button.', done: G => G.L.map },
  { text: 'Stand on a gold ring and press E. Finish one job.', done: G => G.me.stats.tasks > 0 || G.sim.tried.size > 0 },
  { text: 'The lights went out! Open the map, go to the red dot and press E to fix it.', enter: G => { G.sim.M.trouble(G.sim, 'blackout'); }, done: G => !G.sim.event && G.me.stats.fixes > 0 },
  { text: 'A crew mate is missing. Find the glowing marker close by and press R.', enter: G => { const p = G.sim.M.marker(G.sim); if (p) G.toast(`Look in ${G.sim.placeName(p)}.`, 6); }, done: G => G.sim.phase === 'briefing' },
  { text: 'Pick a person, then ask where they were.', brief: true, done: G => G.sim.log.some(l => l.kind === 'say' && l.line.by === G.me.id) || G.sim.meeting?.step === 'vote' },
  { text: 'Now vote. If you are not sure, skipping is a good choice.', brief: true, done: G => G.sim.phase === 'play' },
  { text: 'Press Practice and choose a role with a skill, like Navigator. Then use the skill.', done: G => (G.me.stats.skills || 0) > 0 },
  { text: 'You know the basics! Keep exploring, or go back and start a real match.', done: () => false }
];
export function practice(G) {
  const { sim, me } = G, B = (t, sub, f, cls = '', dis = false) => h('button', { class: 'btn ' + cls, disabled: dis, onclick: () => { G.click(); f(); } }, t, sub ? h('small', {}, sub) : null);
  G.popup('Practice', h('div', { class: 'cols prac' }, h('div', {}, h('h3', {}, 'Play as'), h('select', { class: 'txt', 'aria-label': 'Practice role', onchange: e => { const k = e.target.value; sim.M.become(sim, k, ROLES[k].team); G.close(); G.remake(); G.toast(`You are the ${ROLES[k].name}. ${ROLES[k].short}`, 5); } }, [...CREW_ROLES, ...OPP_ROLES].map(k => h('option', { value: k, selected: me.role === k }, `${ROLES[k].name} (${ROLES[k].team === 'crew' ? 'crew' : 'saboteur'})`))),
    h('h3', {}, 'Start an emergency'), h('div', { class: 'sabrow two' }, sim.map.events.map(k => B(EVENTS[k].name, null, () => { G.close(); if (!sim.M.trouble(sim, k)) G.toast('Fix the one that is running first.'); }, '', !!sim.event))),
    h('h3', {}, 'More'), h('div', { class: 'sabrow' }, B('Place a practice marker', 'Find it, report it and hold a briefing.', () => { G.close(); const p = sim.M.marker(sim); G.toast(p ? `A marker is in ${sim.placeName(p)}.` : 'There is already one to find.', 5); }), B('Watch a demo match', 'Computer characters play. Captions explain what they are doing.', () => { G.close(); G.demo(); }), B('Start the lesson again', null, () => { G.close(); G.restartLesson(); }), B('Reset everything', 'Stops alarms, opens doors, brings everyone back.', () => { sim.M.reset(sim); G.close(); G.toast('All reset.'); }))),
    h('div', {}, h('h3', {}, `Try any job (${Object.keys(TASKS).length})`), h('div', { class: 'jobs' }, Object.entries(TASKS).map(([k, d]) => B((sim.tried.has(k) ? '✓ ' : '') + d.name, null, () => { G.close(); G.tryJob(k, d.name); }))))), 'wide');
}
export const caption = (sim, c) => { const g2 = c.brain.goal, n = c.name, opp = c.team === 'opp'; return c.doing ? opp ? `${n} is a saboteur, pretending to work.` : c.doing.station.fix ? `${n} is fixing the emergency.` : `${n} is doing a job: ${c.doing.station.label}.` : !g2 ? `${n} is thinking.` : g2.kind === 'hunt' ? `${n} is a saboteur, and sees a chance.` : g2.kind === 'report' ? `${n} found a marker and will report it.` : g2.kind === 'call' ? `${n} knows something and wants a briefing.` : g2.kind === 'work' ? opp ? `${n} is a saboteur, looking busy.` : g2.fix !== undefined ? `${n} is running to fix the emergency.` : `${n} is walking to a job in ${sim.placeName(g2.station.room)}.` : g2.why === 'keep a safe distance' ? `${n} does not trust someone and is backing away.` : `${n} is looking around.`; };
export { MODES, STAGES };
