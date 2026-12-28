import { clamp, courseGap, METROPOLITAN, mix, RAMP, smooth, station, WIDTH } from './track.mjs';
import { recipeFor } from './car-recipes.mjs';
import { driveline, gearFor, IDLE, resetGearbox, rpmAt } from './transmission.mjs';
import { damageCar, damageName, freshDamage, setDamageMode } from './damage.mjs';
import { buildProps, PROP_KINDS, stepProps } from './props.mjs';
import { shortcutAt, shortcutDivider, shortcutEdge } from './industrial-circuit.mjs';
import { weatherAt, weatherSurface } from './weather.mjs';
import { barrierContact, bridgeBroken, conveyorForce, gapLip, hasDeck } from './stunt-hazards.mjs';
import { finishRunoutInput, FULL_FIELD_SIZE, fullRivalInput, planRival, startingGrid } from './rivals.mjs';
import { chargeSlipstream, clearSlipstream, SLIPSTREAM_DRAG, updateSlipstream } from './slipstream.mjs';
import { rivalDifficultyName, rivalProfile } from './rival-profiles.mjs';
import { stuntRivalStalled, stuntState } from './stunt-rivals.mjs';
import { createPursuit, pursuitInput, pursuitTargetInput, PURSUIT_GRIDS, stepPursuit } from './pursuit.mjs';
import { pursuitBarricades } from './pursuit-setpieces.mjs';

export const TRANSMISSIONS = Object.freeze(['auto','manual']);
const transmissionName = mode => TRANSMISSIONS.includes(mode) ? mode : 'auto';

export const STEP = 1 / 120;
export const FINISH_WINDOW = 30;
export const stages = [
  { label:'CHARGED', color:0xa6bfd1, power:0, drain:0 },
  { label:'STANDARD', color:0x458dff, power:3.7, drain:.25 },
  { label:'PERFECT', color:0x6bf4ff, power:5.7, drain:.175 },
  { label:'EXTREME', color:0xff8d34, power:8.8, drain:.29 },
  { label:'OVERDRIVE', color:0xff4ed8, power:13.7, drain:.315 },
];
// Handling presets share one fixed-step controller. Balanced keeps the approved Phase 1 feel.
// steerLow/steerHigh: steering lock at low and high speed. steerRate: how quickly the wheel follows input.
// yawRate: how quickly the body follows the wheel. grip: how quickly sideways motion settles.
// slip: outward push in corners. brake: braking deceleration (m/s²). weight: weight-transfer strength.
// driftYaw/driftSlide/driftRate/driftDrag: handbrake angle, slide, entry and exit rate, and speed loss.
// railKeep: speed kept after a barrier hit.
export const HANDLING = Object.freeze({
  Arcade: Object.freeze({steerLow:.40,steerHigh:.126,steerRate:10.5,yawRate:7.0,grip:9.4,slip:.72,brake:26.5,weight:.22,
    driftYaw:1.18,driftSlide:.54,driftRate:6.2,driftDrag:.13,railKeep:.84}),
  Balanced: Object.freeze({steerLow:.36,steerHigh:.108,steerRate:7.5,yawRate:5.7,grip:7.0,slip:1,brake:22.5,weight:.5,
    driftYaw:1.32,driftSlide:.46,driftRate:4.5,driftDrag:.18,railKeep:.76}),
  Professional: Object.freeze({steerLow:.335,steerHigh:.098,steerRate:5.8,yawRate:4.8,grip:5.9,slip:1.22,brake:21,weight:.9,
    driftYaw:1.62,driftSlide:.38,driftRate:3.6,driftDrag:.21,railKeep:.70}),
});
export const DEFAULT_HANDLING = 'Balanced';
export const handlingName = name => Object.hasOwn(HANDLING,name) ? name : DEFAULT_HANDLING;

// Assists follow the brief's preset table and can be changed independently.
export const ASSIST_LEVELS = Object.freeze(['Off','Low','Moderate','High']);
export const PRESET_ASSISTS = Object.freeze({
  Arcade:Object.freeze({steering:'High',traction:'High'}),
  Balanced:Object.freeze({steering:'Moderate',traction:'Moderate'}),
  Professional:Object.freeze({steering:'Low',traction:'Low'}),
});
const level = (value, fallback) => ASSIST_LEVELS.includes(value) ? ASSIST_LEVELS.indexOf(value) : ASSIST_LEVELS.indexOf(fallback);
const STEERING_HELP = [0,.35,.7,1];
// Stability assist in the air uses the traction assist level.
const AIR_HELP = [0,.35,.7,1];

// Air control. W tilts the nose up and S tilts it down, as spinning or braking the wheels does
// in the air; steering rolls the car. Rates are in rad/s². The ramp is shaped so a car that holds
// the throttle at racing speed lands level; flying faster lifts the nose.
export const AIR_PITCH = 1.5;
export const AIR_THROTTLE = .3;
export const AIR_ROLL = .6;
export const DESIGN_SPEED = 58;
// Landing grades by attitude error in radians: pitch error plus 0.8 × roll.
export const LANDING = Object.freeze({perfect:.07,clean:.18,rough:.42});
// A crash locks the controls for this long, then the car is set upright.
export const CRASH_TIME = 1.2;
const airHelp = car => AIR_HELP[level(car.airAssist,'Moderate')];
const slopeAt = (track,s) => Math.atan(track.course(s+.5).y-track.course(s-.5).y);

// Traction assist is relative to the preset's own level, so each preset's default stays as tuned.
export function tunedHandling(name, traction) {
  const preset=handlingName(name), base=HANDLING[preset];
  const steps=level(traction,PRESET_ASSISTS[preset].traction)-ASSIST_LEVELS.indexOf(PRESET_ASSISTS[preset].traction);
  if(!steps)return base;
  return Object.freeze({...base,
    grip:base.grip*1.08**steps, slip:base.slip*.92**steps, driftRate:base.driftRate*1.1**steps, trail:.7**steps});
}
export function assistSettings(name, assists={}) {
  const preset=handlingName(name), defaults=PRESET_ASSISTS[preset];
  return {
    steering:ASSIST_LEVELS[level(assists.steering,defaults.steering)],
    traction:ASSIST_LEVELS[level(assists.traction,defaults.traction)],
  };
}
export function applyTransmission(race, mode) {
  race.transmission=transmissionName(mode);
}
export function applyDamage(race, mode) {
  race.damage=damageName(mode,race.handling);
  setDamageMode(race.cars[0],race.damage);
}
export function applyHandling(race, name, assists) {
  race.handling=handlingName(name);
  race.assists=assistSettings(race.handling,assists);
  race.cars[0].handling=tunedHandling(race.handling,race.assists.traction);
  race.cars[0].airAssist=race.assists.traction;
}

// Steering assist acts on the player's input: it holds the lane when no steering is applied
// and eases the car away from a barrier it is sliding toward. Drifts are left to the driver.
export function assistSteer(car, input, assist, width=WIDTH) {
  const help=STEERING_HELP[level(assist,'Off')];
  if(!help || input.drift || car.air)return input.steer;
  let steer=input.steer;
  const limit=width*.5-.47, margin=2.6, edge=Math.abs(car.u)-(limit-margin);
  if(edge>0 && Math.sign(car.side)===Math.sign(car.u))
    steer-=Math.sign(car.u)*help*clamp(edge/margin,0,1)*clamp(Math.abs(car.side)/4,.3,1);
  if(Math.abs(input.steer)<.05)steer-=help*clamp(car.side*.12,-.5,.5);
  return clamp(steer,-1,1);
}

const finishStep = 1e-6;

// A recovered car passes through other cars for this long, so it cannot be hit while it rejoins.
export const GHOST_TIME = 1.5;
// Heavy rear damage tears the wing off.
export const SPOILER_LIMIT = .7;

// roster lists each car's recipe id, player first; missing entries are the Vanta GT.
export function buildRace(handling=DEFAULT_HANDLING, assists={}, transmission='auto', damage, roster=[], track=METROPOLITAN, weather=null, fieldSize, difficulty, pursuitRole=null, pursuitEvent) {
  const name=handlingName(handling), chosen=assistSettings(name,assists), damageMode=damageName(damage,name);
  const pursuitGrid=Object.hasOwn(PURSUIT_GRIDS,pursuitRole)?PURSUIT_GRIDS[pursuitRole]:null;
  const grid=pursuitGrid??startingGrid(track,fieldSize);
  const rivalDifficulty=grid.length===FULL_FIELD_SIZE?rivalDifficultyName(difficulty):null;
  const props=buildProps(track.props);
  if(pursuitGrid)for(const block of pursuitBarricades()){
    const [prop]=buildProps([[block.kind,block.s,block.u]]);
    props.push({...prop,id:props.length,roadblock:block.roadblock,crosswise:block.crosswise,yaw:Math.PI*.5});
  }
  // Rivals always use Balanced, its damage level and the automatic, so the player's choices change only the player's car.
  return {time:0,track,weather,rivalDifficulty,handling:name,assists:chosen,transmission:transmissionName(transmission),damage:damageMode,props,
    classification:rivalDifficulty?{deadline:null,completedAt:null}:null,
    ...(pursuitGrid?{pursuit:createPursuit(pursuitRole,pursuitEvent)}:{}),
    ...(track.breakaway?{collapseAt:null}:{}),
    cars:grid.map(([s,u],id)=>({
    ...carSpec(recipeFor(roster[id])),
    damage:freshDamage(),damageMode:id===0?damageMode:damageName(undefined,DEFAULT_HANDLING),ghost:0,
    airAssist:id===0?chosen.traction:PRESET_ASSISTS[DEFAULT_HANDLING].traction,
    airPitch:0,airPitchRate:0,airRoll:0,airRollRate:0,airPlan:null,crash:0,crashSide:0,landingGrade:null,
    landings:{perfect:0,clean:0,rough:0,crash:0},
    rpm:IDLE,shiftTimer:0,shiftSettle:0,shiftUpHeld:false,shiftDownHeld:false,shiftCue:null,limiter:false,
    handling:id===0?tunedHandling(name,chosen.traction):HANDLING[DEFAULT_HANDLING],load:0,
    id,s,u,v:0,y:track.height(s,u),vy:0,yaw:0,side:0,turned:0,air:false,brake:0,throttle:0,drift:0,
    spin:0,pitch:0,roll:0,suspension:0,lastHit:0,impact:0,impactCue:null,landingCue:null,charge:id===0?1:.72,
    stage:0,boostTime:0,pressAge:0,pressCharge:0,holdUpgrade:false,held:false,finished:null,
    checkpoint:s,splits:[],gear:1,previous:null,landing:0,clock:0,
    lapTimes:[],lastLine:0,inShortcut:null,shortcutEntry:null,shortcuts:[],
    safe:[{s,u,v:0,time:0}],safeClock:0,wrongWay:0,recoveries:0,respawn:null,
    ...(track.gaps?{falls:0,lastFall:null}:{}),
    ...(track.barriers?{barrierHits:0}:{}),
    ...(rivalDifficulty?{wake:{leader:null,exposure:0,strength:0,earned:0,furthest:s}}:{}),
    ...(id && rivalDifficulty?{ai:{difficulty:rivalDifficulty,home:u,lane:u,speed:61,next:(id-1)*.012,boost:false,
      open:false,pass:null,holdLaneUntil:0,passes:0,driftUntil:0,driftDirection:0,nextDrift:0,driftUsed:false,drifts:0,
      jumpApproach:false,jumpSetups:0,...(track.solo?{stunt:stuntState(s)}:{})}}:{}),
  }))};
}

// Smarter respawns. Safe moments are kept every half second while the car is driving cleanly: on
// the ground, pointing down the road, away from the barriers, not crashed and not going the wrong way.
export const SAFE_EVERY = .5;
export const SAFE_KEEP = 24;
// A respawn uses the newest safe moment at least this old, so it lands before the trouble began.
export const SAFE_AGE = 1.5;
// The jump: nobody respawns between the run-up and the landing, and the run-up spot gives enough speed to clear it.
export const JUMP_ZONE = Object.freeze([RAMP-22,RAMP+115]);
export const RUN_UP = RAMP-70;
export const WRONG_WAY_TIME = 1;
export const RESPAWN_LANES = Object.freeze([-1.7,1.7,-4.6,4.6,0]);

function noteSafe(car, dt, input, width) {
  const limit=width*.5-.47;
  const progress=car.previous?(car.s-car.previous.s)/dt:0;
  // Wrong way: travelling back along the course for longer than a reversing manoeuvre.
  if(!car.air && progress< -1.5 && car.finished===null) car.wrongWay+=dt;
  else car.wrongWay=Math.max(0,car.wrongWay-dt*2);
  car.safeClock+=dt;
  if(car.safeClock<SAFE_EVERY)return;
  car.safeClock=0;
  const clean=!car.air && !car.inShortcut && car.crash===0 && car.wrongWay===0 && car.v>6 && Math.abs(car.yaw)<.3
    && Math.abs(car.side)<4 && Math.abs(car.u)<limit-1.1 && (car.lastHit===0) && input.brake<.5;
  if(!clean)return;
  car.safe.push({s:car.s,u:car.u,v:car.v,time:car.clock??0});
  if(car.safe.length>SAFE_KEEP)car.safe.shift();
}

// Picks where a recovered car rejoins: the newest safe moment from before the trouble, moved out of the
// jump, on the first lane clear of other cars and loose pieces.
export function respawnPoint(car, race) {
  if(race?.track.recoveryPads){
    const s=race.track.recoveryPads[car.splits.length];
    if(!car.ai?.stunt)return {s,u:0,v:0};
    const lanes=[car.ai.home,...RESPAWN_LANES];
    const clear=u=>race.cars.every(other=>other===car || Math.abs(other.s-s)>10 || Math.abs(other.u-u)>2.65);
    return {s,u:lanes.find(clear)??car.ai.home,v:0};
  }
  const now=car.clock??0;
  const usable=car.safe.filter(p=>now-p.time>=SAFE_AGE && p.s<=car.s+1);
  let point=usable.at(-1) ?? car.safe[0] ?? {s:car.checkpoint,u:-1.7,v:0};
  let s=point.s, v=clamp(point.v*.75,8,32);
  const {ramp}=race?.track??METROPOLITAN;
  if(ramp!==null && s>ramp-22 && s<ramp+115){s=ramp-70;v=Math.max(v,26);}
  const others=race?race.cars.filter(other=>other!==car):[];
  const loose=race?race.props.filter(prop=>!prop.rest || prop.kind==='spoiler'):[];
  const delta=other=>race?courseGap(race.track,other.s-s):other.s-s;
  const clear=u=>others.every(o=>Math.abs(delta(o))>14 || Math.abs(o.u-u)>2.7)
    && loose.every(p=>Math.abs(delta(p))>6 || Math.abs(p.u-u)>2.2);
  const lanes=[clamp(point.u,-4.6,4.6),...RESPAWN_LANES];
  const u=lanes.find(clear) ?? lanes[0];
  return {s,u,v};
}

// The parts of a recipe the simulation needs. They are copied onto the car so a rewind snapshot carries them.
export function carSpec(recipe) {
  // wing: a car with a rear wing (or lip) can lose it to heavy rear damage; the wing's centre is where it tears off.
  const wing=recipe.body.wing===true?[.82,2.06]:recipe.body.wing?.lip?[recipe.body.stations.at(-1)[2]+.1,recipe.body.stations.at(-1)[0]-.12]
    :recipe.body.wing?[recipe.body.wing.y,recipe.body.wing.z]:null;
  const roofHeight=Math.max(wing?.[0]??0,...recipe.body.cabin.map(row=>row[2]));
  return {model:recipe.id,size:recipe.size,spec:recipe.drive,gears:recipe.drive.gears,wing,roofHeight};
}

export function recover(car, race) {
  const spot=respawnPoint(car,race);
  car.recoveries++;
  car.respawn=spot;
  Object.assign(car,{s:spot.s,u:spot.u,v:spot.v,wrongWay:0,safeClock:0,vy:0,yaw:0,side:0,turned:0,air:false,stage:0,held:false,
    boostTime:0,pressAge:0,pressCharge:0,holdUpgrade:false,impact:0,impactCue:null,landingCue:null,
    suspension:0,roll:0,pitch:0,drift:0,landing:0,lastHit:0,load:0,ghost:GHOST_TIME,
    airPitch:0,airPitchRate:0,airRoll:0,airRollRate:0,airPlan:null,crash:0,crashSide:0,inShortcut:null,shortcutEntry:null});
  // Damage stays: recovery costs time and never repairs the car.
  resetGearbox(car);
  // The car rejoins rolling, in the gear that suits its speed.
  car.gear=gearFor(car.v,6600,car.gears);
  car.rpm=rpmAt(car.v,car.gear,car.gears);
  car.y=(race?.track??METROPOLITAN).height(car.s,car.u);
  car.previous=null;
  if(car.wake)clearSlipstream(car.wake);
  if(car.ai)Object.assign(car.ai,{pass:null,holdLaneUntil:0,next:0,lane:car.u,boost:false,open:false,driftUntil:0,driftUsed:false,jumpApproach:false});
  if(car.ai?.stunt)Object.assign(car.ai.stunt,stuntState(spot.s,race.time),{waits:car.ai.stunt.waits});
  // The respawn spot itself counts as safe from now on, so a second recovery never goes further back.
  car.safe=car.safe.filter(p=>p.s<spot.s);
  car.safe.push({s:spot.s,u:spot.u,v:spot.v,time:(car.clock??0)-SAFE_AGE});
}

export function perfectWindow(car) {
  return car.stage===1 && car.boostTime >= .59 && car.boostTime <= 1.03;
}

function setBoost(car, stage) {
  car.stage = stage;
  car.boostTime = 0;
}

function nitro(car, pressed, dt) {
  if (pressed && !car.held) {
    car.pressAge=0;
    car.pressCharge=car.charge;
    car.holdUpgrade=car.stage===0;
    if (!car.stage && car.charge > .12 && car.v >= 5) setBoost(car,1);
    else if (perfectWindow(car)) setBoost(car,2);
    else if (car.stage) setBoost(car,0);
  }
  car.held=pressed;
  if (pressed) {
    car.pressAge+=dt;
    if(car.holdUpgrade && car.pressAge>=.31) {
      car.holdUpgrade=false;
      if (car.stage===1 && car.pressCharge>=.18) {
        setBoost(car,car.pressCharge>=.985 ? 4 : car.pressCharge>=.54 ? 3 : 1);
      }
    }
  }
  if (car.stage) {
    car.boostTime+=dt;
    car.charge=Math.max(0,car.charge-stages[car.stage].drain*dt);
    if (car.charge<=.0001) setBoost(car,0);
  }
}

function collisionCue(car, time, kind, strength, side=0, end=0) {
  if (time-(car.impactCue?.time??-1)<.22) return;
  car.impactCue={time,kind,strength,side,end};
}

// Applies one hit and tears the wing off when the rear is badly damaged.
// Contacts after a car has finished, while it coasts to a stop, do no damage.
export function hurt(race, car, shares, closing) {
  if(car.finished!==null)return 0;
  const amount=damageCar(car,shares,closing,race.time);
  if(amount && car.wing && car.damage.rear>=SPOILER_LIMIT && !car.damage.spoilerLost){
    car.damage.spoilerLost=true;
    race.props.push({id:race.props.length,kind:'spoiler',owner:car.id,s:car.s+car.wing[1]-.11,u:car.u,lift:car.wing[0],
      vs:car.v*.62,vu:car.side*.5+(car.id%2?.9:-.9),vy:2.6+Math.min(3,Math.abs(car.v)*.03),yaw:car.yaw,tip:0,
      spin:car.id%2?3.4:-3.4,hit:true,rest:false,by:car.id,time:race.time});
  }
  return amount;
}

// Cones and water barriers are knocked aside. Cones never damage the car; barriers can.
function hitProps(race, car) {
  for(const p of race.props){
    if(p.hit||p.roadblock&&!race.pursuit?.roadblocks.includes(p.roadblock))continue;
    const kind=PROP_KINDS[p.kind], ds=courseGap(race.track,p.s-car.s), du=p.u-car.u;
    const {halfLength,halfWidth}=car.size;
    const long=p.crosswise?kind.halfWidth:kind.halfLength, wide=p.crosswise?kind.halfLength:kind.halfWidth;
    if(Math.abs(ds)>=halfLength+long || Math.abs(du)>=halfWidth+wide)continue;
    if(car.y-race.track.height(car.s,car.u)>.7)continue;
    const forward=car.v*Math.cos(car.yaw), speed=Math.abs(forward), ahead=ds>=0?1:-1, away=du>=0?1:-1;
    Object.assign(p,{hit:true,rest:false,by:car.id,time:race.time,
      vs:forward*1.22+ahead*1.4, vu:car.side*.7+away*(1.1+speed*.09), vy:Math.min(6.5,.7+speed*kind.launch),
      spin:away*(1.8+speed*.21)});
    car.v*=1-kind.slow;
    const glance=Math.min(1,Math.abs(du)/(halfWidth+wide))*.5;
    if(kind.harm)hurt(race,car,{[ahead>0?'front':'rear']:1-glance,[away>0?'right':'left']:glance},speed*kind.harm);
    collisionCue(car,race.time,'prop',kind.harm?Math.max(.3,Math.min(.85,speed/34)):.16,away,ahead);
  }
}

// Predicts the flight from the takeoff state so the natural rotation lands level.
function flightTime(car,track,broken) {
  let s=car.s, y=car.y, vy=car.vy, t=0;
  const along=car.v*Math.cos(car.yaw);
  while(t<5){
    t+=STEP;
    s+=along*STEP/Math.hypot(1,track.course(s).dx);
    vy-=11.1*STEP;
    y+=vy*STEP;
    if(vy<0 && y<=track.height(s,car.u) && hasDeck(track,s,car.u,broken))break;
  }
  return {time:t,s};
}

function launch(car, time, track,broken=false) {
  const flight=flightTime(car,track,broken), p0=slopeAt(track,car.s), land=slopeAt(track,flight.s), held=AIR_PITCH*AIR_THROTTLE;
  // Rotation that lands level with the throttle held, plus extra lift for flying faster than the design speed.
  const error=clamp((car.v-DESIGN_SPEED)/DESIGN_SPEED,-.5,1)*.22;
  const rate=(land-p0+error)/flight.time-.5*held*flight.time;
  car.airPlan={t0:time,time:flight.time,p0,land,rate,held};
  car.airPitch=p0;
  car.airPitchRate=rate;
  car.airRoll=0;
  // Sliding sideways at takeoff starts a roll.
  car.airRollRate=-clamp(car.side*.035,-.5,.5);
}

function hitMovingBarriers(race,car,dt) {
  if(!car.previous)return;
  for(const obstacle of race.track.barriers){
    if(car.air && !obstacle.kind)continue;
    const from=barrierContact(obstacle,car,race.time,dt,race.track);
    if(!from)continue;
    const closing=Math.max(0,car.v*from);
    car.s=obstacle.s-from*(obstacle.halfLength+car.size.halfLength+.015);
    car.v=closing>1?-from*Math.min(3.6,closing*.19):0;
    if(car.ai?.stunt && from>0){
      car.ai.stunt.committed=false;
      car.ai.next=0;
    }
    if(closing>2.5 && car.lastHit===0){
      car.barrierHits++;
      car.impact=clamp(closing/31,.26,1);
      car.lastHit=.48;
      collisionCue(car,race.time,'prop',car.impact,0,from);
      hurt(race,car,{[from>0?'front':'rear']:1},closing*.48);
    }
  }
}

// The ideal path is the takeoff rotation with the throttle held, ending level with the ground.
const idealPitch = (plan, time) => { const t=time-plan.t0; return plan.p0+plan.rate*t+.5*plan.held*t*t; };

function steerAir(car, input, dt, time) {
  const plan=car.airPlan, help=airHelp(car), t=time-plan.t0;
  const ideal=idealPitch(plan,time), idealRate=plan.rate+plan.held*t;
  let pitch=AIR_PITCH*(input.throttle*AIR_THROTTLE-input.brake);
  pitch+=help*(-6*(car.airPitch-ideal)-3*(car.airPitchRate-idealRate));
  let roll=-AIR_ROLL*input.steer-.3*car.airRollRate;
  roll+=help*(-7*car.airRoll-3.5*car.airRollRate);
  car.airPitchRate+=pitch*dt;
  car.airPitch+=car.airPitchRate*dt;
  car.airRollRate+=roll*dt;
  car.airRoll+=car.airRollRate*dt;
}

function land(race, car, ground) {
  const error=Math.abs(car.airPitch-slopeAt(race.track,car.s)), roll=Math.abs(car.airRoll), miss=error+.8*roll;
  const grade=miss<LANDING.perfect?'perfect':miss<LANDING.clean?'clean':miss<LANDING.rough?'rough':'crash';
  car.landingGrade=grade;
  car.landings[grade]++;
  car.landing=clamp(-car.vy/9,0,.95);
  // Which part hits first: the nose, the tail, or the low side.
  const nose=car.airPitch<slopeAt(race.track,car.s)?'front':'rear', low=car.airRoll<0?'right':'left';
  const shares=roll*.8>error?{[low]:.75,[nose]:.25}:{[nose]:.75,[low]:.25};
  if(grade==='perfect')car.charge=clamp(car.charge+.185,0,1);
  else if(grade==='clean')car.charge=clamp(car.charge+.135,0,1);
  else if(grade==='rough'){
    car.charge=clamp(car.charge+.06,0,1);
    car.v*=.94;
    car.landing=Math.min(1,car.landing+.25);
    hurt(race,car,shares,4+(miss-LANDING.clean)*40);
  } else {
    car.v*=.5;
    car.landing=1;
    car.crash=CRASH_TIME;
    car.crashSide=car.airRoll<0?1:-1;
    setBoost(car,0);
    hurt(race,car,shares,16+miss*16);
  }
  car.landingCue={time:race.time,strength:car.landing,grade,miss};
  car.air=false;
  car.vy=0;
  car.airPlan=null;
}

function roadLimits(track,car,cut=shortcutAt(track,car.s)) {
  const edge=track.width*.5-.47;
  if(!cut)return [-edge,edge];
  const at=station(track,car.s), divided=at>=cut.split && at<cut.merge;
  const clearance=car.size.halfWidth+.13, divider=shortcutDivider(track);
  const inner=divided && car.inShortcut===cut.id ? divider+clearance : -edge;
  const outer=divided && car.inShortcut!==cut.id ? divider-clearance : shortcutEdge(track,cut,car.s)-.47;
  return cut.side>0 ? [inner,outer] : [-outer,-inner];
}

function followShortcut(track,car) {
  if(!track.shortcuts)return;
  const at=station(track,car.s), before=station(track,car.previous.s);
  const cut=shortcutAt(track,car.s);
  const divided=cut && at>=cut.split && at<cut.merge;
  const wasDivided=cut && before>=cut.split && before<cut.merge;
  const inLane=divided&&(wasDivided?car.inShortcut===cut.id:cut.side*car.u>shortcutDivider(track));
  car.inShortcut=inLane?cut.id:null;
  if(inLane && before<cut.split && at>=cut.split)car.shortcutEntry=cut.id;
  if(car.shortcutEntry && !inLane){
    if(cut?.id===car.shortcutEntry && before<cut.merge && at>=cut.merge){
      const lap=Math.floor(car.s/track.loop)+1;
      if(!car.shortcuts.some(item=>item.id===cut.id && item.lap===lap))car.shortcuts.push({id:cut.id,lap});
    }
    car.shortcutEntry=null;
  }
}

function advance(race, car, input, dt, gearbox, weather) {
  const {time,track}=race, mech=car.damage.mech;
  const broken=bridgeBroken(time,race.collapseAt);
  // During a crash the car slides out with no driver control, then is set upright.
  if(car.crash>0){
    car.crash=Math.max(0,car.crash-dt);
    input={throttle:0,brake:.35,steer:car.crashSide,drift:car.v>12,nitro:false};
    if(car.crash===0){
      car.yaw*=.25;
      car.side*=.25;
      car.drift=0;
      car.ghost=GHOST_TIME;
    }
  }
  car.previous={s:car.s,u:car.u,y:car.y,air:car.air,yaw:car.yaw,pitch:car.pitch,roll:car.roll,spin:car.spin,suspension:car.suspension,turned:car.turned};
  nitro(car,input.nitro,dt);
  const h=car.handling??HANDLING[DEFAULT_HANDLING];
  const velocity=Math.abs(car.v), road=track.course(car.s), grounded=!car.air;
  const surface=grounded?weatherSurface(track,car.s,weather):null;
  // Longitudinal load: positive moves weight to the front tires under braking, negative to the rear under power.
  const loadTarget=grounded ? clamp((car.v>1.5?input.brake:0)-input.throttle*.55*clamp(1-velocity/90,.35,1),-1,1) : 0;
  car.load=mix(car.load??0,loadTarget,1-Math.exp(-dt*6));
  car.brake = input.brake;
  car.throttle = input.throttle;
  // The car's recipe scales top speed, acceleration, braking, grip, steering and drift; the Vanta GT is 1 throughout.
  const spec=car.spec;
  const max = (69 + stages[car.stage].power*1.78)*spec.top;
  const power = driveline(car,input,dt,time,gearbox);
  const accel = (car.v<0 ? 11 : 13.2*spec.accel*(1-.52*clamp(car.v/max,0,1))*power*mech.power)*input.throttle;
  const braking = car.v>1.5 ? h.brake*mech.brake*spec.brake*(surface?.brake??1) : car.v>-10 ? 5.7 : 0;
  const drag = .13 + .00161*velocity*velocity*(1-SLIPSTREAM_DRAG*(car.wake?.strength??0)) + Math.abs(car.side)*.22;
  const belt=grounded&&track.belts?conveyorForce(track,car.s):0;
  car.v += (accel + belt - input.brake*braking + stages[car.stage].power - Math.sign(car.v)*drag
    - (input.drift && grounded ? Math.min(3.4,velocity*h.driftDrag) : 0))*dt;
  if (Math.abs(car.v)<.12 && !input.throttle && !input.brake) car.v=0;
  car.v=clamp(car.v,-10,max);
    // Front load sharpens turn-in under braking; rear load under power softens it outside a drift.
  const authority=1+h.weight*car.load*.32*(1-car.drift);
  // Side damage knocks the steering out of line.
  const steer=mech.pull ? clamp(input.steer+mech.pull,-1,1) : input.steer;
  const targetTurn=steer*mix(h.steerLow,h.steerHigh,smoothSpeed(velocity))*authority*spec.steer;
  car.turned=mix(car.turned,targetTurn,1-Math.exp(-dt*h.steerRate));
  const handbrake = input.drift && grounded && velocity>12 ? Math.abs(input.steer) : 0;
  // Trail braking into a turn lightens the rear and can start a small slide.
  const trail = grounded && velocity>25 ? h.weight*Math.max(0,car.load)*Math.abs(input.steer)*.6*(h.trail??1) : 0;
  car.drift=mix(car.drift,Math.max(handbrake,trail),1-Math.exp(-dt*h.driftRate));
  const targetYaw=car.turned*(1+car.drift*h.driftYaw*spec.drift) - road.curvature*velocity*.09;
  car.yaw=mix(car.yaw,targetYaw,1-Math.exp(-dt*(grounded?h.yawRate:1.6)));
  const sideSpeed=car.v*Math.sin(car.yaw)*(1-car.drift*h.driftSlide) - road.curvature*velocity*velocity*.025*h.slip*(surface?.slip??1);
  car.side=mix(car.side,sideSpeed,1-Math.exp(-dt*(grounded?h.grip*mech.grip*spec.grip*(surface?.grip??1):1.1)));
  car.u+=car.side*dt;
  const [left,right]=roadLimits(track,car);
  car.impact=Math.max(0,car.impact-dt*2);
  car.lastHit=Math.max(0,car.lastHit-dt);
  car.ghost=Math.max(0,car.ghost-dt);
  if ((!track.gaps || grounded && hasDeck(track,car.s,0,broken)) && (car.u<left || car.u>right)) {
    const out=car.u<left?-1:1, closing=Math.max(0,car.side*out);
    car.u=clamp(car.u,left,right);
    if(car.lastHit===0 && (Math.abs(car.side)>1.4 || velocity>18)){
      car.impact=clamp(Math.abs(car.side)/8+.13,.18,1);
      collisionCue(car,time,'rail',car.impact,out);
      car.lastHit=.46;
      // A glancing scrape costs a little speed; a hard hit costs the preset's full barrier penalty.
      car.v*=1-(1-h.railKeep)*clamp(closing/6,.25,1);
      // Angled hits reach the nose as well as the side.
      const nose=clamp(Math.abs(car.yaw)/.6,0,.7);
      hurt(race,car,{[out<0?'left':'right']:1-nose,front:nose},closing);
    }
    car.side*= -.33;
    car.yaw*= .64;
  }
  const alongScale=track.loop ? Math.max(.55,1-car.u*road.curvature) : Math.hypot(1,road.dx);
  car.s=clamp(car.s+car.v*Math.cos(car.yaw)*dt/alongScale,-34,track.finish+54);
  followShortcut(track,car);
  if(car.s>car.checkpoint+75 && grounded) car.checkpoint=Math.floor((car.s-7)/55)*55;
  const ground=track.height(car.s,car.u);
  if(grounded && track.ramp!==null && car.previous.s<track.ramp && car.s>=track.ramp && car.v>=20){
    car.air=true;
    car.vy=Math.min(8.2,car.v*.176);
    car.y=Math.max(ground,car.y)+.022;
    launch(car,time,track);
  }
  if(grounded && !hasDeck(track,car.s,car.u,broken)){
    const gap=track.gaps.find(gap=>car.s>gapLip(track,gap,broken) && car.s<gap.landing);
    const edge=gap?(car.v>=0?Math.max(car.previous.s,gapLip(track,gap,broken)):Math.min(car.previous.s,gap.landing)):car.previous.s;
    car.air=true;
    car.vy=clamp(Math.tan(slopeAt(track,edge-.07*Math.sign(car.v)))*car.v,-11,8.2);
    car.y=track.height(edge,car.u)+.022;
    launch(car,time,track,broken);
  }
  if(car.air) {
    car.vy-=11.1*dt;
    car.y+=car.vy*dt;
    steerAir(car,input,dt,time);
    const leftDeck=track.gaps && !hasDeck(track,car.previous.s,car.previous.u,broken);
    const aboveDeck=track.gaps && car.previous.y>=track.height(car.previous.s,car.previous.u)-.05;
    if(car.y<=ground && car.vy<0 && hasDeck(track,car.s,car.u,broken) && (!track.gaps || aboveDeck ||
      leftDeck && car.previous.y>=ground))land(race,car,ground);
    else if(track.gaps && car.y<ground-11){
      car.falls++;
      car.lastFall=time;
      recover(car,race);
      return;
    }
  }
  if(!car.air) car.y=ground;
  car.landing*=Math.exp(-dt*4.4);
  const body=.6+.8*h.weight;
  if(car.air){
    // In the air the body shows the simulated attitude, measured from the road under it while it is near.
    const blend=track.gaps?1:smooth((car.y-ground-.018)/.51);
    car.pitch=car.airPitch-slopeAt(track,car.s)*(1-blend);
    car.roll=car.airRoll;
  } else {
    car.pitch=mix(car.pitch,(input.throttle*.017-input.brake*.036)*body,1-Math.exp(-dt*8));
    const wobble=car.crash>0?car.crashSide*.16*Math.sin(car.crash*13)*car.crash/CRASH_TIME:0;
    car.roll=mix(car.roll,clamp(car.side*.009*body,-.079,.079)+wobble,1-Math.exp(-dt*7));
  }
  car.suspension=mix(car.suspension,car.air?.033:-car.landing*.108,1-Math.exp(-dt*10));
  car.spin+=car.v*dt/car.size.tireRadius;
  if(!car.stage && velocity>8) car.charge=clamp(car.charge+dt*(.010+.092*car.drift),0,1);
  if(car.wake)chargeSlipstream(car,dt);
  car.clock=time;
  noteSafe(car,dt,input,track.width);
}

const smoothSpeed = v => clamp(v/44,0,1);

function rival(car, cars, time, track, weather) {
  const lane = startingGrid(track)[car.id][1] + Math.sin(time*.53+car.id*2.3)*.68;
  let target = lane;
  for(const other of cars) {
    if(other===car)continue;
    const gap=courseGap(track,other.s-car.s);
    const beside=gap<0 && gap>-(car.size.halfLength+other.size.halfLength) && other.v>car.v;
    const offset=target-other.u;
    const room=car.size.halfWidth+other.size.halfWidth+.2;
    if((beside || gap>=0 && gap<13) && Math.abs(offset)<room)
      target=clamp(other.u+(Math.sign(offset)||-Math.sign(target)||1)*room,-5.65,5.65);
  }
  // Base pace is tied to the car and the road ahead. Grippier cars with better brakes carry
  // more speed through bends, while the grid slot contributes a small variation in pace.
  const {top,grip,brake,steer}=car.spec;
  const curve=Math.abs(track.course(car.s+21).curvature);
  const surface=weatherSurface(track,car.s+21,weather);
  const visibility=weather?weather.fog*5+weather.snow*2.4:0;
  const desired=58.2+(car.id-2)*.7+(top-1)*14-curve*(track.curvePace??260)/Math.sqrt(grip*brake*(surface?.grip??1))-visibility;
  return {
    throttle:clamp((desired-car.v)*.33,0,1),brake:clamp((car.v-desired-2)*.12,0,1),
    steer:clamp(((target-car.u)*.31-car.side*.13)/steer,-.85,.85),drift:false,
    nitro:(time + car.id*7)%22 > 16 && (time + car.id*7)%22 < 17.4,
  };
}

function rivalInput(car,race,weather) {
  const {cars,time,track}=race;
  const pursuit=race.pursuit;
  let drive;
  if(pursuit){
    const target=cars[pursuit.role==='police'?1:0];
    if(car.finished!==null)drive=finishRunoutInput(car,track);
    else if(car===target)drive=pursuitTargetInput(car,track,pursuit);
    else drive=pursuitInput(car,target,track,pursuit);
  }else drive=car.ai?fullRivalInput(car,cars,track,time):rival(car,cars,time,track,weather);
  // In the air rivals hold the wheel straight, level any roll, and dip the nose with the brake
  // if it rises above the landing path.
  if(car.air && car.airPlan){
    const precision=car.ai&&rivalProfile(car.id).id==='jumper'?1.28:1;
    drive.steer=clamp((car.airRoll*2+car.airRollRate*.6)*precision,-1,1);
    drive.brake=Math.max(drive.brake,clamp((car.airPitch-idealPitch(car.airPlan,time))*5*precision,0,1));
  }
  return drive;
}

export function stepRace(race, player, dt=STEP) {
  const {classification}=race;
  if(classification?.completedAt!=null||race.pursuit?.outcome)return;
  if(classification?.deadline!=null)dt=Math.min(dt,classification.deadline-race.time);
  race.time+=dt;
  const [driver,...rivals]=race.cars, {track}=race;
  if(track.breakaway && race.collapseAt===null && race.cars.some(car=>car.s>=track.breakaway.trigger))
    race.collapseAt=race.time+track.breakaway.delay;
  const weather=weatherAt(race.weather,race.time,track);
  if(driver.wake){
    for(const car of race.cars)updateSlipstream(car,race.cars,track,dt);
    for(const car of rivals)planRival(car,race.cars,race.time,track,weather,race.collapseAt);
  }
  const cut=shortcutAt(track,driver.s);
  const assistWidth=cut ? 2*shortcutEdge(track,cut,driver.s) : track.width;
  const control=driver.finished===null
    ? (race.assists?.steering && race.assists.steering!=='Off' ? {...player,steer:assistSteer(driver,player,race.assists.steering,assistWidth)} : player)
    : driver.wake?finishRunoutInput(driver,track):{throttle:0,brake:.48,steer:0,drift:false,nitro:false};
  advance(race,driver,control,dt,race.transmission,weather);
  for(const car of rivals){
    if(car.ai?.stunt && car.finished===null && stuntRivalStalled(car,race.time))recover(car,race);
    advance(race,car,rivalInput(car,race,weather),dt,'auto',weather);
  }
  if(track.barriers)for(const car of race.cars)hitMovingBarriers(race,car,dt);
  for(const car of race.cars) hitProps(race,car);
  stepProps(race.props,dt,track.width);
  for(let i=0;i<race.cars.length;i++){
    const a=race.cars[i];
    for(let j=i+1;j<race.cars.length;j++) {
      const b=race.cars[j], df=courseGap(track,b.s-a.s), du=b.u-a.u;
      // Contact distances come from both cars' footprints (4.4 m and 2.03 m for two Vanta GTs).
      const reach=a.size.halfLength+b.size.halfLength, span=a.size.halfWidth+b.size.halfWidth;
      if(Math.abs(df)>=reach || Math.abs(du)>=span || Math.abs(a.y-b.y)>.76 || a.ghost>0 || b.ghost>0) continue;
      if(Math.abs(du)/span > Math.abs(df)/reach) {
        const n=Math.sign(du)||1, push=(span-Math.abs(du))*.51;
        const approach=(a.side-b.side)*n;
        if(approach>2.4){
          const strength=clamp(approach/13,.18,.82);
          collisionCue(a,race.time,'body',strength,n);
          collisionCue(b,race.time,'body',strength,-n);
          hurt(race,a,{[n>0?'right':'left']:1},approach);
          hurt(race,b,{[n>0?'left':'right']:1},approach);
        }
        a.u-=push*n;
        b.u+=push*n;
        a.side-=n*.6;
        b.side+=n*.6;
      } else {
        const lead=df>0?b:a, trail=df>0?a:b;
        const squeeze=(reach-Math.abs(df))*.49;
        trail.s-=squeeze;
        lead.s+=squeeze;
        if(trail.v>lead.v){
          const relative=trail.v-lead.v;
          trail.v-=relative*.64;
          lead.v+=relative*.17;
          if(relative>2.6){
            trail.impact=clamp(relative/16,.25,1);
            lead.impact=trail.impact*.56;
            collisionCue(trail,race.time,'body',trail.impact,0,-1);
            collisionCue(lead,race.time,'body',lead.impact,0,1);
            hurt(race,trail,{front:1},relative);
            hurt(race,lead,{rear:1},relative);
          }
        }
      }
    }
    const [left,right]=roadLimits(track,a);
    if(!track.gaps || !a.air)a.u=clamp(a.u,left,right);
    if(!a.air)a.y=track.height(a.s,a.u);
    if(a.finished!==null || !a.previous)continue;
    timeCrossings(a,track,race.time,dt);
  }
  if(race.pursuit)stepPursuit(race.pursuit,race.cars,race.time,dt,track);
  if(classification && driver.finished!==null){
    const window=Math.max(FINISH_WINDOW,20*(track.laps??1));
    classification.deadline??=driver.finished+window;
    if(race.time>=classification.deadline || race.cars.every(car=>car.finished!==null))
      classification.completedAt=race.time;
  }
}

function timeCrossings(car,track,time,dt) {
  if(track.gaps && car.air)return;
  const lap=car.lapTimes.length, base=lap*(track.loop??0), gateCount=track.gates.length;
  const gate=track.gates[car.splits.length-lap*gateCount];
  if(gate!==undefined && car.previous.s<base+gate && car.s>=base+gate)
    car.splits.push(crossingTime(car,base+gate,time,dt));
  if(track.loop){
    const line=base+track.loop;
    if(car.splits.length!==(lap+1)*gateCount || car.previous.s>=line || car.s<line)return;
    const crossed=crossingTime(car,line,time,dt);
    car.lapTimes.push(crossed-car.lastLine);
    car.lastLine=crossed;
    if(car.lapTimes.length===track.laps)car.finished=crossed;
  }else if(car.s>=track.finish && car.splits.length===gateCount){
    car.finished=crossingTime(car,track.finish,time,dt);
  }
}

function crossingTime(car,at,time,dt) {
  const elapsed=clamp((at-car.previous.s)/Math.max(finishStep,car.s-car.previous.s),0,1);
  return time-dt+dt*elapsed;
}

function comparePlace(a,b) {
  if(a.finished!==null || b.finished!==null){
    if(a.finished===null)return 1;
    if(b.finished===null)return -1;
    return a.finished-b.finished || a.id-b.id;
  }
  return b.s-a.s || a.id-b.id;
}

export function raceStandings(race) {
  const final=race.classification?.completedAt!=null;
  return race.cars.slice().sort((a,b)=>{
    if(final && a.finished===null && b.finished===null)
      return b.lapTimes.length-a.lapTimes.length || b.splits.length-a.splits.length || comparePlace(a,b);
    return comparePlace(a,b);
  });
}

export function position(race) {
  const [player,...rivals]=race.cars;
  return 1+rivals.filter(car=>comparePlace(car,player)<0).length;
}
