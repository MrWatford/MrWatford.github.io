import { clamp } from './track.mjs';
import { barrierBlocks, bridgeBroken, gapLip } from './stunt-hazards.mjs';
import { rivalProfile } from './rival-profiles.mjs';

export function stuntState(s,time=0) {
  return {hazard:null,jump:null,lane:0,committed:false,waiting:false,waits:0,progress:s,progressAt:time};
}

function crossingWindow(track,barrier,car,lane,time,speed,accelerating) {
  const reach=barrier.halfLength+car.size.halfLength+1;
  const v=Math.max(0,car.v);
  // Leave room for throttle response, changes in approach speed, and the full car length.
  const arrival=meters=>accelerating?2*meters/(v+Math.sqrt(v*v+13*meters)):meters/speed;
  const distance=barrier.s-car.s;
  const start=time+Math.max(0,arrival(Math.max(0,distance-reach))-.22);
  const span=Math.max(.45,time+arrival(Math.max(0,distance+reach))+.34-start);
  const lift=track.height(barrier.s,lane)-track.height(barrier.s,0);
  const samples=Math.ceil(span/.11);
  for(let i=0;i<=samples;i++){
    if(barrierBlocks(barrier,car,lane,start+span*i/samples,lift))return false;
  }
  return true;
}

function selectSweepLane(track,barrier,car,cars,time,speed) {
  const edge=track.width*.5-car.size.halfWidth-.68;
  const candidates=[car.u,Math.sign(car.ai.home)*edge,-Math.sign(car.ai.home)*edge,0];
  let best=clamp(car.u,-edge,edge), bestScore=-Infinity;
  for(const entry of candidates){
    const lane=clamp(entry,-edge,edge);
    const traffic=cars.filter(other=>other!==car && Math.abs(other.s-car.s)<19 && Math.abs(other.u-lane)<2.45).length;
    const clear=crossingWindow(track,barrier,car,lane,time,speed,false);
    const score=(clear?20:0)-Math.abs(lane-car.u)*.6-traffic*3;
    if(score<=bestScore)continue;
    best=lane;
    bestScore=score;
  }
  return best;
}

function guideBarrier(car,cars,time,track,barrier,pace) {
  const {ai}=car, state=ai.stunt;
  const distance=barrier.s-car.s;
  const timed=barrier.kind==='lift'||barrier.kind==='jaw';
  const edge=track.width*.5-car.size.halfWidth-.55;
  const speed=clamp(car.v+5,22,Math.min(52,pace));
  if(state.hazard!==barrier.s){
    state.hazard=barrier.s;
    state.committed=false;
    if(timed)state.lane=clamp(ai.lane,-edge,edge);
    else if(barrier.safeLane!==undefined)state.lane=Math.min(edge,barrier.safeLane);
    else state.lane=selectSweepLane(track,barrier,car,cars,time,speed);
  }
  ai.lane=state.lane;
  const linedUp=Math.abs(car.u-state.lane)<.82;
  const entry=barrier.s-(barrier.stopLine??barrier.s-9.5);
  // Traffic can leave a car stopped too close to change lanes. Use the next safe
  // opening on its current line if there is no room to steer without crossing.
  const shortOfRoom=!linedUp && car.v<5 && distance<=entry+1;
  const crossingLane=shortOfRoom?car.u:state.lane;
  const queued=cars.some(other=>other!==car && other.ghost<=0 && other.s>car.s && other.s<barrier.s+4
    && other.s-car.s<14 && other.v<9 && Math.abs(other.u-crossingLane)<2.35);
  if(!timed && distance>9 && linedUp)state.committed=crossingWindow(track,barrier,car,state.lane,time,speed,false);
  if(distance<=29 && (linedUp||shortOfRoom) && !queued && crossingWindow(track,barrier,car,crossingLane,time,speed,true)){
    state.committed=true;
    ai.lane=state.lane=crossingLane;
  }
  const canGo=state.committed || distance<=0;
  const stopSpeed=Math.sqrt(24*Math.max(0,distance-entry));
  const creep=linedUp || distance<entry+1 ? 0 : 4;
  const wait=!canGo && distance<entry+6 && car.v<5;
  if(wait && !state.waiting)state.waits++;
  state.waiting=wait;
  ai.speed=canGo?(linedUp?pace:Math.min(40,pace)):Math.min(pace,Math.max(stopSpeed,creep));
}

export function planStunt(car,cars,time,track,collapseAt,pace) {
  const {ai}=car, state=ai.stunt, v=Math.max(0,car.v);
  const broken=bridgeBroken(time,collapseAt);
  const gap=track.gaps?.find(gap=>car.s>=gapLip(track,gap,broken)-Math.max(92,v*2) && car.s<gap.landing+8);
  const barrier=track.barriers?.find(barrier=>barrier.s-car.s<=Math.max(108,v*2.5)
    && car.s<barrier.s+barrier.halfLength+car.size.halfLength+.8);
  if(!barrier){
    state.hazard=null;
    state.committed=false;
    state.waiting=false;
  }
  if(!gap)state.jump=null;
  if(!gap && !barrier)return false;

  // Racecraft gives way to a stable run-up or a checked obstacle line.
  ai.pass=null;
  ai.open=false;
  ai.boost=false;
  ai.driftUntil=0;
  if(gap){
    if(state.jump!==gap.lip){
      state.jump=gap.lip;
      state.lane=clamp(car.u,-4.7,4.7);
      ai.jumpSetups++;
    }
    const specialist=rivalProfile(car.id).id==='jumper';
    ai.lane=state.lane;
    ai.speed=Math.max(pace,gap.targetSpeed+(specialist?8:5));
  }else{
    guideBarrier(car,cars,time,track,barrier,Math.min(pace,53));
  }
  return true;
}

export function stuntRivalStalled(car,time) {
  const state=car.ai.stunt;
  if(car.s>state.progress+3){
    state.progress=car.s;
    state.progressAt=time;
  }
  // Allow a racer to wait through more than a complete gate cycle. Never reset mid-flight.
  const timeout=state.hazard===null?8:19;
  return !car.air && (car.wrongWay>1.5 || time-state.progressAt>timeout);
}
