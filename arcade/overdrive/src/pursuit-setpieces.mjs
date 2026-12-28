import { clamp } from './track.mjs';

export const ROADBLOCKS=[
  {id:'civic',heat:4,s:2520,open:1},
  {id:'terminal',heat:5,s:2940,open:-1},
];
export const BLOCK_WARNING=180;
export const AIR_HEAT=4;

export function pursuitBarricades(){
  return ROADBLOCKS.flatMap(block=>[1.25,3.25,5.25,7.25].map(offset=>({
    kind:'barrier',s:block.s,u:-block.open*offset,roadblock:block.id,crosswise:true,
  })));
}

export function upcomingRoadblock(pursuit,s){
  return ROADBLOCKS.find(block=>pursuit.roadblocks.includes(block.id)&&s>=block.s-BLOCK_WARNING&&s<block.s+17);
}

export function updatePursuitSetpieces(pursuit,cars,racer,track,time,dt){
  // A closure is considered once. If someone has reached its approach, leave the road clear for the run.
  while(ROADBLOCKS[pursuit.blocksChecked]?.heat<=pursuit.heat){
    const block=ROADBLOCKS[pursuit.blocksChecked++];
    if(cars.every(car=>car.s<block.s-BLOCK_WARNING))pursuit.roadblocks.push(block.id);
  }

  if(pursuit.heat<AIR_HEAT || (track.enclosure&&racer.s<track.enclosure[1]+14)){
    pursuit.air=null;
    return;
  }
  const desired=racer.s+42;
  const air=pursuit.air??={s:desired,u:0,lightS:racer.s,lightU:0,tracked:false};
  const speed=clamp(Math.max(0,racer.v)+(desired-air.s)*1.5,-22,96);
  air.s+=speed*dt;
  air.u=Math.sin(time*.57)*7.4;
  air.lightS=air.s-42;
  air.lightU=Math.sin(time*1.18+.75)*6.25;
  air.tracked=Math.abs(racer.s-air.lightS)<26&&Math.abs(racer.u-air.lightU)<4.25;
}

export function pursuitSiren(cars,police,heat){
  if(police)return {gain:.19,pan:0,heat};
  const [player,...units]=cars;
  let closest=145, lateral=0;
  for(const unit of units){
    const distance=Math.hypot(unit.s-player.s,unit.u-player.u,unit.y-player.y);
    if(distance<closest){closest=distance;lateral=unit.u-player.u;}
  }
  const proximity=1-clamp(closest/145,0,1);
  return {gain:.55*proximity**2,pan:clamp(lateral/9,-.78,.78),heat};
}
