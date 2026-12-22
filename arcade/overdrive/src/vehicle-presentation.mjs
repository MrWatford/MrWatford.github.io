import { IDLE, LIMITER, REDLINE } from './transmission.mjs';

const clamp = value => Math.max(0, Math.min(1,value));
export const revFraction = rpm => clamp(((rpm ?? IDLE)-IDLE)/(LIMITER-IDLE));
export const shiftPoint = revFraction(REDLINE);

// Relative harmonic amplitudes for the original synthesized exhaust and motor tones.
const voices = {
  v8: { harmonics:[.88,.38,.47,.14,.20,.08,.09,.04], idle:43, sweep:126, filter:580, rasp:.15, overtone:1.5 },
  v10:{ harmonics:[.38,.81,.31,.36,.16,.20,.07,.10], idle:52, sweep:172, filter:930, rasp:.09, overtone:2.5 },
  v12:{ harmonics:[.63,.36,.53,.24,.30,.08,.13,.06], idle:57, sweep:184, filter:1070, rasp:.07, overtone:3 },
  flat:{ harmonics:[.78,.24,.52,.17,.24,.12,.07,.08], idle:46, sweep:129, filter:780, rasp:.13, overtone:2 },
  four:{ harmonics:[.70,.48,.26,.24,.10,.15,.06,.07], idle:47, sweep:128, filter:800, rasp:.11, overtone:2 },
  truck:{ harmonics:[.93,.18,.39,.09,.21,.05,.13,.07], idle:36, sweep:96, filter:450, rasp:.21, overtone:1.5 },
  twin:{ harmonics:[.82,.22,.16,.36,.16,.11,.16,.11], idle:51, sweep:103, filter:960, rasp:.16, overtone:2 },
  formula:{ harmonics:[.32,.67,.39,.47,.17,.24,.11,.16], idle:66, sweep:228, filter:1370, rasp:.05, overtone:3 },
  electric:{ harmonics:[.95,.32,.12,.025], idle:85, sweep:510, filter:1120, rasp:0, overtone:2.17 },
};
for(const voice of Object.values(voices)) {
  Object.freeze(voice.harmonics);
  Object.freeze(voice);
}

const coal = 0x24292c, satin = 0x7f8b8e, alloy = 0xb3a798;
const presentation = (voice, tuning, turbo, layout, accent, trim, width, height) => Object.freeze({
  engine:Object.freeze({voice,...voices[voice],tuning,turbo}),
  dash:Object.freeze({layout,accent,trim,width,height}),
});

const cars = Object.freeze({
  'vanta-gt':       presentation('v8',      1.10,.54,'digital','#ff6f45',coal,.300,.105),
  'arclight-x':     presentation('v12',     1.07, 0,'digital','#9ceaff',satin,.322,.106),
  'grizzline-69':   presentation('v8',       .83, 0,'twin',   '#ffd2a0',alloy,.323,.130),
  'dustrunner':     presentation('four',     .95,.91,'rally',  '#fda85f',coal,.278,.116),
  'haulden':        presentation('truck',    .89,.33,'utility','#a5dbed',satin,.341,.116),
  'atomic-58':      presentation('v8',       .75, 0,'sweep',  '#f9dc9c',alloy,.351,.121),
  'nightglide-ev':  presentation('electric', 1.00, 0,'ev',     '#95fff0',coal,.336,.096),
  'thunderline':    presentation('v8',       .99, 0,'twin',   '#ffba8a',coal,.324,.127),
  'swiftlet':       presentation('flat',     1.16, 0,'twin',   '#c6f6ff',satin,.274,.115),
  'granitor':       presentation('truck',    .78,.55,'utility','#c6e4ff',coal,.343,.122),
  'bubble':         presentation('twin',     .90, 0,'single', '#e8f2cc',alloy,.222,.117),
  'solace':         presentation('v10',      .94, 0,'twin',   '#eee0ae',alloy,.323,.112),
  'ironside':       presentation('v8',      1.02,.26,'digital','#ff9c6b',satin,.342,.119),
  'spindrift-turbo':presentation('four',    1.14,1.0,'twin',   '#f5a46d',coal,.314,.126),
  'gravelmark':     presentation('flat',      .92,.82,'rally',  '#b5ffc3',satin,.305,.106),
  'duneback':       presentation('truck',    1.13,.69,'rally',  '#fff1bb',satin,.310,.113),
  'fizz':           presentation('four',     1.05,.58,'digital','#baffce',coal,.264,.107),
  'scrabbler':      presentation('twin',     1.22, 0,'rally',  '#ffdb75',coal,.218,.108),
  'needlepoint':    presentation('formula',  1.12, 0,'rally',  '#c0f1ff',coal,.216,.089),
  'parcel-rocket':  presentation('truck',    1.00,.41,'utility','#ffc77d',satin,.319,.124),
});

export const presentationFor = id => Object.hasOwn(cars,id) ? cars[id] : cars['vanta-gt'];

// Signed inverter load shared by the EV instrument and its motor voice.
export function electricLoad(speed, throttle=0, brake=0) {
  const moving = clamp(Math.abs(speed)/16);
  return clamp(throttle)-.66*moving*clamp(brake);
}

export function engineFrame(engine, car, pedal, time, cabin=false) {
  const {v=0,rpm,stage=0,brake=0,limiter} = car;
  const {voice,idle,sweep,filter,tuning,turbo,rasp,overtone} = engine;
  if(voice==='electric') {
    const speed = clamp(Math.abs(v)/105), load = electricLoad(v,pedal,brake);
    const base = idle+sweep*speed**.82;
    return {
      base, upper:base*overtone,
      cutoff:filter+1250*speed+(cabin?0:400),
      volume:.27*speed+.21*Math.abs(load),
      layer:.10+.14*speed+.19*Math.abs(load),
      air:0, airPitch:350, texture:0,
    };
  }

  const rev = revFraction(rpm);
  const cut = limiter ? .86+.14*Math.cos(time*2*Math.PI*23) : 1;
  const base = (idle+sweep*rev+stage*2.5)*tuning + (cut-1)*9;
  const spool = turbo*rev*rev*Math.max(pedal,stage*.16);
  return {
    base, upper:base*overtone,
    cutoff:(filter*.50+filter*rev+pedal*510)*(cabin?.70:1),
    volume:(.32+.22*rev+pedal*.41)*cut,
    layer:.13+.14*rev+.13*pedal,
    air:spool*.105, airPitch:390+rev*540+turbo*100,
    texture:rasp*(.16+rev*.30+pedal*.63)*cut,
  };
}
