import { clamp, mix, reverseRoute, smooth, station } from './track.mjs';

const corners=[[-370,230],[-342,-340],[129,-520],[513,-155],[384,326]];
const trim=[130,145,128,136,135];
const turnNames=['Foundry Lane','Rail Spur','Customs Cut','Pump House','Switchyard'];
const approach=corners.map((p,i)=>toward(p,corners[(i+4)%5],trim[i]));
const exit=corners.map((p,i)=>toward(p,corners[(i+1)%5],trim[i]));
const line=t=>[mix(exit[0][0],approach[1][0],t),mix(exit[0][1],approach[1][1],t)];
const samples=[], bends=[];
let distance=0;
function toward(a,b,m){
  const t=m/Math.hypot(b[0]-a[0],b[1]-a[1]);
  return [mix(a[0],b[0],t),mix(a[1],b[1],t)];
}
function append(x,z){
  const prior=samples.at(-1);
  if(prior)distance+=Math.hypot(x-prior.x,z-prior.z);
  samples.push({x,z,s:distance});
}
function straight(a,b){
  const pieces=Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1])/2.25);
  for(let i=1;i<=pieces;i++)append(mix(a[0],b[0],i/pieces),mix(a[1],b[1],i/pieces));
}
// The finish line sits in the middle of a straight. Tangent transitions join the five rounded corners.
const origin=line(.27);
append(...origin);
straight(origin,approach[1]);
for(const i of [1,2,3,4,0]){
  const from=distance, a=approach[i], b=corners[i], c=exit[i];
  for(let j=1;j<=124;j++){
    const t=j/124,p=1-t;
    append(p*p*a[0]+2*p*t*b[0]+t*t*c[0],p*p*a[1]+2*p*t*b[1]+t*t*c[1]);
  }
  bends.push({name:turnNames[i],from,to:distance});
  straight(c,i===0?origin:approach[(i+1)%5]);
}
const loop=distance, width=17.2;

function point(s){
  s=station({loop},s);
  let a=0,b=samples.length-1;
  while(b-a>1){
    const middle=(a+b)>>1;
    if(samples[middle].s<=s)a=middle;else b=middle;
  }
  const p=samples[a],q=samples[b], t=(s-p.s)/(q.s-p.s);
  return [mix(p.x,q.x,t),mix(p.z,q.z,t)];
}
function heading(s){
  const a=point(s-1), b=point(s+1);
  return Math.atan2(b[0]-a[0],a[1]-b[1]);
}
function turn(s,span){
  const angle=heading(s+span)-heading(s-span);
  return Math.atan2(Math.sin(angle),Math.cos(angle))/(2*span);
}
function course(s){
  const [x,z]=point(s), yaw=heading(s), curvature=turn(s,2.5);
  const angle=s/loop*(Math.PI*2);
  const y=1.1+1.21*Math.sin(angle-.42)+.59*Math.sin(angle*3+.5);
  return {x,y,z,yaw,dx:0,curvature,bank:clamp(turn(s,11)*5,-.087,.087)};
}
function worldPoint(s,u,lift=0){
  const {x,y,z,yaw,bank}=course(s);
  return [x+Math.cos(yaw)*u,y-bank*u-Math.abs(u)*.008+lift,z+Math.sin(yaw)*u];
}
const shortcuts=bends.map(({name,from,to})=>Object.freeze({
  id:name.toLowerCase().replaceAll(' ','-'),name,
  from:from-79,split:from+3,merge:to-3,to:Math.min(loop-6,to+79),side:Math.sign(turn((from+to)*.5,4)),
}));

const sectors=[[0,'Assembly Straight'],...bends.map(({name,from},i)=>[from-58,i===4?'Foundry Exchange':name])];
export const INDUSTRIAL_CIRCUIT=Object.freeze({
  id:'metropolitan-rush',layout:'circuit',name:'Metropolitan Rush',title:['Metropolitan','Rush'],subtitle:'Industrial Circuit',
  description:'Race a closed loop through the freight yards. Follow the yellow signs into five service-road shortcuts.',
  direction:'forward',width,loop,finish:loop,distance:loop,ramp:null,props:[],grit:[],curvePace:400,
  course,height:(s,u)=>worldPoint(s,u)[1],worldPoint,shortcuts,sectors,gates:sectors.slice(1).map(([s])=>s),
  reflectionSites:[0,...bends.map(({from,to})=>(from+to)*.5)].map(at=>({at,radius:214})),
});
export const INDUSTRIAL_REVERSE=reverseRoute(INDUSTRIAL_CIRCUIT);

export function shortcutAt(track,s){
  const at=station(track,s);
  return track.shortcuts?.find(cut=>at>=cut.from && at<=cut.to);
}

export const SHORTCUT_EXTRA=6.7;
export const shortcutDivider=track=>track.width*.5-.52;

export function shortcutEdge(track,cut,s){
  const at=station(track,s);
  const taper=smooth((at-cut.from)/(cut.split-cut.from))*smooth((cut.to-at)/(cut.to-cut.merge));
  return track.width*.5+SHORTCUT_EXTRA*taper;
}
