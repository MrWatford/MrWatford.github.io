// Original briefing lines. Each statement carries real data; these templates only put it into words.
export const clock = t => { const s = Math.max(0, Math.round(t / 20)); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; };
const T = {
  found: ['I found {v}\'s stasis marker in {room}. The marker says it fired around {time}.', '{v} is in containment. I spotted the marker in {room}, stamped about {time}.', 'Marker in {room}. It was {v}. Timer reads close to {time}.'],
  roll: ['Roll call! {v} did not answer. Last ping was near {room}, around {time}.'],
  call: ['I called this briefing because something is bothering me.', 'Thanks for coming. I have something to share.', 'Quick briefing, everyone. I want to compare notes.'],
  trace: ['The floor scan shows {trace}. That fits a {type}.', 'I checked the marker. It left {trace}, so look at the {type}s.'],
  witness: ['I saw {a} do it! {a} set off the stasis pulse in {room}.', 'It was {a}. I was right there in {room} and watched it happen.', '{a} triggered the pulse on {v}. I am certain.'],
  near: ['I saw {a} by {room} at {time}. That is awfully close.', '{a} was around {room} near {time}. Not proof, but worth asking about.', 'My notes put {a} in {room} at {time}.'],
  askWhere: ['{a}, where were you around {time}?', '{a}, walk us through where you were at {time}.', 'I have not heard from {a} yet. Where were you?'],
  askTask: ['{a}, what job were you working on?', 'What were you fixing, {a}?'],
  askWho: ['{a}, did anyone see you there?', 'Can someone back that up, {a}?'],
  askExplain: ['{a}, can you explain this record?', 'That does not line up, {a}. Can you explain it?'],
  claim: ['I was in {room}.', 'Around then? {room}.', '{room}, the whole time.', 'I was over in {room}. You can check.'],
  claimJob: ['I was in {room}, working on "{job}".', '{room}. My job was "{job}".', 'Busy in {room} with "{job}".'],
  backup: ['{a} was near me then. Ask them.', '{a} should have seen me.'], alone: ['No one was with me. I know how that sounds.', 'I was alone, sorry. That is the truth.'],
  contradict: ['Hold on. I saw {a} in {room} at {time}, not where they said.', 'That does not match my notes. {a} was in {room} at {time}.', '{a}, my log has you in {room} at {time}. What gives?'],
  missing: ['Odd. I was in {room} then and I never saw {a}.', 'I was in {room} at {time}. {a} was not there.'],
  vouch: ['{a} was with me in {room}. I trust that.', 'I can back up {a}. I saw them in {room} at {time}.', '{a} is telling the truth. We were both around {room}.'],
  cleared: ['I watched {a} finish a job and the mission bar moved. {a} is with us.', '{a} did real work in {room}. The bar went up right then.'],
  faker: ['{a} stood at a panel in {room}, but the mission bar never moved.', 'I saw {a} "finish" a job in {room} and nothing changed on the bar.'],
  doorlog: ['The door record shows {a} going into {room} at {time}.', 'I read the door list. {a} entered {room} at {time}.'],
  verified: ['I checked {a}\'s story. They really were in {room}.', '{a} told the truth about {room}. I looked it up.'],
  falsified: ['I checked. {a} was not in {room} at {time}. That story is false.', '{a} said {room}. The record says no.'],
  pattern: ['{a} was near {n} of {of} markers on the door record.', 'I compared every case. {a} shows up in {n} of {of}.'],
  saved: ['A pulse got {a}, and I brought them back. {a} is crew.', 'I rescued {a} from a marker. You can trust them.'],
  savedBack: ['{a} rescued me from a marker. {a} is crew.'],
  shielded: ['My shield stopped a pulse on {a}. {a} is not the one we want.', 'Someone tried to contain {a}. My shield held.'],
  masked: ['I saw {a}\'s face flicker. Someone is wearing a mask!', 'There were two of {a}. One was a mask.'],
  cutter: ['I saw {a} switch off the lights in {room}!', 'The lights in {room} did not fail. {a} cut them.'],
  tip: ['Sensor tip, not checked: {a} may have been near {room}.', 'Unchecked sensor note: movement near {room} matches {a}.'],
  accuse: ['I suspect {a}.', 'My best guess is {a}.', 'Something is off about {a}.', 'I keep coming back to {a}.'],
  clear: ['I think {a} is clear.', '{a} seems fine to me.'],
  defend: ['It was not me. Check my work.', 'You are looking at the wrong person.', 'I understand why you would ask, but I am on your side.', 'Please look at the times again. It does not fit me.'],
  mistake: ['I may have mixed up the times. I passed through a few rooms.', 'Maybe my clock was off. I was moving around a lot.'],
  more: ['I need more evidence before I vote.', 'Nothing solid yet. I would skip.', 'I am not sure enough to point at anyone.'],
  agree: ['That matches what I was thinking about {a}.', 'Good catch. I am watching {a} too.'],
  doubt: ['Are we sure? That is thin.', 'Being nearby is not proof.', 'Let us not rush this.']
};
const FLAVOR = { cautious: ['Careful now. ', ''], quiet: ['', '', '...'], talkative: ['Okay, so, ', 'Right, listen. ', ''], skeptical: ['Hmm. ', ''], cooperative: ['Team, ', ''], impulsive: ['Oh! ', ''], observant: ['For the record: ', ''], trusting: ['', 'Well, '], deceptive: ['Honestly, ', ''] };
export const TRACES = { human: 'smooth boot prints', explorer: 'deep trail-boot prints', robot: 'thin tread lines' };
export function phrase(sim, st, seedNum) {
  const list = T[st.back ? st.kind + 'Back' : st.kind] || T[st.kind] || T.more, n = id => id == null ? 'someone' : sim.chars[id].name;
  let s = list[seedNum % list.length];
  const who = sim.chars[st.by]; let pre = '';
  if (who && !who.human && who.brain) { const f = FLAVOR[who.brain.p.name] || ['']; pre = f[(seedNum >> 3) % f.length]; if (/^(I|It|\{|"|No|You|Hold|Oh)/.test(s) === false && pre) pre = pre.endsWith(', ') ? '' : pre; }
  s = s.replace(/\{a\}/g, n(st.about)).replace(/\{v\}/g, n(st.victim)).replace(/\{room\}/g, sim.placeName(st.place)).replace(/\{time\}/g, clock(st.t ?? 0)).replace(/\{trace\}/g, TRACES[st.trace] || '').replace(/\{type\}/g, st.trace || '').replace(/\{job\}/g, st.job || '').replace(/\{n\}/g, st.n).replace(/\{of\}/g, st.of);
  return (pre + s).trim();
}
