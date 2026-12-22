import * as T from '../lib/three.module.min.js';
import { metal, mergeMeshes, sheet, tube } from './geometry.mjs';
import { clamp, mix, smooth } from './track.mjs';
import { carReflectionUniforms } from './reflections.mjs';
import { recipeFor, VANTA_GT } from './car-recipes.mjs';

// The tire, rim and spoke meshes are modelled at the Vanta GT's tire size and scaled for other cars.
const MODEL_TIRE = VANTA_GT.size.tireRadius;
const cache = {};

// Half-width, shoulder and centreline height at z, smoothly through the recipe's body stations.
function section(z, stations) {
  let i = stations.findIndex(row => row[0] >= z) - 1;
  if (z >= stations.at(-1)[0]) i = stations.length - 2;
  i = Math.max(0, i);
  const b = stations[i], c = stations[i + 1];
  const a = stations[Math.max(0, i - 1)], d = stations[Math.min(stations.length - 1, i + 2)];
  const t = clamp((z - b[0]) / (c[0] - b[0]), 0, 1);
  return [1, 2, 3].map(j => {
    const p = (c[j] - a[j]) / (c[0] - a[0]) * (c[0] - b[0]);
    const q = (d[j] - b[j]) / (d[0] - b[0]) * (c[0] - b[0]);
    return mix(b[j], c[j], smooth(t)) + t * (1 - t) * ((1 - t) * p - t * q);
  });
}

// The arch cut-out follows the tire size: .408 and .265 are the Vanta GT's arch at its .361 m tire.
function wheelOpening(z, size, sill = .15) {
  const k = size.tireRadius / MODEL_TIRE, reach = .408 * k;
  const distance = Math.min(...size.axleZ.map(at => Math.abs(z - at)));
  return Math.max(sill, distance < reach ? .265 * k + Math.sqrt((.413 * k) ** 2 - distance ** 2) * .91 : sill);
}

function bodyPoint(z, k, stations) {
  const [width, side, spine] = section(z, stations);
  return [width * k, mix(spine, side, Math.abs(k) ** 3) + .043 * Math.sin(Math.PI * Math.abs(k)), z];
}

function matte(color, roughness, metalness) {
  const material = metal(color, roughness, metalness);
  material.side = T.DoubleSide;
  return material;
}

function compositeTrim() {
  const material=matte(0x2a2e33,.34,.35);
  material.onBeforeCompile=shader=>{
    shader.vertexShader=shader.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vTrim;')
      .replace('#include <begin_vertex>','#include <begin_vertex>\nvTrim=position;');
    shader.fragmentShader=shader.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 vTrim;')
      .replace('#include <color_fragment>',`#include <color_fragment>
        vec2 cell = vec2(vTrim.x + vTrim.y*.47, vTrim.z - vTrim.y*.71)*152.;
        vec2 tile = fract(cell);
        float weave = mod(floor(cell.x)+floor(cell.y),2.);
        float strands = mix(sin(tile.x*18.85),sin(tile.y*18.85),weave);
        float detail = 1.-smoothstep(.19,.9,max(fwidth(cell.x),fwidth(cell.y)));
        diffuseColor.rgb *= .86 + detail*(.1+.20*strands+weave*.17);
      `);
  };
  return material;
}

function ventMesh() {
  const material=matte(0x191d25,.63,.37);
  material.defines={USE_UV:''};
  material.onBeforeCompile=shader=>{
    shader.fragmentShader=shader.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
      vec2 slots = vUv * vec2(73.,15.);
      slots.x += mod(floor(slots.y),2.)*.5;
      vec2 tile = abs(fract(slots)-.5);
      float cell = max(tile.x,tile.x*.50+tile.y*.83);
      float edge = smoothstep(.36,.46,cell);
      float visible = 1.-smoothstep(.25,.84,max(fwidth(slots.x),fwidth(slots.y)));
      diffuseColor.rgb *= mix(.80,.43+edge*.93,visible);
    `);
  };
  return material;
}

// Builds a car from its recipe (car-recipes.mjs). The body shell, arches, glasshouse, wheels, wing and
// exhausts follow the recipe. The Vanta GT keeps its hand-built lamps, grilles and diffuser; every other
// car takes its lamps, grille, bumpers and extras (fins, truck bed, lamp pod...) from the detail kit below.
export function makeCar(recipe = VANTA_GT, color = recipe.paints[0], shadowCaster = false, playerInterior = false) {
  if (typeof recipe === 'string') recipe = recipeFor(recipe);
  const { size, body: shape, cockpit } = recipe, stations = shape.stations;
  const AXLE_Z = size.axleZ, HALF_TRACK = size.halfTrack, TIRE_RADIUS = size.tireRadius;
  const NOSE = stations[0][0], TAIL = stations.at(-1)[0];
  const vanta = shape.style === 'vanta', SILL = shape.sill ?? .15, detail = shape.details ?? {}, OPEN = !!shape.open;
  // Exposed wheels (buggy, single-seater) stand clear of a narrow body, so the sides have no arches; a
  // single-seater has one centred seat and a narrow dash.
  const EXPOSED = !!shape.exposed, SINGLE = shape.seats === 1;
  const [BELT_W, BELT_Y] = shape.belt ?? [.695, .667];
  // The seats, dashboard and wheel are the Vanta GT's, moved together to this car's driving position.
  const seatShift = new T.Vector3(...cockpit.steering).sub(new T.Vector3(...VANTA_GT.cockpit.steering));
  const sec = z => section(z, stations), opening = z => EXPOSED ? SILL : wheelOpening(z, size, SILL), point = (z, k) => bodyPoint(z, k, stations);
  const root = new T.Group(), body = new T.Group();
  root.add(body);
  const paint = new T.MeshPhysicalMaterial({
    color, metalness: .43, roughness: .23, clearcoat: 1, clearcoatRoughness: .15,
    envMapIntensity: 1.32, side: T.DoubleSide,
  });
  const trim = matte(0x151a21, .29, .43), carbon = compositeTrim();
  const seal = matte(0x090d12, .6, .05), blackAluminum = matte(0x282e33, .34, .72);
  const alloy = matte(0x98a1aa, .32, .76), hotMetal = matte(0x6e676f, .33, .82);
  const brakeDisc = matte(0x7f8589, .48, .72), caliper = matte(0xb3341a, .29, .29);
  const rubber = matte(0x1b1d20, .9, .03), groove = matte(0x0c0d10, .93, .03);
  const grille=ventMesh(), lens=matte(0x45101d,.22,.22), tailChrome=matte(0x8b484c,.29,.68);
  const red = new T.MeshStandardMaterial({ color: 0xe3242e, emissive: 0xff1328, emissiveIntensity: 2.4, side: T.DoubleSide });
  const head = new T.MeshStandardMaterial({ color: 0xeaf9ff, emissive: 0x9bdcff, emissiveIntensity: 1.5, side: T.DoubleSide });
  const glass = new T.MeshPhysicalMaterial({
    color: 0x3d5868, roughness: .135, metalness: .28, clearcoat: 1, clearcoatRoughness: .1,
    envMapIntensity: 1.23, transparent: true, opacity: .80, side: T.DoubleSide, depthWrite: false,
  });
  const upholstery=matte(0x41464b,.91,.04), piping=matte(0x89312d,.75,.06);
  const chrome=matte(0xdfe4ea,.1,1), bedLiner=matte(0x1f2225,.88,.04);
  const RIMS = detail.rims ?? 'sport', TIRE_WIDTH = detail.tireWidth ?? 1;
  const rimPaint = matte(detail.rimColor ?? 0xe8e8e4, .45, .35), whitewall = matte(0xeeeeea, .7, .02);
  // The windscreen and rear screen have their own materials so either can crack on its own.
  const frontPane=glass.clone(), rearPane=glass.clone();
  const setReflection=carReflectionUniforms([[paint,.77],[glass,.65],[frontPane,.65],[rearPane,.65],[alloy,.49],[chrome,.85]]);
  const shells = [];
  function mesh(geometry, material) {
    const m = new T.Mesh(geometry, material);
    m.castShadow = shadowCaster;
    m.receiveShadow = shadowCaster;
    shells.push(m);
    return m;
  }
  function box(x, y, z, w, h, d, mat) {
    const m = mesh(new T.BoxGeometry(w,h,d), mat);
    m.position.set(x,y,z);
    return m;
  }
  function line(points, radius, mat) {
    const m = tube(points, radius, mat);
    shells.push(m);
    return m;
  }
  const shift = from => { for (const m of shells.slice(from)) m.position.add(seatShift); };

  const BED = detail.bed, TOP_END = BED ? BED.start : TAIL;
  const top=(start,end,steps,material)=>mesh(sheet(steps,24,(t,k)=>point(mix(start,end,t),1-2*k)),material);
  let cabinSkin=null;
  if(playerInterior) {
    // The painted body cap fills the space under the glass for exterior views. Give the driver's view a
    // separate footwell so the belt-height cap cannot pass through the wheel or hide the lower dash.
    const front=Math.max(NOSE,cockpit.screen[2]+.011), back=Math.min(TOP_END,cockpit.eye[2]+.46);
    top(NOSE,front,42,paint);
    cabinSkin=top(front,back,30,paint);
    cabinSkin.geometry=cabinSkin.geometry.toNonIndexed();
    shells.pop();
    top(back,TOP_END,BED?22:35,paint);
  } else top(NOSE,TOP_END,BED?70:100,paint);
  for (const side of [-1, 1]) {
    mesh(sheet(118, 9, (t, f) => {
      const z = mix(NOSE, TAIL, t), [w, h] = sec(z);
      return [side * (w - .091 * f * f + .025 * Math.sin(f * Math.PI)), mix(h, opening(z), f), z];
    }), paint);
    // Split the arch trim into a real opening, leaving open space above the tires.
    for (const z of EXPOSED ? [] : AXLE_Z) {
      const arch = TIRE_RADIUS / MODEL_TIRE;
      const arc = Array.from({ length: 23 }, (_, i) => {
        const a = .04 + (Math.PI - .08) * i / 22, p = z + Math.cos(a) * .404 * arch;
        return [side * (sec(p)[0] - .071), .265 * arch + Math.sin(a) * .377 * arch, p];
      });
      line(arc, .015, trim);
    }
    if (!vanta) continue;
    mesh(sheet(25, 3, (t, f) => {
      const z = mix(-1.00, .947, t), edge = Math.sin(t * Math.PI);
      return [side * (sec(z)[0] - .09 + .043 * f), .161 + f * (.030 + .037 * edge), z];
    }), carbon);
    // Recessed side intake and sill seam.
    mesh(sheet(24, 8, (t, f) => {
      const z = mix(-.53, .944, t), [w, h] = sec(z);
      const window = Math.sin(t * Math.PI) ** .6;
      const y = h - .14 - window * (.04 + f * .16) + t * .13;
      const a = (h - y) / (h - opening(z));
      return [side * (w - .091 * a * a + .025 * Math.sin(a * Math.PI) + .009), y, z];
    }), carbon);
    line([-.79, -.69, -.20, .43, .83].map((z,i) =>
      [side * (sec(z)[0] + .012), sec(z)[1] - [.018,.086,.090,.071,.06][i], z]), .0045, seal);
    box(side * .998,.651,.52,.018,.022,.18,blackAluminum);
    line([[side*.58,.782,-.68],[side*.85,.764,-.72],[side*1.01,.798,-.74]],.023,trim);
    const mirror = mesh(new T.SphereGeometry(1,16,8), paint);
    mirror.position.set(side*1.025,.805,-.75);
    mirror.scale.set(.165,.049,.091);
    const reflector = mesh(new T.SphereGeometry(1,12,6), alloy);
    reflector.position.set(side*1.025,.804,-.68);
    reflector.scale.set(.122,.037,.019);
    // Tapered LED lenses and fine rear signature.
    for (const [front, lamp] of [[true, head], [false, red]]) {
      const outline = front
        ? [[.484,.53,-2.26],[.73,.544,-2.15],[.905,.57,-2.03],[.981,.611,-1.88]]
        : [[.34,.556,2.332],[.58,.57,2.319],[.79,.587,2.29],[.963,.587,2.251],[1.035,.59,2.177]];
      const points = outline.map(([x,y,z]) => [x*side,y,z]);
      line(points, front ? .044 : .033, trim);
      if(!front) {
        line(points.map(([x,y,z]) => [x,y+.003,z+.012]),.024,lens);
        line(points.map(([x,y,z]) => [x,y-.008,z+.025]),.0055,tailChrome);
      }
      line(points.map(([x,y,z]) => [x,y+.010,z+(front?-.005:.033)]), front ? .013 : .0085, lamp);
    }
    // Sculpted shoulder buttresses and useful aero at the rear.
    mesh(sheet(22, 8, (t, f) => {
      const z = mix(.77, 2.12, t), x = mix(.51, .85, t) + f * .21 * Math.sin(Math.PI*t);
      const p = point(z, side*x/sec(z)[0]);
      p[1] += Math.sin(Math.PI*t) * (.115 + .045 * Math.sin(f*Math.PI));
      return p;
    }), paint);
    const pylon = box(side*.73, .712, 1.94, .052,.16,.22,carbon);
    pylon.rotation.x = -.46;
  }

  for (const front of [true, false]) {
    mesh(sheet(10, 24, (f, t) => {
      const x = 1 - t * 2, sign = front ? -1 : 1;
      const z = (front ? NOSE : TAIL) - sign * (.1 * Math.abs(x) ** 3 + .065 * f * f);
      const [w, y] = point(z, x);
      // Kit cars tuck the cap's lower corners in to meet the flanks, which curve in towards the sill.
      const tuck = vanta ? 0 : .091 * f * f * Math.abs(x) ** 3 * Math.sign(w);
      return [w - tuck, mix(y, SILL + .006 + .026 * Math.abs(x), f), z];
    }), paint);
    if (!vanta) continue;
    mesh(sheet(8, 32, (f, t) => {
      const k = t * 2 - 1, sign = front ? -1 : 1;
      return [.91*k * (1 - .045 * f), mix(front?.39:.528, front?.207:.232, f) + .025 * k*k,
        sign * (2.371 - .092 * Math.abs(k) ** 4 - .025 * f * f)];
    }), grille);
    for (let j = 0; j < 5; j++) {
      const sign = front ? -1 : 1;
      const y = (front ? .245 : .266) + .043 * j;
      line([-.83,-.59,0,.59,.83].map(x => [x,y+.022*x*x,sign*(2.364-.098*Math.abs(x/.91)**4)]), .006, blackAluminum);
    }
    for (let j = -5; j <= 5; j++) {
      const x = j * .155;
      box(x,front?.309:.375,(front?-1:1)*(2.357-.095*Math.abs(x/.91)**4),.006,front?.125:.203,.012,trim);
    }
  }

  // The rear wing is kept out of the merged body so heavy rear damage can tear it off.
  const spoilerStart = shells.length;
  let spoilerCenter = [0, .82, 2.06];
  if (shape.wing === true) {
  const wing = mesh(sheet(12, 30, (t,k) => {
    const x = mix(-.981,.981,k);
    return [x,.802 + .041 * x*x - .025*t + .014*Math.sin(t*Math.PI), mix(1.95,2.236,t) - .078*x*x];
  }), carbon);
  wing.castShadow = shadowCaster;
  line([[-.98,.836,1.872],[0,.81,1.95],[.98,.836,1.872]],.012,blackAluminum);
  for (const x of [-.98,.98]) box(x,.813,2.021,.020,.082,.23,trim);
  } else if (shape.wing?.lip) {
    // A small ducktail lip across the top of the tail.
    mesh(sheet(4, 20, (t, k) => {
      const p = point(mix(TAIL - .24, TAIL - .03, t), mix(-.94, .94, k));
      p[1] += .006 + .055 * t * t;
      return p;
    }), paint);
    spoilerCenter = [0, point(TAIL - .12, 0)[1] + .03, TAIL - .12];
  } else if (shape.wing) {
    // A tall wing on two posts, with end plates.
    const { y: wy, z: wz, span, chord } = shape.wing;
    const blade = mesh(sheet(12, 30, (t, k) => {
      const x = mix(-span, span, k);
      return [x, wy + .02 * x * x - .03 * t + .016 * Math.sin(t * Math.PI), wz + mix(-chord / 2, chord / 2, t) - .05 * x * x];
    }), carbon);
    blade.castShadow = shadowCaster;
    for (const x of [-span, span]) box(x, wy - .03, wz - .02, .022, .19, chord * 1.15, trim);
    for (const x of [-span * .42, span * .42]) {
      // Posts stand on the body, or on the roof when the recipe gives a base height (a van's roof wing).
      const base = shape.wing.base ?? point(wz, x / sec(wz)[0])[1] - .02;
      box(x, (base + wy) / 2, wz + .03, .028, wy - base, .17, carbon);
    }
    line([[-span, wy + .03, wz - chord / 2 - .04], [0, wy - .005, wz - chord / 2], [span, wy + .03, wz - chord / 2 - .04]], .01, blackAluminum);
    spoilerCenter = [0, wy, wz];
  }
  const spoiler = new T.Group();
  spoiler.name = 'spoiler';
  const wingParts = shells.splice(spoilerStart);
  if (wingParts.length) spoiler.add(...wingParts);
  if (vanta) {
  box(0,.154,2.02,1.88,.073,.60,carbon);
  box(0,.146,-2.075,1.79,.055,.46,carbon);
  mesh(sheet(27,9,(t,k)=>{
    const z=mix(-2.145,2.21,t), width=mix(.615,.755,Math.sin(t*Math.PI));
    return [mix(-width,width,k),.126+.035*Math.cos(t*Math.PI*2)**2,z];
  }),carbon);
  for (let j = -3; j <= 3; j++) {
    const x=j*.244;
    mesh(sheet(12,2,(t,k)=>{
      const z=mix(1.973,2.345,t);
      return [x+(k-.5)*.018+x*.064*t*t,.168+.055*Math.sin(Math.PI*t*.75),z];
    }), carbon);
    for(const side of [-1,1]) {
      mesh(sheet(12,2,(t,k)=>[
        x+side*.009+x*.064*t*t,
        mix(.131-.037*t,.168+.055*Math.sin(Math.PI*t*.75),k),
        mix(1.976,2.345,t),
      ]),carbon);
    }
  }
  } else {
    box(0, SILL + .015, (NOSE + TAIL) / 2, sec(0)[0] * 1.7, .04, (TAIL - NOSE) * .86, seal);
  }

  const exhausts = [];
  const EY = shape.exhaustY ?? .331, EZ = vanta ? 2.322 : TAIL - .04;
  for (const x of shape.exhaustX) {
    // An electric car has no pipes; its exhaust points are only where the nitro glow leaves the car.
    if (shape.exhaustHidden) { exhausts.push(new T.Vector3(x,EY,TAIL-.02)); continue; }
    const outer = mesh(new T.CylinderGeometry(.090,.080,.191,20,1,true),hotMetal);
    outer.rotation.x = Math.PI / 2;
    outer.position.set(x,EY,EZ);
    const mouth = mesh(new T.TorusGeometry(.080,.010,8,22),alloy);
    mouth.position.set(x,EY,EZ+.099);
    const inner = mesh(new T.CylinderGeometry(.071,.071,.033,18),seal);
    inner.rotation.x = Math.PI / 2;
    inner.position.set(x,EY,EZ+.049);
    exhausts.push(new T.Vector3(x,EY,EZ+.118));
  }
  if (vanta) {
  line([[-.331,.568,2.364],[-.165,.571,2.370],[.165,.571,2.370],[.331,.568,2.364]],.012,lens);
  for(const side of [-1,1]){
    line([[side*.016,.571,2.382],[side*.15,.571,2.383],[side*.328,.568,2.378]],.0075,red);
    line([[side*.90,.255,2.305],[side*.72,.242,2.338],[side*.62,.242,2.345]],.007,lens);
  }
  const plate = box(0,.475,2.382,.28,.060,.020,blackAluminum);
  plate.rotation.x = -.09;
  for (const x of [-.09,0,.09]) {
    const logo = box(x,.477,2.387,.039,.009,.008,alloy);
    logo.rotation.z = -.31;
  }
  }

  function cabin(t,k) {
    const sections = shape.cabin;
    const at = t*(sections.length-1), i = Math.min(sections.length-2,Math.floor(at));
    const [z,w,h,fall] = sections[i].map((v,j) => mix(v,sections[i+1][j],at-i));
    return [w*k, h - fall * Math.abs(k)**3 - .025*k*k, z];
  }
  const frontGlass = mesh(sheet(32,22,(t,k) => cabin(mix(.01,.408,t),1-k*2)),frontPane);
  frontGlass.castShadow = false;
  let rearGlass;
  if (OPEN) {
    // An open roadster: a framed windscreen, two roll hoops behind the seats and a small glass wind deflector
    // between them (the deflector is the "rear glass" that can crack).
    const zb = .5 + seatShift.z, top = 1.06 + seatShift.y;
    line(Array.from({length:13},(_,i)=>{const p=cabin(.405,mix(-1,1,i/12));p[1]+=.004;return p;}),.016,trim);
    const dw = SINGLE ? .2 : .48, dx = SINGLE ? seatShift.x - .31 : 0;
    rearGlass = mesh(sheet(6,12,(t,k)=>[dx+mix(-dw,dw,k),mix(BELT_Y,top-.06,t),zb+.04+.03*t]),rearPane);
    for (const side of SINGLE ? [-1] : [-1,1]) line(Array.from({length:11},(_,i)=>{const a=Math.PI*i/10;return [side*.31+seatShift.x+Math.cos(a)*.2,BELT_Y-.02+Math.sin(a)*(top-BELT_Y),zb];}),.022,alloy);
  } else {
  rearGlass = mesh(sheet(29,22,(t,k) => cabin(mix(.63,.99,t),1-k*2)),rearPane);
  mesh(sheet(21,22,(t,k) => cabin(mix(.385,.655,t),1-k*2)),paint);
  // A dark headliner under the roof, seen from the cockpit camera.
  mesh(sheet(21,22,(t,k) => { const [x,y,z]=cabin(mix(.37,.67,t),1-k*2); return [x*.96,y-.018,z]; }),matte(0x16191d,.92,.02));
  }
  rearGlass.castShadow = false;
  for(let i=0;vanta&&i<5;i++){
    const t=.692+i*.046;
    line(Array.from({length:13},(_,j)=>{
      const point=cabin(t,mix(-.93,.93,j/12));
      point[1]+=.003;
      return point;
    }),.00165,hotMetal);
  }
  for (const side of [-1,1]) {
    if (!OPEN) {
      // A panel van has windows only beside the driver; the rest of each side is painted metal.
      const glassEnd = shape.panelVan ? .3 : .895;
      const side_ = (from, to, mat) => mesh(sheet(30,10,(t,k) => {
        const u = mix(from,to,t), a = cabin(u,side), bow = Math.sin((u-.104)/.791*Math.PI);
        return [mix(a[0],side*(BELT_W+.018*bow),k),mix(a[1],BELT_Y-.027*bow,k),a[2]];
      }),mat);
      side_(.104,glassEnd,glass).castShadow = false;
      if (shape.panelVan) side_(glassEnd,.895,paint);
    }
    line(Array.from({length:17},(_,i)=>cabin(mix(.011,OPEN?.405:.987,i/16),side)),.014,trim);
    if (vanta) {
      line([[side*.691,.66,-.89],[side*.71,.639,-.36],[side*.706,.649,.45],[side*.686,.673,1.27]],.013,trim);
      line([[side*.536,1.136,.165],[side*.627,.928,.183],[side*.712,.65,.20]],.019,trim);
    } else {
      // The window sill and a B-pillar from the roof down to the belt line.
      line(Array.from({length:9},(_,i)=>{const t=mix(.104,.895,i/8);return [side*(BELT_W+.018*Math.sin(t*Math.PI)),BELT_Y-.027*Math.sin(t*Math.PI)-.006,cabin(t,side)[2]];}),.013,trim);
      const top=cabin(.52,side*.98);
      if (!OPEN) line([top,[side*mix(Math.abs(top[0]),BELT_W,.5),mix(top[1],BELT_Y,.5),top[2]+.01],[side*BELT_W,BELT_Y,top[2]+.02]],.019,trim);
    }
    if (SINGLE && side > 0) continue;
    const seatStart=shells.length;
    const seatX=side*.31;
    function seatBack(t,k){
      const shoulder=Math.sin(t*Math.PI)*.059, sideBolster=Math.abs(k)**3;
      return [seatX+k*(.115+shoulder),mix(.654,.991,t)-.030*sideBolster,
        .332+.096*t-.089*sideBolster-.043*Math.sin(t*Math.PI)];
    }
    mesh(sheet(20,16,(t,k)=>seatBack(t,k*2-1)),upholstery);
    for(const edge of [-1,1]) {
      const seam=Array.from({length:13},(_,i)=>seatBack(i/12,edge*.88));
      line(seam,.004,piping);
      const bolster=mesh(new T.SphereGeometry(1,13,8),carbon);
      bolster.position.set(seatX+edge*.131,.674,.085);
      bolster.scale.set(.054,.070,.213);
    }
    const base = mesh(new T.SphereGeometry(1,15,9),upholstery);
    base.position.set(seatX,.644,.111);
    base.scale.set(.149,.066,.265);
    const headrest = mesh(new T.SphereGeometry(1,18,10),trim);
    headrest.position.set(seatX,.967,.423);
    headrest.scale.set(.105,.087,.058);
    line([[seatX-.105,.713,.296],[seatX,.705,.300],[seatX+.105,.713,.296]],.0038,piping);
    shift(seatStart);
  }
  const dashStart=shells.length;
  mesh(sheet(11,22,(t,k)=>{
    const x=SINGLE ? mix(-.56,-.06,k) : mix(-.63,.63,k);
    return [x,.741+.052*Math.sin(Math.PI*k)+.030*Math.sin(Math.PI*t),
      mix(-.787,-.487,t)+.066*Math.abs(x)**2];
  }),trim);
  if (!SINGLE) {
    box(0,.677,-.101,.154,.154,.785,carbon);
    box(0,.767,-.296,.103,.019,.176,blackAluminum);
    box(0,.779,-.320,.072,.010,.114,glass);
  }
  box(-.313,.833,-.642,.205,.078,.134,carbon);
  if (!SINGLE) line([[-.588,.753,-.553],[-.348,.768,-.510],[.01,.771,-.493],[.31,.765,-.514],[.578,.753,-.557]],.0042,piping);
  shift(dashStart);
  let exteriorDash=null;
  if(playerInterior) {
    exteriorDash=new T.Group();
    exteriorDash.add(...shells.splice(dashStart));
  }
  if (!vanta) kitDetails();
  // The steering wheel turns with the front wheels, so it is kept out of the merged body.
  const wheelStart = shells.length;
  const steering = mesh(new T.TorusGeometry(.107,.017,6,18),carbon);
  steering.position.set(-.308,.807,-.53);
  steering.rotation.x = -.42;
  const wheelHub=box(-.308,.807,-.523,.06,.042,.030,upholstery);
  wheelHub.rotation.x=-.42;
  for(const side of [-1,1]){
    line([[-.308,.798,-.520],[-.308+side*.052,.807,-.521],[-.308+side*.092,.832,-.536]],.011,alloy);
  }
  // pivot sits at the wheel centre on its tilted column; turn rotates about the column.
  const pivot = new T.Group(), steeringWheel = new T.Group(), holder = new T.Group();
  pivot.position.set(-.308,.807,-.53);
  pivot.rotation.x = -.42;
  pivot.updateMatrix();
  holder.matrixAutoUpdate = false;
  holder.matrix.copy(pivot.matrix).invert();
  holder.add(...shells.splice(wheelStart));
  steeringWheel.add(holder);
  pivot.add(steeringWheel);
  // The wheel is modelled where the Vanta GT's sits; the mount moves it to this car's driving position.
  const mount = new T.Group();
  mount.position.set(cockpit.steering[0] + .308, cockpit.steering[1] - .807, cockpit.steering[2] + .53);
  mount.add(pivot);

  // The detail kit for every car but the Vanta GT: lamps, grille, bumpers, mirrors, door lines and extras,
  // all placed on the recipe's own body surfaces.
  function kitDetails() {
    // How far back the nose (or tail) surface is at a given width and height, so parts sit on it. Below the
    // top edge that is the end cap; above it (on a low wedge nose) it is the first point the body covers.
    const faceZ = (x, y, rear) => {
      const dir = rear ? -1 : 1, z0 = rear ? TAIL : NOSE;
      for (let z = z0; Math.abs(z - z0) < 1.2; z += dir * .01) {
        const w = sec(z)[0];
        if (Math.abs(x) > w - .03) continue;
        const k = Math.abs(x) / w, top = point(z, k)[1];
        if (z === z0 && top >= y) {
          const f = clamp((top - y) / Math.max(.05, top - SILL), 0, 1);
          return z0 + dir * (.1 * k ** 3 + .065 * f * f);
        }
        if (top >= y + .015) return z;
      }
      return z0;
    };
    const across = (half, y, rear, out, n = 13) => Array.from({ length: n }, (_, i) => {
      const x = mix(-half, half, i / (n - 1));
      return [x, y, faceZ(x, y, rear) + (rear ? out : -out)];
    });
    function roundLamp(x, y, z, r, mat, dir) {
      const lens = mesh(new T.CylinderGeometry(r, r, .04, 20), mat);
      lens.rotation.x = Math.PI / 2;
      lens.position.set(x, y, z + dir * .01);
      const ring = mesh(new T.TorusGeometry(r, .012 + r * .08, 6, 20), chrome);
      ring.position.set(x, y, z + dir * .03);
    }
    function squareLamp(x, y, z, w, h, mat, dir) {
      box(x, y, z + dir * .004, w * 2 + .036, h * 2 + .036, .03, trim);
      box(x, y, z + dir * .02, w * 2, h * 2, .03, mat);
    }
    const L = detail.lamps ?? {};
    for (const side of [-1, 1]) {
      // Headlights.
      const fx = side * L.fx, fz = faceZ(fx, L.fy, false);
      if (L.front === 'round') roundLamp(fx, L.fy, fz, L.fr, head, -1);
      else if (L.front === 'twin') for (const x of [fx, fx - side * L.fr * 2.4]) roundLamp(x, L.fy, faceZ(x, L.fy, false), L.fr, head, -1);
      else if (L.front === 'square') squareLamp(fx, L.fy, fz, L.fr * 1.35, L.fr, head, -1);
      else if (L.front === 'slim') {
        const strip = [0, .5, 1].map(t => { const x = side * mix(L.fx - .2, L.fx + .16, t), y = L.fy + .05 * t; return [x, y, faceZ(x, y, false) - .012]; });
        line(strip, L.fr * .9, trim);
        line(strip.map(([x, y, z]) => [x, y + .008, z - .018]), L.fr * .38, head);
      }
      // Tail lamps.
      if (L.rear === 'square') squareLamp(side * L.rx, L.ry, faceZ(side * L.rx, L.ry, true), L.rr * 1.5, L.rr, red, 1);
      else if (L.rear === 'tall') squareLamp(side * L.rx, L.ry, faceZ(side * L.rx, L.ry, true), L.rr, L.rr * 2.4, red, 1);
      else if (L.rear === 'round') roundLamp(side * L.rx, L.ry, faceZ(side * L.rx, L.ry, true), L.rr, red, 1);
      // Mirror on a short stalk at the front of the side window.
      const mz = shape.cabin[0][0] + .2, my = BELT_Y + .06;
      line([[side * (BELT_W - .02), BELT_Y + .01, mz + .03], [side * (BELT_W + .07), my, mz + .04]], .012, trim);
      const mirror = mesh(new T.SphereGeometry(1, 14, 8), paint);
      mirror.position.set(side * (BELT_W + .11), my, mz + .03);
      mirror.scale.set(.085, .05, .055);
      // A single-seater's mirrors sit right beside the driver's eyes, so they are much smaller.
      if (SINGLE) mirror.scale.multiplyScalar(.5);
      // Door shut lines and a handle (open-frame cars have none).
      if (EXPOSED) continue;
      const door = [cabin(.06, side)[2] + .04, cabin(.52, side)[2] + .04];
      for (const z of door) {
        const [w, h] = sec(z), low = opening(z);
        line(Array.from({ length: 6 }, (_, i) => {
          const f = mix(.06, .9, i / 5), y = mix(h, low, f);
          return [side * (w - .091 * f * f + .025 * Math.sin(f * Math.PI) + .004), y, z];
        }), .004, seal);
      }
      const hz = door[1] - .18, [hw, hh] = sec(hz);
      box(side * (hw + .012), hh - .1, hz, .02, .025, .12, chrome);
    }
    if (L.rear === 'bar') {
      line(across(L.rx, L.ry, true, .012), L.rr * 1.6, trim);
      // The lit strip sits proud of its dark surround so it shows from behind.
      line(across(L.rx, L.ry + .005, true, .016 + L.rr * 1.6), L.rr, red);
    }
    // Grille, with a chrome surround on the classic cars.
    const G = detail.grille;
    if (G) {
      const gz = faceZ(0, G.y, false) - .006;
      const grilleBox = box(0, G.y, gz, G.w * 2, G.h * 2, .03, grille);
      grilleBox.scale.z = 1;
      if (G.chrome) line([[-G.w, G.y - G.h, gz - .02], [-G.w, G.y + G.h, gz - .02], [G.w, G.y + G.h, gz - .02], [G.w, G.y - G.h, gz - .02], [-G.w, G.y - G.h, gz - .02]], .014, chrome);
    }
    // Bumpers.
    const B = detail.bumper;
    if (B) {
      const mat = B.kind === 'chrome' ? chrome : blackAluminum;
      for (const rear of [false, true]) {
        const y = rear ? B.ry : B.fy, half = sec(rear ? TAIL : NOSE)[0] * 1.02;
        line(across(half, y, rear, B.r * .6, 15), B.r, mat);
      }
    }
    // Number plate.
    const py = detail.plateY ?? SILL + .25;
    if (detail.plateY !== false) box(0, py, faceZ(0, py, true) + .014, .32, .15, .02, blackAluminum);
    // Hood scoop.
    if (detail.scoop) {
      const { z, w, h, len } = detail.scoop, top = point(z, 0)[1];
      box(0, top + h / 2 - .01, z, w * 2, h, len, paint);
      box(0, top + h * .55, z - len / 2 - .004, w * 1.7, h * .6, .012, seal);
    }
    // Racing stripes over the hood, roof and trunk.
    if (detail.stripes) {
      const stripe = matte(detail.stripes, .38, .12);
      const cabinStart = shape.cabin[0][0], cabinEnd = shape.cabin.at(-1)[0];
      for (const s of [-1, 1]) {
        for (const [a, b] of [[NOSE + .04, cabinStart], [cabinEnd, TOP_END - .04]]) {
          if (b - a < .1) continue;
          mesh(sheet(30, 2, (t, k) => { const p = point(mix(a, b, t), s * mix(.07, .19, k)); p[1] += .007; return p; }), stripe);
        }
        mesh(sheet(14, 2, (t, k) => { const p = cabin(mix(.37, .66, t), s * mix(.1, .27, k)); p[1] += .007; return p; }), stripe);
      }
    }
    // 1950s tail fins, each with a round tail lamp in its tip.
    if (detail.fins) {
      const { start, rise } = detail.fins, end = TAIL - .02;
      const finTop = t => smooth(t) ** 1.2 * rise;
      for (const side of [-1, 1]) {
        mesh(sheet(18, 2, (t, k) => {
          const z = mix(start, end, t), [w, h] = sec(z);
          return [side * (w - .08), mix(h - .03, h + finTop(t), k), z];
        }), paint);
        line(Array.from({ length: 13 }, (_, i) => {
          const t = i / 12, z = mix(start, end, t), [w, h] = sec(z);
          return [side * (w - .08), h + finTop(t), z];
        }), .011, chrome);
        const [w, h] = sec(end);
        roundLamp(side * (w - .08), h + rise * .62, end + .01, .065, red, 1);
      }
    }
    // An open pickup bed: floor, inner walls, the cab-side wall and the inside of the tailgate.
    if (BED) {
      const back = TAIL - .07, inset = z => sec(z)[0] - .07;
      box(0, BED.floor, (BED.start + back) / 2, inset(0) * 2, .04, back - BED.start, bedLiner);
      for (const side of [-1, 1]) {
        mesh(sheet(20, 2, (t, k) => { const z = mix(BED.start, back, t), [, h] = sec(z); return [side * inset(z), mix(h, BED.floor, k), z]; }), bedLiner);
        mesh(sheet(20, 2, (t, k) => { const z = mix(BED.start, back, t), w = sec(z)[0]; return point(z, side * mix(inset(z) / w, 1, k)); }), paint);
      }
      mesh(sheet(16, 2, (t, k) => { const x = mix(-inset(BED.start), inset(BED.start), t); return [x, mix(point(BED.start, x / sec(BED.start)[0])[1], BED.floor, k), BED.start]; }), bedLiner);
      mesh(sheet(16, 2, (t, k) => { const x = mix(-inset(back), inset(back), t); return [x, mix(point(back, x / sec(back)[0])[1], BED.floor, k), back]; }), bedLiner);
      mesh(sheet(3, 16, (t, k) => point(mix(back, TAIL, t), mix(-1, 1, k))), paint);
    }
    // A rally lamp pod: a bar of round spot lamps in front of the grille.
    if (detail.lightbar) {
      const { y, z, span, count, r } = detail.lightbar;
      box(0, y, z + .06, span * 2 + r * 2, .05, .05, blackAluminum);
      for (let i = 0; i < count; i++) {
        const x = mix(-span, span, i / (count - 1));
        const can = mesh(new T.CylinderGeometry(r * 1.08, r * .9, .1, 16), blackAluminum);
        can.rotation.x = Math.PI / 2;
        can.position.set(x, y, z + .02);
        roundLamp(x, y, z - .03, r, head, -1);
      }
      for (const x of [-span * .6, span * .6]) line([[x, y, z + .06], [x, y - .06, faceZ(x, y - .06, false) - .01]], .012, blackAluminum);
    }
    // Mud flaps behind every wheel.
    if (detail.mudflaps) {
      for (const z of AXLE_Z) for (const side of [-1, 1]) box(side * HALF_TRACK, .21, z + TIRE_RADIUS + .1, .28, .26, .014, seal);
    }
    // A carbon diffuser with fins under the tail.
    if (detail.diffuser) {
      box(0, SILL + .05, TAIL - .3, sec(TAIL)[0] * 1.5, .06, .6, carbon);
      for (let j = -3; j <= 3; j++) box(j * .22, SILL + .12, TAIL - .2, .014, .13, .4, carbon);
    }
    // A single-seater's front wing: two stacked planes between end plates, ahead of the front wheels.
    if (detail.frontWing) {
      const { z, y, span, chord } = detail.frontWing;
      box(0, y, z, span * 2, .024, chord, carbon);
      const flap = box(0, y + .07, z + chord * .32, span * 1.86, .018, chord * .5, carbon);
      flap.rotation.x = -.22;
      for (const side of [-1, 1]) box(side * span, y + .06, z + .02, .02, .15, chord + .06, carbon);
    }
    // A single-seater's air intake above the driver's head, with a roll hoop inside it.
    if (detail.airbox) {
      const { z, y } = detail.airbox;
      const pod = mesh(new T.SphereGeometry(1, 18, 10), paint);
      pod.position.set(0, y, z + .2);
      pod.scale.set(.15, .17, .48);
      const mouth = mesh(new T.CylinderGeometry(.075, .075, .03, 16), trim);
      mouth.rotation.x = Math.PI / 2;
      mouth.position.set(0, y + .06, z - .26);
      line(Array.from({ length: 9 }, (_, i) => { const a = Math.PI * i / 8; return [Math.cos(a) * .16, y - .14 + Math.sin(a) * .2, z - .2]; }), .018, alloy);
    }
    // A buggy's tube frame: roof rails, cross bars, four pillars and a brace.
    if (detail.cage) {
      const { front, back, y } = detail.cage, w = BELT_W - .06;
      const tube = pts => line(pts, .026, alloy);
      for (const side of [-1, 1]) {
        tube([[side * w, y, front], [side * w, y, back]]);
        tube([[side * w, y, front], [side * (BELT_W - .02), BELT_Y + .02, front - .42]]);
        tube([[side * w, y, back], [side * (BELT_W - .02), BELT_Y + .02, back + .3]]);
      }
      for (const z of [front, back]) tube([[-w, y, z], [w, y, z]]);
      tube([[-w, y, back], [w, BELT_Y + .1, back + .18]]);
    }
    // Black slats over a fastback's rear window.
    if (detail.louvres && !OPEN) {
      for (let i = 0; i < 7; i++) {
        const t = .67 + i * .045;
        line(Array.from({ length: 11 }, (_, j) => { const p = cabin(t, mix(-.9, .9, j / 10)); p[1] += .014; return p; }), .013, trim);
      }
    }
    // Roof rails with feet at each end.
    if (detail.roofRails && !OPEN) {
      for (const side of [-1, 1]) {
        const rail = Array.from({ length: 9 }, (_, i) => { const p = cabin(mix(.4, .64, i / 8), side * .8); p[1] += .06; return p; });
        line(rail, .018, blackAluminum);
        for (const p of [rail[0], rail.at(-1)]) box(p[0], p[1] - .03, p[2], .04, .06, .08, blackAluminum);
      }
    }
    // A spare wheel on the tailgate.
    if (detail.spare) {
      const { y, r } = detail.spare, z = faceZ(0, y, true);
      const tire = mesh(new T.TorusGeometry(r * .72, r * .3, 10, 28), rubber);
      tire.position.set(0, y, z + r * .32);
      const hubCover = mesh(new T.CylinderGeometry(r * .5, r * .5, r * .5, 22), rimPaint);
      hubCover.rotation.x = Math.PI / 2;
      hubCover.position.set(0, y, z + r * .3);
      box(0, y, z + .03, .18, .18, .06, blackAluminum);
    }
    // Recessed side intakes ahead of the rear wheels.
    if (detail.sideIntake) {
      const [a, b] = detail.sideIntake;
      for (const side of [-1, 1]) mesh(sheet(24, 8, (t, f) => {
        const z = mix(a, b, t), [w, h] = sec(z);
        const y = h - .12 - Math.sin(t * Math.PI) ** .6 * (.04 + f * .16) + t * .08;
        const k = clamp((h - y) / (h - opening(z)), 0, 1);
        return [side * (w - .091 * k * k + .025 * Math.sin(k * Math.PI) + .009), y, z];
      }), carbon);
    }
  }

  const opaque = shells.filter(m => !m.material.transparent);
  const merged = mergeMeshes(opaque);
  body.add(...merged, ...shells.filter(m => m.material.transparent), spoiler, mount);
  const panels = merged.filter(m => m.material === paint);
  if(cabinSkin) {
    body.add(cabinSkin,exteriorDash);
    panels.push(cabinSkin);
  }
  const wheels = [];
  if (!cache.tire) {
    const profile = [[.245,-.148],[.282,-.145],[.322,-.133],[.351,-.097],[.359,-.072],
      [MODEL_TIRE,.075],[.353,.105],[.329,.134],[.289,.148],[.245,.149],[.245,-.148]];
    cache.tire = new T.LatheGeometry(profile.map(([x,y]) => new T.Vector2(x,y)),40).rotateZ(-Math.PI/2);
    cache.disc = new T.CylinderGeometry(.217,.217,.027,32).rotateZ(-Math.PI/2);
    cache.rim = new T.TorusGeometry(.239,.012,7,36).rotateY(Math.PI/2);
    cache.hub = new T.CylinderGeometry(.075,.075,.081,16).rotateZ(-Math.PI/2);
    const profileShape=new T.Shape();
    profileShape.moveTo(.062,-.017);
    profileShape.quadraticCurveTo(.093,-.024,.123,-.015);
    profileShape.quadraticCurveTo(.192,.009,.228,.009);
    profileShape.lineTo(.234,.027);
    profileShape.quadraticCurveTo(.192,.039,.146,.017);
    profileShape.quadraticCurveTo(.103,.004,.066,.015);
    profileShape.closePath();
    cache.spoke=new T.ExtrudeGeometry(profileShape,{
      depth:.016,bevelEnabled:true,bevelSize:.0036,bevelThickness:.0023,bevelSegments:1,curveSegments:4,
    }).applyMatrix4(new T.Matrix4().makeBasis(new T.Vector3(0,1,0),new T.Vector3(0,0,1),new T.Vector3(1,0,0)));
    cache.lip=new T.TorusGeometry(.22,.0061,7,36).rotateY(Math.PI/2);
    cache.link = new T.CylinderGeometry(.013,.017,1,7);
    cache.axle = new T.CylinderGeometry(.026,.026,1,9);
  }
  for (const z of AXLE_Z) {
    for (const side of [-1,1]) {
      const turn = new T.Group(), roll = new T.Group();
      turn.position.set(side*HALF_TRACK,TIRE_RADIUS,z);
      root.add(turn);
      turn.add(roll);
      roll.scale.set(TIRE_RADIUS / MODEL_TIRE * TIRE_WIDTH, TIRE_RADIUS / MODEL_TIRE, TIRE_RADIUS / MODEL_TIRE);
      const parts = [new T.Mesh(cache.tire,rubber)];
      const disc = new T.Mesh(cache.disc, brakeDisc), rim = new T.Mesh(cache.rim, RIMS === 'sport' || RIMS === 'five' ? alloy : RIMS === 'whitewall' ? chrome : rimPaint), hub = new T.Mesh(cache.hub, RIMS === 'steel' ? chrome : alloy);
      disc.position.x = side*.108;
      rim.position.x = side*.151;
      hub.position.x = side*.13;
      parts.push(disc,rim,hub);
      if (RIMS === 'sport' || RIMS === 'five') {
        const lip=new T.Mesh(cache.lip,RIMS === 'five' ? chrome : blackAluminum);
        lip.position.x=side*.139;
        parts.push(lip);
      }
      if (RIMS === 'five') {
        // Five broad spokes, like a classic mag wheel.
        for (let i = 0; i < 5; i++) {
          const a = i * Math.PI * 2 / 5;
          const spoke = new T.Mesh(new T.BoxGeometry(.03, .17, .07).translate(0, .13, 0), alloy);
          spoke.position.x = side * .14;
          spoke.rotation.x = a;
          parts.push(spoke);
          const bolt = new T.Mesh(new T.SphereGeometry(.012, 5, 3), groove);
          bolt.position.set(side*.15, Math.cos(a + .63)*.06, Math.sin(a + .63)*.06);
          parts.push(bolt);
        }
      } else if (RIMS === 'steel') {
        // A pressed steel wheel: a painted dish with round holes and a chrome centre cap.
        const dish = new T.Mesh(new T.CylinderGeometry(.232, .232, .02, 28).rotateZ(-Math.PI/2), rimPaint);
        dish.position.x = side * .128;
        parts.push(dish);
        for (let i = 0; i < 6; i++) {
          const a = i * Math.PI / 3;
          const hole = new T.Mesh(new T.CylinderGeometry(.036, .036, .024, 10).rotateZ(-Math.PI/2), groove);
          hole.position.set(side * .131, Math.cos(a) * .155, Math.sin(a) * .155);
          parts.push(hole);
        }
      } else if (RIMS === 'whitewall') {
        // A chrome hubcap and a white band on the tire wall.
        const cap = new T.Mesh(new T.SphereGeometry(.2, 20, 8, 0, Math.PI * 2, 0, Math.PI / 2).rotateZ(-Math.PI/2), chrome);
        cap.position.x = side * .118;
        cap.scale.x = side * .28;
        const band = new T.Mesh(new T.TorusGeometry(.292, .034, 6, 36).rotateY(Math.PI/2), whitewall);
        band.position.x = side * .146;
        band.scale.x = .25;
        parts.push(cap, band);
      }
      for (let i = 0; RIMS === 'sport' && i < 12; i++) {
        const a = i * Math.PI/6;
        const spoke = new T.Mesh(cache.spoke, i%2 ? blackAluminum : alloy);
        spoke.position.x=side*.134;
        spoke.scale.x=side;
        spoke.rotation.x=a;
        parts.push(spoke);
        const bolt = new T.Mesh(new T.SphereGeometry(.010,5,3), groove);
        bolt.position.set(side*.123,Math.cos(a)*.19,Math.sin(a)*.19);
        parts.push(bolt);
      }
      for (let i = 0; i < 32; i++) {
        const a = i * Math.PI/16;
        const tread = new T.Mesh(detail.knobby ? new T.BoxGeometry(.2,.022,.05) : new T.BoxGeometry(.186,.004,.013), detail.knobby ? rubber : groove);
        tread.position.set(0,Math.cos(a)*.361,Math.sin(a)*.361);
        tread.rotation.x = a;
        tread.rotateY(i%2 ? .30 : -.30);
        parts.push(tread);
      }
      for (const part of parts) part.castShadow = shadowCaster;
      roll.add(...mergeMeshes(parts));
      const pad = new T.Mesh(new T.BoxGeometry(.062,.125,.093),caliper);
      pad.position.set(side*.075,.103,z<0?.147:-.145);
      pad.rotation.x = z<0?.7:-.7;
      turn.add(pad);
      const links = [
        {arm:new T.Mesh(cache.link,alloy),inner:new T.Vector3(side*.51,.255,z+.14),outer:new T.Vector3(-side*.085,-.085,0)},
        {arm:new T.Mesh(cache.axle,blackAluminum),inner:new T.Vector3(side*.42,.277,z-.045),outer:new T.Vector3(-side*.104,-.012,.012)},
      ];
      for(const {arm} of links)root.add(arm);
      wheels.push({turn,roll,links,front:z<0});
    }
  }
  return { root, body, wheels, red, head, exhausts, setReflection, paint, panels, frontGlass, rearGlass, spoiler, steeringWheel,
    cabinSkin, exteriorDash, recipe, spoilerCenter };
}

// Frees a car's GPU memory when it is swapped out. The shared wheel geometry in the cache stays.
export function disposeCar(model) {
  const shared = new Set(Object.values(cache)), materials = new Set();
  model.root.traverse(object => {
    if (object.isInstancedMesh) object.dispose();
    if (object.geometry && !shared.has(object.geometry)) object.geometry.dispose();
    if (object.material) for (const m of [object.material].flat()) materials.add(m);
  });
  for (const m of materials) { m.map?.dispose(); m.emissiveMap?.dispose(); m.dispose(); }
}
