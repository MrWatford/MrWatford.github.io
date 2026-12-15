import * as T from '../../lib/three.module.min.js';
import * as K from '../engine/kit.js';
import { NPC } from '../engine/npc.js';
import { DEFAULT_LOOK } from '../avatar/catalog.js';
import { el } from '../ui/ui.js';
import { routePractice, routeChoices } from './rescue-route-practice.js';
import { makeDrill } from './summit-rescue-drill.js';

const V=T.Vector3, smooth=T.MathUtils.smoothstep;
const A={top:0x3b91b7,horizon:0xffe0b0,bottom:0xa37e79,sunColor:0xffd195,sunDir:[-.51,.57,.57],sunIntensity:2.7,
 skyLight:0xd4e8ff,groundLight:0xc08a57,hemi:1.13,fog:0xe7bd9d,fogNear:42,fogFar:150,exposure:1.03,
 bloom:.085,bloomThreshold:1.38,saturation:1.05,contrast:1.07,clouds:.37,cloudShade:0xd6b6b3,envIntensity:.44};
export const REDBANK={evac:33,hold:5,award:'summit-rescue:redbank-cleared',tokens:25,xp:35,reason:'Redbank Creek drill'};
export const creekX=z=>4+2.7*Math.sin((z-5)*.083);
export const trailX=z=>-3.6-4.9*smooth(z,-18,21)+2*smooth(z,19,29);
const lowWater=-.62, highWater=1.27;
export function terrainY(x,z) {
 const bank=1-smooth(Math.abs(x-creekX(z)),2,6.2);
 const rise=4.15*smooth(z,1,25)*(1-smooth(x,-2.8,.4));
 return .62-.08*Math.cos(x*.41)+.11*Math.sin(z*.27)-1.72*bank+rise;
}
export const onOverlook=p=>p.y>=4.1&&p.x>-10.65&&p.x<-3.45&&p.z>=24&&p.z<=31.9;
export const floodLevel=(seconds,left=REDBANK.evac)=>T.MathUtils.lerp(lowWater,highWater,smooth(left-seconds,1,left));

export function create(ctx) {
 const {root,physics,controller,ui}=ctx, drill=makeDrill(ctx.state,REDBANK), practice=routePractice();
 const own=[], low=ctx.quality.foliage<.6;
 const mat=(c,d={})=>{const m=new T.MeshStandardMaterial({color:c,roughness:.89,...d});own.push(m);return m;};
 const clay=mat(0xb86943), ochre=mat(0xc88d53), rock=mat(0x81514a), cobble=mat(0x9d7a66),
 wood=mat(0x624436), plank=mat(0xb6885d), steel=mat(0x284d52),
 gold=mat(0xffd17a,{emissive:0xd99442,emissiveIntensity:.44}),
 green=mat(0x95dfbf,{emissive:0x399478,emissiveIntensity:.38});
 const at=(x,z,y=.03)=>new V(x,terrainY(x,z)+y,z);
 const mesh=(g,m,x,y,z,parent=root)=>{
  const o=new T.Mesh(g,m);o.position.set(x,y,z);o.castShadow=!!ctx.quality.shadows;o.receiveShadow=true;parent.add(o);return o;
 };
 const box=(w,h,d,m,x,y,z,parent)=>mesh(new T.BoxGeometry(w,h,d),m,x,y,z,parent);
 const solid=(w,h,d,x,y,z,surface='wood')=>physics.box(new V(x,y,z),new V(w/2,h/2,d/2),{surface});
 physics.setGround(terrainY,(x,z)=>Math.abs(trailX(z)-x)<2?'stone':'sand');
 const floor=new T.PlaneGeometry(93,113,low?44:62,low?55:72).rotateX(-Math.PI/2);
 const a=floor.attributes.position, rgb=new Float32Array(a.count*3);
 const colors=[0xc57855,0xdeaa77,0xc4a58a,0x785d54].map(q=>new T.Color(q)), c=new T.Color();
 for(let i=0;i<a.count;i++) {
    const x=a.getX(i),z=a.getZ(i);a.setY(i,terrainY(x,z)-.014);
    c.copy(colors[0]).lerp(colors[1],.45+.19*Math.sin(x*.19+z*.34)+.14*Math.sin(x*1.14+z*.45));
    c.lerp(colors[2],.94*(1-smooth(Math.abs(x-trailX(z)),1.74,2.67)));
    c.lerp(colors[3],.83*(1-smooth(Math.abs(x-creekX(z)),2.3,5.2)));
    c.toArray(rgb,i*3);
 }
 floor.setAttribute('color',new T.BufferAttribute(rgb,3));floor.computeVertexNormals();
 mesh(floor,mat(0xffffff,{vertexColors:true}),0,0,0).castShadow=false;
 // Layered eroded cliffs in rust, pale ochre and mauve. Built as bands, not a flat backdrop.
 const stripeColors=[0xb55f4e,0xd99a68,0xb87855,0xf2b97e,0xb86d55,0xd7a98c].map(q=>new T.Color(q));
 const stoneMat=mat(0xffffff,{flatShading:true,vertexColors:true,side:T.DoubleSide});
 for(const [x,z,w,h,seed] of [[-26,-27,11,11,4],[-31,-7,10,16,5],[-30,13,12,19,15],[-29,35,14,20,22],[-9,49,14,20,8],[14,53,14,23,18],[33,39,16,23,27],[32,13,14,17,6],[29,-12,12,19,32],[39,-32,14,24,13],[-43,67,19,27,3],[41,73,23,32,19]]) {
   const g=K.cliffRock(w,h,seed,low?10:15), p=g.attributes.position, color=new Float32Array(p.count*3);
   for(let i=0;i<p.count;i++){
      const yy=p.getY(i),j=Math.max(0,Math.min(5,Math.floor(yy/h*6)));
      c.copy(stripeColors[j]).lerp(colors[3],.08+.1*Math.sin(p.getX(i)*.48+seed));
      c.toArray(color,i*3);
   }
   g.setAttribute('color',new T.BufferAttribute(color,3));g.computeVertexNormals();
   mesh(g,stoneMat,x,-1.8,z).castShadow=false;
 }
 const scatter=new K.Scatter(root,{shadows:!low});
 for(let i=0;i<(low?38:66);i++){
    const x=(i%2?1:-1)*(10.5+13*Math.abs(Math.sin(i*5.71))),z=-30+((i*4.42)%66);
    if(z>19&&z<32&&x<0&&x>-12)continue;
    const y=terrainY(x,z);
    if(i%3)scatter.add('creekRock'+i%2,()=>[{geo:K.cliffRock(.93,.57,12+i%2,7),mat:i%2?clay:ochre,cast:true}],x,y,z,i,.44+Math.abs(Math.cos(i)));
    else scatter.add('bankTree'+i%2,()=>K.treeParts(i%2?'lime':'oak',i%2?3:7),x,y,z,i,.52+.38*Math.abs(Math.sin(i)));
 }
 scatter.build();
 // A rising surface spreads only into the low ground; the elevated refuge never gets covered.
 const water=K.mat('water').clone();own.push(water);water.color.set(0x2c9c91);water.transparent=true;water.opacity=.86;
 if(low){water.normalMap=null;water.opacity=.91;}
 const plane=mesh(new T.PlaneGeometry(86,106).rotateX(-Math.PI/2),water,0,lowWater,0);
 plane.castShadow=false;plane.receiveShadow=false;plane.renderOrder=1;
 // Curved cream streaks make the creek visually legible even in Low or reduced motion.
 const foamMat=new T.MeshBasicMaterial({color:0xc7fae1,transparent:true,opacity:.54,depthWrite:false,side:T.DoubleSide});own.push(foamMat);
 const ripples=[];
 for(let i=0;i<(low?14:28);i++){
   const o=mesh(new T.PlaneGeometry(.33+.57*Math.abs(Math.sin(i)),1.25+1.9*Math.abs(Math.cos(i)),1,1).rotateX(-Math.PI/2),foamMat,0,0,0);
   o.castShadow=false;o.receiveShadow=false;o.userData.anim=true;o.renderOrder=2;ripples.push(o);
 }
 // Route plaques, paired amber waymarkers and a water-level gauge at the trailhead.
 function sign(x,z,lines,w=3.4,bg='#3a4e4d',yaw=Math.PI) {
  const o=K.signpost(lines,{w,h:1.06,postH:2.17,bg,trim:'#ffc984',sizes:[46,25]});o.rotation.y=yaw;o.position.copy(at(x,z)); root.add(o);
 }
 const checkpoint=at(trailX(-24),-24);
 sign(trailX(-26)+3.75,-26,['REDBANK CREEK','Summit Rescue  /  02'],4.2);
 sign(-10.8,-8,['HIGH GROUND','Follow the amber markers'],3.75);
 sign(-12.15,14,['KEEP CLIMBING','Overlook straight ahead'],3.65);
 sign(-7.9,29.4,['SAFE OVERLOOK','Stay inside the marked area'],4.15);
 for(let z=-18;z<26;z+=5.6){
    for(const side of [-1,1]){
      const x=trailX(z)+side*2.65,y=terrainY(x,z);
      box(.16,1.03,.16,wood,x,y+.52,z);box(.32,.10,.31,steel,x,y+.94,z);
      mesh(new T.OctahedronGeometry(.18),gold,x,y+1.13,z);
    }
    const x=trailX(z), y=terrainY(x,z);
    for(const d of [-1,1]){
      const arrow=box(.17,.023,.61,gold,x+d*.24,y+.052,z);
      arrow.rotation.y=-d*.71;
    }
 }
 const gx=creekX(-16)-1.88,gz=-16,gy=terrainY(gx,gz);
 box(.31,3.27,.31,steel,gx,gy+1.63,gz);
 for(let i=0;i<9;i++)box(.37,.042,.38,i%3?plank:gold,gx,gy+.36+i*.32,gz);
 sign(gx+1.2,gz+1.0,['CREEK GAUGE','Watch the water rise'],2.75,'#5f4139');
 const float=mesh(new T.OctahedronGeometry(.23),gold,gx,lowWater+.12,gz);
 const alarm=mesh(new T.SphereGeometry(.27,10,7),mat(0xffaa68,{emissive:0xb9522f,emissiveIntensity:.2}),trailX(-22)+2.95,terrainY(trailX(-22)+2.95,-22)+2.35,-22);
 box(.19,2.3,.19,wood,alarm.position.x,alarm.position.y-1.15,-22);
 // Refuge: a shaded lookout pavilion, with the large central route left open and walkable.
 const ox=-7.15,oz=28.0,oy=terrainY(ox,oz);
 box(7.5,.18,8.26,steel,ox,oy+.11,oz);solid(7.5,.18,8.26,ox,oy+.11,oz);
 box(6.76,.031,7.60,mat(0x488d76),ox,oy+.223,oz);
 for(const side of [-1,1]){
    const x=ox+side*3.55;
    box(.15,.041,7.64,green,x,oy+.245,oz);
    for(const z of [oz-3.7,oz+3.68]){
      box(.27,3.23,.28,wood,x,oy+1.70,z);solid(.27,3.23,.28,x,oy+1.70,z);
      mesh(new T.SphereGeometry(.11,9,6),gold,x,oy+2.65,z-.19);
    }
    const tarp=box(4.13,.15,8.3,side===1?steel:mat(0x3c6d64),ox+side*1.96,oy+3.47,oz);
    tarp.rotation.z=-side*.12;
    box(.19,.19,8.36,plank,ox+side*3.75,oy+3.22,oz);
    const bench=box(.65,.17,3.8,plank,x-side*.49,oy+.68,oz+.41);
    solid(.65,.17,3.8,bench.position.x,bench.position.y,bench.position.z);
 }
 box(7.3,.23,.18,plank,ox,oy+3.20,oz-4.21);
 box(6.8,.22,.33,green,ox,oy+.24,oz-4.05);
 box(6.8,.28,.22,wood,ox,oy+1.18,oz+4.10);solid(6.8,.28,.22,ox,oy+1.18,oz+4.10);
 const ranger=new NPC(ctx,{name:'Ranger Mesa',look:{...DEFAULT_LOOK,body:'sturdy',skin:4,top:'top-flannel',topColor:4,bottom:'bottom-cargo',shoes:'shoes-boots',hat:'hat-sun',hatColor:1},route:[[-6.72,-21.2,8,'wave'],[-6.91,-20.7,8,'look']],speed:.92,ground:terrainY,
  lines:['Head away from the creek and take the marked path uphill. You can explore the route before starting.','The green floor at the overlook is where you wait for the all-clear.']});
 const portal=K.archFrame(2.6,3.55,.6,{gem:0xc9845a,stone:'ashlarGrey',thick:.42});
 portal.position.copy(at(trailX(-32),-32));root.add(portal);
 const inlet=new T.Shape();inlet.moveTo(-1.2,0);inlet.lineTo(1.2,0);inlet.lineTo(1.2,2.02);inlet.absarc(0,2.02,1.2,0,Math.PI,false);inlet.lineTo(-1.2,0);
 const portalMat=new T.MeshBasicMaterial({color:0xeaa467,transparent:true,opacity:.63,depthWrite:false,side:T.DoubleSide});own.push(portalMat);
 mesh(new T.ShapeGeometry(inlet,16),portalMat,0,0,.05,portal).castShadow=false;
 sign(trailX(-31)-3.45,-31,['BACK TO HUB','Aurora Junction'],3.45);
 ctx.addInteract({pos:at(trailX(-31),-31),radius:2.75,label:'Return to Aurora Junction',act:()=>ctx.travel('hub',ctx.rescuePreview?'rescue-post':'arrival')});

 let last='', level=lowWater;
 function hud(){
  const label=practice.active?'Untimed practice · Follow the amber markers to the green floor at the overlook.'
    :practice.done?'Practice complete · Try the timed drill whenever you’re ready.'
    :drill.phase==='ready'?'Redbank Creek · Speak to Ranger Mesa or open Drill briefing'
    :drill.phase==='evacuate'?`Rising water · ${Math.ceil(drill.seconds)}s to reach high ground\nFollow the amber trail uphill.`
    :drill.phase==='shelter'?`On high ground · ${Math.ceil(drill.seconds)}s to all-clear\nStay on the green floor.`
    :drill.phase==='retry'?'Drill reset · Use Drill briefing when you’re ready'
    :'All clear · Redbank Creek drill complete.';
  if(last!==label){last=label;ui.objective(label);}
 }
 function setLevel(n){level=n;plane.position.y=n;float.position.y=n+.16;}
 function briefing(){
   ctx.pauseFor(true);
   const active=['evacuate','shelter'].includes(drill.phase);
   const button=(label,fn,kind='')=>el('button',{class:'btn '+kind,onclick:fn},label);
   const restartAtStation=()=>{setLevel(lowWater);controller.teleport(checkpoint,0);ctx.snapCamera();};
   const start=()=>{
      ui.closePanel();practice.stop();if(!drill.start())return;
      restartAtStation();
      ctx.audio.play('summit-warning');ui.banner('High water warning','Follow the amber markers uphill',2300);hud();
   };
   const startPractice=()=>{ui.closePanel();drill.cancel();practice.start();restartAtStation();hud();};
   const endPractice=()=>{ui.closePanel();practice.stop();hud();};
   ui.openPanel('Redbank Creek briefing',el('div',{class:'sr-brief'},
     el('p',{class:'sr-kicker'},'SUMMIT RESCUE  /  DRILL 02'),el('h3',{},'Rising water at Redbank Creek'),
     el('p',{},practice.active?'The water stays low. Follow the amber trail to the green floor at the overlook to finish practice.':'This is a fictional drill. If water reaches you in the timed run, it resets without costing you anything.'),
     practice.active?null:el('ol',{},el('li',{},'Leave the creek and follow the amber trail uphill.'),el('li',{},'Reach the green floor at the overlook.'),el('li',{},'In the timed drill, wait there for the all-clear.')),
     active?null:routeChoices(practice,start,startPractice,endPractice),
     el('div',{class:'row end'},button(active?'Resume drill':practice.active?'Resume practice':'Keep exploring',()=>ui.closePanel(),'ghost'),
       active||practice.active?null:button('Visit Snowline Pass',()=>ctx.travel('summit-rescue','start')))),
     {narrow:true,onClose:()=>ctx.pauseFor(false)});
 }
 ctx.addInteract({pos:at(-5.35,-23.7),radius:2.2,label:'Open the drill briefing',act:briefing});
 return {
  id:'redbank-creek',atmosphere:A,music:'summit',ambience:'creek',
  enter(){controller.teleport(checkpoint,0);controller.setCheckpoint(checkpoint,0);ctx.hudAction('Drill briefing',briefing);hud();},
  update(dt){
    const p=controller.pos;
    if(Math.abs(p.x)>34||p.z<-37||p.z>42||p.y<-5){
      drill.cancel();controller.teleport(checkpoint,0);ctx.snapCamera();setLevel(lowWater);ui.toast('🧭','Back at Redbank Station','Stay on the marked route.');
    }
    if(practice.reach(onOverlook(p)))ui.banner('Practice complete','You reached the overlook!',2000);
    let event=null;
    if(practice.active||practice.done) { /* creek stays low, no awards */ }
    else if(drill.phase==='shelter'&&!onOverlook(p))event=drill.fail();
    else if(drill.phase==='evacuate'&&!onOverlook(p)&&p.y<level-.15)event=drill.fail();
    else event=drill.step(dt,onOverlook(p));
    if(drill.phase==='evacuate')setLevel(floodLevel(drill.seconds));
    if(drill.phase==='shelter')setLevel(Math.min(highWater,level+dt*.22));
    if(event==='warning'){ctx.audio.play('summit-warning');ui.toast('⚠️','10 seconds left','Take the amber trail to the overlook.');}
    if(event==='shelter')ui.toast('🛖','On high ground','Stay on the green floor until all clear.');
    if(event==='retry'){
      setLevel(lowWater);controller.teleport(checkpoint,0);ctx.snapCamera();ui.banner('Drill reset','Try the uphill route when you’re ready',2400);
    }
    if(event==='clear'||event==='new-clear'){
      setLevel(lowWater);ctx.audio.play('ui-confirm');
      ui.banner('All clear!',event==='new-clear'?'+25 Lux Tokens · First Redbank clear':'Redbank Creek drill complete',2300);
      if(event==='new-clear')ctx.save('now');
    }
    ranger.update(dt,p);hud();
  },
  frame(dt,t){
    ranger.frame(dt);
    alarm.material.emissiveIntensity=drill.phase==='evacuate'?(ctx.settings.reducedMotion?.84:.5+.35*Math.sin(3*t)**2):.18;
    for(let i=0;i<ripples.length;i++){const z=-38+((i*6.61-(ctx.settings.reducedMotion?0:1.25*t))%79+79)%79;
      ripples[i].position.set(creekX(z)+1.17*Math.sin(i*3.99),level+.025,z);
    }
  },
  mapPanel(){
    ctx.pauseFor(true);
    const map=el('canvas',{id:'mapCanvas',width:460,height:320,'aria-label':'Redbank Creek map: amber trail runs from Station at the bottom to Overlook at the top. The creek is marked blue.'});
    const g=map.getContext('2d'), X=x=>225+x*8,Z=z=>175-z*4.3;
    g.fillStyle='#dbad83';g.fillRect(0,0,460,320);
    g.strokeStyle='#408e91';g.lineWidth=30;g.beginPath();for(let z=-34;z<=39;z++)z===-34?g.moveTo(X(creekX(z)),Z(z)):g.lineTo(X(creekX(z)),Z(z));g.stroke();
    g.strokeStyle='#833e21';g.lineWidth=7;g.beginPath();for(let z=-24;z<=28;z++)z===-24?g.moveTo(X(trailX(z)),Z(z)):g.lineTo(X(trailX(z)),Z(z));g.stroke();
    g.font='bold 16px system-ui';g.textAlign='right';g.fillStyle='#432923';g.fillText('Station',X(-5)-10,Z(-24)+6);g.fillText('Overlook',X(-7)-10,Z(28)+6);
    g.fillStyle='#a42827';g.beginPath();g.arc(X(controller.pos.x),Z(controller.pos.z),6,0,7);g.fill();
    ui.openPanel('Redbank Creek trail map',el('div',{},map,el('p',{},'Red dot: you. Follow the brown route away from the blue creek and up to the overlook.'),el('button',{class:'btn primary',onclick:()=>ui.closePanel()},'Back to the trail')),{onClose:()=>ctx.pauseFor(false)});
  },
  exit(){ctx.hudAction(null);ui.objective('');},dispose(){ranger.dispose();for(const m of own)m.dispose();}
 };
}
