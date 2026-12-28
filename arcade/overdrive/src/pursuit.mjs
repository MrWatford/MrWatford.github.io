import { clamp } from './track.mjs';
import { ROADBLOCKS, upcomingRoadblock, updatePursuitSetpieces } from './pursuit-setpieces.mjs';

export const PURSUIT_EVENT='hot-pursuit';
export const MOST_WANTED_EVENT='most-wanted';
export const PURSUIT_UNITS=['solace','arclight-x'];
export const PURSUIT_TARGET='vanta-gt';
export const PURSUIT_GRIDS={
  racer:[[-6,-1.85],[-24,-1.85],[-40,2.65]],
  police:[[-24,-1.85],[-6,-1.85],[-40,2.65]],
};
export const PURSUIT_LIMIT=120;
export const WANTED_CLEAR_HEAT=4;
export const WANTED_CLEAR_SECONDS=8;
const wantedHeatTimes=[0,9,18,30,40];
export const CAPTURE_RANGE={near:7,far:29};
const tiers=[
  {station:0,pace:57,spacing:9},
  {station:650,pace:61,spacing:8},
  {station:1320,pace:65,spacing:7.5},
  {station:2040,pace:70,spacing:7},
  {station:2720,pace:74,spacing:6.5},
];

export function createPursuit(role='racer',event=PURSUIT_EVENT){
  return {role,event,heat:1,pressure:0,contact:false,matching:false,outcome:null,roadblocks:[],blocksChecked:0,air:null,
    clearTime:0,outOfSight:false,sweepStarted:null,regrouping:false,score:0,scoredTime:0,farthest:0,clearedBlocks:0};
}

// The pursuit cars request the same throttle, brake and steering inputs as the standard rivals.
export function pursuitInput(unit,racer,track,pursuit){
  const {heat}=pursuit;
  const {pace,spacing}=tiers[heat-1];
  const gap=racer.s-unit.s;
  const inner=track.width*.5-1.75;
  const flanker=unit.id!==1;
  const offset=flanker?(racer.u>=0?-3.2:3.2):0;
  const block=upcomingRoadblock(pursuit,unit.s);
  const targetLane=clamp(block?block.open*4.4+offset*.30:racer.u+offset,-inner,inner);
  const turn=Math.abs(track.course(unit.s+18+Math.max(0,unit.v)*.42).curvature);
  const speedCeiling=Math.max(24,pace-turn*330-(pursuit.regrouping?29:0));
  const followGap=spacing+(flanker&&heat>=3?9:0);
  const desired=clamp(Math.max(0,racer.v)+(gap-followGap)*.78,0,speedCeiling);
  const speedError=desired-unit.v;
  return {
    throttle:clamp(speedError*.47,0,1),
    brake:clamp((-speedError-.4)*.25,0,1),
    steer:clamp(((targetLane-unit.u)*.40-unit.side*.17)/unit.spec.steer,-.9,.9),
    drift:false,
    nitro:!pursuit.regrouping&&(heat>=3||heat>=2&&unit.model==='arclight-x')&&gap>29&&speedError>5&&turn<.008,
  };
}

export function pursuitTargetInput(racer,track,pursuit){
  const {heat}=pursuit;
  const pace=47+(heat-1)*2.8;
  const block=upcomingRoadblock(pursuit,racer.s);
  const lane=block?block.open*4.4:racer.s<650?-1.85:-1.85+Math.sin((racer.s-650)/240)*2.3;
  const curve=Math.abs(track.course(racer.s+18+Math.max(0,racer.v)*.42).curvature);
  const desired=Math.max(24,pace-curve*360);
  const error=desired-racer.v;
  return {throttle:clamp(error*.36,0,1),brake:clamp((-error-1)*.21,0,1),
    steer:clamp(((lane-racer.u)*.38-racer.side*.16)/racer.spec.steer,-.86,.86),drift:false,nitro:false};
}

function sameRoad(a,b,lateral){
  return !a.air&&!b.air&&a.ghost===0&&b.ghost===0&&
    Math.abs(a.u-b.u)<lateral&&Math.abs(a.y-b.y)<2.1;
}

function updatePursuitActions(pursuit,player,dt){
  const police=pursuit.role==='police';
  const advancing=player.s>pursuit.farthest&&player.v>=16&&!player.air&&player.ghost===0;
  if(police?pursuit.matching:advancing)pursuit.scoredTime+=dt;
  if(advancing&&pursuit.heat>=WANTED_CLEAR_HEAT&&pursuit.outOfSight){
    pursuit.clearTime=Math.min(WANTED_CLEAR_SECONDS,pursuit.clearTime+dt);
    if(WANTED_CLEAR_SECONDS-pursuit.clearTime<1e-6)pursuit.clearTime=WANTED_CLEAR_SECONDS;
  }
  for(const block of ROADBLOCKS){
    const crossed=pursuit.farthest<block.s&&player.s>=block.s;
    if(crossed&&advancing&&player.u*block.open>=1.3&&pursuit.roadblocks.includes(block.id))pursuit.clearedBlocks++;
  }
  pursuit.farthest=Math.max(pursuit.farthest,player.s);
}

function scorePursuit(pursuit,time){
  const police=pursuit.role==='police';
  const outcomeBonus=pursuit.outcome==='captured'?500+Math.floor(Math.max(0,PURSUIT_LIMIT-time)*2):
    pursuit.outcome==='escaped'&&!police?500:0;
  const clearBonus=pursuit.event===MOST_WANTED_EVENT&&pursuit.clearTime===WANTED_CLEAR_SECONDS?250:0;
  pursuit.score=Math.floor(pursuit.scoredTime*20+1e-6)+(pursuit.heat-1)*75+pursuit.clearedBlocks*125+clearBonus+outcomeBonus;
}

export function stepPursuit(pursuit,cars,time,dt,track){
  if(pursuit.outcome)return;
  const police=pursuit.role==='police';
  const wanted=pursuit.event===MOST_WANTED_EVENT;
  const racer=cars[police?1:0];
  while(pursuit.heat<tiers.length&&(racer.s>=tiers[pursuit.heat].station||wanted&&time>=wantedHeatTimes[pursuit.heat]))pursuit.heat++;
  if(wanted&&pursuit.heat>=WANTED_CLEAR_HEAT){
    pursuit.sweepStarted??=time;
    pursuit.regrouping=(time-pursuit.sweepStarted)%15<8;
  }
  if(track)updatePursuitSetpieces(pursuit,cars,racer,track,time,dt);
  if(police){
    const player=cars[0], gap=racer.s-player.s;
    pursuit.contact=gap>=CAPTURE_RANGE.near&&gap<=CAPTURE_RANGE.far&&sameRoad(player,racer,4.2);
    pursuit.matching=pursuit.contact&&time>2.5&&Math.abs(player.v-racer.v)<11;
  }else{
    pursuit.contact=cars.slice(1).some(unit=>unit.finished===null&&Math.abs(unit.s-racer.s)<14&&sameRoad(racer,unit,3.7));
    pursuit.matching=pursuit.contact&&time>2.5&&Math.abs(racer.v)<12;
    pursuit.outOfSight=wanted&&!pursuit.air?.tracked&&!cars.slice(1).some(unit=>
      unit.finished===null&&Math.abs(unit.s-racer.s)<33&&sameRoad(racer,unit,6));
  }
  const rate=pursuit.matching?(police?1/4.25:1/3.25):pursuit.air?.tracked?-.20:-.52;
  pursuit.pressure=clamp(pursuit.pressure+dt*rate,0,1);
  updatePursuitActions(pursuit,cars[0],dt);
  if(racer.finished!==null)pursuit.outcome='escaped';
  else if(pursuit.pressure>=1)pursuit.outcome=police?'captured':'intercepted';
  else if(time>=PURSUIT_LIMIT)pursuit.outcome='time-up';
  if(wanted&&pursuit.outcome==='escaped'&&
    (pursuit.clearTime<WANTED_CLEAR_SECONDS||track&&racer.splits.length!==track.gates.length))pursuit.outcome='exit-locked';
  scorePursuit(pursuit,racer.finished??time);
}
