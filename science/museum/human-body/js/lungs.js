// Into the Lungs: down the windpipe, through smaller and smaller tubes, to one air sac and back. Drawn in code. Not to scale.
// Facts checked 2026-12-28 with OpenStax Anatomy and Physiology 2e (22.1 to 22.4) and NHLBI "How the lungs work".
import { THREE as T, NOISE } from './stage.js?v=6';
import { startTrip, sm } from './trip.js?v=6';

const DEF = {
  id: 'lungs', title: 'Into the Lungs', verse: ['Let every thing that hath breath praise the LORD.', 'Psalm 150:6'], award: 'body.lungs',
  mission: 'Your mission: ride one breath of air in through the mouth and down to a tiny air sac. Then move oxygen into the blood and carbon dioxide out.',
  focus: { part: null, dist: 235, az: .06, el: .02, at: [0, 1512, 172] },
  legs: [
    { name: 'The vocal cords', len: 112, speed: 19, pose: 40, text: 'They open wide to let the air in. When you talk, they come together and buzz.', alt: 'Two pale folds with a dark gap between them, inside the throat.' },
    { name: 'The windpipe', len: 248, speed: 27, pose: 40, text: 'See the pale bands? They are stiff rings. They hold the tube open, breath after breath.', alt: 'Looking down a pink tube with pale rings around it.' },
    { name: 'Tiny sweepers', len: 340, speed: 23, pose: 90, text: 'These tiny hairs are cilia. Sticky mucus traps the dust. And the cilia sweep it back up, away from your lungs.', alt: 'Tiny hairs on the wall of the airway with sticky mucus and specks of dust.' },
    { name: 'The big split', len: 300, speed: 30, pose: 24, text: 'The windpipe splits in two. One tube goes to each lung. Hold on.', alt: 'One tube splitting into two tubes.' },
    { name: 'Smaller and smaller', len: 420, speed: 38, pose: 106, text: 'Again and again, the tubes split, like the branches of a tree. And each one is smaller than the last.', alt: 'A small airway splitting into two smaller ones.' },
    { name: 'A very tiny tube', len: 260, speed: 22, pose: 40, text: 'It is only about 1 millimeter wide. There are no stiff rings here. Thin muscle can make it wider, or narrower.', alt: 'A narrow tube with soft folded walls.' },
    { name: 'An air sac', len: 162, speed: 21, pose: 122, text: 'This is the end of the line. Your lungs hold more than 100 million of these tiny bubbles. And blood flows all around them.', alt: 'Inside a cluster of round bubbles covered with a net of tiny blood vessels.' },
    { name: 'The great trade', job: true, text: 'The wall here is much thinner than a hair. Gases drift right through it.', alt: 'Red blood cells moving through a tiny blood vessel on the wall of an air sac.' },
    { name: 'Breathe out!', speed: 128, pose: 1010, text: 'The carbon dioxide rides out with the air. Up the tubes. Up the windpipe. And out you go.', alt: 'Looking back up the airway toward the light.' }
  ],
  job: {
    need: 4, parts: [
      { id: 'ox', button: 'Send oxygen in', ask: 'Tap the <b class="bx-o2">blue pairs</b>. They are oxygen.', wrong: 'That is carbon dioxide. It goes out later. Tap a blue pair in the air first.' },
      { id: 'co', button: 'Send carbon dioxide out', ask: 'Look. The red blood cells turned bright red. They have their oxygen. Next, tap the <b class="bx-co">yellow trios</b>. They are carbon dioxide.', wrong: 'That is oxygen. You already sent that in. Tap a yellow trio in the blood.' }
    ],
    done: 'You did it. The gases drift from where there is more to where there is less. It happens with every breath, even while you sleep.'
  },
  questions: [
    { q: 'What moved from the air sac into the blood?', a: ['Dust', 'Oxygen', 'Carbon dioxide'], right: 1, why: 'Yes! Oxygen went into the blood, and the red blood cells turned bright red.', wrong: 'Think about the blue pairs you sent in first. Try again.' },
    { q: 'How do your airways keep dust out of your lungs?', a: ['Stiff rings block it', 'The air sacs burn it up', 'Mucus traps it and cilia sweep it out'], right: 2, why: 'Yes! Sticky mucus and tiny moving hairs clean the air you breathe.', wrong: 'Remember the tiny hairs near the start of the trip. Try again.' }
  ],
  endText: 'You followed one breath all the way to an air sac and back.',
  gauge: `<small>Oxygen in</small><p class="g-o">${'<i></i>'.repeat(4)}</p><small>Carbon dioxide out</small><p class="g-c">${'<i></i>'.repeat(4)}</p>`,
  hud: (c, n) => { c.querySelectorAll('.g-o i').forEach((e, i) => e.classList.toggle('on', i < n)); c.querySelectorAll('.g-c i').forEach((e, i) => e.classList.toggle('on', i < n - 4)); },
  map: {
    svg: '<svg viewBox="4 0 52 92"><path class="bd" d="M22 22v5c-9 1-16 5-17 13L3 92h54l-2-52c-1-8-8-12-17-13v-5a9 10 0 1 0-16 0z"/><path class="lg" d="M27 41c-5-4-10 2-12 11-2 8-2 17 0 20 3 2 9-2 11-5 2-4 1-20 1-26z M33 41c5-4 10 2 12 11 2 8 2 17 0 20-3 2-9-2-11-5-2-4-1-20-1-26z"/><path class="wp" d="M30 20v22l-7 8M30 42l7 8"/><circle class="me" r="3"/></svg>',
    at: (u) => { const P = [[0, 30, 22], [.38, 30, 41], [.52, 25, 48], [.74, 21, 57], [.88, 19, 63], [1, 18, 66]]; let i = 0; while (i < P.length - 2 && u > P[i + 1][0]) i++; const a = P[i], b = P[i + 1], k = Math.max(0, Math.min(1, (u - a[0]) / (b[0] - a[0]))); return [a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  },
  info: {
    cords: ['Vocal cords', 'Two folds in your voice box. They open when you breathe. They close and buzz when you talk or sing.'],
    wall: ['Airway wall', 'It is wet and warm. It warms the air before it reaches your air sacs.'],
    ring: ['Cartilage ring', 'Stiff but bendy, like the tip of your nose. About 16 to 20 of these keep your windpipe open.'],
    cilia: ['Cilia', 'Tiny moving hairs. They beat together like oars and push mucus up toward your throat.'],
    dust: ['Dust', 'You breathe in tiny specks every day. Most get stuck before they reach the air sacs.'],
    mucus: ['Mucus', 'Sticky slime that traps dust and germs. It is gross, but it guards your lungs.'],
    fork: ['A split', 'Each split makes smaller tubes. There are more than 1,000 tiny end tubes in each lung.'],
    tiny: ['Bronchiole', 'A tiny airway about 1 millimeter wide or less. Say it: BRONG-kee-ohl.'],
    sac: ['Air sac (alveolus)', 'A tiny bubble with a very thin wall. The red net on it is made of tiny blood vessels.'],
    cap: ['Capillary', 'The smallest kind of blood vessel. Red blood cells go through almost one at a time.'],
    red: ['Red blood cell', 'It carries oxygen. It turns bright red when it picks some up.'],
    ox: ['Oxygen', 'Two oxygen atoms stuck together. Your body needs it to use the energy in food.'],
    co: ['Carbon dioxide', 'One carbon and two oxygen atoms. Your body makes it as waste, and you breathe it out.']
  }
};

const BACK = 1.9; // the soft side of the windpipe, where the rings do not reach
const FORKS = [{ f: 800, rb: 31, L: 260 }, { f: 1050, rb: 22, L: 210 }, { f: 1180, rb: 17, L: 180 }, { f: 1310, rb: 13, L: 150 }, { f: 1510, rb: 11, L: 130 }];
const RAD = [[0, 42], [750, 42], [890, 31], [1030, 30], [1120, 22], [1160, 22], [1250, 17], [1290, 17], [1380, 13.5], [1490, 13], [1580, 11], [2100, 11]];
const SAC = 1800, SACR = 64, JOB = 1842, LEN = 1980;
const radius = (d) => { let i = 0; while (i < RAD.length - 2 && d > RAD[i + 1][0]) i++; const [a, r0] = RAD[i], [b, r1] = RAD[i + 1]; return r0 + (r1 - r0) * sm(a, b, d); };
const rnd = (i, k) => { const x = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return x - Math.floor(x); };

function build({ scene, lite, calm }) {
  const UT = { uT: { value: 0 }, uW: { value: 0 } }, v3 = () => new T.Vector3();
  // ---------- the path: it turns one way at each split while the other tube goes the other way ----------
  const pts = [], H = 15; { let p = v3(), f = new T.Vector3(0, 0, -1), u = new T.Vector3(0, 1, 0), j = 0; for (let d = 0; d <= LEN + 60; d += H) { pts.push(p.clone()); FORKS.forEach((k, n) => { if (k.p === undefined && d >= k.f) { k.p = p.clone(); k.axis = u.clone().applyAxisAngle(f, [0, 1.25, -.7, 2.1, .4][n]); k.sign = n % 2 ? -1 : 1; k.dir = f.clone().applyAxisAngle(k.axis, -k.sign * .62); j = n; } if (k.p && d >= k.f && d < k.f + 105) f.applyAxisAngle(k.axis, k.sign * .46 * H / 105); }); if (d < 640 || (d > 940 && d < 1000)) f.applyAxisAngle(u, Math.sin(d * .013) * .035); u.addScaledVector(f, -u.dot(f)).normalize(); f.normalize(); p = p.clone().addScaledVector(f, H); } }
  const curve = new T.CatmullRomCurve3(pts); curve.arcLengthDivisions = 1200; const len = curve.getLength(), NF = 900, fr = curve.computeFrenetFrames(NF, false), PT = Array.from({ length: NF + 1 }, (_, i) => curve.getPointAt(i / NF));
  const at = (d, x = 0, y = 0, o = v3()) => { const f = Math.max(0, Math.min(.9999, d / len)) * NF, i = Math.floor(f), k = f - i, n = fr.normals, b = fr.binormals; o.lerpVectors(PT[i], PT[i + 1], k); for (const c of ['x', 'y', 'z']) o[c] += (n[i][c] * (1 - k) + n[i + 1][c] * k) * x + (b[i][c] * (1 - k) + b[i + 1][c] * k) * y; return o; };
  const up = (d) => fr.binormals[Math.min(NF, Math.max(0, Math.round(d / len * NF)))];
  FORKS.forEach(k => { k.p = at(k.f); });
  // ---------- the air sac: a round room with bubbles all around it ----------
  const C = at(SAC), F = at(SAC + 40).sub(at(SAC - 40)).normalize(), UP = up(SAC).clone(), RT = v3().crossVectors(F, UP).normalize(), balls = [[C, SACR]], L0 = C.clone().addScaledVector(F, 74), R0 = 46; balls.push([L0, R0]);
  for (let i = 0; i < 26; i++) { const y = 1 - (i + .5) / 13, r = Math.sqrt(1 - y * y), a = i * 2.4, q = v3().addScaledVector(F, y).addScaledVector(RT, Math.cos(a) * r).addScaledVector(UP, Math.sin(a) * r); if (y > .66 || y < -.86) continue; balls.push([C.clone().addScaledVector(q, 66 + rnd(i, 1) * 8), 28 + rnd(i, 2) * 9]); }

  // ---------- walls of the tubes ----------
  const wallMat = new T.MeshStandardMaterial({ vertexColors: true, roughness: .36, envMapIntensity: .45, side: T.DoubleSide });
  wallMat.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, UT);
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute float aC,aG;uniform float uT,uW;varying float vC;varying vec3 vP;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvC=aC;vP=position;transformed+=normal*aG*(uW+.22*sin(uT*1.7+position.x*.09+position.z*.07))*smoothstep(0.,14.,aC);');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vC;varying vec3 vP;uniform float uT;' + NOISE)
      .replace('#include <color_fragment>', `#include <color_fragment>
if(vC<0.)discard;float fade=1.-smoothstep(50.,190.,length(vViewPosition));
{float n=n3(vP*.05)*.6+n3(vP*.13)*.4;diffuseColor.rgb*=.82+.36*n;
${lite ? '' : `vec3 q=vP*.075+vec3(n3(vP*.09),n3(vP*.09+9.),n3(vP*.09+21.))*1.1;float a=abs(n3(q)-.5),b=abs(n3(q*2.3+5.)-.5);float ves=max(1.-smoothstep(.0,.035,a),.6*(1.-smoothstep(.0,.05,b)));diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.42,.055,.06),ves*.5*fade);`}
diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.93,.62,.55),.55*(1.-smoothstep(0.,4.,vC)));}`)
      .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor=mix(.13,.52,smoothstep(.3,.65,n3(vP*.16+3.)));')
      .replace('#include <normal_fragment_maps>', lite ? '#include <normal_fragment_maps>' : `#include <normal_fragment_maps>
{float hg=(n3(vP*.55)*.6+n3(vP*1.25)*.32)*fade*.75;vec3 px=dFdx(-vViewPosition),py=dFdy(-vViewPosition),r1=cross(py,normal),r2=cross(normal,px);float dt=dot(px,r1);normal=normalize(abs(dt)*normal-sign(dt)*(dFdx(hg)*r1+dFdy(hg)*r2));}`)
      .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n{float f=pow(1.-abs(dot(normal,normalize(vViewPosition))),2.4);totalEmissiveRadiance+=diffuseColor.rgb*vec3(.75,.25,.2)*(f*.4+.05);}');
  };
  const PINK = new T.Color(0xc9675f), DEEP = new T.Color(0xa8433f), RING = new T.Color(0xeeb8a6), SMALL = new T.Color(0xc25a50);
  // how far the bumpy wall is from the middle, at distance s and angle a. Two tubes use it to meet without a gap.
  const ringAt = (s, a, ra, d0) => sm(.3, .78, .5 + .5 * Math.cos((s + d0) * 6.283 / 34)) * (1 - sm(.55, .9, Math.cos(a - BACK))) * ra;
  const reach = (r, s, a, rg, ff) => r * (1 - .085 * rg + .012 * Math.sin(a * 5 + s * .05) + ff * (.075 * Math.sin(a * 6 + Math.sin(s * .04)) + .03 * Math.sin(s * .42 + a)));
  const tube = (pos, r, s0, s1, ringAmt, fold, cut, stepS, K, d0) => {
    const R = Math.ceil((s1 - s0) / stepS), P = [], c = [], aC = [], ix = [], v = v3(), k = new T.Color();
    for (let i = 0; i <= R; i++) { const s = s0 + (s1 - s0) * i / R, rr = r(s), ra = ringAmt(s), ff = fold(s); for (let j = 0; j <= K; j++) { const a = j / K * Math.PI * 2, front = 1 - sm(.55, .9, Math.cos(a - BACK)), rg = ringAt(s, a, ra, d0 || 0), w = reach(rr, s, a, rg, ff); pos(s, Math.cos(a) * w, Math.sin(a) * w, v); P.push(v.x, v.y, v.z); aC.push(cut(v, s)); k.copy(PINK).lerp(SMALL, ff).lerp(DEEP, (1 - rg) * ra * .3 * front).lerp(RING, rg * .5); const m = 1 + ff * .16 * Math.sin(a * 6 + Math.sin(s * .04)); c.push(k.r * m, k.g * m, k.b * m); if (i < R && j < K) { const q = i * (K + 1) + j; ix.push(q, q + 1, q + K + 1, q + 1, q + K + 2, q + K + 1); } } }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('color', new T.Float32BufferAttribute(c, 3)); g.setAttribute('aC', new T.Float32BufferAttribute(aC, 1)); g.setIndex(ix); g.computeVertexNormals(); { const nn = g.attributes.normal, h = (K + 1) * Math.floor(R / 2); pos(s0 + (s1 - s0) * Math.floor(R / 2) / R, 0, 0, v); const sg = (v.x - P[h * 3]) * nn.getX(h) + (v.y - P[h * 3 + 1]) * nn.getY(h) + (v.z - P[h * 3 + 2]) * nn.getZ(h) > 0 ? 1 : -1; g.setAttribute('aG', new T.BufferAttribute(new Float32Array(nn.count).fill(sg), 1)); } const m = new T.Mesh(g, wallMat); m.frustumCulled = false; scene.add(m); return m;
  };
  const rings = (d) => 1 - sm(1000, 1320, d), folds = (d) => sm(1330, 1480, d), K = lite ? 40 : 72, W1 = v3(), W2 = v3();
  FORKS.forEach(k => { k.n = v3().crossVectors(k.dir, k.axis).normalize(); k.b = v3().crossVectors(k.dir, k.n); k.r = (s) => k.rb * (1 - .1 * s / k.L); });
  const inBranch = (v, k) => { W1.subVectors(v, k.p); const s = W1.dot(k.dir), x = W1.dot(k.n), y = W1.dot(k.b), a = Math.atan2(y, x), q = Math.max(0, s); return (s < 0 ? W1.length() : Math.hypot(x, y)) - reach(k.r(q), q, a, ringAt(q, a, rings(k.f + q), k.f), folds(k.f + q)); };
  const inMain = (v, k) => { let m = 1e9, d = 0; for (let x = k.f - 70; x < k.f + 230; x += 4) { const e = v.distanceToSquared(at(x, 0, 0, W1)); if (e < m) { m = e; d = x; } } for (let n = 0; n < 3; n++) { at(d, 0, 0, W1); at(d + 1, 0, 0, W2).sub(W1); d += W1.subVectors(v, W1).dot(W2) / W2.lengthSq(); } at(d, 0, 0, W1); W2.subVectors(v, W1); const x = W2.dot(at(d, 1).sub(W1)), y = W2.dot(at(d, 0, 1).sub(W1)), a = Math.atan2(y, x); return Math.hypot(x, y) - reach(radius(d), d, a, ringAt(d, a, rings(d), 0), folds(d)); };
  const cutMain = (v, d) => { let m = 99; for (const k of FORKS) if (d > k.f - 60 && d < k.f + 190) m = Math.min(m, inBranch(v, k) + .5); if (d > SAC - 110) for (const [c, r] of balls) m = Math.min(m, v.distanceTo(c) - r); return m; };
  tube(at, radius, 0, SAC, rings, folds, cutMain, lite ? 6 : 2.6, K);
  for (const k of FORKS) tube((s, x, y, o) => o.copy(k.p).addScaledVector(k.dir, s).addScaledVector(k.n, x).addScaledVector(k.b, y), k.r, 0, k.L, (s) => rings(k.f + s), (s) => folds(k.f + s), (v) => inMain(v, k) + .5, lite ? 6 : 2.6, K, k.f);
  // light from outside at the top of the windpipe, seen on the way out
  { const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d'), g = x.createRadialGradient(64, 64, 4, 64, 64, 64); g.addColorStop(0, '#fffdf4'); g.addColorStop(.45, '#ffe9cf'); g.addColorStop(1, '#d98873'); x.fillStyle = g; x.fillRect(0, 0, 128, 128); const m = new T.CanvasTexture(c); m.colorSpace = T.SRGBColorSpace; const o = new T.Mesh(new T.CircleGeometry(44, 48), new T.MeshBasicMaterial({ map: m, fog: false, side: T.DoubleSide })); o.position.copy(at(1)); o.lookAt(at(20)); scene.add(o); }

  // ---------- the vocal cords: two soft folds that open for the air ----------
  const CORD = 88, CU = 26, CW = 14, cords = [-1, 1].map(s => { const n = (CU + 1) * (CW + 1), g = new T.BufferGeometry(), c = [], ix = [], k = new T.Color(); g.setAttribute('position', new T.BufferAttribute(new Float32Array(n * 3), 3)); for (let i = 0; i <= CU; i++) for (let j = 0; j <= CW; j++) { const w = Math.abs(j / CW * 2 - 1); k.set(0xf6e2d6).lerp(PINK, sm(.18, .7, w)); c.push(k.r, k.g, k.b); if (i < CU && j < CW) { const q = i * (CW + 1) + j; ix.push(q, q + 1, q + CW + 1, q + 1, q + CW + 2, q + CW + 1); } } g.setAttribute('color', new T.Float32BufferAttribute(c, 3)); g.setIndex(ix); const o = new T.Mesh(g, new T.MeshStandardMaterial({ vertexColors: true, roughness: .2, envMapIntensity: .6, side: T.DoubleSide, emissive: 0x2a0d0a })); o.frustumCulled = false; scene.add(o); return { s, o, g }; });
  const moveCords = (open) => { for (const { s, g } of cords) { const p = g.attributes.position; for (let i = 0; i <= CU; i++) { const y = -43 + 86 * i / CU, wall = Math.sqrt(Math.max(0, 43.5 * 43.5 - y * y)), edge = Math.min(wall, 1 + open * 25 * sm(-52, 34, -y) ); for (let j = 0; j <= CW; j++) { const w = j / CW * 2 - 1; at(CORD + 15 * w, s * (edge + (wall - edge) * w * w), y, V0); p.setXYZ(i * (CW + 1) + j, V0.x, V0.y, V0.z); } } p.needsUpdate = true; g.computeVertexNormals(); } }, V0 = v3(); moveCords(.6);
  // ---------- cilia, mucus and dust ----------
  const dummy = new T.Object3D(), Q = new T.Quaternion(), M = new T.Matrix4(), V = v3(), V2 = v3(), YY = new T.Vector3(0, 1, 0);
  { const g = new T.CylinderGeometry(.1, .24, 4.4, 4, 3, true); g.translate(0, 2.2, 0); const N = lite ? 2600 : 9000, m = new T.MeshStandardMaterial({ color: 0xffd9cb, roughness: .5, emissive: 0x3a1512 }), I = new T.InstancedMesh(g, m, N), ph = new Float32Array(N); let n = 0;
    m.onBeforeCompile = (s) => { Object.assign(s.uniforms, UT); s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute float aP;uniform float uT;').replace('#include <begin_vertex>', '#include <begin_vertex>\n{float w=sin(uT*7.+aP);float k=position.y/4.4;transformed.x+=(w*1.5-.5)*k*k;transformed.y-=abs(w)*k*k*.5;}'); };
    for (let i = 0; i < N; i++) { const dense = i > N * .12, d = dense ? 330 + rnd(i, 1) * 400 : 20 + rnd(i, 1) * 330, a = rnd(i, 2) * 6.283, r = radius(d) * .985; at(d, Math.cos(a) * r, Math.sin(a) * r, V); if (cutMain(V, d) < 2 || Math.abs(d - CORD) < 24) continue; at(d, 0, 0, V2); const y = V2.clone().sub(V).normalize(), x = at(d - 4).sub(at(d)).normalize(); x.addScaledVector(y, -x.dot(y)).normalize(); const z = v3().crossVectors(x, y); M.makeBasis(x, y, z); dummy.quaternion.setFromRotationMatrix(M); dummy.position.copy(V); dummy.scale.setScalar(.75 + rnd(i, 3) * .5); dummy.updateMatrix(); I.setMatrixAt(n, dummy.matrix); ph[n++] = d * .16 + a * .6; }
    I.count = n; g.setAttribute('aP', new T.InstancedBufferAttribute(ph, 1)); I.frustumCulled = false; scene.add(I); }
  const NM = lite ? 22 : 40, mucus = new T.InstancedMesh(new T.SphereGeometry(1, 24, 16), new T.MeshPhysicalMaterial({ color: 0xe9dc9a, roughness: .08, transparent: true, opacity: .62, envMapIntensity: 1.2, depthWrite: false }), NM); mucus.frustumCulled = false; mucus.renderOrder = 3; scene.add(mucus);
  const ND = 70, dust = new T.InstancedMesh(new T.DodecahedronGeometry(1, 0), new T.MeshStandardMaterial({ color: 0x6f6558, roughness: .95, flatShading: true }), ND), DP = Array.from({ length: ND }, () => v3()), DU = Array.from({ length: ND }, (_, i) => ({ d: rnd(i, 11) * 300, a: rnd(i, 12) * 6.283, r: rnd(i, 13) * .75, s: .5 + rnd(i, 14) * .8 })); dust.frustumCulled = false; scene.add(dust); const MP = Array.from({ length: NM }, () => v3());

  const swell = []; let puff = 1; // the air sacs grow a little with each breath in
  // ---------- air sac walls, with a net of tiny blood vessels ----------
  const US = { uT: UT.uT, uS: { value: balls.map(([c, r]) => new T.Vector4(c.x, c.y, c.z, r)) }, uE: { value: at(SAC - 90) }, uF: { value: F }, uO: { value: 0 }, uB: { value: 0 } };
  { const P = [], Nn = [], I = [], ix = [], g0 = new T.SphereGeometry(1, lite ? 32 : 56, lite ? 20 : 36); balls.forEach(([c, r], n) => { const o = P.length / 3, p = g0.attributes.position; for (let i = 0; i < p.count; i++) { P.push(c.x + p.getX(i) * r, c.y + p.getY(i) * r, c.z + p.getZ(i) * r); Nn.push(p.getX(i), p.getY(i), p.getZ(i)); I.push(n); } for (let i = 0; i < g0.index.count; i++) ix.push(g0.index.getX(i) + o); });
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(Nn, 3)); g.setAttribute('aI', new T.Float32BufferAttribute(I, 1)); g.setIndex(ix);
    const m = new T.MeshStandardMaterial({ color: 0xe79c8c, roughness: .22, envMapIntensity: .55, side: T.BackSide }), NB = balls.length;
    m.onBeforeCompile = (s) => { Object.assign(s.uniforms, US); s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute float aI;varying float vI;varying vec3 vP;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvI=aI;vP=position;');
      s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
varying float vI;varying vec3 vP;uniform float uT,uO,uB;uniform vec4 uS[${NB}];uniform vec3 uE,uF;float vNet;` + NOISE + `
vec3 h33(vec3 p){p=vec3(dot(p,vec3(127.1,311.7,74.7)),dot(p,vec3(269.5,183.3,246.1)),dot(p,vec3(113.5,271.9,124.6)));return fract(sin(p)*43758.5453);}
float net(vec3 x){vec3 n=floor(x),f=fract(x);float a=9.,b=9.;for(int k=-1;k<=1;k++)for(int j=-1;j<=1;j++)for(int i=-1;i<=1;i++){vec3 g=vec3(float(i),float(j),float(k)),o=g+h33(n+g)*.8+.1-f;float d=dot(o,o);if(d<a){b=a;a=d;}else if(d<b)b=d;}return sqrt(b)-sqrt(a);}`)
        .replace('#include <color_fragment>', `#include <color_fragment>
float rim=99.;for(int i=0;i<${NB};i++){if(abs(float(i)-vI)<.5)continue;float q=distance(vP,uS[i].xyz)-uS[i].w;rim=min(rim,q);}
{vec3 e=vP-uE;float al=dot(e,uF);if(al<92.)rim=min(rim,length(e-uF*al)-10.6);}if(rim<0.)discard;
{vec3 q=vP*.088+(vec3(n3(vP*.07),n3(vP*.07+7.),n3(vP*.07+15.))-.5)*.9;float e=${lite ? 'abs(n3(q*1.6)-.5)*1.6' : 'net(q)'};vNet=1.-smoothstep(.07,.21,e);float flow=smoothstep(.15,.75,.5+.5*sin(dot(vP,vec3(.83,.71,.77))*.95-uT*2.6+n3(vP*.2)*4.));
vec3 dk=vec3(.30,.035,.075),br=vec3(.74,.075,.05);vec3 ves=mix(dk,br,clamp(uO*.8+.15*n3(vP*.03),0.,1.))*(.62+.62*flow);vec3 tis=vec3(.93,.60,.52)*(.85+.3*n3(vP*.12));diffuseColor.rgb=mix(tis,ves,vNet*.92);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(1.,.80,.71),(1.-smoothstep(0.,3.2,rim))*.85);}`)
        .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
{float hg=-vNet*1.5+n3(vP*.5)*.35;vec3 px=dFdx(-vViewPosition),py=dFdy(-vViewPosition),r1=cross(py,normal),r2=cross(normal,px);float dt=dot(px,r1);normal=normalize(abs(dt)*normal+sign(dt)*(dFdx(hg)*r1+dFdy(hg)*r2));}`)
        .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n{float f=pow(1.-abs(dot(normal,normalize(vViewPosition))),2.);totalEmissiveRadiance+=diffuseColor.rgb*(.16+f*.5+.05*uB);}'); };
    const o = new T.Mesh(g, m); o.frustumCulled = false; scene.add(o); swell.push(o); }

  // ---------- the capillary you work at ----------
  const capAt = (u, x = 0, y = 0, o = v3()) => { const th = (u - .5) * 2.7, rr = R0 * (.8 + .42 * Math.pow(Math.abs(u - .5) * 2, 3)) - x, lift = 5 * Math.sin(u * 5.5); return o.copy(L0).addScaledVector(F, Math.cos(th) * rr).addScaledVector(RT, Math.sin(th) * rr).addScaledVector(UP, y + lift - 2).sub(C).multiplyScalar(puff).add(C); };
  { const P = [], ix = [], I = 90, Jn = 28; for (let i = 0; i <= I; i++) for (let j = 0; j <= Jn; j++) { const a = j / Jn * 6.283, r = 8.6 * (1 + .05 * Math.sin(i * .6 + a * 2)); capAt(i / I, Math.cos(a) * r, Math.sin(a) * r, V); P.push(V.x, V.y, V.z); if (i < I && j < Jn) { const q = i * (Jn + 1) + j; ix.push(q, q + 1, q + Jn + 1, q + 1, q + Jn + 2, q + Jn + 1); } }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setIndex(ix); g.computeVertexNormals(); const m = new T.MeshStandardMaterial({ color: 0xffb3a2, roughness: .12, transparent: true, opacity: .3, side: T.DoubleSide, depthWrite: false, envMapIntensity: 1.1 }); m.onBeforeCompile = (s) => { s.fragmentShader = s.fragmentShader.replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n{float f=pow(1.-abs(dot(normal,normalize(vViewPosition))),2.);totalEmissiveRadiance+=vec3(.75,.32,.26)*f;diffuseColor.a=clamp(.13+f*.75,0.,1.);}'); }; const o = new T.Mesh(g, m); o.renderOrder = 4; o.frustumCulled = false; scene.add(o); swell.push(o); }
  const lathe = new T.LatheGeometry(new T.SplineCurve([[0, .11], [.25, .13], [.5, .22], [.75, .3], [.92, .24], [1, .02], [.92, -.24], [.75, -.3], [.5, -.22], [.25, -.13], [0, -.11]].map(q => new T.Vector2(q[0], q[1]))).getPoints(lite ? 12 : 20), lite ? 18 : 32), NC = 8;
  const red = new T.InstancedMesh(lathe, new T.MeshStandardMaterial({ roughness: .34, side: T.DoubleSide, envMapIntensity: .55 }), NC), RC = Array.from({ length: NC }, (_, i) => ({ u: i / NC, on: 0, want: 0, p: v3() })); red.frustumCulled = false; scene.add(red); const DARK = new T.Color(0x6a0f1c), BRIGHT = new T.Color(0xe32a1d), cc = new T.Color();
  // little gas pieces: oxygen is two balls, carbon dioxide is three
  const balls3 = (list) => { const g0 = new T.IcosahedronGeometry(1, 3), P = [], N = [], c = [], k = new T.Color(); for (const [x, y, r, hex] of list) { k.set(hex); for (let i = 0; i < g0.attributes.position.count; i++) { const a = g0.attributes.position; P.push(a.getX(i) * r + x, a.getY(i) * r + y, a.getZ(i) * r); N.push(a.getX(i), a.getY(i), a.getZ(i)); c.push(k.r, k.g, k.b); } } const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(N, 3)); g.setAttribute('color', new T.Float32BufferAttribute(c, 3)); return g; };
  const gasMat = (e) => new T.MeshStandardMaterial({ vertexColors: true, roughness: .25, emissive: e, emissiveIntensity: .55, fog: false });
  const NO = 22, NCO = 16, ox = new T.InstancedMesh(balls3([[-.62, 0, .85, 0x2aa4f0], [.62, 0, .85, 0x2aa4f0]]), gasMat(0x0d5a94), NO), co = new T.InstancedMesh(balls3([[0, 0, .8, 0x8a6a1c], [-1.15, 0, .72, 0xffd84a], [1.15, 0, .72, 0xffd84a]]), gasMat(0x7a5200), NCO); for (const m of [ox, co]) { m.frustumCulled = false; scene.add(m); }
  const OX = Array.from({ length: NO }, (_, i) => ({ p: v3(), go: 0, from: v3(), wd: rnd(i, 41) * 260, a: rnd(i, 42) * 6.283, r: rnd(i, 43) })), CO = Array.from({ length: NCO }, (_, i) => ({ p: v3(), go: 0, from: v3(), to: v3(), u: i / NCO, a: rnd(i, 52) * 6.283 }));
  let phase = -1, auto = false, autoT = 0; // phase 0 = oxygen in, 1 = carbon dioxide out, 2 = trading by itself
  const eye = at(JOB + 2);
  const home = (n, t, o) => { const a = OX[n].a + t * .13, r = 9 + OX[n].r * 25, z = 36 + ((n * 7) % 11) * 1.6; return o.copy(eye).addScaledVector(F, z + Math.sin(t * .5 + n) * 3).addScaledVector(RT, Math.cos(a) * r * 1.25).addScaledVector(UP, Math.sin(a) * r * .62 + 3); };
  const cell = () => { let b = null, m = 9; for (const c of RC) { if (c.want || c.u < .22 || c.u > .74) continue; const e = Math.abs(c.u - .46); if (e < m) { m = e; b = c; } } return b; };
  const send = (k, i) => {
    if (k === 0) { const c = cell(); if (!c) return false; let o = i !== undefined ? OX[i] : null; if (!o || o.go) { let m = 1e9; for (const q of OX) { if (q.go) continue; const e = q.p.distanceTo(c.p); if (e < m) { m = e; o = q; } } } if (!o) return false; c.want = 1; o.go = .001; o.from.copy(o.p); o.cell = c; if (calm) { o.go = 0; c.on = 1; o.a += 2; } return true; }
    let o = i !== undefined ? CO[i] : null; if (!o || o.go) { let m = 9; for (const q of CO) { if (q.go || q.u < .15 || q.u > .85) continue; const e = Math.abs(q.u - .5); if (e < m) { m = e; o = q; } } } if (!o) return false; o.go = .001; o.from.copy(o.p); const s = rnd(CO.indexOf(o), 7 + autoT) > .5 ? 1 : -1; o.to.copy(eye).addScaledVector(F, 8).addScaledVector(RT, s * (17 + rnd(CO.indexOf(o), 9) * 16)).addScaledVector(UP, 9 + rnd(CO.indexOf(o), 8) * 12); if (calm) { o.go = 0; o.u = -1; } return true;
  };
  // specks that show which way the air is moving
  const NS = lite ? 140 : 340, SP = new Float32Array(NS * 3), sg = new T.BufferGeometry(); sg.setAttribute('position', new T.BufferAttribute(SP, 3)); { const c = document.createElement('canvas'); c.width = c.height = 32; const x = c.getContext('2d'), g = x.createRadialGradient(16, 16, 0, 16, 16, 16); g.addColorStop(0, 'rgba(235,250,255,1)'); g.addColorStop(1, 'rgba(220,240,255,0)'); x.fillStyle = g; x.fillRect(0, 0, 32, 32); const p = new T.Points(sg, new T.PointsMaterial({ map: new T.CanvasTexture(c), size: .7, transparent: true, opacity: .6, depthWrite: false, blending: T.AdditiveBlending })); p.frustumCulled = false; scene.add(p); }
  const SD = Array.from({ length: NS }, (_, i) => [rnd(i, 31) * 190, rnd(i, 32) * 6.283, Math.sqrt(rnd(i, 33)) * .9]); let wind = 0;
  // long streaks of rushing air
  const NL = lite ? 50 : 120, LP = new Float32Array(NL * 6), lg = new T.BufferGeometry(); lg.setAttribute('position', new T.BufferAttribute(LP, 3)); const rush = new T.LineSegments(lg, new T.LineBasicMaterial({ color: 0xe8f7ff, transparent: true, opacity: 0, depthWrite: false, blending: T.AdditiveBlending })); rush.frustumCulled = false; scene.add(rush); const LD = Array.from({ length: NL }, (_, i) => [rnd(i, 71) * 150, rnd(i, 72) * 6.283, .3 + .6 * rnd(i, 73)]);
  const A = new T.Color(0x240909), B = new T.Color(0x7a2f26), fogC = new T.Color(), E = new T.Euler(), SC = v3();
  const mod = (a, n) => ((a % n) + n) % n;

  function update({ t, dt, d, v, dir, state, air, breath }) {
    UT.uT.value = calm ? 1 : t; US.uB.value = breath; UT.uW.value = 1.7 * (1 - breath); puff = 1 + .06 * breath; swell.forEach(o => { o.scale.setScalar(puff); o.position.copy(C).multiplyScalar(1 - puff); }); if (Math.abs(d - CORD) < 140) moveCords(.55 + .45 * sm(18, 66, d) + (calm ? 0 : .035 * Math.sin(t * 2.3))); US.uO.value += ((phase >= 1 ? 1 : .12) - US.uO.value) * (calm ? 1 : Math.min(1, dt * .8)); wind += (v + air * 34) * dt;
    SD.forEach((q, n) => { const x = d + dir * (mod(q[0] + dir * (wind - d), 190) - 14), R = x > SAC - 60 ? 40 : radius(x); at(x, Math.cos(q[1] + t * .05) * q[2] * R, Math.sin(q[1] + t * .05) * q[2] * R, V); SP[n * 3] = V.x; SP[n * 3 + 1] = V.y; SP[n * 3 + 2] = V.z; }); sg.attributes.position.needsUpdate = true;
    { const sp = Math.abs(v + air * 26) * (d > SAC - 60 ? 0 : 1), L = Math.min(20, sp * .16); rush.material.opacity = calm ? 0 : Math.min(.34, sp * .0042); if (rush.material.opacity > .01) { LD.forEach((q, n) => { const x = d + dir * (mod(q[0] + dir * (wind * 1.5 - d), 150) - 6), r = q[2] * radius(x), cx = Math.cos(q[1]) * r, sy = Math.sin(q[1]) * r; at(x, cx, sy, V); at(x + L, cx, sy, V2); LP[n * 6] = V.x; LP[n * 6 + 1] = V.y; LP[n * 6 + 2] = V.z; LP[n * 6 + 3] = V2.x; LP[n * 6 + 4] = V2.y; LP[n * 6 + 5] = V2.z; }); lg.attributes.position.needsUpdate = true; } }
    // mucus slides back up toward the throat, carrying dust
    for (let n = 0; n < NM; n++) { const x = 330 + mod(rnd(n, 61) * 400 - t * 5, 400), a = rnd(n, 62) * 6.283, r = radius(x) - 3.4, s = 3.4 + rnd(n, 63) * 4.6; at(x, Math.cos(a) * r, Math.sin(a) * r, V); at(x, 0, 0, V2); Q.setFromUnitVectors(YY, V2.sub(V).normalize()); const hide = x > FORKS[0].f - 90 && cutMain(V, x) < 6 ? .001 : 1; SC.set(s * hide, 1.7 * hide, s * .8 * hide); M.compose(V, Q, SC); mucus.setMatrixAt(n, M); MP[n].copy(V); MP[n].r = s * hide; }
    mucus.instanceMatrix.needsUpdate = true;
    for (let n = 0; n < ND; n++) { const u = DU[n]; let s = u.s; if (n < 34) { const m = MP[n % NM]; V.copy(m); at(330 + mod(rnd(n % NM, 61) * 400 - t * 5, 400), 0, 0, V2); V2.sub(m).normalize(); V.addScaledVector(V2, 1.5); V.x += (rnd(n, 15) - .5) * m.r; V.y += (rnd(n, 16) - .5) * m.r; if (m.r < .1) s = .001; } else { const w = mod(u.d + wind * .9 - d, 300) - 20, x = d + w; at(x, Math.cos(u.a + t * .1) * u.r * radius(x), Math.sin(u.a + t * .1) * u.r * radius(x), V); if (state === 'out' || x > 960 || Math.abs(w) < 12) s = .001; } E.set(t * .3 + n, t * .2 + n * 2, n); Q.setFromEuler(E); SC.setScalar(s); M.compose(V, Q, SC); dust.setMatrixAt(n, M); DP[n].copy(V); DP[n].r = s; }
    dust.instanceMatrix.needsUpdate = true;
    // red blood cells go by, one at a time
    for (const c of RC) { c.u += dt * .045; if (c.u > 1) { c.u -= 1; c.on = c.want = 0; } if (auto && !c.want && c.u > .42) c.want = c.on = 1; } RC.forEach((c, n) => { capAt(c.u, 0, 0, c.p); capAt(c.u + .01, 0, 0, V2).sub(c.p).normalize(); Q.setFromUnitVectors(YY, V2.applyAxisAngle(UP, -.95).applyAxisAngle(F, Math.sin(t * .6 + n) * .25)); SC.set(6.4, 6.4, 6.4); M.compose(c.p, Q, SC); red.setMatrixAt(n, M); c.shade = (c.shade ?? 0) + (c.on - (c.shade ?? 0)) * (calm ? 1 : Math.min(1, dt * 3)); red.setColorAt(n, cc.copy(DARK).lerp(BRIGHT, c.shade)); }); red.instanceMatrix.needsUpdate = red.instanceColor.needsUpdate = true;
    if (auto && !calm) { autoT += dt; if (autoT > .9) { autoT = 0; const o = OX.find(q => !q.go), c = RC.find(q => q.u > .25 && q.u < .42 && !q.on); if (o && c) { o.go = .001; o.from.copy(o.p); o.cell = c; } if (phase >= 2) send(1); } }
    const nearSac = d > 1600;
    OX.forEach((o, n) => { let s = nearSac ? 1.75 : 1.05; if (nearSac) { home(n, t, V); if (o.go) { o.go += dt / 1.1; const k = Math.min(1, o.go), e = k * k * (3 - 2 * k); o.p.lerpVectors(o.from, o.cell.p, e); if (k >= 1) { o.cell.on = o.cell.want = 1; o.go = 0; o.born = t; } } else { o.p.copy(V); s *= Math.min(1, (t - (o.born ?? -9)) / .8); } } else { const x = d + dir * (mod(o.wd + dir * (wind * .95 - d), 260) - 10); at(x, Math.cos(o.a + t * .1) * o.r * .7 * radius(x), Math.sin(o.a + t * .1) * o.r * .7 * radius(x), o.p); if (state === 'out' || o.p.distanceTo(at(d, 0, 0, V2)) < 11) s = .001; } E.set(t * .5 + n, t * .7 + n * 2, n); Q.setFromEuler(E); SC.setScalar(Math.max(.001, s)); M.compose(o.p, Q, SC); ox.setMatrixAt(n, M); o.s = s; }); ox.instanceMatrix.needsUpdate = true;
    CO.forEach((o, n) => { let s = 1.45; if (state === 'out') { at(d - 20 - (n * 13) % 90 - 6, Math.cos(o.a + t * .4) * radius(d - 40) * .55, Math.sin(o.a + t * .4) * radius(d - 40) * .5, o.p); s = .9; } else if (o.go) { o.go += dt / 1.5; const k = Math.min(1, o.go), e = k * k * (3 - 2 * k); o.p.lerpVectors(o.from, o.to, e); s *= 1 - sm(.8, 1, k); if (k >= 1) { o.go = 0; o.u = -.02 - rnd(n, 5) * .1; } } else { o.u += dt * .045; if (o.u > 1) o.u -= 1; const u = Math.max(0, o.u), r = 6.3; capAt(u, Math.cos(o.a) * 2 + 3.2, Math.sin(o.a) * r, o.p); if (o.u < 0) s = .001; } E.set(t * .4 + n, t * .6 + n * 2, n); Q.setFromEuler(E); SC.setScalar(Math.max(.001, s)); M.compose(o.p, Q, SC); co.setMatrixAt(n, M); o.s = s; }); co.instanceMatrix.needsUpdate = true;
  }
  /** What did the student tap? Small things first, then the wall. */
  const what = (ray, d, state) => {
    const o = ray.origin, u = ray.direction; let best = 1e9, hit = null; const test = (p, R, id, i, bonus = 0) => { const w = V.subVectors(p, o).dot(u); if (w < 1 || w > 190 || w - bonus > best) return; if (V2.copy(o).addScaledVector(u, w).distanceTo(p) < R + w * .018) { best = w - bonus; hit = { id, i }; } };
    const inSac = d > 1650; OX.forEach((q, i) => { if (q.s > .1 && !q.go) test(q.p, 1.9 * q.s, 'ox', i, 40); }); if (inSac) { CO.forEach((q, i) => { if (q.s > .1 && !q.go) test(q.p, 2 * q.s, 'co', i, 30); }); RC.forEach((c, i) => test(c.p, 6, 'red', i)); } else { DP.forEach(p => { if (p.r > .1) test(p, p.r * 1.3, 'dust', 0, 8); }); MP.forEach(p => { if (p.r > .1) test(p, p.r * .8, 'mucus'); }); } if (hit) return hit;
    if (inSac) { for (let i = 0; i <= 40; i++) test(capAt(i / 40), 8, 'cap'); return hit || { id: 'sac' }; }
    if (d < CORD + 6) { for (const s of [-1, 1]) for (const y of [-20, 0, 20]) test(at(CORD, s * 24, y), 14, 'cords'); if (hit) return hit; }
    if (d < 330) { for (let w = 5; w < 160; w += 1.5) { const p = o.clone().addScaledVector(u, w); let m = 1e9, md = 0; for (let x = d - 10; x < d + 170; x += 3) { const e = p.distanceTo(at(x, 0, 0, V)); if (e < m) { m = e; md = x; } } if (m > radius(md) * .9) return { id: Math.cos(md * 6.283 / 34) > .1 ? 'ring' : 'wall' }; } return { id: 'wall' }; }
    if (d < 700) return { id: 'cilia' }; if (FORKS.some(k => d > k.f - 110 && d < k.f + 10)) return { id: 'fork' }; return { id: d > 1420 ? 'tiny' : 'wall' };
  };
  return {
    at, up, jobAt: JOB, what, update, send, room: (d) => d > SAC - 50 ? 30 : radius(d), job: (k) => { phase = k; auto = k >= 1; },
    light: (d, state) => { const k = sm(1560, 1740, d), n = Math.min(1, radius(d) / 42); fogC.copy(A).lerp(B, k); return { fog: fogC, near: 40 + 30 * k, far: 300, lamp: (70 + 1050 * n * n) * (1 - k) + 520 * k, back: (16 + 110 * n * n) * (1 - k) + 200 * k, sun: .24 + .56 * k, cab: k > .5 ? 0xffd9cc : 0xe8b9ad }; }
  };
}
export const start = (A) => startTrip(A, { ...DEF, build });
