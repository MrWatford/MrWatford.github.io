import * as T from '../lib/three.module.min.js';
import {SUNWHEEL_CENTER,SUNWHEEL_RADIUS} from './sunwheel.js';
export const C={cream:0xffe2b1,wood:0x805443,grass:0x6ba579,mint:0x5fc8ad,dark:0x294860,coral:0xe77567,blue:0x518ec3,gold:0xf3bb62,sea:0x5cb0b5};
// The builder and the walkable park use the same attraction geometry.
export function rideModels({m,put,box,sphere,tube,V,spins}){
 const hallColors=[C.coral,C.blue,C.mint,C.gold];
 function path(g,gateTile){
  box(g,2.49,.1,2.49,0xca9a75,0,.108,0,false);
  const plank=gateTile?C.cream:0xe6cda4;
  for(let i=0;i<6;i++)box(g,2.45,.035,.386,plank,0,.172,(i-2.5)*.409,false);
 }
 function base(g,color){
  box(g,2.26,.19,2.26,C.wood,0,.15,0);box(g,2.2,.058,2.20,color,0,.271,0);
 }
 function wheel(g,run){
  base(g,C.blue);
  const center=SUNWHEEL_CENTER,R=SUNWHEEL_RADIUS;
  for(const z of [-.21,.21]){
    const hub=V(0,center,z);
    for(const x of [-.77,.77])tube(g,V(x,.28,z),hub,.064,C.dark);
  }
  const spin=new T.Group();spin.position.set(0,center,0);g.add(spin);
  put(spin,new T.TorusGeometry(R,.043,8,34),C.cream,0,0,0);
  put(spin,new T.TorusGeometry(R-.095,.022,6,30),C.gold,0,0,.06);
  put(spin,new T.CylinderGeometry(.15,.15,.12,12).rotateX(Math.PI/2),C.gold,0,0,.04);
  const cars=[];
  for(let i=0;i<8;i++){
    const a=i*Math.PI/4,x=R*Math.cos(a),y=R*Math.sin(a);
    tube(spin,V(0,0,0),V(x,y,0),.02,C.blue);
    const pod=new T.Group();pod.position.set(x,y,0);spin.add(pod);cars.push(pod);
    box(pod,.31,.18,.30,hallColors[i%4],0,-.16,0);
    box(pod,.36,.04,.31,C.cream,0,-.035,0);
    for(const s of [-1,1])box(pod,.027,.18,.025,C.dark,s*.12,-.09,.13);
  }
  const setAngle=angle=>{spin.rotation.z=angle;for(const c of cars)c.rotation.z=-angle;};
  if(run)spins.push(t=>setAngle(t*.32));
  return {setAngle,pod:cars[0]};

 }
 function carousel(g,run){
  base(g,C.coral);
  put(g,new T.CylinderGeometry(.96,1.04,.19,24),C.cream,0,.41,0);
  put(g,new T.CylinderGeometry(.071,.09,1.65,8),C.gold,0,1.18,0);
  const roof=new T.Group();roof.position.y=1.92;g.add(roof);
  for(let i=0;i<8;i++){
    const a=i*Math.PI/4;
    const geo=new T.BufferGeometry();const v=[0,.58,0,1.09*Math.cos(a),0,1.09*Math.sin(a),1.09*Math.cos(a+Math.PI/4),0,1.09*Math.sin(a+Math.PI/4)];
    geo.setAttribute('position',new T.Float32BufferAttribute(v,3));geo.computeVertexNormals();
    let r=m(i%2?C.coral:C.cream);r.side=T.DoubleSide;put(roof,geo,r,0,0,0);
  }
  const trim=put(roof,new T.TorusGeometry(1.02,.043,7,29).rotateX(Math.PI/2),C.gold,0,0,0);
  const spin=new T.Group();g.add(spin);
  const seats=[];
  for(let i=0;i<16;i++){
    const a=i*Math.PI/8;
    sphere(roof,.031,i%2?C.gold:C.cream,1.02*Math.cos(a),-.04,1.02*Math.sin(a),0);
  }
  for(let i=0;i<5;i++){
    const a=i*2*Math.PI/5,x=Math.cos(a)*.72,z=Math.sin(a)*.72;
    const seat=new T.Group();seat.position.set(x,0,z);seat.rotation.y=-a;spin.add(seat);
    put(seat,new T.CylinderGeometry(.018,.018,1.38,5),C.gold,0,1.15,0);
    const carriage=new T.Group();seat.add(carriage);seats.push(carriage);
    box(carriage,.35,.17,.29,hallColors[i%4],0,.62,0);
    box(carriage,.36,.045,.30,C.cream,0,.714,0);
    box(carriage,.054,.26,.30,hallColors[i%4],-.152,.82,0);
    for(const sign of [-1,1])box(carriage,.32,.055,.025,C.gold,0,.79,sign*.147);
  }
  const setPose=({angle,bob})=>{spin.rotation.y=angle;seats[0].position.y=bob;};
  if(run)spins.push(t=>{
    setPose({angle:t*.49,bob:.06*(1-Math.cos(t*2.1))});
    for(let i=1;i<seats.length;i++)seats[i].position.y=.06*(1-Math.cos(t*2.1+i));
  });
  return {setPose,pod:seats[0]};
 }
 function gliders(g,run){
  const brass=0xdca650,lagoon=0x287a84,navy=0x26364e; base(g,lagoon);
  put(g,new T.CylinderGeometry(.82,.93,.20,20),navy,0,.37,0);
  put(g,new T.CylinderGeometry(.83,.83,.045,20),C.cream,0,.48,0);
  put(g,new T.CylinderGeometry(.11,.18,2.61,12),lagoon,0,1.69,0);
  for(const y of [.62,1.42,2.52])put(g,new T.CylinderGeometry(.141,.145,.075,12),brass,0,y,0);
  put(g,new T.CylinderGeometry(.31,.47,.27,14),navy,0,2.98,0);
  put(g,new T.ConeGeometry(.46,.29,14),brass,0,3.24,0);
  sphere(g,.085,C.mint,0,3.40,0,0);
  const rotor=new T.Group();rotor.position.y=2.83;g.add(rotor);
  const pivots=[],crafts=[];
  for(let i=0;i<4;i++){
   const arm=new T.Group();arm.rotation.y=i*Math.PI/2;rotor.add(arm);
   tube(arm,V(.18,0,0),V(.89,-.10,0),.050,C.cream);
   tube(arm,V(.29,-.165,0),V(.73,-.055,0),.025,brass);
   const pivot=new T.Group();pivot.position.set(.82,-.10,0);arm.add(pivot);pivots.push(pivot);
   for(const z of [-.136,.136]) tube(pivot,V(0,0,z*.63),V(0,-.72,z),.015,brass);
   const craft=new T.Group();craft.position.y=-.77;pivot.add(craft);crafts.push(craft);
   box(craft,.25,.13,.50,i%2?C.coral:lagoon,0,0,0);
   box(craft,.54,.045,.19,i%2?C.cream:C.mint,0,.07,-.03);
   box(craft,.19,.12,.035,navy,0,.091,-.19);
   box(craft,.17,.055,.19,0xffe2b1,0,.080,.048);
   for(const side of [-1,1]){
    box(craft,.025,.070,.18,brass,side*.10,.110,.050,false);
    sphere(craft,.032,side===1?C.mint:C.coral,side*.25,.076,-.035,0);
   }
   box(craft,.11,.04,.22,brass,0,-.065,.1);
   put(craft,new T.ConeGeometry(.116,.18,6).rotateX(Math.PI/2),i%2?C.coral:lagoon,0,-.001,.32);
  }
  const setPose=({angle,bank,climb})=>{
   rotor.rotation.y=angle;rotor.position.y=2.83+climb;
   for(const p of pivots)p.rotation.z=bank;
  };
  if(run)spins.push(t=>setPose({angle:t*.83,bank:.19+.045*Math.sin(t*2),climb:.14+.035*Math.cos(t*2)}));
  return {setPose,pod:crafts[0]};
 }
 function snack(g){
  base(g,C.gold);
  box(g,1.48,1.0,1.12,0x8fb48a,0,.77,-.11);
  box(g,1.34,.45,.03,C.dark,0,1.28,.46);
  box(g,1.63,.11,.46,C.cream,0,1.10,.56);
  for(const x of [-.66,.66])box(g,.065,1.49,.07,C.wood,x,1.0,.59);
  for(let i=0;i<7;i++){
    const roof=box(g,.24,.078,1.57,i%2?C.cream:C.coral,(i-3)*.233,1.78,.04);roof.rotation.x=.22;
  }
  const lemon=sphere(g,.21,C.gold,.37,2.00,-.17);lemon.scale.set(1.4,.92,.78);
  for(let i=0;i<3;i++)sphere(g,.10,C.gold,.50-i*.17,1.19,.69,0);
 }
 function beacon(g,run){
  const navy=0x24485c,cream=0xffe0a8,red=0xc35e50,brass=0xe6b767;
  base(g,0xb78e6b);
  const y0=.33;
  put(g,new T.CylinderGeometry(.66,.78,.22,14),navy,0,y0+.11,0);
  let bottom=.53,r=.57;
  for(let i=0;i<5;i++){
   const next=r-.042,h=.365;
   put(g,new T.CylinderGeometry(next,r,h,14),i%2===0?cream:red,0,bottom+h/2,0);
   bottom+=h;r=next;
  }
  box(g,.28,.48,.09,navy,0,.69,.54);
  box(g,.063,.083,.025,brass,.071,.69,.596,false);
  for(const [x,y] of [[0,1.44],[.17,1.92]]){
   box(g,.14,.185,.037,navy,x,y,.447-(y-1.44)*.18);
   box(g,.093,.137,.022,brass,x,y,.476-(y-1.44)*.18,false);
  }
  put(g,new T.CylinderGeometry(.75,.52,.18,18),navy,0,2.43,0);
  put(g,new T.CylinderGeometry(.76,.76,.04,18),brass,0,2.54,0);
  const rails=new T.TorusGeometry(.69,.025,5,20).rotateX(-Math.PI/2);
  put(g,rails,navy,0,2.77,0);
  for(let j=0;j<10;j++){
   const a=j/10*Math.PI*2;
   box(g,.037,.225,.037,navy,Math.cos(a)*.69,2.66,Math.sin(a)*.69);
  }
  put(g,new T.CylinderGeometry(.48,.48,.09,12),navy,0,2.65,0);
  const glow=new T.MeshStandardMaterial({color:0xffdc84,emissive:0xf0953d,emissiveIntensity:run?1.9:.28,roughness:.5});
  glow.userData.ephemeral=true;
  put(g,new T.CylinderGeometry(.29,.29,.38,10),glow,0,2.89,0,false);
  for(let j=0;j<6;j++){const a=j/6*Math.PI*2;box(g,.041,.43,.041,navy,.301*Math.cos(a),2.89,.301*Math.sin(a));}
  put(g,new T.CylinderGeometry(.11,.53,.32,14),red,0,3.22,0);
  sphere(g,.069,brass,0,3.42,0,0);
  const sweep=new T.Group();sweep.position.y=2.9;g.add(sweep);
  box(sweep,.193,.21,.06,cream,0,0,.32,false);
  if(run)spins.push(t=>sweep.rotation.y=t*.72);
  for(const x of [-.65,.65]){
   box(g,.26,.075,.23,cream,x,.37,.80,false);
   sphere(g,.10,0x578e74,x,.48,.80,0);
  }
 }

 return {path,base,wheel,carousel,snack,glider:gliders,beacon};
}
