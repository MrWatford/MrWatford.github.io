import { clamp, openRoute } from './track.mjs';

const ease=(s,a,b)=>{
  const t=clamp((s-a)/(b-a),0,1);
  return t*t*t*(10+t*(-15+6*t));
};
const x=s=>-33*ease(s,55,252)+71*ease(s,407,584)-95*ease(s,1258,1504);
const y=s=>.24+3.4*ease(s,70,260)+1.8*ease(s,404,582)-4.5*ease(s,1258,1463);

export const MECHANICAL=openRoute({
  id:'mechanical-mayhem',name:'Mechanical Mayhem',title:['Mechanical','Mayhem'],subtitle:'Solo stunt run',
  description:'Thread the swing hammers, time the lift gate and ride the moving belts through the test works.',
  solo:true,width:16.2,finish:1550,
  gates:[432,704,1070,1348],
  sectors:[[0,'Assembly Approach'],[432,'Lift Gate'],[704,'Conveyor Hall'],[1070,'Hammer Line'],[1348,'Dispatch']],
  recoveryPads:[-6,440,712,1078,1356],
  barriers:Object.freeze([
    Object.freeze({kind:'hammer',s:327,period:5.0,phase:1.18,angle:.89,pivot:8.68,length:7.42,halfLength:1.35,halfWidth:1.80,halfHeight:1.23}),
    Object.freeze({kind:'lift',s:635,period:8.4,phase:1.6,stroke:4.35,halfLength:1.03,halfWidth:8.19,halfHeight:1.27}),
    Object.freeze({kind:'hammer',s:1146,period:4.9,phase:.78,angle:.87,pivot:8.68,length:7.42,halfLength:1.42,halfWidth:1.79,halfHeight:1.23}),
    Object.freeze({kind:'hammer',s:1238,period:5.6,phase:3.34,angle:.94,pivot:8.83,length:7.58,halfLength:1.42,halfWidth:1.85,halfHeight:1.23}),
  ]),
  belts:Object.freeze([
    Object.freeze({from:777,to:872,acceleration:-5.9,rate:-8.1}),
    Object.freeze({from:938,to:1038,acceleration:6.5,rate:9.4}),
  ]),
  enclosure:[729,1050],
  reflectionSites:[{at:52,radius:146},{at:320,radius:155},{at:625,radius:155},{at:850,radius:159},{at:1190,radius:186}],
},x,y);

