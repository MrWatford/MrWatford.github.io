// Inside a Kidney: the artery, the knot of tiny vessels, through the filter, the long tube, the loop, and the collecting tube.
// Drawn in code. Not to scale. Facts checked 2026-12-28 with OpenStax Anatomy and Physiology 2e (17.3, 25.1, 25.2, 25.4 to 25.6) and NIDDK "Your Kidneys and How They Work".
import { startTrip } from './trip.js?v=6';
import { T, sm, v3, rnd, mod, steps, tints, makePath, living, wall, many, join, ball, specks, finder } from './kit.js?v=6';

const DEF = {
  id: 'kidney', title: 'Inside a Kidney', verse: ['Create in me a clean heart, O God.', 'Psalm 51:10'], award: 'body.kidney', soundName: 'Flowing sounds', counts: ['Sugar kept', 'Waste sent out'],
  sound: { hum: [150, 380, 900], level: [.3, .16, .05], every: [1, .9], blip: () => { const f = 340 + Math.random() * 260; return [[f, 0, .08, .1], [f * 1.5, .06, .09, .08]]; } },
  mission: 'Your mission: ride through one tiny filter. Help the kidney keep the good things and send out the waste.',
  focus: { part: 'kidneys', dist: 190, az: Math.PI - .25, el: .06, at: [62, 1030, 72] },
  legs: [
    { name: 'The kidney artery', len: 230, speed: 24, pose: 70, text: 'Blood rushes into the kidney. It carries good things, like sugar and water. But it carries waste, too. And the waste has to go.', alt: 'A red tunnel full of red blood cells, with small blue, white, and yellow bits.' },
    { name: 'A knot of tiny vessels', len: 250, speed: 21, pose: 110, text: 'This is one tiny filter. Each kidney has about a million of them. And the walls here have very small holes.', alt: 'A narrow winding red tunnel. The walls are dotted with tiny holes.' },
    { name: 'Through the filter', len: 290, speed: 21, pose: 60, text: 'Water, sugar, and waste slip through the holes. But the blood cells are too big. They stay in the blood.', alt: 'A large round space with a knot of red vessels. Blue, white, and yellow drops drip from it.' },
    { name: 'The long tube', len: 290, speed: 23, pose: 110, text: 'Everything that got through is now in this long tube. The fuzzy walls take the good things back.', alt: 'A tunnel lined with thousands of tiny pale bristles.' },
    { name: 'The loop', len: 340, speed: 27, pose: 120, text: 'The tube dips down. Then it turns back up. Water moves out through the walls, and goes back to your blood.', alt: 'A smooth bending tunnel. Blue drops move out through the walls.' },
    { name: 'Keep it or let it go', job: true, text: 'Blood vessels wrap around the tube. And now, you choose.', alt: 'Two clear red vessels, with white sugar pieces and yellow waste pieces floating between them.' },
    { name: 'The collecting tube', speed: 28, pose: 1700, text: 'Almost all of the water went back to the blood. The little bit left is urine. It carries the waste to the bladder.', alt: 'A golden tunnel with yellow bits and a few drops of water.' }
  ],
  job: {
    need: 4, parts: [
      { id: 'su', button: 'Keep some sugar', ask: 'Your body needs sugar. Tap the <b>white sugar</b> to send it back to the blood.', wrong: 'Keep the sugar first. Tap a white piece.' },
      { id: 'wa', button: 'Let waste go', ask: 'Now tap the <b class="bx-ye">yellow waste</b>. Let it go down the tube.', wrong: 'The sugar can stay. Tap a yellow piece.' }
    ],
    done: 'Clean. The sugar is back in the blood. And the waste is on its way out.'
  },
  questions: [
    { q: 'Why do blood cells stay in the blood?', a: ['They are too big for the holes', 'They swim too fast', 'They stick to the sugar'], right: 0, why: 'Yes! Only small things fit through the filter.', wrong: 'Think about the size of the holes. Try again.' },
    { q: 'What does a healthy kidney do with the sugar?', a: ['It throws it all away', 'It puts it back in the blood', 'It turns it into water'], right: 1, why: 'Yes! Your body needs it, so the tube takes it back.', wrong: 'Remember where you sent the white pieces. Try again.' }
  ],
  endText: 'You rode through one of the tiny filters that clean your blood all day and all night.',
  gauge: `<small>Sugar kept</small><p class="g-o">${'<i></i>'.repeat(4)}</p><small>Waste sent out</small><p class="g-c">${'<i></i>'.repeat(4)}</p>`,
  hud: (c, n) => { c.querySelectorAll('.g-o i').forEach((e, i) => e.classList.toggle('on', i < n)); c.querySelectorAll('.g-c i').forEach((e, i) => e.classList.toggle('on', i < n - 4)); },
  flow: (state, d) => state === 'job' ? 'Sorting' : state === 'out' ? 'On the way out' : d < 230 ? 'Blood coming in' : d < 480 ? 'In the filter' : d < 770 ? 'Filtering' : 'Taking things back',
  map: { svg: '<svg viewBox="0 0 60 98"><path class="bd" d="M30 3a8 9 0 0 1 4 17v4c8 1 11 4 12 10l3 24-5 1-4-19-1 18-2 37h-6l-1-32-1 32h-6l-2-37-1-18-4 19-5-1 3-24c1-6 4-9 12-10v-4a8 9 0 0 1 4-17z"/><path class="wp" d="M30 34V44H36M36 41a3.500 5 0 1 1 0 9M36 47Q33 54 31 59"/><circle class="me" r="3"/></svg>', at: (u) => { const P = [[0, 31, 43], [.15, 35, 44], [.9, 37, 45], [1, 36, 47], [1.13, 36, 48], [1.36, 32, 57]]; let i = 0; while (i < P.length - 2 && u > P[i + 1][0]) i++; const a = P[i], b = P[i + 1], k = Math.max(0, Math.min(1, (u - a[0]) / (b[0] - a[0]))); return [a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; } },
  info: {
    vessel: ['Blood vessel wall', 'This artery brings blood into the kidney to be cleaned.'], hole: ['Filter wall', 'Its holes let small things out and keep big things in.'], red: ['Red blood cell', 'It is much too big to fit through the filter.'], water: ['Water', 'Most of it goes back to your blood.'], sugar: ['Sugar', 'Your cells use it for energy. A healthy kidney puts it back.'], waste: ['Waste', 'This one is called urea. Say it: yoo-REE-uh. Your body makes it when it breaks down protein.'],
    knot: ['Glomerulus', 'A knot of tiny blood vessels. Say it: gluh-MAIR-yuh-lus.'], cup: ['The cup', 'It wraps around the knot and catches what drips out.'], fuzz: ['Fuzzy wall', 'Tiny bristles give the wall more surface, so it can take back more. Villi in your gut work the same way.'], tube: ['Tubule', 'A long, thin tube. Say it: TOO-byool.'], loop: ['The loop', 'It helps your body save water.'],
    vein: ['Blood vessel', 'It wraps around the tube and picks up what your body wants to keep.'], su: ['Sugar', 'Your cells use it for energy.'], wa: ['Waste', 'Urea and other things your body does not need.'], collect: ['Collecting tube', 'Many tiny tubes drain into this one.']
  }
};
const JOB = 1400, OUTAT = 1570, FIN = 1880, LEN = 1980, radius = steps([[0, 50], [190, 44], [250, 25], [455, 25], [478, 15], [488, 15], [530, 90], [700, 90], [785, 38], [1080, 36], [1130, 29], [1290, 29], [1350, 84], [1480, 84], [1550, 30], [1610, 44], [1760, 48], [1880, 74], [2000, 74]]);

function build({ scene, lite, calm }) {
  const U = { uT: { value: 0 } }, path = makePath(LEN, (d) => d > 235 && d < 460 ? [Math.sin((d - 235) * .05) * .15, Math.cos((d - 235) * .042) * .1] : d > 790 && d < 1090 ? [Math.sin((d - 790) * .03) * .07, .012] : d > 1120 && d < 1325 ? [.05, -.2] : d > 1560 && d < 1800 ? [-.035, .02] : [0, 0]), { at, up, frame, quat } = path, V = v3(), V2 = v3(), Q = new T.Quaternion(), YY = v3(0, 1, 0);
  const add = (g, m, o = {}) => { const q = new T.Mesh(g, m); q.frustumCulled = false; Object.assign(q, o); scene.add(q); return q; }, box = (d) => sm(488, 540, d) * (1 - sm(690, 780, d));
  wall({ scene, path, LEN, lite, radius, tint: tints([[0, 0xc23a30], [220, 0xbd3a32], [460, 0xcf5146], [486, 0xe08a70], [530, 0xd9a08c], [700, 0xd59a84], [790, 0xe2ab8c], [1080, 0xdfa285], [1130, 0xd89a94], [1290, 0xcd8c8c], [1360, 0xc98a7c], [1480, 0xc98a7c], [1580, 0xe0a85c], [1860, 0xe8bd76], [2000, 0xe8bd76]]),
    shape: (d, a) => { const b = box(d), t = 1 - b; return radius(d) * (1 + t * .05 * Math.sin(a * 3 + d * .04) + t * .035 * Math.sin(a * 6 - d * .07) + b * .04 * Math.sin(a * 5 + d * .05) + .05 * Math.pow(Math.max(0, Math.sin(d * .13)), 4) * sm(770, 800, d)); }, shade: (d, a) => 1 - .22 * Math.pow(Math.max(0, Math.sin(d * .13)), 8) * sm(770, 800, d),
    mat: living(0xffffff, { vertexColors: true, U, bump: lite ? 0 : .8, head: 'attribute float aS;attribute float aA;varying float vS;varying float vA;uniform float uT;', move: 'vS=aS;vA=aA;transformed+=normal*(.6*sin(aS*.06-uT*1.4));',
      paint: '{float k=smoothstep(238.,262.,vS)*(1.-smoothstep(474.,490.,vS));vec2 g=vec2(vS*.42,vA*9.55);g.x+=.5*mod(floor(g.y),2.);vec2 q=fract(g)-.5;float h=1.-smoothstep(.16,.3,length(q));diffuseColor.rgb*=1.-k*h*.86;float c=smoothstep(.56,.7,n3(vP*.4));diffuseColor.rgb*=1.-(1.-k)*.16*c;}' }) });
  const dust = specks(scene, path, lite ? 70 : 170, radius);

  // ---------- small things in the flow ----------
  const disc = (() => { const g = new T.SphereGeometry(4.6, lite ? 14 : 22, lite ? 10 : 14), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const r = Math.hypot(p.getX(i), p.getZ(i)) / 4.6; p.setY(i, p.getY(i) * (.16 + .3 * Math.pow(r, 2.2))); } g.computeVertexNormals(); return g; })(), redM = () => living(0xd13a30, { emissive: 0x3c0806, roughness: .3 });
  const waterG = new T.IcosahedronGeometry(1.15, 2), waterM = new T.MeshStandardMaterial({ color: 0x6fd0ff, emissive: 0x0b5e96, emissiveIntensity: .7, roughness: .08, transparent: true, opacity: .85 });
  const sugarG = new T.CylinderGeometry(1.55, 1.55, .95, 6).toNonIndexed(), sugarM = () => new T.MeshStandardMaterial({ color: 0xffffff, emissive: 0x8a8f9a, emissiveIntensity: .55, roughness: .2, flatShading: true });
  const wasteG = join([[new T.OctahedronGeometry(1.5, 0), 0xffd21f], [new T.OctahedronGeometry(1.15, 0).rotateX(.8).rotateZ(.7).translate(1.1, .8, 0), 0xf2b400]]), wasteM = () => new T.MeshStandardMaterial({ vertexColors: true, emissive: 0x8a5a00, emissiveIntensity: .75, roughness: .35, flatShading: true });
  const NR = lite ? 34 : 60, NP = lite ? 40 : 80, reds = many(scene, disc, redM(), NR), water = many(scene, waterG, waterM, NP * 2), sugar = many(scene, sugarG, sugarM(), NP), waste = many(scene, wasteG, wasteM(), NP);

  // ---------- the knot in its cup ----------
  const KF = frame(640), KC = KF.p.clone().addScaledVector(KF.x, 46).addScaledVector(KF.y, 6), kp = Array.from({ length: 26 }, (_, i) => { const h = i < 13 ? 1 - (i + .5) / 13 * 2 : -1 + (i - 12.5) / 13 * 2, a = i * 2.05, s = Math.sqrt(Math.max(.06, 1 - h * h)), r = i % 3 ? 35 : 22; return KC.clone().addScaledVector(KF.x, Math.cos(a) * s * r).addScaledVector(KF.y, h * r).addScaledVector(KF.f, Math.sin(a) * s * r); }), knotC = new T.CatmullRomCurve3(kp, true), knotL = Array.from({ length: 401 }, (_, i) => knotC.getPointAt(i / 400));
  add(new T.TubeGeometry(knotC, lite ? 300 : 560, 4.7, lite ? 10 : 16, true), living(0xd8453a, { U, roughness: .22, bump: lite ? 0 : .5, scale: .5, paint: '{float s=smoothstep(.45,.75,n3(vP*.8));diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.9,.42,.34),s*.45);}' }));
  const NK = lite ? 40 : 90, drip = many(scene, new T.IcosahedronGeometry(1.1, 1), waterM, NK), dripS = many(scene, sugarG, sugarM(), 26), dripW = many(scene, wasteG, wasteM(), 26);
  const dripAt = (n, t, o) => { const u = calm ? rnd(n, 7) : mod(rnd(n, 1) + t * .1, 1), p = knotL[Math.floor(rnd(n, 2) * 400)]; o.copy(p).sub(KC).normalize().multiplyScalar(8 + 16 * u).add(p); at(690 + 90 * u, (rnd(n, 3) - .5) * 40, (rnd(n, 4) - .5) * 40, V2); o.lerp(V2, sm(.3, 1, u)); return Math.min(1, u * 8, (1 - u) * 8); };

  // ---------- fuzzy walls ----------
  const NF = lite ? 1400 : 4200, fuzz = many(scene, new T.ConeGeometry(.62, 7, 5).translate(0, 3.2, 0), living(0xf6d2b4, { U, roughness: .5, emissive: 0x3a2012, head: 'uniform float uT;', move: 'transformed.x+=sin(uT*1.6+instanceMatrix[3].x*.4+instanceMatrix[3].z*.3)*.09*position.y;' }), NF);
  for (let i = 0; i < NF; i++) { const d = 800 + rnd(i, 71) * 270, a = rnd(i, 72) * 6.283, r = radius(d) * 1.02; at(d, Math.cos(a) * r, Math.sin(a) * r, V); at(d, 0, 0, V2).sub(V).normalize(); Q.setFromUnitVectors(YY, V2); fuzz.put(i, V, .85 + rnd(i, 73) * .5, 0, Q); } fuzz.done();

  // ---------- keep it or let it go ----------
  const J = frame(JOB), eye = J.p.clone(), put = (x, y, z, o = v3()) => o.copy(eye).addScaledVector(J.x, x).addScaledVector(J.y, y).addScaledVector(J.f, z);
  const veinM = () => living(0xe0483c, { U, transparent: true, opacity: .55, depthWrite: false, roughness: .14, glow: 'diffuseColor.a=clamp(.26+pow(1.-abs(dot(normal,normalize(vViewPosition))),1.6),0.,1.);' });
  const veins = [-1, 1].map(s => new T.CatmullRomCurve3([put(s * 74, -44, 52), put(s * 56, -16, 70), put(s * 47, 8, 82), put(s * 54, 32, 92), put(s * 76, 58, 104)])); veins.forEach(c => add(new T.TubeGeometry(c, 60, 12, lite ? 16 : 28), veinM(), { renderOrder: 5 })); const vr = many(scene, disc, redM(), 26);
  const N = 15, mk = (k) => Array.from({ length: N }, (_, i) => ({ i, k, go: 0, p: v3(), from: v3(), s: 1, x: (rnd(i, 81 + k * 9) - .5) * 60, y: (rnd(i, 82 + k * 9) - .5) * 38 + 7, z: 56 + rnd(i, 83 + k * 9) * 30 })), SU = mk(0), WA = mk(1), su = many(scene, sugarG, sugarM(), N), wa = many(scene, wasteG, wasteM(), N); su.m.material.fog = wa.m.material.fog = false;
  let wind = 0;
  const send = (k, i) => { const L = k ? WA : SU; let o = i !== undefined ? L[i] : null; if (!o || o.go) o = L.filter(b => !b.go).sort((a, b) => a.p.distanceTo(eye) - b.p.distanceTo(eye))[0]; if (!o) return false; o.go = calm ? 1 : .001; o.from.copy(o.p); o.c = o.x < 0 ? 0 : 1; return true; };

  function update({ t, dt, d, v }) {
    U.uT.value = calm ? 1 : t; wind += (v * .9 + 5) * dt; dust(d, wind); const show = (g, a, b) => { g.m.visible = d > a && d < b; return g.m.visible; };
    const flow = (g, n, k, span, sp, f) => { for (let i = 0; i < n; i++) { const x = d + mod(rnd(i, k) * span + wind * sp - d, span) - 16, a = rnd(i, k + 1) * 6.283 + t * .05, r = radius(x) * (.22 + rnd(i, k + 2) * .56); f(i, x, a, r); } g.done(); };
    if (show(reds, -60, 500)) flow(reds, NR, 41, 210, 1.05, (i, x, a, r) => { at(x, Math.cos(a) * r, Math.sin(a) * r, V); reds.put(i, V, x > 468 || Math.abs(x - d) < 14 ? 0 : (x > 235 ? .85 : 1.05), t * .5 + i * 2); });
    const inTube = !(d > 1290 && d < 1540), near = (x) => Math.abs(x - d) < 9 ? 0 : 1; water.m.visible = sugar.m.visible = waste.m.visible = inTube && !(d > 500 && d < 650); if (water.m.visible) {
      flow(water, NP * 2, 51, 190, .95, (i, x, a, r) => { const L = x > 1090 && x < 1330, u = mod(rnd(i, 58) + t * .22, 1), q = L ? radius(x) * (.3 + .95 * u) : r; at(x, Math.cos(a) * q, Math.sin(a) * q, V); const ok = x < 470 || (x > 720 && x < 1345) ? 1 : x > 1580 ? (i % 7 ? 0 : 1) : 0; water.put(i, V, ok * near(x) * (L ? Math.sin(Math.PI * u) * 1.25 : 1), i); });
      flow(sugar, NP, 61, 190, .92, (i, x, a, r) => { at(x, Math.cos(a) * r, Math.sin(a) * r, V); const back = x > 830 && x < 1330 && i % 2; if (back) { const u = mod(rnd(i, 68) + t * .16, 1), q = radius(x) * (.4 + .7 * u); at(x, Math.cos(a) * q, Math.sin(a) * q, V); sugar.put(i, V, near(x) * Math.sin(Math.PI * u), t * .6 + i); return; } sugar.put(i, V, (x < 470 || (x > 720 && x < 1345) ? .9 : 0) * near(x), t * .6 + i); });
      flow(waste, NP, 75, 190, .9, (i, x, a, r) => { at(x, Math.cos(a) * r, Math.sin(a) * r, V); waste.put(i, V, (x < 470 ? .8 : x > 720 && x < 1345 ? .95 : x > 1570 ? 1.15 : 0) * near(x), t * .5 + i); }); }
    fuzz.m.visible = d > 640 && d < 1130;
    drip.m.visible = dripS.m.visible = dripW.m.visible = d > 470 && d < 830; if (drip.m.visible) { for (let n = 0; n < NK; n++) { const s = dripAt(n, t, V); drip.put(n, V, s * 1.1, n); } for (let n = 0; n < 26; n++) { let s = dripAt(n + 200, t, V); dripS.put(n, V, s, t + n); s = dripAt(n + 300, t, V); dripW.put(n, V, s, t + n); } drip.done(); dripS.done(); dripW.done(); }
    const inJob = d > 1290 && d < 1550; su.m.visible = wa.m.visible = vr.m.visible = inJob; if (inJob) {
      for (let n = 0; n < 26; n++) { const u = calm ? n / 26 : mod(n / 26 + t * .09, 1), c = veins[n % 2]; c.getPointAt(u, V); V.addScaledVector(J.x, Math.sin(n * 3) * 4).addScaledVector(J.y, Math.cos(n * 2) * 3); vr.put(n, V, .95, t + n); } vr.done();
      for (const [L, g] of [[SU, su], [WA, wa]]) { for (const o of L) { if (!o.go) { put(o.x + Math.sin(t * .6 + o.i) * 2.4, o.y + Math.sin(t * .8 + o.i * 2) * 2, o.z, o.p); o.s = 1; } else { o.go = Math.min(1, o.go + dt / 2.6); if (o.k) { put(o.x * .1, -2, 175, V); o.p.lerpVectors(o.from, V, sm(0, 1, o.go)); o.s = 1 - .97 * sm(.55, 1, o.go); } else { const c = veins[o.c], e = sm(0, .42, o.go); c.getPointAt(.4 + .58 * sm(.38, 1, o.go), V); o.p.lerpVectors(o.from, V, e); o.s = 1 - .97 * sm(.88, 1, o.go); } } g.put(o.i, o.p, 2.05 * o.s, t * .5 + o.i); } g.done(); } }
  }
  const what = (ray, d, state) => { const F = finder(ray), all = (g, R, id, b = 0) => { if (g.m.visible) g.at.forEach((p, i) => { if (p.r > .15) F.test(p, R * p.r, id, i, b); }); };
    if (state === 'job') { SU.forEach(o => { if (!o.go) F.test(o.p, 4.2, 'su', o.i); }); WA.forEach(o => { if (!o.go) F.test(o.p, 4.2, 'wa', o.i); }); if (F.hit) return F.hit; veins.forEach(c => { for (let u = 0; u <= 1; u += .08) F.test(c.getPointAt(u), 12, 'vein'); }); return F.hit || { id: 'tube' }; }
    all(water, 1.3, 'water', 6); all(sugar, 1.7, 'sugar', 6); all(waste, 1.8, 'waste', 6); all(reds, 4.6, 'red'); if (d > 470 && d < 830) { all(drip, 1.3, 'water', 6); all(dripS, 1.7, 'sugar', 6); all(dripW, 1.8, 'waste', 6); for (let i = 0; i < 400; i += 6) F.test(knotL[i], 6.5, 'knot'); }
    return F.hit || { id: d < 235 ? 'vessel' : d < 490 ? 'hole' : d < 760 ? 'cup' : d < 1080 ? 'fuzz' : d < 1330 ? 'loop' : 'collect' }; };
  const fog = tints([[0, 0x2a0606], [470, 0x330a08], [530, 0x3a1c18], [700, 0x3a1c16], [800, 0x3b2013], [1100, 0x341a18], [1300, 0x2c1414], [1400, 0x30150f], [1560, 0x3a240c], [1880, 0x5a3d14]]), fc = new T.Color(), lampS = steps([[0, 900], [230, 620], [455, 420], [482, 230], [540, 1250], [700, 1250], [790, 760], [1090, 700], [1140, 460], [1290, 460], [1360, 1200], [1480, 1100], [1550, 420], [1620, 760], [2000, 1000]]);
  return { at, up, jobAt: JOB, outAt: OUTAT, endAt: FIN, what, update, send, room: (d) => Math.min(36, radius(d) - (d > 790 && d < 1080 ? 7 : 1)), job: () => { },
    light: (d) => ({ fog: fog(d, fc), near: 40, far: 300, lamp: lampS(d), back: lampS(d) * .16, sun: .45 + .35 * sm(490, 540, d) * (1 - sm(690, 770, d)) + .25 * sm(1330, 1370, d), cab: 0xe6cdb4 }) };
}
export const start = (A) => startTrip(A, { ...DEF, build });
