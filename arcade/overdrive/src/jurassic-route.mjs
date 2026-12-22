import { clamp, openRoute, smooth } from './track.mjs';

const ease=(s,from,to)=>{
  const t=clamp((s-from)/(to-from),0,1);
  return t*t*t*(10+t*(-15+6*t));
};

const bridge=Object.freeze({trigger:355,delay:1.26,from:437,lip:451,landing:488,targetSpeed:37.5});
const x=s=>-42*ease(s,64,284)+107*ease(s,520,777)-88*ease(s,984,1246)+43*ease(s,1430,1650);
const kick=s=>4.3*clamp((s-400)/51,0,1)**2*(1-smooth((s-451)/37));
const y=s=>12.3+5.55*ease(s,110,354)-6.35*ease(s,451,488)+kick(s)
  +3.1*ease(s,631,777)-3.6*ease(s,1012,1212)+2.85*ease(s,1470,1630);

export const JURASSIC=openRoute({
  id:'jurassic-escape',name:'Jurassic Escape',title:['Jurassic','Escape'],subtitle:'Solo stunt run',
  description:'Carry speed over the breakaway span, wait for green at the jaws and follow the right-hand markers past the tail sweep.',
  solo:true,width:14.8,finish:1695,breakaway:bridge,
  gaps:[bridge],
  gates:[324,641,1086,1510],
  sectors:[[0,'Cycad Trail'],[324,'Ravine Crossing'],[641,'Predator Narrows'],[1086,'River Escape'],[1510,'Basalt Runout']],
  recoveryPads:[-6,332,649,1094,1518],
  barriers:Object.freeze([
    Object.freeze({kind:'jaw',s:908,stopLine:895,period:8.8,phase:2.75,hinge:4.45,lever:17.6,maxPitch:.48,toothCenter:-3.40,halfLength:1.58,halfWidth:8.45,halfHeight:1.12}),
    Object.freeze({kind:'tail',s:1358,safeLane:5.95,period:5.8,phase:2.45,center:-2.65,travel:4.55,halfLength:1.67,halfWidth:2.25,halfHeight:.94}),
  ]),
  reflectionSites:[{at:52,radius:181},{at:384,radius:205},{at:819,radius:224},{at:1110,radius:192},{at:1380,radius:185}],
},x,y);
