import * as T from '../../lib/three.module.min.js';
import {el} from '../ui/ui.js';

export const WILDLIFE=[
 {id:'shorebird',name:'Shorebird',area:'Pine bluff lookout',x:27,z:-9,
  hint:'Look east from the main trail for the marked lookout.',
  note:'Watch the long legs and narrow bill. The bird pauses between steps to probe the ground, then folds its dark-tipped wings.',
  drawing:'M14 64 Q29 52 48 55 Q55 43 66 39 Q73 32 87 40 L108 42 L88 49 Q81 61 62 66 Q52 70 43 71 L31 78 L34 68 Z M58 68 L54 95 L47 103 M70 65 L71 92 L80 99 M49 58 Q58 56 72 48'},
 {id:'hare',name:'Woodland hare',area:'West grove shelterbelt',x:-29,z:7,
  hint:'Look west of the path near the grove edge.',
  note:'Watch the ears turn toward the trail. Its strong back legs make a pair of quick hops before it stops and listens again.',
  drawing:'M18 86 Q22 67 39 67 Q49 63 61 70 Q65 59 73 57 Q64 37 70 16 Q79 13 83 48 Q85 22 92 19 Q101 25 91 59 Q104 65 101 79 Q99 93 83 94 L75 103 L58 103 L54 96 Q38 107 24 102 Q13 101 14 93 L9 91 Z M43 78 Q57 78 55 94 M88 68 L89 70'},
];

const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
const smooth=x=>x*x*(3-2*x);
export function buildWildlife(w,material,quality){
 const g=new T.Group(), detail=quality.foliage<.60?10:14;
 const add=(parent,geo,mat,x,y,z,sx=1,sy=1,sz=1)=>{
  const a=new T.Mesh(geo,mat);a.position.set(x,y,z);a.scale.set(sx,sy,sz);
  a.castShadow=!!quality.shadows;parent.add(a);return a;
 };
 const sphere=(p,m,x,y,z,a,b,c)=>add(p,new T.SphereGeometry(1,detail,8),m,x,y,z,a,b,c);
 const cone=(p,m,x,y,z,r,len)=>add(p,new T.ConeGeometry(r,len,8),m,x,y,z);
 const colors=w.id==='hare'?
  [material(0x9d6944),material(0xc8a37a),material(0xfaead0),material(0x493227),material(0xc28176)]:
  [material(0xe3e6dd),material(0x697e83),material(0x344a52),material(0xe3a54b),material(0x1c2d34)];
 const [base,secondary,accent,feet,eye]=colors;
 let hopParts=[],head,left,right,legA,legB;
 if(w.id==='hare'){
  sphere(g,base,0,.28,-.10,.33,.30,.48);
  sphere(g,accent,0,.23,.19,.23,.19,.27);
  sphere(g,accent,0,.31,-.53,.14,.13,.133);
  head=new T.Group();head.position.set(0,.43,.31);g.add(head);
  sphere(head,base,0,0,0,.23,.24,.24);
  sphere(head,secondary,0,-.07,.15,.17,.12,.14);
  sphere(head,feet,0,-.04,.268,.057,.040,.035);
  for(const sign of [-1,1]){
   sphere(head,feet,sign*.20,.046,.084,.027,.034,.027);
   const ear=new T.Group();ear.position.set(sign*.115,.145,-.047);head.add(ear);
   sphere(ear,base,0,.21,0,.078,.25,.071);
   sphere(ear,eye,0,.20,.049,.042,.181,.030);
   ear.rotation.z=-sign*.20;hopParts.push(ear);
   sphere(g,secondary,sign*.20,.118,-.18,.17,.107,.24);
   sphere(g,base,sign*.13,.071,.31,.084,.062,.138);
  }
 }else{
  sphere(g,base,0,.51,-.055,.215,.225,.37);
  const tail=cone(g,accent,0,.55,-.39,.108,.34);tail.rotation.x=-Math.PI/2;
  head=new T.Group();head.position.set(0,.69,.22);g.add(head);
  sphere(head,base,0,0,0,.144,.153,.155);
  const bill=cone(head,feet,0,-.02,.245,.042,.23);bill.rotation.x=Math.PI/2;
  for(const sign of [-1,1]){
   sphere(head,eye,sign*.120,.040,.080,.021,.023,.022);
   const wing=new T.Group();wing.position.set(sign*.14,.58,.018);g.add(wing);
   const wBody=sphere(wing,secondary,sign*.105,-.035,-.10,.146,.067,.29);wBody.rotation.y=sign*-.22;
   const tip=sphere(wing,accent,sign*.186,-.047,-.187,.106,.043,.204);tip.rotation.y=sign*-.38;
   if(sign<0)left=wing;else right=wing;
   const leg=new T.Group();leg.position.set(sign*.09,.39,-.028);g.add(leg);
   add(leg,new T.CylinderGeometry(.024,.019,.32,6),feet,0,-.158,0);
   sphere(leg,feet,0,-.321,.055,.042,.029,.096);
   if(sign<0)legA=leg;else legB=leg;
  }
 }
 g.userData.anim=true;
 return {root:g, pose(time,ground,reduced){
  if(reduced){g.position.set(w.x+1.6,ground(w.x+1.6,w.z),w.z);g.rotation.y=-Math.PI*.36;return;}
  const t=time+(w.id==='hare'?1.2:0);
  if(w.id==='hare'){
   const cycle=(t%5.8)/5.8,hopping=cycle<.36, phase=clamp(cycle/.36,0,1);
   const x=w.x+1.6+Math.sin(Math.floor(t/5.8)*1.4+smooth(phase)*1.4)*.93;
   const z=w.z+Math.cos(Math.floor(t/5.8)*1.4+smooth(phase)*1.4)*.66;
   const hop=hopping?Math.abs(Math.sin(phase*Math.PI*2))*.22:0;
   g.position.set(x,ground(x,z)+hop,z);g.rotation.y=-1.05+Math.cos(t*.8)*.35;
   head.rotation.x=Math.sin(t*1.2)*.10;head.rotation.y=Math.sin(t*.7)*.22;
   hopParts.forEach((ear,i)=>{ear.rotation.x=Math.sin(t*(i?2.9:2.3))*.14-hop*.45;});
  }else{
   const x=w.x+1.6+Math.sin(t*.37)*1.04,z=w.z+Math.cos(t*.37)*.72;
   g.position.set(x,ground(x,z),z);g.rotation.y=-.9+Math.sin(t*.37)*.8;
   const step=Math.sin(t*6.4)*.33;legA.rotation.x=step;legB.rotation.x=-step;
   const phase=t%4.9;
   head.rotation.x=phase>3.58?Math.sin(clamp((phase-3.58)/.85,0,1)*Math.PI)*.62:.03;
   const stretch=phase>2.1&&phase<2.64?Math.sin((phase-2.1)/.54*Math.PI)*.72:0;
   left.rotation.z=-stretch;right.rotation.z=stretch;
  }
 }};
}
const SVG='http://www.w3.org/2000/svg';
function portrait(w){
 const node=(tag,a)=>{const o=document.createElementNS(SVG,tag);for(const [k,v] of Object.entries(a))o.setAttribute(k,v);return o;};
 const svg=node('svg',{viewBox:'0 0 120 112','aria-hidden':'true',class:'ws-portrait'});
 svg.append(node('circle',{cx:60,cy:57,r:45,fill:w.id==='hare'?'#f0dfb9':'#d6e5e5'}));
 svg.append(node('path',{d:w.drawing,fill:'none',stroke:'#244842','stroke-width':2.8,'stroke-linejoin':'round','stroke-linecap':'round'}));
 return svg;
}
export function journalBody(state,isSeen){
 const cards=WILDLIFE.map(w=>{
  const seen=isSeen(w.id), card=el('article',{class:'ws-note'+(seen?' ws-note-seen':'')});
  if(seen) card.append(portrait(w));
  else card.append(el('div',{class:'ws-undiscovered','aria-hidden':'true'},'—'));
  card.append(el('div',{},el('p',{class:'ws-note-status'},seen?'Recorded':'Not yet observed'),el('h3',{},w.name),el('p',{class:'ws-note-area'},w.area),el('p',{},seen?w.note:w.hint)));
  return card;
 });
 return el('div',{class:'ws-journal'},
  el('p',{class:'ws-journal-kicker'},'WILDSHORE FIELD NOTES'),
  el('p',{},state.sightings+'/2 wildlife sightings recorded. Watch from the marked lookout and leave each animal undisturbed.'),
  el('div',{class:'ws-notes'},...cards));
}
