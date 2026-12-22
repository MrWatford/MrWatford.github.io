import { clamp, courseGap, smooth } from './track.mjs';

export const SLIPSTREAM_DRAG = .24;
export const SLIPSTREAM_CUE = .16;

export function clearSlipstream(wake) {
  wake.leader=null;
  wake.exposure=0;
  wake.strength=0;
}

function canDraft(car) {
  return car.finished===null && !car.air && !car.crash && car.ghost<=0 && car.v>=18;
}

// Evaluate the wake against the same pre-step poses for the player and all rivals.
export function updateSlipstream(car,cars,track,dt) {
  const wake=car.wake;
  if(!canDraft(car)){
    clearSlipstream(wake);
    return;
  }
  let leader=null, strength=0;
  let heading;
  for(const other of cars){
    if(other===car || !canDraft(other) || car.inShortcut!==other.inShortcut)continue;
    const gap=courseGap(track,other.s-car.s)-car.size.halfLength-other.size.halfLength;
    const offset=Math.abs(other.u-car.u);
    if(gap<=2 || gap>=36 || offset>=2.15 || Math.abs(car.v-other.v)>24)continue;
    heading??=track.course(car.s).yaw+car.yaw;
    const angle=track.course(other.s).yaw+other.yaw-heading;
    const alignment=1-smooth((1-Math.cos(angle))/.075);
    const lateral=1-smooth((offset-.35)/1.8);
    const length=smooth((gap-2)/4)*(1-smooth((gap-14)/22));
    const draft=length*lateral*alignment;
    if(draft>strength){
      strength=draft;
      leader=other.id;
    }
  }
  if(strength<.1){
    clearSlipstream(wake);
    return;
  }
  wake.exposure=(leader===wake.leader?wake.exposure:0)+dt;
  wake.leader=leader;
  wake.strength=strength*smooth((wake.exposure-.24)/.48);
}

// Charge follows fresh race progress. Backtracking or returning to a recent safe spot cannot earn it again.
export function chargeSlipstream(car,dt) {
  const wake=car.wake;
  const progress=Math.max(0,car.s-wake.furthest);
  wake.furthest=Math.max(wake.furthest,car.s);
  if(car.stage || !canDraft(car) || wake.strength<SLIPSTREAM_CUE)return;
  const gain=Math.min(1-car.charge,Math.min(progress*.00125,.066*dt)*wake.strength);
  wake.earned+=gain;
  car.charge=clamp(car.charge+gain,0,1);
}
