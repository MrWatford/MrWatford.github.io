// Car recipes. Every car in the game is one recipe: its measurements, body shape, cockpit layout,
// gearing and how it drives compared with the Vanta GT. The builders in car.mjs, the wheel contact
// in ground-contact.mjs and the simulation in driving.mjs all read the recipe, so a new car is a new
// entry here rather than new code. All cars are original designs; none copies a real model or brand.

// Road speed (m/s) at the limiter in each gear, first to seventh. Index 0 is unused.
export const VANTA_GEARS = Object.freeze([0, 13, 22, 32, 43, 55, 69, 96]);

export const VANTA_GT = deepFreeze({
  id: 'vanta-gt',
  name: 'Vanta GT',
  group: 'Supercar',
  blurb: 'A low, mid-engined wedge with a carbon wing. Quick, planted and easy to read at speed.',
  paints: [0xc91425, 0x278aab, 0xc4953c, 0x303c5a],
  // Wheel and footprint measurements, in metres. axleZ is front then rear; negative is the nose.
  size: { tireRadius: .361, halfTrack: .914, axleZ: [-1.42, 1.37], halfLength: 2.2, halfWidth: 1.015 },
  body: {
    // Half-width, shoulder height and centreline height at points along the body, nose to tail.
    stations: [
      [-2.34,.69,.39,.42],[-2.23,.88,.46,.49],[-2.00,.98,.57,.52],[-1.58,1.04,.66,.58],
      [-1.25,1.05,.68,.61],[-.91,1.00,.61,.64],[-.5,.96,.57,.67],[0,.94,.56,.68],
      [.48,1.01,.62,.71],[.87,1.08,.72,.74],[1.29,1.11,.76,.74],[1.65,1.10,.74,.71],
      [1.99,1.06,.68,.68],[2.26,1.00,.63,.64],[2.35,.91,.54,.59],
    ],
    // The glasshouse: position along the car, half-width, roof height and how far the roof falls to the sides.
    cabin: [
      [-.97,.694,.673,.079],[-.67,.647,.873,.12],[-.39,.554,1.082,.148],
      [-.08,.51,1.162,.159],[.27,.509,1.163,.159],[.64,.529,1.082,.155],
      [1.03,.59,.925,.131],[1.48,.663,.742,.082],
    ],
    // The Vanta GT keeps its own hand-built detail set; the other cars use the detail kit in car.mjs.
    style: 'vanta',
    wing: true,
    exhaustX: [-.325, .325],
  },
  cockpit: {
    eye: [-.31, .985, .06],
    hood: [0, .97, -.92],
    steering: [-.308, .807, -.53],
    screen: [-.313, .842, -.5735],
  },
  // How it drives, as multipliers on the chosen handling preset. The Vanta GT is the reference, so all are 1.
  drive: { accel: 1, top: 1, grip: 1, brake: 1, steer: 1, drift: 1, gears: VANTA_GEARS },
});

// The glasshouse as eight sections: the windscreen base and middle, its top (twice, so the roof starts there),
// the roof's end (twice), then the middle and base of the rear window. The car builder glazes the first
// part, paints the middle as the roof and glazes the last part, so the sections must follow this order.
function cabinShape({ front, screenTop, roofEnd, back, baseY, roofY, baseW, roofW, fall = .08 }) {
  return [
    [front, baseW, baseY, fall * .5],
    [(front + screenTop) / 2, (baseW + roofW) / 2, baseY + (roofY - baseY) * .6, fall * .8],
    [screenTop, roofW, roofY - .01, fall],
    [screenTop + .05, roofW, roofY, fall],
    [roofEnd - .05, roofW, roofY, fall],
    [roofEnd, roofW, roofY - .01, fall],
    [(roofEnd + back) / 2, (baseW + roofW) / 2, baseY + (roofY - baseY) * .5, fall * .8],
    [back, baseW, baseY, fall * .5],
  ];
}

// The driver's seat, wheel and instrument screen are the Vanta GT's, moved by one offset so they stay together.
function cockpitAt([dx, dy, dz], hood) {
  const move = ([x, y, z]) => [+(x + dx).toFixed(4), +(y + dy).toFixed(4), +(z + dz).toFixed(4)];
  return { eye: move(VANTA_GT.cockpit.eye), hood, steering: move(VANTA_GT.cockpit.steering), screen: move(VANTA_GT.cockpit.screen) };
}

// First through third can be tuned separately to give a car shorter or longer launch gears.
const gearsTimes = (high, low=high) => VANTA_GEARS.map((v,i) => Math.round(v * (i<=3?low:high)));

export const ARCLIGHT_X = deepFreeze({
  id: 'arclight-x',
  name: 'Arclight X',
  group: 'Supercar',
  blurb: 'A long, low track monster with a towering rear wing. Huge grip and braking, slower to rotate.',
  paints: [0xe8661a, 0xe6e7e2, 0x5a2d91, 0x7fbf2e],
  size: { tireRadius: .365, halfTrack: .92, axleZ: [-1.5, 1.45], halfLength: 2.32, halfWidth: 1.1 },
  body: {
    stations: [
      [-2.45,.72,.33,.36],[-2.34,.9,.42,.43],[-2.05,1.02,.6,.48],[-1.6,1.08,.77,.53],
      [-1.2,1.08,.76,.57],[-.8,1.02,.62,.62],[-.3,.98,.56,.65],[.2,.99,.58,.66],
      [.7,1.06,.7,.69],[1.15,1.12,.79,.71],[1.6,1.13,.8,.7],[2.0,1.1,.72,.67],
      [2.32,1.04,.64,.63],[2.48,.94,.55,.58],
    ],
    cabin: cabinShape({ front: -1.0, screenTop: -.3, roofEnd: .42, back: 1.45, baseY: .62, roofY: 1.1, baseW: .64, roofW: .5, fall: .15 }),
    sill: .13,
    belt: [.66, .63],
    wing: { y: 1.3, z: 2.12, span: 1.02, chord: .44 },
    exhaustX: [0],
    exhaustY: .5,
    details: {
      lamps: { front: 'slim', fx: .62, fy: .5, fr: .05, rear: 'bar', rx: .95, ry: .6, rr: .018 },
      grille: { w: .62, h: .07, y: .26 },
      diffuser: true,
      rims: 'sport',
      plateY: .42,
    },
  },
  cockpit: cockpitAt([0, -.03, -.03], [0, .93, -.95]),
  drive: { accel: 1.055, top: 1.05, grip: 1.16, brake: 1.12, steer: .94, drift: .82, gears: gearsTimes(1.05,1.02) },
});

export const GRIZZLINE_69 = deepFreeze({
  id: 'grizzline-69',
  name: "Grizzline '69",
  group: 'Muscle car',
  blurb: 'A long-hooded 1960s-style coupe with a big V8 feel. Brutal launches, loose tail, heavy brakes.',
  paints: [0x1f4e9c, 0xb3121b, 0xf0b81c, 0x1d6b3a],
  size: { tireRadius: .35, halfTrack: .84, axleZ: [-1.45, 1.38], halfLength: 2.38, halfWidth: .98 },
  body: {
    stations: [
      [-2.45,.86,.62,.62],[-2.38,.95,.72,.72],[-2.0,.97,.76,.77],[-1.4,.97,.78,.8],
      [-.8,.96,.78,.8],[-.2,.95,.77,.78],[.4,.95,.77,.78],[1.0,.96,.78,.79],
      [1.6,.97,.79,.8],[2.2,.96,.78,.78],[2.38,.93,.74,.74],[2.45,.86,.66,.66],
    ],
    cabin: cabinShape({ front: -.62, screenTop: -.15, roofEnd: .55, back: 1.6, baseY: .8, roofY: 1.3, baseW: .82, roofW: .7, fall: .1 }),
    sill: .22,
    belt: [.87, .82],
    wing: { lip: true },
    exhaustX: [-.55, .55],
    exhaustY: .26,
    details: {
      lamps: { front: 'twin', fx: .78, fy: .58, fr: .075, rear: 'square', rx: .62, ry: .6, rr: .07 },
      grille: { w: .55, h: .09, y: .58, chrome: true },
      bumper: { kind: 'chrome', fy: .38, ry: .4, r: .045 },
      scoop: { z: -1.35, w: .22, h: .07, len: .55 },
      stripes: 0xf1f1ec,
      rims: 'five',
      plateY: .48,
    },
  },
  cockpit: cockpitAt([0, .13, .3], [0, 1.03, -.75]),
  drive: { accel: 1.075, top: .955, grip: .88, brake: .86, steer: .87, drift: 1.3, gears: gearsTimes(.95,1.02) },
});

export const DUSTRUNNER = deepFreeze({
  id: 'dustrunner',
  name: 'Dustrunner',
  group: 'Rally and off-road',
  blurb: 'A boxy 1980s-style rally car with a lamp pod and mud flaps. Short, nimble and happy to slide.',
  paints: [0xf2f2ee, 0xd9a21b, 0x1b4f8f, 0xc0392b],
  size: { tireRadius: .34, halfTrack: .8, axleZ: [-1.25, 1.22], halfLength: 2.02, halfWidth: .94 },
  body: {
    stations: [
      [-2.06,.82,.6,.62],[-1.98,.9,.72,.74],[-1.6,.92,.8,.82],[-1.0,.92,.84,.86],
      [-.4,.92,.85,.87],[.4,.92,.85,.87],[1.2,.92,.84,.86],[1.8,.91,.82,.84],
      [1.97,.88,.76,.78],[2.04,.82,.66,.68],
    ],
    cabin: cabinShape({ front: -.66, screenTop: -.3, roofEnd: 1.3, back: 1.75, baseY: .87, roofY: 1.42, baseW: .82, roofW: .76, fall: .05 }),
    sill: .28,
    belt: [.86, .9],
    wing: false,
    exhaustX: [.5],
    exhaustY: .3,
    details: {
      lamps: { front: 'square', fx: .68, fy: .66, fr: .075, rear: 'square', rx: .7, ry: .66, rr: .07 },
      grille: { w: .42, h: .07, y: .66 },
      bumper: { kind: 'black', fy: .42, ry: .44, r: .05 },
      lightbar: { y: .6, z: -2.2, span: .5, count: 4, r: .085 },
      mudflaps: true,
      rims: 'steel',
      rimColor: 0xe9e9e4,
      plateY: .55,
    },
  },
  cockpit: cockpitAt([0, .24, .32], [0, 1.16, -.68]),
  drive: { accel: 1.005, top: .921, grip: 1.06, brake: 1.01, steer: 1.16, drift: 1.35, gears: gearsTimes(.91,.88) },
});

export const HAULDEN = deepFreeze({
  id: 'haulden',
  name: 'Haulden',
  group: 'Truck and SUV',
  blurb: 'A full-size pickup on tall tires. Heavy and slow to turn, but it shrugs off bumps and keeps going.',
  paints: [0x7a1e1e, 0x2f5d8a, 0xe6e6e0, 0x3b3f38],
  size: { tireRadius: .43, halfTrack: .86, axleZ: [-1.72, 1.62], halfLength: 2.66, halfWidth: 1.06 },
  body: {
    stations: [
      [-2.72,.9,.86,.9],[-2.62,1.0,1.02,1.06],[-2.3,1.03,1.09,1.13],[-1.6,1.04,1.1,1.15],
      [-.9,1.04,1.1,1.14],[-.2,1.04,1.1,1.12],[.6,1.04,1.1,1.1],[1.4,1.04,1.1,1.1],
      [2.3,1.04,1.1,1.1],[2.62,1.02,1.08,1.08],[2.74,.96,1.0,1.02],
    ],
    cabin: cabinShape({ front: -.9, screenTop: -.38, roofEnd: .5, back: .6, baseY: 1.14, roofY: 1.86, baseW: .94, roofW: .88, fall: .05 }),
    sill: .44,
    belt: [.96, 1.14],
    wing: false,
    exhaustX: [.62],
    exhaustY: .5,
    details: {
      lamps: { front: 'square', fx: .74, fy: .94, fr: .09, rear: 'tall', rx: .94, ry: .9, rr: .07 },
      grille: { w: .52, h: .17, y: .9, chrome: true },
      bumper: { kind: 'chrome', fy: .62, ry: .62, r: .06 },
      bed: { start: .7, floor: .66 },
      rims: 'steel',
      rimColor: 0x2b2e31,
      tireWidth: 1.18,
      knobby: true,
      plateY: .62,
    },
  },
  cockpit: cockpitAt([0, .46, .12], [0, 1.42, -.92]),
  drive: { accel: .966, top: .914, grip: .93, brake: .90, steer: .83, drift: 1.0, gears: gearsTimes(.92,.90) },
});

export const ATOMIC_58 = deepFreeze({
  id: 'atomic-58',
  name: "Atomic '58",
  group: 'Fun pick',
  blurb: 'A long 1950s-style cruiser with chrome, whitewalls and tail fins. Floaty and loves a lazy drift.',
  paints: [0x7fd1c7, 0xe07a8f, 0xf2e6c9, 0xb5122a],
  size: { tireRadius: .36, halfTrack: .86, axleZ: [-1.55, 1.5], halfLength: 2.6, halfWidth: 1.0 },
  body: {
    stations: [
      [-2.62,.86,.66,.66],[-2.5,.97,.8,.8],[-2.1,.99,.85,.84],[-1.5,1.0,.86,.84],
      [-.8,.99,.84,.83],[0,.98,.8,.8],[.8,.99,.8,.8],[1.6,1.0,.82,.8],
      [2.4,.98,.82,.8],[2.62,.94,.78,.77],[2.72,.86,.7,.7],
    ],
    cabin: cabinShape({ front: -.78, screenTop: -.45, roofEnd: .78, back: 1.25, baseY: .83, roofY: 1.38, baseW: .86, roofW: .78, fall: .06 }),
    sill: .24,
    belt: [.88, .86],
    wing: false,
    exhaustX: [-.45],
    exhaustY: .28,
    details: {
      lamps: { front: 'round', fx: .74, fy: .64, fr: .11, rear: 'fin' },
      grille: { w: .6, h: .11, y: .5, chrome: true },
      bumper: { kind: 'chrome', fy: .36, ry: .38, r: .065 },
      fins: { start: 1.05, rise: .26 },
      rims: 'whitewall',
      plateY: .5,
    },
  },
  cockpit: cockpitAt([0, .17, .2], [0, 1.1, -.85]),
  drive: { accel: .946, top: .938, grip: .84, brake: .81, steer: .85, drift: 1.25, gears: gearsTimes(.94,.97) },
});

export const NIGHTGLIDE_EV = deepFreeze({
  id: 'nightglide-ev',
  name: 'Nightglide EV',
  group: 'Supercar',
  blurb: 'A silent electric supercar with a smooth teardrop canopy. Instant launches, light on drama.',
  paints: [0x1c2b4a, 0xe9eef2, 0x16a39a, 0x2a2a2e],
  size: { tireRadius: .355, halfTrack: .9, axleZ: [-1.42, 1.4], halfLength: 2.24, halfWidth: 1.04 },
  body: {
    stations: [
      [-2.36,.7,.36,.4],[-2.25,.9,.45,.46],[-2.0,1.0,.58,.52],[-1.6,1.04,.75,.56],
      [-1.2,1.04,.73,.6],[-.8,.99,.61,.64],[-.3,.96,.57,.66],[.3,.98,.6,.67],
      [.8,1.03,.69,.68],[1.2,1.06,.75,.68],[1.62,1.05,.74,.66],[2.0,1.0,.66,.62],
      [2.28,.94,.6,.58],[2.38,.86,.52,.54],
    ],
    cabin: cabinShape({ front: -1.05, screenTop: -.2, roofEnd: .55, back: 1.72, baseY: .64, roofY: 1.13, baseW: .66, roofW: .5, fall: .14 }),
    sill: .14,
    belt: [.67, .64],
    wing: { lip: true },
    exhaustX: [-.32, .32],
    exhaustY: .46,
    exhaustHidden: true,
    details: {
      lamps: { front: 'slim', fx: .58, fy: .47, fr: .045, rear: 'bar', rx: .9, ry: .58, rr: .016 },
      diffuser: true,
      rims: 'sport',
      plateY: .4,
    },
  },
  cockpit: cockpitAt([0, -.02, -.06], [0, .94, -.96]),
  drive: { accel: 1.115, top: .947, grip: 1.06, brake: 1.04, steer: 1.0, drift: .9, gears: gearsTimes(.95,.98) },
});

export const THUNDERLINE = deepFreeze({
  id: 'thunderline',
  name: 'Thunderline',
  group: 'Muscle car',
  blurb: 'A long, low 1970s-style fastback with louvred rear glass. Smooth power and happy to slide wide.',
  paints: [0xd35400, 0x5b8c2a, 0x1a1a1a, 0x8e1b3a],
  size: { tireRadius: .35, halfTrack: .83, axleZ: [-1.5, 1.4], halfLength: 2.42, halfWidth: .99 },
  body: {
    stations: [
      [-2.5,.84,.58,.6],[-2.42,.94,.68,.7],[-2.0,.97,.73,.74],[-1.4,.97,.75,.77],
      [-.8,.96,.74,.76],[-.2,.95,.73,.74],[.4,.95,.73,.73],[1.0,.96,.74,.74],
      [1.6,.97,.76,.76],[2.2,.96,.76,.76],[2.42,.92,.72,.72],[2.5,.84,.64,.64],
    ],
    cabin: cabinShape({ front: -.7, screenTop: -.18, roofEnd: .3, back: 1.95, baseY: .76, roofY: 1.22, baseW: .8, roofW: .68, fall: .1 }),
    sill: .2,
    belt: [.86, .78],
    wing: { lip: true },
    exhaustX: [-.5, .5],
    exhaustY: .26,
    details: {
      lamps: { front: 'square', fx: .7, fy: .55, fr: .055, rear: 'bar', rx: .82, ry: .57, rr: .03 },
      grille: { w: .78, h: .08, y: .55 },
      bumper: { kind: 'chrome', fy: .36, ry: .4, r: .04 },
      scoop: { z: -1.5, w: .26, h: .06, len: .6 },
      louvres: true,
      rims: 'five',
      plateY: .47,
    },
  },
  cockpit: cockpitAt([0, .1, .26], [0, 1.0, -.8]),
  drive: { accel: 1.028, top: .987, grip: .91, brake: .88, steer: .89, drift: 1.2, gears: gearsTimes(.99,1.02) },
});

export const SWIFTLET = deepFreeze({
  id: 'swiftlet',
  name: 'Swiftlet',
  group: 'Sports car',
  blurb: 'A tiny open-top roadster with round lamps and roll hoops. Light, grippy and quick to change direction.',
  paints: [0xb71c1c, 0x0d47a1, 0xf5f5f0, 0x1f4d2f],
  size: { tireRadius: .31, halfTrack: .74, axleZ: [-1.18, 1.12], halfLength: 1.92, halfWidth: .88 },
  body: {
    stations: [
      [-1.95,.68,.42,.44],[-1.86,.8,.5,.5],[-1.5,.86,.62,.56],[-1.1,.88,.67,.6],
      [-.6,.84,.63,.62],[0,.82,.6,.62],[.6,.84,.62,.62],[1.1,.87,.68,.64],
      [1.5,.86,.65,.62],[1.85,.8,.56,.56],[1.95,.7,.48,.5],
    ],
    cabin: cabinShape({ front: -.62, screenTop: -.4, roofEnd: .4, back: .9, baseY: .63, roofY: 1.0, baseW: .72, roofW: .66, fall: .04 }),
    open: true,
    sill: .16,
    belt: [.74, .66],
    wing: false,
    exhaustX: [.35],
    exhaustY: .25,
    details: {
      lamps: { front: 'round', fx: .55, fy: .55, fr: .075, rear: 'round', rx: .55, ry: .55, rr: .06 },
      grille: { w: .2, h: .05, y: .36, chrome: true },
      rims: 'sport',
      plateY: .38,
    },
  },
  cockpit: cockpitAt([0, 0, .22], [0, .9, -.72]),
  drive: { accel: 1.015, top: .917, grip: 1.14, brake: 1.11, steer: 1.22, drift: 1.05, gears: gearsTimes(.92,.86) },
});

export const GRANITOR = deepFreeze({
  id: 'granitor',
  name: 'Granitor',
  group: 'Truck and SUV',
  blurb: 'A tall, square-shouldered SUV with roof rails and a spare wheel on the back. Sure-footed and steady.',
  paints: [0x4b5320, 0xc9c3b4, 0x24364f, 0x8a8f94],
  size: { tireRadius: .4, halfTrack: .84, axleZ: [-1.5, 1.48], halfLength: 2.4, halfWidth: 1.04 },
  body: {
    stations: [
      [-2.4,.9,.84,.88],[-2.3,.98,.98,1.02],[-1.9,1.01,1.04,1.08],[-1.3,1.02,1.06,1.1],
      [-.6,1.02,1.06,1.1],[0,1.02,1.06,1.08],[.8,1.02,1.06,1.07],[1.6,1.02,1.06,1.06],
      [2.2,1.0,1.04,1.04],[2.4,.94,.98,.98],
    ],
    cabin: cabinShape({ front: -1.05, screenTop: -.5, roofEnd: 2.0, back: 2.22, baseY: 1.08, roofY: 1.82, baseW: .94, roofW: .88, fall: .05 }),
    sill: .4,
    belt: [.97, 1.12],
    wing: false,
    exhaustX: [.55],
    exhaustY: .45,
    details: {
      lamps: { front: 'square', fx: .72, fy: .9, fr: .08, rear: 'tall', rx: .88, ry: .95, rr: .06 },
      grille: { w: .5, h: .12, y: .85 },
      bumper: { kind: 'black', fy: .58, ry: .6, r: .07 },
      roofRails: true,
      spare: { y: .95, r: .32 },
      rims: 'steel',
      rimColor: 0x3a3d40,
      tireWidth: 1.1,
      plateY: .62,
    },
  },
  cockpit: cockpitAt([0, .44, -.06], [0, 1.38, -1.02]),
  drive: { accel: .956, top: .925, grip: .98, brake: .94, steer: .87, drift: 1.05, gears: gearsTimes(.93,.88) },
});

export const BUBBLE = deepFreeze({
  id: 'bubble',
  name: 'Bubble',
  group: 'Fun pick',
  blurb: 'A tiny, round city car with big friendly lamps. Slow on the straights, but it turns on a coin.',
  paints: [0xffd23f, 0x7ec8e3, 0xff8fab, 0x9be564],
  size: { tireRadius: .27, halfTrack: .7, axleZ: [-1.0, 1.0], halfLength: 1.5, halfWidth: .84 },
  body: {
    stations: [
      [-1.5,.66,.5,.52],[-1.42,.76,.6,.62],[-1.2,.8,.7,.72],[-.8,.82,.76,.8],
      [0,.82,.78,.82],[.8,.82,.78,.82],[1.2,.8,.74,.78],[1.42,.76,.66,.7],[1.48,.68,.56,.6],
    ],
    cabin: cabinShape({ front: -1.0, screenTop: -.45, roofEnd: .85, back: 1.33, baseY: .8, roofY: 1.55, baseW: .76, roofW: .7, fall: .12 }),
    sill: .2,
    belt: [.78, .84],
    wing: false,
    exhaustX: [-.3],
    exhaustY: .22,
    details: {
      lamps: { front: 'round', fx: .5, fy: .66, fr: .1, rear: 'round', rx: .55, ry: .7, rr: .06 },
      grille: { w: .25, h: .04, y: .45 },
      bumper: { kind: 'black', fy: .32, ry: .34, r: .05 },
      rims: 'steel',
      rimColor: 0xf2f2ee,
      plateY: .48,
    },
  },
  cockpit: cockpitAt([0, .17, .02], [0, 1.12, -.9]),
  drive: { accel: 1.024, top: .875, grip: 1.05, brake: 1.05, steer: 1.25, drift: 1.1, gears: gearsTimes(.88,.86) },
});

export const SOLACE = deepFreeze({
  id: 'solace',
  name: 'Solace',
  group: 'Supercar',
  blurb: 'A long-nosed grand tourer built for fast, smooth miles. Strong at top speed and calm in long bends.',
  paints: [0x2e4a3f, 0xb8bcc2, 0x5c1a24, 0x0f1c2e],
  size: { tireRadius: .355, halfTrack: .88, axleZ: [-1.55, 1.42], halfLength: 2.36, halfWidth: 1.04 },
  body: {
    stations: [
      [-2.44,.76,.4,.42],[-2.34,.92,.5,.5],[-2.05,1.0,.66,.58],[-1.55,1.03,.77,.64],
      [-1.1,1.01,.74,.68],[-.6,.98,.7,.7],[0,.97,.7,.71],[.6,.99,.72,.72],
      [1.1,1.03,.77,.73],[1.5,1.04,.78,.72],[1.95,1.0,.72,.69],[2.25,.95,.66,.66],[2.38,.86,.58,.6],
    ],
    cabin: cabinShape({ front: -.75, screenTop: -.15, roofEnd: .55, back: 1.9, baseY: .71, roofY: 1.17, baseW: .7, roofW: .56, fall: .12 }),
    sill: .15,
    belt: [.71, .7],
    wing: { lip: true },
    exhaustX: [-.55, -.43, .43, .55],
    exhaustY: .3,
    details: {
      lamps: { front: 'slim', fx: .64, fy: .55, fr: .045, rear: 'slim', rx: .72, ry: .64, rr: .03 },
      grille: { w: .3, h: .06, y: .43 },
      diffuser: true,
      rims: 'five',
      rimColor: 0xb9bcc0,
      plateY: .44,
    },
  },
  cockpit: cockpitAt([0, .04, .2], [0, .98, -.86]),
  drive: { accel: .993, top: 1.052, grip: 1.02, brake: 1.02, steer: .93, drift: .95, gears: gearsTimes(1.05,.99) },
});

export const IRONSIDE = deepFreeze({
  id: 'ironside',
  name: 'Ironside',
  group: 'Muscle car',
  blurb: 'A modern muscle coupe with a wide black grille and twin stripes. Huge pull out of corners and a loose tail.',
  paints: [0x1d6fb8, 0xf0f0ec, 0xc9a227, 0x1f1f22],
  size: { tireRadius: .36, halfTrack: .86, axleZ: [-1.45, 1.42], halfLength: 2.36, halfWidth: 1.02 },
  body: {
    stations: [
      [-2.42,.86,.56,.58],[-2.34,.96,.66,.68],[-2.0,1.0,.76,.74],[-1.45,1.01,.79,.78],
      [-.9,1.0,.78,.79],[-.3,.99,.77,.78],[.4,.99,.77,.78],[1.0,1.0,.79,.8],
      [1.45,1.01,.8,.8],[2.0,1.0,.79,.79],[2.3,.96,.76,.76],[2.4,.88,.68,.68],
    ],
    cabin: cabinShape({ front: -.6, screenTop: -.08, roofEnd: .55, back: 1.6, baseY: .8, roofY: 1.28, baseW: .8, roofW: .64, fall: .1 }),
    sill: .19,
    belt: [.82, .82],
    wing: { lip: true },
    exhaustX: [-.56, .56],
    exhaustY: .28,
    details: {
      lamps: { front: 'square', fx: .72, fy: .68, fr: .05, rear: 'bar', rx: .84, ry: .7, rr: .028 },
      grille: { w: .6, h: .1, y: .52 },
      bumper: { kind: 'black', fy: .36, ry: .38, r: .045 },
      scoop: { z: -1.35, w: .3, h: .07, len: .55 },
      stripes: 0x161616,
      rims: 'sport',
      rimColor: 0x2b2d30,
      plateY: .5,
    },
  },
  cockpit: cockpitAt([0, .15, .33], [0, 1.1, -.72]),
  drive: { accel: 1.055, top: .987, grip: .94, brake: .93, steer: .88, drift: 1.25, gears: gearsTimes(.99,1.01) },
});

export const SPINDRIFT_TURBO = deepFreeze({
  id: 'spindrift-turbo',
  name: 'Spindrift Turbo',
  group: 'Sports car',
  blurb: 'A 1990s-style turbo coupe with a tall rear wing and four round tail lamps. Sharp, balanced and easy to drift.',
  paints: [0xe8e8e8, 0xd4a017, 0x1f5fa6, 0xb3141c],
  size: { tireRadius: .33, halfTrack: .8, axleZ: [-1.3, 1.3], halfLength: 2.14, halfWidth: .96 },
  body: {
    stations: [
      [-2.2,.78,.42,.44],[-2.1,.9,.52,.52],[-1.8,.95,.64,.58],[-1.3,.96,.7,.63],
      [-.8,.95,.68,.66],[-.2,.94,.66,.67],[.4,.94,.67,.67],[.9,.95,.7,.68],
      [1.3,.96,.72,.68],[1.8,.95,.7,.68],[2.1,.9,.66,.66],[2.2,.82,.58,.6],
    ],
    cabin: cabinShape({ front: -.75, screenTop: -.15, roofEnd: .55, back: 1.45, baseY: .67, roofY: 1.13, baseW: .74, roofW: .6, fall: .1 }),
    sill: .15,
    belt: [.76, .68],
    wing: { y: 1.1, z: 1.95, span: .92, chord: .34 },
    exhaustX: [.45],
    exhaustY: .3,
    details: {
      lamps: { front: 'twin', fx: .6, fy: .56, fr: .05, rear: 'round', rx: .66, ry: .62, rr: .055 },
      grille: { w: .4, h: .06, y: .4 },
      bumper: { kind: 'black', fy: .3, ry: .34, r: .04 },
      rims: 'five',
      rimColor: 0xd8d8d2,
      plateY: .46,
    },
  },
  cockpit: cockpitAt([0, .01, .2], [0, .96, -.85]),
  drive: { accel: 1.013, top: .957, grip: 1.07, brake: 1.04, steer: 1.1, drift: 1.18, gears: gearsTimes(.96,.93) },
});

export const GRAVELMARK = deepFreeze({
  id: 'gravelmark',
  name: 'Gravelmark',
  group: 'Rally and off-road',
  blurb: 'A rally wagon with roof rails, mud flaps and a lamp pod. Grips well on loose ground and loves a long slide.',
  paints: [0x1c4fa1, 0xf3f3ef, 0x2f7d32, 0xe0b100],
  size: { tireRadius: .35, halfTrack: .82, axleZ: [-1.4, 1.38], halfLength: 2.28, halfWidth: .98 },
  body: {
    stations: [
      [-2.32,.82,.6,.62],[-2.24,.92,.72,.74],[-1.9,.95,.8,.82],[-1.4,.96,.84,.86],
      [-.8,.96,.85,.87],[0,.96,.85,.87],[.8,.96,.85,.87],[1.4,.96,.85,.86],
      [1.9,.95,.83,.84],[2.2,.92,.78,.8],[2.3,.86,.7,.72],
    ],
    cabin: cabinShape({ front: -.7, screenTop: -.25, roofEnd: 1.85, back: 2.12, baseY: .87, roofY: 1.42, baseW: .86, roofW: .8, fall: .05 }),
    sill: .27,
    belt: [.9, .88],
    wing: { lip: true },
    exhaustX: [.5],
    exhaustY: .3,
    details: {
      lamps: { front: 'square', fx: .68, fy: .68, fr: .07, rear: 'tall', rx: .84, ry: .78, rr: .05 },
      grille: { w: .42, h: .07, y: .66 },
      bumper: { kind: 'black', fy: .42, ry: .44, r: .05 },
      lightbar: { y: .62, z: -2.38, span: .45, count: 4, r: .075 },
      roofRails: true,
      mudflaps: true,
      rims: 'five',
      rimColor: 0xd9b23a,
      plateY: .56,
    },
  },
  cockpit: cockpitAt([0, .19, .26], [0, 1.14, -.8]),
  drive: { accel: 1.009, top: .938, grip: 1.055, brake: 1.0, steer: 1.06, drift: 1.3, gears: gearsTimes(.94,.91) },
});

export const DUNEBACK = deepFreeze({
  id: 'duneback',
  name: 'Duneback',
  group: 'Truck and SUV',
  blurb: 'A lifted desert-racing pickup on huge knobby tires with a roof light bar. Fast over rough ground and hard to upset.',
  paints: [0xe8e2d0, 0xd2691e, 0x222428, 0x3f6e9e],
  size: { tireRadius: .46, halfTrack: .88, axleZ: [-1.7, 1.6], halfLength: 2.62, halfWidth: 1.12 },
  body: {
    stations: [
      [-2.68,.92,.92,.96],[-2.58,1.04,1.06,1.1],[-2.2,1.12,1.14,1.18],[-1.7,1.14,1.16,1.2],
      [-1.2,1.1,1.12,1.18],[-.5,1.06,1.1,1.16],[.4,1.06,1.1,1.14],[1.1,1.1,1.12,1.14],
      [1.6,1.14,1.16,1.16],[2.2,1.12,1.14,1.14],[2.56,1.06,1.1,1.1],[2.68,.98,1.02,1.04],
    ],
    cabin: cabinShape({ front: -.85, screenTop: -.36, roofEnd: .5, back: .62, baseY: 1.2, roofY: 1.92, baseW: .96, roofW: .9, fall: .05 }),
    sill: .5,
    belt: [.98, 1.2],
    wing: false,
    exhaustX: [.62],
    exhaustY: .56,
    details: {
      lamps: { front: 'square', fx: .76, fy: .98, fr: .08, rear: 'tall', rx: .96, ry: .96, rr: .06 },
      grille: { w: .56, h: .16, y: .95 },
      bumper: { kind: 'black', fy: .66, ry: .66, r: .07 },
      bed: { start: .72, floor: .72 },
      lightbar: { y: 1.98, z: -.12, span: .6, count: 5, r: .06 },
      rims: 'steel',
      rimColor: 0x1e2022,
      tireWidth: 1.2,
      knobby: true,
      plateY: .66,
    },
  },
  cockpit: cockpitAt([0, .54, .1], [0, 1.48, -.95]),
  drive: { accel: .99, top: .925, grip: .96, brake: .91, steer: .86, drift: 1.15, gears: gearsTimes(.93,.91) },
});

export const FIZZ = deepFreeze({
  id: 'fizz',
  name: 'Fizz',
  group: 'Sports car',
  blurb: 'A short, bubbly hot hatch with twin round lamps. Light on its feet and quick through tight corners.',
  paints: [0xe53935, 0xf4f4f0, 0x00897b, 0xffb300],
  size: { tireRadius: .32, halfTrack: .78, axleZ: [-1.22, 1.2], halfLength: 1.96, halfWidth: .93 },
  body: {
    stations: [
      [-1.98,.8,.5,.54],[-1.9,.88,.6,.62],[-1.6,.92,.7,.7],[-1.22,.93,.74,.76],
      [-.8,.92,.73,.8],[-.3,.91,.73,.8],[.3,.91,.74,.8],[.8,.92,.75,.8],
      [1.2,.93,.76,.8],[1.6,.92,.76,.8],[1.88,.88,.74,.78],[1.96,.8,.66,.7],
    ],
    cabin: cabinShape({ front: -.55, screenTop: -.05, roofEnd: 1.5, back: 1.86, baseY: .8, roofY: 1.36, baseW: .82, roofW: .7, fall: .12 }),
    sill: .16,
    belt: [.84, .8],
    wing: { lip: true },
    exhaustX: [-.09, .09],
    exhaustY: .26,
    details: {
      lamps: { front: 'twin', fx: .66, fy: .62, fr: .055, rear: 'tall', rx: .78, ry: .74, rr: .045 },
      grille: { w: .42, h: .06, y: .44 },
      bumper: { kind: 'black', fy: .3, ry: .32, r: .045 },
      rims: 'sport',
      rimColor: 0x26292c,
      plateY: .52,
    },
  },
  cockpit: cockpitAt([0, .13, .4], [0, 1.08, -.7]),
  drive: { accel: 1.04, top: .909, grip: 1.10, brake: 1.06, steer: 1.18, drift: 1.1, gears: gearsTimes(.91,.89) },
});

export const SCRABBLER = deepFreeze({
  id: 'scrabbler',
  name: 'Scrabbler',
  group: 'Rally and off-road',
  blurb: 'An open dune buggy with a tube frame and its wheels out in the air. Bouncy, playful and always sideways.',
  paints: [0xff6f00, 0x76c442, 0x29b6f6, 0xf5f5f0],
  size: { tireRadius: .38, halfTrack: .95, axleZ: [-1.3, 1.25], halfLength: 1.96, halfWidth: 1.14 },
  body: {
    stations: [
      [-2.0,.55,.5,.55],[-1.9,.62,.58,.62],[-1.5,.66,.64,.7],[-1.0,.68,.62,.68],
      [-.5,.7,.6,.64],[0,.7,.6,.62],[.5,.7,.62,.64],[1.0,.68,.66,.7],
      [1.5,.64,.66,.7],[1.85,.58,.6,.64],[1.95,.5,.54,.58],
    ],
    cabin: cabinShape({ front: -.6, screenTop: -.4, roofEnd: .4, back: .9, baseY: .66, roofY: 1.0, baseW: .6, roofW: .55, fall: .02 }),
    open: true,
    exposed: true,
    sill: .3,
    belt: [.62, .66],
    wing: false,
    exhaustX: [.35],
    exhaustY: .5,
    details: {
      lamps: { front: 'round', fx: .38, fy: .6, fr: .07, rear: 'round', rx: .4, ry: .6, rr: .05 },
      cage: { front: -.3, back: .72, y: 1.55 },
      lightbar: { y: 1.62, z: -.36, span: .42, count: 4, r: .055 },
      rims: 'steel',
      rimColor: 0x2a2c2f,
      tireWidth: 1.15,
      knobby: true,
      plateY: .5,
    },
  },
  cockpit: cockpitAt([0, .02, .35], [0, .95, -.75]),
  drive: { accel: 1.03, top: .897, grip: 1.015, brake: .98, steer: 1.14, drift: 1.39, gears: gearsTimes(.90,.86) },
});

export const NEEDLEPOINT = deepFreeze({
  id: 'needlepoint',
  name: 'Needlepoint',
  group: 'Fun pick',
  blurb: 'A needle-nosed single-seat racer with its wheels out in the open and wings front and back. Glued to the road.',
  paints: [0xd50000, 0x0d47a1, 0xfafafa, 0x1b5e20],
  size: { tireRadius: .33, halfTrack: .84, axleZ: [-1.6, 1.3], halfLength: 2.42, halfWidth: 1.0 },
  body: {
    stations: [
      [-2.42,.2,.22,.3],[-2.2,.22,.25,.33],[-1.8,.26,.3,.38],[-1.3,.32,.36,.46],
      [-.8,.4,.44,.56],[-.4,.44,.48,.6],[0,.62,.42,.58],[.5,.62,.42,.56],
      [.9,.5,.4,.5],[1.3,.32,.36,.44],[1.6,.26,.32,.38],[1.72,.22,.3,.34],
    ],
    cabin: cabinShape({ front: -.65, screenTop: -.5, roofEnd: .2, back: .9, baseY: .58, roofY: .72, baseW: .34, roofW: .3, fall: .02 }),
    open: true,
    exposed: true,
    seats: 1,
    sill: .1,
    belt: [.4, .58],
    wing: { y: .95, z: 1.6, span: .72, chord: .32 },
    exhaustX: [0],
    exhaustY: .38,
    details: {
      lamps: { rear: 'square', rx: 0, ry: .26, rr: .035 },
      frontWing: { z: -2.3, y: .18, span: .95, chord: .32 },
      airbox: { z: .95, y: .95 },
      diffuser: true,
      rims: 'sport',
      rimColor: 0x1e1f22,
      plateY: false,
    },
  },
  cockpit: cockpitAt([.308, -.08, .3], [0, .7, -1.0]),
  drive: { accel: 1.075, top: .99, grip: 1.23, brake: 1.16, steer: 1.14, drift: .75, gears: gearsTimes(.99,.98) },
});

export const PARCEL_ROCKET = deepFreeze({
  id: 'parcel-rocket',
  name: 'Parcel Rocket',
  group: 'Fun pick',
  blurb: 'A delivery van with a racing engine, bold stripes and a roof wing. Tall and tippy, but surprisingly fast.',
  paints: [0xf5f5f0, 0x1565c0, 0xffca28, 0x6a1b9a],
  size: { tireRadius: .36, halfTrack: .86, axleZ: [-1.6, 1.55], halfLength: 2.45, halfWidth: 1.04 },
  body: {
    stations: [
      [-2.48,.86,.6,.66],[-2.4,.96,.72,.78],[-2.1,1.0,.86,.92],[-1.6,1.03,.94,1.0],
      [-1.0,1.04,.98,1.02],[0,1.04,.98,1.02],[1.0,1.04,.98,1.02],[1.6,1.04,.98,1.02],
      [2.2,1.03,.96,1.0],[2.4,1.0,.92,.96],[2.48,.94,.84,.88],
    ],
    cabin: cabinShape({ front: -1.3, screenTop: -.6, roofEnd: 2.2, back: 2.4, baseY: 1.0, roofY: 2.0, baseW: .98, roofW: .92, fall: .03 }),
    sill: .22,
    belt: [.99, 1.02],
    wing: { y: 2.14, z: 2.12, span: .85, chord: .3, base: 1.98 },
    panelVan: true,
    exhaustX: [-.4, .4],
    exhaustY: .34,
    details: {
      lamps: { front: 'square', fx: .74, fy: .78, fr: .07, rear: 'tall', rx: .9, ry: .85, rr: .06 },
      grille: { w: .5, h: .09, y: .62 },
      bumper: { kind: 'black', fy: .4, ry: .42, r: .06 },
      stripes: 0xff6d00,
      rims: 'sport',
      rimColor: 0x2b2e31,
      plateY: .55,
    },
  },
  cockpit: cockpitAt([0, .4, -.3], [0, 1.35, -1.25]),
  drive: { accel: 1.029, top: .961, grip: .92, brake: .91, steer: .89, drift: 1.1, gears: gearsTimes(.96,.94) },
});

export const CAR_RECIPES = Object.freeze(Object.fromEntries(
  [VANTA_GT, ARCLIGHT_X, GRIZZLINE_69, DUSTRUNNER, HAULDEN, ATOMIC_58,
    NIGHTGLIDE_EV, THUNDERLINE, SWIFTLET, GRANITOR, BUBBLE,
    SOLACE, IRONSIDE, SPINDRIFT_TURBO, GRAVELMARK, DUNEBACK,
    FIZZ, SCRABBLER, NEEDLEPOINT, PARCEL_ROCKET].map(recipe => [recipe.id, recipe])));
export const DEFAULT_CAR = VANTA_GT.id;
export const carIds = () => Object.keys(CAR_RECIPES);
export const recipeFor = id => CAR_RECIPES[id] ?? VANTA_GT;

// Limits that keep every car drivable and every model sensible. A recipe outside them is rejected by the tests.
export const DRIVE_LIMITS = Object.freeze({
  accel: [.6, 1.3], top: [.7, 1.15], grip: [.7, 1.3], brake: [.7, 1.3], steer: [.7, 1.3], drift: [.6, 1.5],
});

// Returns a list of problems; an empty list means the recipe can be built and raced.
export function checkRecipe(recipe) {
  const problems = [];
  const need = (ok, text) => { if (!ok) problems.push(text); };
  need(typeof recipe.id === 'string' && /^[a-z0-9-]+$/.test(recipe.id), 'id must be lower-case words joined by dashes');
  need(typeof recipe.name === 'string' && recipe.name.length > 1, 'a name is needed');
  need(Array.isArray(recipe.paints) && recipe.paints.length >= 4, 'at least four paint colours are needed');
  const { size, body, cockpit, drive } = recipe;
  need(size.tireRadius > .2 && size.tireRadius < .6, 'tire radius should be 0.2 to 0.6 m');
  need(size.halfTrack > .6 && size.halfTrack < 1.2, 'half track should be 0.6 to 1.2 m');
  need(size.axleZ[0] < 0 && size.axleZ[1] > 0, 'front axle ahead of centre, rear axle behind');
  need(size.halfLength > 1.4 && size.halfLength < 3.2, 'half length should be 1.4 to 3.2 m');
  need(size.halfWidth >= size.halfTrack && size.halfWidth < 1.3, 'body must cover the wheels and stay under 1.3 m half width');
  const z = body.stations.map(row => row[0]);
  need(z.every((v, i) => i === 0 || v > z[i - 1]), 'body stations must run nose to tail');
  need(z[0] < size.axleZ[0] - size.tireRadius && z.at(-1) > size.axleZ[1] + size.tireRadius, 'the body must reach past both wheels');
  need(body.stations.every(([, w, side, spine]) => w > .15 && side > .2 && spine >= side - .26), 'each station needs a width and heights');
  const c = body.cabin.map(row => row[0]);
  need(c.every((v, i) => i === 0 || v > c[i - 1]), 'cabin sections must run front to back');
  need(body.exhaustX.length >= 1, 'at least one exhaust');
  for (const key of ['eye', 'hood', 'steering', 'screen']) need(cockpit[key]?.length === 3, `cockpit ${key} needs x, y and z`);
  for (const [key, [lo, hi]] of Object.entries(DRIVE_LIMITS))
    need(drive[key] >= lo && drive[key] <= hi, `${key} should be between ${lo} and ${hi}`);
  const g = drive.gears;
  need(g.length === 8 && g.every((v, i) => i === 0 || v > g[i - 1]), 'seven gears, each faster than the last');
  return problems;
}

function deepFreeze(value) {
  if (value && typeof value === 'object') { for (const item of Object.values(value)) deepFreeze(item); Object.freeze(value); }
  return value;
}

// Ratings out of 10 for the car picker, from the drive multipliers: 1 at the bottom of each allowed range,
// 10 at the top.
export function carStats(recipe) {
  const { drive } = recipe, rate = (value, [lo, hi]) => Math.max(1, Math.min(10, Math.round(1 + 9 * (value - lo) / (hi - lo))));
  return {
    speed: rate(drive.top, DRIVE_LIMITS.top),
    acceleration: rate(drive.accel, DRIVE_LIMITS.accel),
    grip: rate(drive.grip, DRIVE_LIMITS.grip),
    steering: rate(drive.steer, DRIVE_LIMITS.steer),
    drift: rate(drive.drift, DRIVE_LIMITS.drift),
  };
}

// Pick rival cars for a race: never the player's car and never two the same. seed changes the pick from
// race to race; the same seed always gives the same field, so races can be replayed and tested.
export function pickRivals(playerId, seed = 0, count = 3) {
  const others = carIds().filter(id => id !== playerId);
  let state = (Math.imul(seed + 1, 2654435761) >>> 0) || 1;
  const next = () => (state = Math.imul(state ^ (state >>> 15), 2246822519) + 374761393 >>> 0) / 4294967296;
  for (let i = others.length - 1; i > 0; i--) {
    const j = Math.floor(next() * (i + 1));
    [others[i], others[j]] = [others[j], others[i]];
  }
  return others.slice(0, count);
}

// How much further back (metres) and higher the follow cameras sit for this car than for the Vanta GT, so a
// long or tall car is framed the same way. Zero for the Vanta GT.
const roofOf = recipe => Math.max(...recipe.body.cabin.map(row => row[2]));
export function cameraFit(recipe) {
  return {
    back: +Math.max(0, (recipe.size.halfLength - VANTA_GT.size.halfLength) * 1.1).toFixed(3),
    lift: +Math.max(0, (roofOf(recipe) - roofOf(VANTA_GT)) * .8).toFixed(3),
  };
}
