import { clamp, openRoute, smooth } from './track.mjs';

const ease=(s,from,to)=>{
  const t=clamp((s-from)/(to-from),0,1);
  return t*t*t*(10+t*(-15+6*t));
};
const gaps=Object.freeze([
  Object.freeze({lip:327,landing:356,targetSpeed:42}),
  Object.freeze({lip:1058,landing:1114,targetSpeed:49}),
]);

const x=s=>-65*ease(s,44,280)+129*ease(s,442,742)-42*ease(s,1160,1425);
const kick=(s,from,{lip,landing},rise)=>rise*clamp((s-from)/(lip-from),0,1)**2*(1-smooth((s-lip)/(landing-lip)));
const y=s=>463+3*ease(s,80,214)-5*ease(s,327,356)-10*ease(s,460,803)
  -38*ease(s,900,1026)-20*ease(s,1058,1114)+5*ease(s,1330,1460)
  +kick(s,281,gaps[0],4)+kick(s,1026,gaps[1],5);

export const SKYFALL=openRoute({
  id:'skyfall',name:'Skyfall',title:['Sky','fall'],subtitle:'Solo stunt run',
  description:'Carry speed across two breaks in the cloudway. Watch the moving barrier and aim between the landing lights.',
  solo:true,width:14.6,finish:1480,gaps,
  gates:[550,770,1390],
  sectors:[[0,'Launch Deck'],[550,'Beacon Platform'],[770,'Traverse'],[1390,'Lower Anchorage']],
  recoveryPads:[-6,558,778,1398],
  barriers:[Object.freeze({s:862,travel:5.05,period:5.4,phase:.72,halfLength:1.05,halfWidth:1.65})],
  reflectionSites:[{at:28,radius:166},{at:453,radius:235},{at:830,radius:257},{at:1240,radius:280}],
},x,y);
