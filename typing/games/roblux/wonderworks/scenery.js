import * as T from '../lib/three.module.min.js';
export function addScenery(g,type,{box,put,sphere,base,C,lamp}){
 if(type==='planter'){
  box(g,2.16,.19,2.16,0x8c7060,0,.15,0);
  box(g,2.04,.14,2.04,0x416b56,0,.27,0);
  const petals=[0xf49594,0xffbc6f,0xca9dd2,0xffdc9d];
  for(let i=0;i<12;i++){
   const r=.77+(i%3)*.11,a=i*Math.PI/6,x=r*Math.cos(a),z=r*Math.sin(a);
   sphere(g,.23,0x439575,x,.39,z,0).scale.set(1.12,.7,1.05);
   sphere(g,.11,petals[i%4],x,.53,z,0).scale.y=.34;
  }
  put(g,new T.CylinderGeometry(.39,.47,.34,12),C.cream,0,.44,0);
  put(g,new T.CylinderGeometry(.38,.38,.04,12),0x345950,0,.62,0);
  for(let i=0;i<5;i++)sphere(g,.14,petals[(i+1)%4],.2*Math.cos(i*1.25),.73+(i%2)*.07,.2*Math.sin(i*1.25),0);
 }
 if(type==='lantern'){
  base(g,0x637c86);
  for(const x of [-.61,.61]){
   put(g,new T.CylinderGeometry(.19,.26,.17,9),C.cream,x,.37,0);
   put(g,new T.CylinderGeometry(.042,.069,1.53,8),0x294751,x,1.16,0);
   put(g,new T.CylinderGeometry(.105,.13,.10,8),C.gold,x,1.88,0);
   box(g,.245,.29,.23,lamp,x,2.08,0,false);
   for(const dx of [-.12,.12])for(const z of [-.11,.11])box(g,.029,.34,.029,C.dark,x+dx,2.08,z);
   put(g,new T.ConeGeometry(.22,.19,4).rotateY(Math.PI/4),0x346578,x,2.32,0);
   sphere(g,.055,C.gold,x,2.45,0,0);
  }
 }
 if(type==='overlook'){
  base(g,0xc09067);
  for(let i=0;i<7;i++)box(g,2.2,.035,.27,i%3===0?0xe4bc91:0xd0a179,0,.314,(i-3)*.302);
  for(const x of [-.98,.98])for(const z of [-.96,0,.95])box(g,.095,.64,.095,C.dark,x,.63,z);
  for(const x of [-.98,.98])box(g,.10,.075,1.99,C.cream,x,.94,0);
  box(g,2.03,.08,.11,C.cream,0,.94,-.96);
  for(const x of [-.46,.46]){
   box(g,.71,.086,.37,C.gold,x,.61,-.28);
   box(g,.70,.25,.075,0xa8624e,x,.75,-.45);
   for(const s of [-1,1])box(g,.079,.25,.13,C.dark,x+s*.26,.45,-.23);
  }
  put(g,new T.CylinderGeometry(.24,.29,.25,10),0x528782,0,.44,.64);
  sphere(g,.26,0x438366,0,.63,.64);
 }
}
