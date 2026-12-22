import { clamp, mix, smooth } from './track.mjs';

export function gapLip(track,gap,broken) {
  return broken && track.breakaway?.lip===gap.lip?track.breakaway.from:gap.lip;
}

export function hasDeck(track,s,u,broken=false) {
  if(!track.gaps)return true;
  return Math.abs(u)<=track.width*.5 && !track.gaps.some(gap=>s>gapLip(track,gap,broken) && s<gap.landing);
}

export const bridgeBroken=(time,collapseAt)=>collapseAt!=null && time>=collapseAt;

export function barrierOffset(barrier,time) {
  return barrier.travel*Math.sin((time+barrier.phase)*Math.PI*2/barrier.period);
}

export function barrierPose(barrier,time) {
  if(barrier.kind==='hammer'){
    const angle=barrier.angle*Math.sin((time+barrier.phase)*Math.PI*2/barrier.period);
    return {angle,u:Math.sin(angle)*barrier.length,y:barrier.pivot-Math.cos(angle)*barrier.length};
  }
  if(barrier.kind==='lift'){
    const clock=(time+barrier.phase)/barrier.period;
    const t=clock-Math.floor(clock);
    const lift=smooth((t-.23)/.15)*(1-smooth((t-.79)/.15));
    const signal=t<.38||t>=.94?'closed':t<.72?'open':'closing';
    return {angle:0,u:0,y:barrier.halfHeight+.08+lift*barrier.stroke,signal};
  }
  if(barrier.kind==='jaw'){
    const clock=(time+barrier.phase)/barrier.period;
    const t=clock-Math.floor(clock);
    const pitch=-barrier.maxPitch*smooth((t-.19)/.15)*(1-smooth((t-.75)/.15));
    const y=barrier.hinge+barrier.toothCenter*Math.cos(pitch)-barrier.lever*Math.sin(pitch);
    const signal=t<.19||t>=.90?'closed':t<.34?'opening':t<.71?'open':'closing';
    return {angle:0,pitch,u:0,y,signal};
  }
  if(barrier.kind==='tail'){
    const swing=barrierOffset(barrier,time);
    return {angle:.13*swing/barrier.travel,u:barrier.center+swing,y:.92+.61*(1-swing/barrier.travel)};
  }
  return {angle:0,u:barrierOffset(barrier,time),y:0};
}

export function conveyorForce(track,s) {
  const belt=track.belts.find(({from,to})=>s>from && s<to);
  return belt?belt.acceleration*smooth((s-belt.from)/3)*smooth((belt.to-s)/3):0;
}

function overlapsHead(barrier,pose,car,u,lift) {
  const dx=u-pose.u;
  if(!barrier.kind)return Math.abs(dx)<barrier.halfWidth+car.size.halfWidth;
  const dy=lift+car.roofHeight*.5-pose.y;
  const sin=Math.sin(pose.angle), cos=Math.cos(pose.angle);
  const sx=Math.abs(sin), sy=Math.abs(cos);
  const w=car.size.halfWidth, h=car.roofHeight*.5;
  const bw=barrier.halfWidth, bh=barrier.halfHeight;
  return Math.abs(dx)<w+bw*sy+bh*sx && Math.abs(dy)<h+bw*sx+bh*sy
    && Math.abs(dx*cos+dy*sin)<bw+w*sy+h*sx
    && Math.abs(dy*cos-dx*sin)<bh+w*sx+h*sy;
}

// The planner queries the same footprint and pose as contact, along the grounded racing line.
export function barrierBlocks(barrier,car,u,time,lift) {
  return overlapsHead(barrier,barrierPose(barrier,time),car,u,lift);
}

// Sample the time the nose enters the barrier slab, then the end of the step if still alongside.
export function barrierContact(barrier,car,time,dt,track) {
  const reach=barrier.halfLength+car.size.halfLength;
  const {s,u}=car.previous;
  const delta=car.s-s;
  if(Math.max(s,car.s)<barrier.s-reach || Math.min(s,car.s)>barrier.s+reach)return 0;
  const approach=delta===0?Math.sign(barrier.s-s)||1:Math.sign(delta);
  const entry=delta===0?0:clamp((barrier.s-reach*approach-s)/delta,0,1);
  function overlaps(a) {
    if(Math.abs(mix(s,car.s,a)-barrier.s)>reach+.000001)return false;
    const lift=barrier.kind?mix(car.previous.y,car.y,a)-track.height(barrier.s,0):0;
    return overlapsHead(barrier,barrierPose(barrier,time-dt*(1-a)),car,mix(u,car.u,a),lift);
  }
  return overlaps(entry)||overlaps(1)?Math.sign(barrier.s-s)||approach:0;
}
