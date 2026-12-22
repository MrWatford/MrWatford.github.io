import { clamp, courseGap } from './track.mjs';
import { weatherSurface } from './weather.mjs';
import { DEFAULT_RIVAL_DIFFICULTY, RIVAL_DIFFICULTIES, rivalProfile } from './rival-profiles.mjs';
import { planStunt } from './stunt-rivals.mjs';

export const FULL_FIELD_SIZE = 8;
export const SHORT_FIELD_SIZE = 4;
const shortGrid=[[-6,-1.85],[-2,2.42],[4,-5.08],[9,5.38]];
const fullGrid=[[-22.4,-2.65],[9,2.65],[7.4,-2.65],[-1,2.65],[-2.6,-2.65],
  [-11,2.65],[-12.6,-2.65],[-20.8,2.65]];
const stuntGrid=fullGrid.map(([s,u])=>[s,Math.sign(u)*3.25]);

export function startingGrid(track,fieldSize=SHORT_FIELD_SIZE) {
  if(track.solo)return fieldSize===FULL_FIELD_SIZE?stuntGrid:shortGrid.slice(0,1);
  return fieldSize===FULL_FIELD_SIZE?fullGrid:shortGrid;
}

export function rivalLine(track,car,weather) {
  const profile=rivalProfile(car.id);
  const level=RIVAL_DIFFICULTIES[car.ai?.difficulty??DEFAULT_RIVAL_DIFFICULTY];
  const {grip,brake,top}=car.spec, v=Math.max(0,car.v);
  const visibility=weather?weather.fog*5+weather.snow*2.4:0;
  const straight=60+level.pace+(profile?.pace??0)+(top-1)*19-visibility;
  const control=car.damage.mech;
  const currentGrip=weatherSurface(track,car.s,weather);
  const deceleration=8.5*brake*(currentGrip?.brake??1)*control.brake;
  let target=straight;
  for(const distance of [8,20+v*.22,38+v*.59,64+v*.94]){
    const s=car.s+distance;
    const turn=Math.abs(track.course(s).curvature);
    const surface=weatherSurface(track,s,weather);
    const gripFactor=grip*(surface?.grip??1)*control.grip;
    const corner=Math.max(18,straight-turn*(track.curvePace??315)*1.40*(profile?.bends??1)/Math.sqrt(gripFactor));
    target=Math.min(target,Math.sqrt(corner*corner+2*deceleration*Math.max(0,distance-9)));
  }
  return target;
}

function scoreLane(car,cars,track,lane,target,level,profile) {
  const v=Math.max(0,car.v);
  const change=Math.abs(lane-car.u);
  let speed=target, sideRisk=0, lead=null, mergeBlocked=false;
  for(const other of cars){
    if(other===car || other.ghost>0 || Math.abs(car.y-other.y)>1.65)continue;
    const gap=courseGap(track,other.s-car.s);
    if(gap< -18 || gap>59)continue;
    const room=car.size.halfWidth+other.size.halfWidth+.33;
    const lateral=other.u+clamp(other.side*.43,-1.35,1.35);
    const overlap=Math.min(Math.abs(lateral-lane),Math.abs(other.u-lane))<room;
    const body=car.size.halfLength+other.size.halfLength;
    const dv=v-other.v;
    if(overlap && gap> .1){
      const headway=body+1.6+v*(.19+level.headway+profile.headway)+Math.max(0,dv)*.34;
      const following=Math.max(0,other.v+(gap-headway)*1.16);
      if(following<speed){
        speed=following;
        lead=other.id;
      }
    }
    if(overlap && gap< -body && dv< -1.8 && (-gap-body)/-dv<1.15)
      sideRisk+=Math.min(10,2.4-dv);
    // Look for someone already beside us or closing from behind before committing across their lane.
    const clearingRear=gap<=-body && Math.abs(lateral-car.u)<room*.78 && Math.abs(lateral-lane)>room;
    if(!clearingRear && change>1.1 && lateral>=Math.min(car.u,lane)-room && lateral<=Math.max(car.u,lane)+room){
      const frontGap=gap-dv*.46;
      if(gap<=body+3.1 && Math.max(gap,frontGap)>-body-3.5 && Math.min(gap,frontGap)<body+3.1){
        mergeBlocked=true;
        sideRisk+=18;
      }
    }
    const passing=other.ai?.pass;
    if(change>1.15 && passing && Math.abs(gap)<body+5.75 && Math.abs(passing.lane-lane)<room){
      mergeBlocked=true;
      sideRisk+=16;
    }
  }
  const hesitation=Math.abs(lane-car.ai.lane)*.55;
  const lanePreference=Math.abs(lane-car.ai.home)*profile.laneCost;
  return {lane,speed,lead,mergeBlocked,score:speed-sideRisk-hesitation-lanePreference-change*.43};
}

// Decisions are staggered across the field. The fixed-step controller still drives each car every tick.
export function planRival(car,cars,time,track,weather,collapseAt=null) {
  if(car.finished!==null || car.air || time<car.ai.next)return;
  const ai=car.ai, lineSpeed=rivalLine(track,car,weather);
  const level=RIVAL_DIFFICULTIES[ai.difficulty], profile=rivalProfile(car.id);
  ai.next=time+level.reaction;
  const margin=track.width*.5-2.05;
  const home=clamp(ai.home,-margin,margin);
  const evaluate=lane=>scoreLane(car,cars,track,lane,lineSpeed,level,profile);
  if(ai.stunt && planStunt(car,cars,time,track,collapseAt,lineSpeed))return;
  const jump=profile.id==='jumper' && track.ramp!==null && car.s>=track.ramp-43 && car.s<track.ramp+2;
  if(jump && !ai.jumpApproach){
    ai.pass=null;
    ai.lane=clamp(car.u,-margin,margin);
    ai.jumpSetups++;
  }
  ai.jumpApproach=jump;
  let best=evaluate(ai.lane);
  if(ai.pass){
    const other=cars[ai.pass.target];
    const gap=courseGap(track,car.s-other.s);
    const cleared=car.size.halfLength+other.size.halfLength+3.2;
    if(other.finished!==null || other.ghost>0 || other.inShortcut!==car.inShortcut){
      ai.pass=null;
    }else if(gap>cleared){
      ai.passes++;
      ai.holdLaneUntil=time+profile.settle;
      ai.pass=null;
    }else if(best.mergeBlocked || time>=ai.pass.expires && gap<0){
      ai.pass=null;
      ai.lane=clamp(car.u,-margin,margin);
      best=evaluate(ai.lane);
    }
  }
  if(!jump && !ai.pass && (time>=ai.holdLaneUntil || best.mergeBlocked)){
    const candidates=[home,0,Math.sign(home)*4.83,-Math.sign(home)*4.83];
    for(const lane of candidates.map(value=>clamp(value,-margin,margin))){
      if(Math.abs(lane-best.lane)<.055)continue;
      const option=evaluate(lane);
      if(!option.mergeBlocked && option.score>best.score+.38)best=option;
    }
    const current=evaluate(car.u);
    if(!best.mergeBlocked && current.lead!==null && Math.abs(best.lane-car.u)>1.45 &&
      best.speed>current.speed+level.passMargin+profile.passBias){
      const lead=cars[current.lead];
      if(courseGap(track,lead.s-car.s)<31){
        ai.pass={target:lead.id,lane:best.lane,expires:time+5.5};
      }
    }
  }
  ai.lane=best.lane;
  ai.speed=best.speed;
  ai.open=!jump && !best.mergeBlocked && best.speed>53+level.pace*.68 &&
    best.speed>=lineSpeed-.9 && Math.abs(ai.lane-car.u)<1.1;
  const reserve=profile.id==='strategist'?(ai.pass ? .60 : .83):level.boostReserve;
  ai.boost=ai.open && best.speed>car.v-2.2 && (car.held || car.charge>=Math.max(level.boostReserve,reserve)
    && (ai.pass!==null || (time+car.id*2.19)%profile.boostPeriod<1.65));
  if(profile.id==='drifter' && time>=ai.nextDrift && !ai.pass && !car.stage && best.lead===null && !best.mergeBlocked &&
    car.v>32 && car.v<62+level.pace*.35 && Math.abs(car.u)<margin-1.5){
    const turn=track.course(car.s+9).curvature, surface=weatherSurface(track,car.s,weather);
    if(Math.abs(turn)>.008 && (surface?.grip??1)>.88){
      ai.driftDirection=Math.sign(turn);
      ai.driftUntil=time+.28;
      ai.nextDrift=time+6;
      ai.driftUsed=false;
    }
  }
}

export function finishRunoutInput(car,track,steer=0) {
  const movingOut=car.s<track.finish+32;
  const target=movingOut?27:0;
  return {throttle:clamp((target-car.v)*.24,0,1),brake:car.v>1.55?clamp((car.v-target-1.15)*.15,0,1):0,
    steer,drift:false,nitro:false};
}

export function fullRivalInput(car,cars,track,time) {
  const ai=car.ai;
  const level=RIVAL_DIFFICULTIES[ai.difficulty];
  const steer=((ai.lane-car.u)*.35-car.side*.17)*level.precision/car.spec.steer;
  if(car.finished!==null)return finishRunoutInput(car,track,clamp(steer,-.88,.88));
  if(ai.stunt && car.air)return {throttle:1,brake:0,steer:0,drift:false,nitro:false};
  let desired=ai.speed, boxedIn=false;
  if(!car.air){
    for(const other of cars){
      if(other===car || other.ghost>0 || Math.abs(other.y-car.y)>.76)continue;
      const gap=courseGap(track,other.s-car.s);
      const body=car.size.halfLength+other.size.halfLength;
      if(gap<=0 || gap>body+11)continue;
      const span=car.size.halfWidth+other.size.halfWidth+.14;
      const future=other.u-car.u+(other.side-car.side)*.18;
      if(Math.min(Math.abs(other.u-car.u),Math.abs(future))>=span)continue;
      const clearance=body+1.25+level.headway*car.v*.38+Math.max(0,car.v-other.v)*.28;
      const following=Math.max(0,other.v+(gap-clearance)*1.8);
      if(following<desired+2){
        desired=Math.min(desired,following);
        boxedIn=true;
      }
    }
  }
  if(ai.open && !boxedIn && car.stage)desired+=car.stage*2.5;
  const difference=desired-car.v;
  const boost=!car.air && ai.boost && !boxedIn && difference>=-4 && !car.crash && (!car.stage || car.held);
  const drift=time<ai.driftUntil && !boxedIn && !boost && !car.air && difference>=-7.25;
  if(drift && !ai.driftUsed){
    ai.drifts++;
    ai.driftUsed=true;
  }
  const brake=ai.stunt && car.v<=1.55?0:clamp((-difference-1.35)*.16,0,1);
  return {throttle:clamp(difference*.31,0,1),brake,
    steer:clamp(drift?steer+ai.driftDirection*.28:steer,-.88,.88),drift,nitro:boost};
}
