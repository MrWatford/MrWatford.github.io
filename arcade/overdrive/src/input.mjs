// Turns keyboard, touch, controller and tilt state into one driving input.
import { clamp } from './track.mjs';

// Analog shaping: remove the dead zone, rescale, then bend the curve.
// Sensitivity 1 is linear; below 1 softens the centre, above 1 sharpens it. Output stays within ±1.
export function shapeAxis(value, deadzone=.12, sensitivity=1) {
  const size=Math.abs(value);
  if(!Number.isFinite(value) || size<=deadzone)return 0;
  const scaled=Math.min(1,(size-deadzone)/(1-deadzone));
  return Math.sign(value)*scaled**(1/clamp(sensitivity,.5,1.5));
}

// Optional smoothing for digital steering keys. "instant" keeps the Phase 1 feel.
export function rampSteer(current, target, dt, mode='instant') {
  if(mode!=='smooth')return target;
  const returning=Math.sign(target)!==Math.sign(current) || Math.abs(target)<Math.abs(current);
  const step=dt*(returning?9:5.5);
  return current+clamp(target-current,-step,step);
}

// Landscape tilt steering from DeviceOrientation. The screen angle says which way is "right".
export function tiltSteer(beta, orientationAngle, sensitivity=1) {
  if(!Number.isFinite(beta))return 0;
  const angle=((orientationAngle%360)+360)%360;
  if(angle!==90 && angle!==270)return 0;
  const lean=angle===90?beta:-beta;
  const range=26/clamp(sensitivity,.5,1.5);
  return shapeAxis(clamp(lean/range,-1,1),.06,1);
}

// Standard-mapping controller layout (Xbox names; PlayStation equivalents in the settings screen).
export const PAD_LAYOUT = Object.freeze([
  ['Left stick','Steer'], ['RT / R2','Accelerate'], ['LT / L2','Brake and reverse'], ['A / Cross','Nitro'],
  ['X / Square','Handbrake and drift'], ['Y / Triangle','Switch camera'], ['B / Circle','Look back'],
  ['RB / R1','Shift up (manual)'], ['LB / L1','Shift down (manual)'],
  ['View / Share','Recover car'], ['Right stick click (R3)','Rewind (hold)'], ['Menu / Options','Pause'],
]);
const pressed = button => !!button && (button.pressed || button.value>.5);
const trigger = button => button ? clamp(Number(button.value)||0,0,1) : 0;

export function readPad(pad, deadzone=.12, sensitivity=1) {
  if(!pad || !pad.connected)return null;
  const b=pad.buttons??[], axes=pad.axes??[];
  const dpad=Number(pressed(b[15]))-Number(pressed(b[14]));
  return {
    steer:clamp(shapeAxis(axes[0]??0,deadzone,sensitivity)+dpad,-1,1),
    throttle:Math.max(trigger(b[7]),Number(pressed(b[12]))),
    brake:Math.max(trigger(b[6]),Number(pressed(b[13]))),
    nitro:pressed(b[0]), drift:pressed(b[2]), camera:pressed(b[3]), lookBack:pressed(b[1]),
    shiftUp:pressed(b[5]), shiftDown:pressed(b[4]),
    recover:pressed(b[8]), pause:pressed(b[9]), rewind:pressed(b[11]),
    active:Math.abs(axes[0]??0)>deadzone || b.some(pressed),
  };
}

// Combine the sources. Steering takes the strongest request; pedals take the largest value.
export function combine(...sources) {
  const result={throttle:0,brake:0,steer:0,drift:false,nitro:false,lookBack:false,rewind:false,shiftUp:false,shiftDown:false};
  for(const source of sources) {
    if(!source)continue;
    result.throttle=Math.max(result.throttle,source.throttle??0);
    result.brake=Math.max(result.brake,source.brake??0);
    if(Math.abs(source.steer??0)>Math.abs(result.steer))result.steer=source.steer;
    result.drift ||= !!source.drift;
    result.nitro ||= !!source.nitro;
    result.lookBack ||= !!source.lookBack;
    result.rewind ||= !!source.rewind;
    result.shiftUp ||= !!source.shiftUp;
    result.shiftDown ||= !!source.shiftDown;
  }
  result.steer=clamp(result.steer,-1,1);
  return result;
}

// Buttons that act once per press (camera, recover, pause, gear shifts) fire on the frame they go down.
export function edges(previous, current, names=['camera','recover','pause','shiftUp','shiftDown']) {
  const fired=[];
  for(const name of names)if(current?.[name] && !previous?.[name])fired.push(name);
  return fired;
}

// Manual gear requests. Each queued press becomes one simulation step with the request
// followed by at least one step without it, so the gearbox sees every press as a fresh one.
export function createShiftQueue(limit=3) {
  const queue=[];
  let requested=false;
  return {
    push(direction){ if(queue.length<limit)queue.push(direction); },
    clear(){ queue.length=0; requested=false; },
    get pending(){ return queue.length; },
    step(input){
      const step={...input,shiftUp:false,shiftDown:false};
      if(requested)requested=false;
      else if(queue.length){step[queue.shift()]=true;requested=true;}
      return step;
    },
  };
}
