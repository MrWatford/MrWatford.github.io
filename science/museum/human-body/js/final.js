// Final Challenge: find 4 parts, put 2 paths in order, answer 4 questions. 8 of 10 on the first try earns the badge and a certificate.
import { PARTS } from './data.js?v=4';
const FIND = [
  ['ventricles', 'Which part pumps blood all day and all night?'], ['lungs', 'Which parts fill up with air?'], ['stomach', 'Which part mixes food with acid?'], ['liver', 'Which part makes bile and stores sugar?'], ['skull', 'Which bone is a hard case for the brain?'],
  ['thigh', 'Which bone is the longest one in the body?'], ['small-intestine', 'Which part moves most nutrients into the blood?'], ['ribs', 'Which bones make a cage around the heart and lungs?'], ['kneecap', 'Which small bone sits in front of the knee?'], ['large-intestine', 'Which part takes back water from food that is left over?']
];
const ORDER = [
  ['Follow a breath of air in.', ['Nose', 'Windpipe', 'Bronchi', 'Air sacs']], ['Follow a bite of food.', ['Mouth', 'Esophagus', 'Stomach', 'Small intestine', 'Large intestine']], ['Follow blood from the body and back out.', ['Right side of the heart', 'Lungs', 'Left side of the heart', 'Body']],
  ['Follow a message to your leg.', ['Brain', 'Spinal cord', 'Leg nerve', 'Muscle']], ['Follow the waste out of your blood.', ['Kidneys', 'Ureters', 'Bladder']], ['Follow the directions in a cell.', ['DNA', 'Message copy', 'Ribosome', 'Protein']]
];
const ASK = [
  ['What trades places in an air sac?', ['Oxygen and carbon dioxide', 'Food and water', 'Bones and muscles'], 0], ['Why do most muscles work in pairs?', ['They get lonely', 'Muscles can pull, but they cannot push', 'One is always asleep'], 1], ['Your hand jumps back from a hot pan. What is that called?', ['A reflex', 'A hormone', 'A joint'], 0], ['What do antibodies do?', ['Carry oxygen', 'Make bones', 'Stick to a germ and mark it'], 2],
  ['What makes up a little more than half of your blood?', ['Red blood cells', 'Plasma, the liquid part', 'Platelets'], 1], ['What do villi do?', ['Soak up nutrients', 'Pump blood', 'Help you hear'], 0], ['Why do blood cells stay in the blood at the kidney filter?', ['They are too big for the holes', 'They are too heavy', 'They are blue'], 0], ['There is too much sugar in the blood. What does the pancreas send?', ['Glucagon', 'Insulin', 'Bile'], 1],
  ['Which part holds the DNA in a cell?', ['The nucleus', 'The cell membrane', 'A lysosome'], 0], ['What do mitochondria make?', ['Bones', 'Energy the cell can use', 'Air'], 1], ['Which part does a plant cell have that your cells do not?', ['A nucleus', 'A cell membrane', 'A cell wall'], 2], ['What happens to your heart when you run?', ['It slows down', 'It stops', 'It beats faster'], 2],
  ['What pulls down when you breathe in?', ['The diaphragm', 'The jaw', 'The liver'], 0], ['Which kind of joint is your elbow?', ['Hinge', 'Pivot', 'Ball and socket'], 0], ['What does sweat do?', ['Fights germs', 'Helps you cool down', 'Carries oxygen'], 1], ['Which part of the brain helps you keep your balance?', ['The cerebellum', 'The frontal lobe', 'The skull'], 0]
];
const mix = (a) => a.map(v => [Math.random(), v]).sort((p, q) => p[0] - q[0]).map(p => p[1]);

/** The certificate opens the print window. The name line stays blank. */
export function certificate() {
  let p = document.getElementById('bx-print'); if (!p) { p = document.createElement('section'); p.id = 'bx-print'; document.body.append(p); }
  p.innerHTML = '<div class="cert"><p class="s">Mr. Watford’s Body Explorer</p><h1>Body Expert</h1><p>This certificate is for</p><p class="nm"></p><p>who finished the Final Challenge by finding body parts,<br>following paths through the body, and answering questions about how it works.</p><blockquote>“I will praise thee; for I am fearfully and wonderfully made: marvellous are thy works; and that my soul knoweth right well.”<br><cite>Psalm 139:14, KJV</cite></blockquote><div class="w"><span>Date <i></i></span><span>Teacher <i></i></span></div><p class="s">Mr. Watford’s Classroom</p></div>';
  document.body.classList.add('bx-printing'); const off = () => { document.body.classList.remove('bx-printing'); removeEventListener('afterprint', off); }; addEventListener('afterprint', off); window.print();
}

export async function start(A) {
  const { ui, el, $, snd } = A, S = A.stage, T = [...mix(FIND).slice(0, 4).map(f => ({ k: 'find', id: f[0], q: f[1] })), ...mix(ORDER).slice(0, 2).map(o => ({ k: 'order', q: o[0], list: o[1] })), ...mix(ASK).slice(0, 4).map(a => ({ k: 'ask', q: a[0], c: a[1], right: a[2] }))], got = []; let i = -1, miss = 0, lock = false, gone = false, box = null, at = 0;
  if (S) S.locked = false;
  const dots = () => `<div class="dots" role="img" aria-label="Task ${i + 1} of 10">${T.map((_, n) => `<i class="${n < i ? (got[n] ? 'good' : 'bad') : n === i ? 'now' : ''}"></i>`).join('')}</div>`, say = (t, c = '') => { const s = $('.feedback', box); s.className = 'feedback ' + c; s.textContent = t; };
  const win = (t) => { lock = true; got[i] = !miss; miss ? snd.tick() : snd.good(); say(t, 'good'); const r = $('.row', box); r.innerHTML = `<button type="button" class="we-btn">${i < 9 ? 'Next' : 'See how I did'}</button>`; const b = $('button', r); b.onclick = next; b.focus({ preventScroll: true }); };
  const bad = (t) => { miss++; say(t, 'bad'); };
  const picks = (list, on) => { const c = $('.picks', box); c.innerHTML = list.map(([v, n]) => `<button type="button" data-v="${v}">${n}</button>`).join(''); c.querySelectorAll('button').forEach(b => { b.onclick = () => { if (!lock) on(b.dataset.v, b); }; }); return c; };
  const right = (id, want) => id === want || (want === 'ventricles' && PARTS[id]?.heart) || (want === 'skull' && id === 'jaw') || (want === 'ribs' && id === 'rib-cartilage');
  const found = (id, b) => { const t = T[i]; if (lock || !t || t.k !== 'find') return; if (!id) { say('That was empty space. Tap right on the body.'); return; } if (right(id, t.id)) { if (S) { S.select(t.id); } win(`Yes! It is the ${PARTS[t.id].name.toLowerCase()}.`); return; } if (b) b.disabled = true; bad(`That is the ${PARTS[id].short.toLowerCase()}. Try again.`); if (miss > 2) { if (S) { S.select(t.id); S.flyToPart(t.id); } win(`Here it is: the ${PARTS[t.id].name.toLowerCase()}. ${PARTS[t.id].what}`); } };
  const names = () => { const t = T[i], o = mix(FIND.map(f => f[0]).filter(x => x !== t.id)).slice(0, 3); picks(mix([t.id, ...o]).map(x => [x, x === 'ventricles' ? 'Heart' : PARTS[x].short]), found); };
  function next() {
    if (gone) return; i++; miss = 0; lock = false; at = 0; box?.remove(); if (S) { S.select(null); if (i && S.cam.dist < S.home.dist * .8 || i === 4) S.goHome(); } if (i >= 10) return end(); const t = T[i], flat = !S || t.k !== 'find';
    box = el(flat ? 'bx-card bx-final' : 'we-hud bx-final', `<h2>Final Challenge</h2>${dots()}<p class="ask" tabindex="-1">${t.k === 'order' ? t.q + ' Tap the stops in order.' : t.q + (t.k === 'find' && S ? ' Tap it on the body.' : '')}</p>${t.k === 'order' ? '<ol class="line"></ol>' : ''}<div class="picks"></div><p class="feedback" role="status"></p><div class="row">${t.k === 'find' && S ? '<button type="button" class="we-btn ghost" data-n>Show choices</button>' : ''}<button type="button" class="we-btn ghost" data-x>Stop</button></div>`, 'section'); ui.append(box); $('[data-x]', box).onclick = () => A.go('explore');
    if (S) S.setOffset(0, S.w < 640 && !flat ? .2 : 0); const n = $('[data-n]', box); if (n) n.onclick = () => { n.remove(); names(); };
    if (t.k === 'find' && !S) names();
    if (t.k === 'ask') picks(t.c.map((c, x) => [x, c]), (v, b) => { if (+v === t.right) { b.classList.add('good'); win('Yes!'); } else { b.disabled = true; bad('Not that one. Try again.'); } });
    if (t.k === 'order') { let o = mix(t.list.map((_, x) => x)); if (o.every((v, x) => v === x)) o.reverse(); picks(o.map(x => [x, t.list[x]]), (v, b) => { if (+v !== at) { bad(at ? `That does not come right after “${t.list[at - 1]}.” Try again.` : 'That is not where it starts. Try again.'); return; } b.remove(); const li = document.createElement('li'); li.textContent = t.list[at]; $('.line', box).append(li); at++; snd.tick(); if (at === t.list.length) win('That is the whole path!'); else { say(''); $('.picks button', box)?.focus({ preventScroll: true }); } }); }
    $('.ask', box).focus({ preventScroll: true });
  }
  function end() {
    const n = got.filter(Boolean).length, ok = n >= 8, c = el('bx-card bx-final', `<h2 tabindex="-1">You got ${n} of 10 on the first try${ok ? '!' : ''}</h2>${ok ? '<p>You are a Body Expert! You can print a certificate and write your name on it.</p>' : '<p>You need 8 to earn the certificate. Take another look at these, then try again. The tasks will change.</p>'}${n < 10 ? `<ul class="miss">${T.map((t, x) => got[x] ? '' : `<li><b>${t.q}</b> ${t.k === 'find' ? PARTS[t.id].name : t.k === 'order' ? t.list.join(' → ') : t.c[t.right]}</li>`).join('')}</ul>` : ''}<div class="bx-row2">${ok ? '<button type="button" class="we-btn" data-s>Get my badge</button><button type="button" class="we-btn ghost" data-p>Print my certificate</button>' : '<button type="button" class="we-btn" data-a>Try again</button><button type="button" class="we-btn ghost" data-e>Keep exploring</button>'}</div>`); ui.append(c); $('h2', c).focus({ preventScroll: true }); if (ok) snd.good();
    const on = (s, f) => { const b = $(s, c); if (b) b.onclick = f; }; on('[data-p]', certificate); on('[data-a]', () => A.go('final')); on('[data-e]', () => A.go('explore')); on('[data-s]', () => { c.remove(); A.award('body.expert', { activity: 'final-challenge', mission: 'ten-tasks', condition: 'Got at least 8 of 10 on the first try', score: n, max: 10 }, 'You finished the Final Challenge. God made your body with many parts that work as one.', () => A.go('final')); });
  }
  if (S) S.goHome(); next();
  return { T, get i() { return i; }, get at() { return at; }, get box() { return box; }, next, found, pick(e) { if (S && T[i]?.k === 'find') found(S.pick(e.clientX, e.clientY)?.id); }, leave() { gone = true; if (S) S.select(null); } };
}
