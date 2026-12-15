import * as T from '../../lib/three.module.min.js';
import * as K from '../engine/kit.js';
import { NPC } from '../engine/npc.js';
import { DEFAULT_LOOK } from '../avatar/catalog.js';
import { el } from '../ui/ui.js';
import { routePractice, routeChoices } from './rescue-route-practice.js';
import { makeDrill, SHELTER_SECONDS } from './summit-rescue-drill.js';
import { firParts, hutFurniture } from './summit-rescue-scenery.js';

const h = (x,z) => .025 * (z + 24) + .24 * Math.sin(x * .31) * Math.cos(z * .13)
  + 2.9 * Math.exp(-((x-18)**2+(z-9)**2)/95);
const route = z => -3.8 * Math.sin((z+23)*Math.PI/48);
const atmosphere = {
 top:0x518ab5,horizon:0xf3e9ed,bottom:0xb2c9dc,sunColor:0xffe6c9,sunDir:[-.62,.63,.34],
 sunIntensity:2.6,skyLight:0xc8e4ff,groundLight:0x7394c5,hemi:1.33,fog:0xc6daef,
 fogNear:24,fogFar:147,exposure:1.06,bloom:.085,bloomThreshold:1.32,saturation:1.02,contrast:1.06,clouds:.48,cloudShade:0x969cbf,envIntensity:.57
};
export const inShelter = p => Math.abs(p.x) < 3.4 && p.z > 24 && p.z < 30.1 && p.y < h(p.x,p.z)+1.9;
export function create(ctx) {
 const {root,physics,controller,ui}=ctx, V=T.Vector3, drill=makeDrill(ctx.state), practice=routePractice(), owned=[];
 const mat=(color,props={})=>{const m=new T.MeshStandardMaterial({color,roughness:.87,...props});owned.push(m);return m;};
 const mesh=(geometry,material,x=0,y=0,z=0,parent=root)=>{
  const m=new T.Mesh(geometry,material); m.receiveShadow=true; m.castShadow=!!ctx.quality.shadows; m.position.set(x,y,z);parent.add(m);return m;
 };
 const box=(w,l,d,material,x,y,z,parent)=>mesh(new T.BoxGeometry(w,l,d),material,x,y,z,parent);
 const iceRock=mat(0x637d9e), snow=mat(0xe8f3fb), powder=mat(0xf3f8ff), wood=mat(0x604650), boards=mat(0x99644f),
  roof=mat(0x1d5369), pine=mat(0x225864), pinePale=mat(0x3a7376), warm=mat(0xffc06d,{emissive:0xf69a3c,emissiveIntensity:.55}),
  aqua=mat(0x92fff0,{emissive:0x367c91,emissiveIntensity:.45}), amber=mat(0xffb04d,{emissive:0xff8e37,emissiveIntensity:.48});
 const p=(x,z)=>new V(x,h(x,z)+.035,z);
 const collider=(x,y,z,w,l,d)=>physics.box(new V(x,y,z),new V(w/2,l/2,d/2),{surface:'wood'});
 physics.setGround(h,()=> 'stone');
 const low=ctx.quality.foliage<.6;
 const geo=new T.PlaneGeometry(109,127,low?36:56,low?43:68).rotateX(-Math.PI/2);
 const points=geo.attributes.position, colors=new Float32Array(points.count*3);
 const color=new T.Color(), drift=new T.Color(0xf0f9ff), packed=new T.Color(0xa5becf), shade=new T.Color(0xb4cddd);
 for(let i=0;i<points.count;i++){
  const x=points.getX(i),z=points.getZ(i);
  points.setY(i,h(x,z)-.013);
  color.copy(drift).lerp(shade,.28+.19*Math.sin(x*.43+z*.25)+.12*Math.cos(z*1.1));
  color.lerp(packed, (1-T.MathUtils.smoothstep(Math.abs(x-route(z)),2.05,3.25))*(z>-32&&z<33?.88:0));
  color.toArray(colors,i*3);
 }
 geo.setAttribute('color',new T.BufferAttribute(colors,3));geo.computeVertexNormals();
 mesh(geo,mat(0xffffff,{vertexColors:true})).castShadow=false;
 // Painted planes for snow caps sit on the same faceted mountain silhouettes.
 function peak(x,z,rise,radius,seed) {
   const rings=6, edges=13, verts=[], rgb=[], C=new T.Color();
   const palette=[new T.Color(0x5d7393),new T.Color(0x849bb5),new T.Color(0xbccee0),new T.Color(0xf0f5fb)];
   const pt=(j,k)=>{
      const f=j/rings, a=k/edges*2*Math.PI, b=radius*(1-f)*(.93+.15*Math.sin(k*2.19+seed)+.14*Math.sin(j*3.7+k*1.5));
      return new V(Math.cos(a)*b+f*f*Math.sin(seed)*radius*.48,f*rise+(j>0&&j<rings?1.7*Math.sin(k*1.8+seed+j):0),Math.sin(a)*b);
   };
   const add=(points,j,k)=>{const light=.5+.34*Math.cos(k*.52+seed)+.16*Math.sin(j*2+k*2.1); C.copy(palette[0]).lerp(palette[1], light); if(j>1)C.lerp(palette[3],T.MathUtils.clamp(.15+(j-1)*.20+.28*Math.sin(k*2.2+seed),.03,.96)); for(const a of points){verts.push(a.x,a.y,a.z);rgb.push(C.r,C.g,C.b);}};
   for(let j=0;j<rings;j++) for(let k=0;k<edges;k++){
     const a=pt(j,k),b=pt(j+1,k),c=pt(j+1,(k+1)%edges),d=pt(j,(k+1)%edges);
     add([a,b,d],j,k);if(j<rings-1)add([b,c,d],j,k);
   }
   const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(verts,3));g.setAttribute('color',new T.Float32BufferAttribute(rgb,3));g.computeVertexNormals();
   mesh(g,mat(0xffffff,{vertexColors:true,flatShading:true,side:T.DoubleSide}),x,h(x,z)-2,z).castShadow=false;
 }
 // A break at the center frames the hut; farther peaks recede into the morning haze.
 for(const a of [[-70,58,33,21,1],[-55,86,43,28,2],[-33,100,32,25,4],[7,113,38,31,6],[38,90,38,23,10],[61,60,38,26,12],[63,26,34,25,13],[-61,-10,30,25,7],[-24,71,15,18,11],[23,70,15,18,18]]) peak(...a);
 const scatter=new K.Scatter(root,{shadows:!low});
 for(let i=0;i<(low?54:91);i++) {
  const x=(i%2?1:-1)*(7+Math.abs(31*Math.sin(i*6.31))), z=-32+((i*6.61)%75);
  if((Math.abs(x)<11&&z>17&&z<36)||(x>8&&x<28&&z>-4&&z<24))continue;
  const variant=i%3; scatter.add('fir'+variant,()=>firParts({wood,pine,pinePale,snow:powder,low,variant}),x,h(x,z),z,i,.43+.91*Math.abs(Math.sin(i*1.8)));
 }
 for(const [x,z,scale] of [[-7,-17,1.33],[7.7,-9,1.19],[-10.2,3,1.35],[11.2,-22,1.38]]) {
  scatter.add('fir-front',()=>firParts({wood,pine,pinePale,snow:powder,low,variant:2}),x,h(x,z),z,x*.27,scale);
 }
 const boulder=()=>[{geo:K.cliffRock(.9,.75,4,7),mat:iceRock,cast:true}];
 for(let i=0;i<41;i++){const x=(i%2?1:-1)*(10+18*Math.abs(Math.sin(i*8.93))),z=-36+(i*6.21)%80;scatter.add('stone',boulder,x,h(x,z),z,i,.4+.68*Math.abs(Math.sin(i)));}
 scatter.build();
 function sign(x,z,lines,{width=3.6,bg='#234c61',trim='#92fff0',yaw=Math.PI,post=2.25}={}) {
  const a=K.signpost(lines,{w:width,h:1.05,postH:post,bg,trim,sizes:[52,30]});
  a.position.copy(p(x,z));a.rotation.y=yaw;root.add(a);return a;
 }
 function beacon(x,z,material) {
  const y=h(x,z);box(.18,1.17,.18,roof,x,y+.58,z);
  box(.48,.075,.48,wood,x,y+1.13,z);
  mesh(new T.OctahedronGeometry(.21),material,x,y+1.34,z);
 }
 for(let z=-18;z<23;z+=6.2) {
  const x=route(z);
  for(const side of [-1,1]) beacon(x+side*2.95,z,aqua);
  const arr=new T.Shape();arr.moveTo(-.69,-.22);arr.lineTo(-.29,-.22);arr.lineTo(-.29,-.82);arr.lineTo(.29,-.82);arr.lineTo(.29,-.22);arr.lineTo(.69,-.22);arr.lineTo(0,.68);arr.closePath();
  const y=h(x,z)+.075;const m=mesh(new T.ShapeGeometry(arr).rotateX(Math.PI/2),aqua,x,y,z);
  m.material.side=T.DoubleSide; m.castShadow=false;
 }
 sign(3.7,-24,['SUMMIT RESCUE','Snowline Station'],{width:4.3});
 sign(-7.1,-8,['SHELTER AHEAD','Follow the teal arrows']);
 sign(5.1,19,['HEATED SHELTER','Enter through the open door'],{width:4.1,post:2.6});
 // Open-front ranger hut. The interior floor marking is the actual timer zone.
 const z=27.6,y=h(0,z)+.055, wx=4.4;
 box(8.8,.19,8.5,wood,0,y+.02,z);collider(0,y+.02,z,8.8,.19,8.5);
 box(7.45,.032,6.2,roof,0,y+.133,z+.26);
 for(const x of [-3.49,3.49]) box(.06,.025,5.9,aqua,x,y+.159,z+.24);
 box(8.8,2.85,.48,boards,0,y+1.5,31.75);
 collider(0,y+1.5,31.75,8.8,2.85,.48);
 for(const x of [-wx,wx]){
  box(.46,2.85,8.58,boards,x,y+1.5,z);collider(x,y+1.5,z,.46,2.85,8.58);
  box(.23,3.2,.24,wood,x,y+1.7,23.28);
  for(let layer=0;layer<7;layer++){
   box(.49,.036,8.5,wood,x,y+.41+layer*.36,z);
   box(8.8,.033,.49,wood,0,y+.41+layer*.36,31.75);
  }
  box(2.7,2.88,.40,boards,x*.69,y+1.5,23.28);collider(x*.69,y+1.5,23.28,2.7,2.88,.40);
  box(2.12,1.12,.05,warm,x*.69,y+1.77,23.054);
  box(2.23,.07,.10,wood,x*.69,y+1.76,23.001);
  box(.068,1.18,.10,wood,x*.69,y+1.77,23.001);
  const lean=sideRoof(x>0?1:-1);
  lean.userData.anim=false;
 }
 function sideRoof(dir) {
  const lean=box(5.53,.27,10.0,roof,dir*2.48,y+4,z);lean.rotation.z=-dir*.34;
  const cap=box(5.48,.20,10.02,snow,dir*2.42,y+4.17,z);cap.rotation.z=-dir*.34;
  for(let i=0;i<7;i++){const rib=box(.068,.13,9.9,iceRock,dir*(.38+i*.62),y+4.94-(.38+i*.62)*.345,z);rib.rotation.z=-dir*.34;}
  return lean;
 }
 box(2.7,.68,.44,wood,0,y+2.72,23.24);
 sign(0,23.0,['WARMING HUT'],{width:2.6,post:3.2});
 for(const x of [-3.35,3.35]) {
  for(const zz of [24.55,30.2]) mesh(new T.SphereGeometry(.16,8,5),warm,x,y+2.2,zz);

 }
 hutFurniture({box,mesh,y,material:{wood,boards,roof,warm,aqua,snow,iceRock,powder}});
 const firelight=new T.PointLight(0xffbd76,22,9.5,2);firelight.position.set(0,y+2.43,26.2);root.add(firelight);
 const eaveLight=new T.PointLight(0xffd598,5,4.5,2);eaveLight.position.set(0,y+2.15,22.45);root.add(eaveLight);
 // Snowy trail stakes with amber crossbars guard the edge of the in-game closed slope.
 for(let i=0;i<7;i++){const z=1+i*2.6,x=10.3+.55*Math.cos(i*.75);const yy=h(x,z);const stake=box(.13,1.18,.14,wood,x,yy+.56,z);stake.rotation.z=.09;
   const stripe=box(.38,.11,.18,amber,x,yy+.92,z);stripe.rotation.x=.08;
 }
 sign(9.4,4.1,['CLOSED SLOPE','Stay on the marked trail'],{width:3.3,bg:'#5c4248',trim:'#ffc06d',yaw:2.8,post:1.97});
 // The simulated slide stays on a distant slope. No impact or injury animation.
 const plume=new T.Group();plume.visible=false;root.add(plume);
 const plumes=[];
 const mist=new T.MeshBasicMaterial({color:0xe6f7ff,transparent:true,opacity:.42,depthWrite:false});owned.push(mist);
 for(let i=0;i<(low?10:23);i++) {
  const m=mesh(new T.IcosahedronGeometry(1,1),mist,0,0,0,plume);m.castShadow=m.receiveShadow=false;plumes.push(m);
 }
 const start=p(0,-26), warningLamp=mesh(new T.SphereGeometry(.36,12,8),amber,3.5,h(3.5,-22)+2.65,-22);
 box(.22,2.62,.22,wood,3.5,h(3.5,-22)+1.3,-22);
 const people=[
  new NPC(ctx,{name:'Ranger Vale',look:{...DEFAULT_LOOK,top:'top-jacket',topColor:2,bottom:'bottom-cargo',shoes:'shoes-boots',hat:'hat-beanie',hatColor:2,neck:'neck-scarf'},route:[[1.72,-22.0,12,'wave'],[1.72,-22.0,12,'look']],speed:.8,ground:h,
    lines:['The teal arrows lead to the warming hut. Start the drill only when you’re ready. Nothing starts until you choose it.','If you miss the timer, you return here for another try. There really is no penalty.']}),
  new NPC(ctx,{name:'Ranger Lin',look:{...DEFAULT_LOOK,body:'slim',skin:6,top:'top-jacket',topColor:5,hat:'hat-beanie',hatColor:8,neck:'neck-scarf'},route:[[-5.8,19.5,8,'wave'],[-5.8,19.5,9,'look']],speed:.8,ground:h,
    lines:['Head through the open door. Stay on the blue floor until you get the all-clear.']})
 ];
 const portal=K.archFrame(2.6,3.8,.7,{gem:0x80dbea,stone:'ashlarGrey',thick:.43});
 portal.position.copy(p(0,-33));root.add(portal);
 const opening=new T.Shape();opening.moveTo(-1.22,0);opening.lineTo(1.22,0);opening.lineTo(1.22,2.26);
 opening.absarc(0,2.26,1.22,0,Math.PI,false);opening.lineTo(-1.22,0);
 const shimmer=new T.MeshBasicMaterial({color:0x60bada,transparent:true,opacity:.66,side:T.DoubleSide,depthWrite:false});owned.push(shimmer);
 const curtain=mesh(new T.ShapeGeometry(opening,20),shimmer,0,0,.018,portal);curtain.castShadow=false;
 for(const side of [-1,1]){const foot=side*1.53;collider(foot,h(0,-33)+1.2,-33,.42,2.4,.62);}
 sign(-3.25,-32,['BACK TO HUB','Aurora Junction'],{width:3.8});
 ctx.addInteract({pos:p(0,-32.25),radius:3.05,label:'Return to Aurora Junction',act:()=>ctx.travel('hub',ctx.rescuePreview?'rescue-post':'arrival')});

 let last='',visual=0;
 function hud() {
  const label=practice.active?'Untimed practice · Follow the teal markers into the warming hut.'
   :practice.done?'Practice complete · Try the timed drill whenever you’re ready.'
   :drill.phase==='ready'?'Avalanche drill · Talk to Ranger Vale or open Drill briefing'
   :drill.phase==='evacuate'?`Warning · ${Math.ceil(drill.seconds)}s to reach the warming hut\nFollow the teal arrows.`
   :drill.phase==='shelter'?(inShelter(controller.pos)?`Sheltered · ${Math.ceil(drill.seconds)}s to all-clear\nStay on the blue floor.`:'Return to the blue floor inside the hut.')
   :drill.phase==='retry'?'Drill reset · Use Drill briefing when you’re ready'
   :'All clear · Drill complete. Explore or try again.';
  if(last!==label){ui.objective(label);last=label;}
 }
 function briefing() {
  ctx.pauseFor(true);
  const busy=drill.phase==='evacuate'||drill.phase==='shelter';
  const restartAtStation=()=>{controller.teleport(start,0);ctx.snapCamera();visual=0;};
  const begin=()=>{
   ui.closePanel();practice.stop();
   if(!drill.start())return;
   restartAtStation();ctx.audio.play('summit-warning');
   ui.banner('Avalanche warning','Follow the teal arrows to the hut',2200);hud();
  };
  const startPractice=()=>{ui.closePanel();drill.cancel();practice.start();restartAtStation();hud();};
  const endPractice=()=>{ui.closePanel();practice.stop();hud();};
  ui.openPanel('Snowline Station briefing',el('div',{class:'sr-brief'},
   el('p',{class:'sr-kicker'},'SUMMIT RESCUE  /  DRILL 01'),
   el('h3',{},'Avalanche at Snowline Pass'),
   el('p',{},practice.active?'Follow the teal trail markers at your own pace. Practice ends when you reach the blue floor inside the hut.':'This is a fictional drill. If you miss the timer in the scored run, you come back here without losing anything.'),
   practice.active?null:el('ol',{},el('li',{},'Follow the teal trail markers to the warming hut.'),el('li',{},'In the timed drill, go inside before the warning timer ends.'),el('li',{},`In the timed drill, stay on the blue floor for ${SHELTER_SECONDS} seconds.`)),
   busy?null:routeChoices(practice,begin,startPractice,endPractice),
   el('div',{class:'row end'},el('button',{class:'btn ghost',onclick:()=>ui.closePanel()},busy?'Resume drill':practice.active?'Resume practice':'Keep exploring'),
    busy||practice.active?null:el('button',{class:'btn',onclick:()=>ctx.travel('redbank-creek','start')},'Visit Redbank Creek'))
  ),{narrow:true,onClose:()=>ctx.pauseFor(false)});
 }
 ctx.addInteract({pos:p(-2.25,-23),radius:2.15,label:'Open the drill briefing',act:briefing});
 sign(-3.8,-23.5,['DRILL BOARD','Talk to a ranger first'],{width:2.7,bg:'#5c4248',trim:'#ffc06d'});
 return {
  id:'summit-rescue',atmosphere,music:'summit',ambience:'sky',
  enter(){controller.teleport(start,0);controller.setCheckpoint(start,0);ctx.hudAction('Drill briefing',briefing);hud();},
  update(dt){
   const pos=controller.pos;
   if(Math.abs(pos.x)>39||pos.z<-38||pos.z>42||pos.y<-5){
    drill.cancel();controller.teleport(start,0);ctx.snapCamera();visual=0;ui.toast('🧭','Back at Snowline Station','Stay close to the trail markers.');
   }
   if(practice.reach(inShelter(pos)))ui.banner('Practice complete','You found the warming hut!',2000);
   const event=practice.active||practice.done?null:drill.step(dt,inShelter(pos));
   if(drill.phase==='shelter')visual=Math.min(1,visual+dt/SHELTER_SECONDS);
   for(const npc of people)npc.update(dt,pos);
   if(event==='warning') {ctx.audio.play('summit-warning');ui.toast('⚠️','10 seconds left','Follow the teal markers to the warming hut.');}
   if(event==='shelter'){ui.toast('🛖','Safe inside','Wait for the all-clear on the blue floor.');}
   if(event==='retry'){controller.teleport(start,0);ctx.snapCamera();visual=0;ui.banner('Drill reset','Try again whenever you’re ready',2000);}
   if(event==='clear'||event==='new-clear'){
     ui.banner('All clear!',event==='new-clear'?'+25 Lux Tokens · First rescue drill complete':'Rescue drill complete',2400);
     ctx.audio.play('ui-confirm'); if(event==='new-clear')ctx.save('now');
   }
   hud();
  },
  frame(dt,t) {
   for(const npc of people)npc.frame(dt);
   const active=drill.phase==='evacuate'||drill.phase==='shelter';
   warningLamp.material.emissiveIntensity=active?(ctx.settings.reducedMotion?.9:.65+.42*Math.sin(t*5)**2):.16;
   plume.visible=drill.phase==='shelter'&&!ctx.settings.reducedMotion;
   if(plume.visible)for(let i=0;i<plumes.length;i++){
      const f=(visual*.86+i*.037)%1,o=plumes[i];
      o.position.set(33-f*18+1.8*Math.sin(i*14),h(24,13)+15*(1-f)**1.65+.6*Math.sin(i*14),15+f*19+3.8*Math.sin(i*3.7));
      o.scale.setScalar(.6+f*2.5+Math.abs(Math.sin(i))*1.6);
   }
  },
  mapPanel() {
   ctx.pauseFor(true);
   const map=el('canvas',{id:'mapCanvas',width:460,height:320,'aria-label':'Summit Rescue: station at the bottom, teal trail up to the warming hut. Amber marks the closed slope on the right.'});
   const g=map.getContext('2d'), X=x=>211+x*4.7,Z=z=>166-z*3.8;
   g.fillStyle='#dbe9f4';g.fillRect(0,0,460,320);
   g.fillStyle='#a7bacf';g.beginPath();g.moveTo(314,30);g.lineTo(450,12);g.lineTo(449,244);g.lineTo(343,207);g.closePath();g.fill();
   g.strokeStyle='#317b86';g.lineWidth=8;g.beginPath();for(let z=-27;z<=27;z+=1) z===-27?g.moveTo(X(route(z)),Z(z)):g.lineTo(X(route(z)),Z(z));g.stroke();
   g.font='bold 16px system-ui';
   for(const [x,z,label] of [[0,-26,'Snowline Station'],[0,27,'Warming hut'],[29,8,'Closed slope']]) {
    g.fillStyle='#173d52';g.beginPath();g.arc(X(x),Z(z),5,0,7);g.fill();g.fillText(label,X(x)+11,Z(z)+5);
   }
   g.fillStyle='#bb3d38';g.beginPath();g.arc(X(controller.pos.x),Z(controller.pos.z),7,0,7);g.fill();
   ui.openPanel('Snowline Pass trail map',el('div',{},map,el('p',{},'Red dot: you. Follow the teal route from the station to the warming hut.'),el('button',{class:'btn primary',onclick:()=>ui.closePanel()},'Back to the trail')),{onClose:()=>ctx.pauseFor(false)});
  },
  exit(){ctx.hudAction(null);ui.objective('');},
  dispose(){for(const npc of people)npc.dispose();for(const m of owned)m.dispose();}
 };
}
