import * as T from '../../lib/three.module.min.js';
import * as K from '../engine/kit.js';
import { expedition } from './wildshore-progress.js';
import { el } from '../ui/ui.js';
import { WILDLIFE, buildWildlife, journalBody } from './wildshore-wildlife.js';
import { campPlanBody } from './wildshore-camp.js';

const V=T.Vector3;
const h=(x,z)=>.42*Math.sin(x*.09)*Math.cos(z*.075)
 +2.6*Math.exp(-((x-30)**2+(z+27)**2)/340)
 +1.75*Math.exp(-((x+28)**2+(z+22)**2)/290)
 -Math.max(0,z-29+2*Math.sin(x*.10))*.18;
const nodes=[
 ['wood','west-grove',-18,-11],['wood','driftwood',-21,25],['wood','pine-rise',19,-19],['wood','trail-bend',24,13],
 ['stone','split-rock',-23,-28],['stone','pebble-bank',16,24],['stone','lookout',33,-26],
];
const A={top:0x237d9c,horizon:0xd5f0df,bottom:0x98b8b4,sunColor:0xffeabf,sunDir:[-.55,.68,.35],sunIntensity:2.5,skyLight:0xc6edf1,groundLight:0x6b8153,hemi:1.15,fog:0xc5e0db,fogNear:45,fogFar:132,exposure:1.04,bloom:.07,bloomThreshold:1.4,saturation:1.06,contrast:1.03,clouds:.65,cloudShade:0xafcdd4,envIntensity:.55};
export function create(ctx){
 const {root:r,physics:phys}=ctx, e=expedition(ctx.state), own=[], food=[];
 const y=(x,z)=>h(x,z);
 const point=(x,z)=>new V(x,y(x,z)+.06,z);
 const pos=(o,x,z,dy=0)=>{o.position.set(x,y(x,z)+dy,z);r.add(o);return o;};
 const mat=(color,extra={})=>{const m=new T.MeshStandardMaterial({color,...extra});own.push(m);return m;};
 const cliff=K.mat("cliff");
 const pine=mat(0x245f50), wood=mat(0x81513a), lightWood=mat(0xd7a86f), pebble=mat(0x839b9a), canvas=mat(0xd9b757), coral=mat(0xffdb8c), cloth=mat(0x257c74);
 const mesh=(geo,m)=>{const o=new T.Mesh(geo,m);o.castShadow=!!ctx.quality.shadows;o.receiveShadow=true;return o;};
 const box=(w,b,d,m)=>mesh(new T.BoxGeometry(w,b,d),m);
 const marker=(x,z,dy=1.2)=>{const o=pos(mesh(new T.OctahedronGeometry(.23),coral),x,z,dy);o.userData.anim=true;food.push([o,dy,x,z]);return o;};
 const interact=(x,z,label,act,radius=2.5)=>ctx.addInteract({pos:point(x,z),radius,get label(){return typeof label==='function'?label():label;},act});
 const fx=(icon,label,detail='',sound='ui-confirm')=>{ctx.audio.play(sound);ctx.ui.toast(icon,label,detail);objective();};
 const sign=(x,z,lines)=>pos(K.signpost(lines,{w:3,bg:'#174f49'}),x,z);
 phys.setGround(h,(x,z)=>z>24?'sand':'grass');
 let low=ctx.quality.foliage<.6;
 function buildGround(fast){
 const ground=new T.PlaneGeometry(96,88,fast?46:72,fast?44:66);ground.rotateX(-Math.PI/2);ground.translate(0,0,-3);
 const p=ground.attributes.position,uv=ground.attributes.uv, colors=new Float32Array(p.count*3);
 const c=new T.Color(), green=new T.Color(0x91a66b), damp=new T.Color(0x607c67), sand=new T.Color(0xe9cea0), trail=new T.Color(0xcab695);
 for(let i=0;i<p.count;i++){
   const x=p.getX(i),z=p.getZ(i);p.setY(i,y(x,z)-.015);uv.setXY(i,x/4,z/4);
   c.copy(green).lerp(damp,.44+.27*Math.sin(x*.35+z*.15)+.18*Math.sin(z*.43));
   c.lerp(sand,T.MathUtils.smoothstep(z+2*Math.sin(x*.1),17,30));
   if(z<26)c.lerp(trail,(1-T.MathUtils.smoothstep(Math.abs(x-1.5*Math.sin((z+34)/8.7)),1.4,2.75))*.94);
   c.toArray(colors,i*3);
 }
 ground.setAttribute('color',new T.BufferAttribute(colors,3));ground.computeVertexNormals();
 return ground;
 }
 const earth=K.mat('grass').clone();earth.color.set(0xffffff);earth.vertexColors=true;own.push(earth);
 const terrain=mesh(buildGround(low),earth);terrain.castShadow=false;r.add(terrain);
 const water=K.mat('water').clone();own.push(water);water.color.set(0x389797);water.opacity=.88;
 const waveNormals=water.normalMap;if(low)water.normalMap=null;
 const sea=mesh(new T.PlaneGeometry(170,116).rotateX(-Math.PI/2),water);sea.position.set(0,-.86,87);sea.castShadow=false;sea.receiveShadow=false;r.add(sea);
 const foamMaterial=new T.MeshBasicMaterial({color:0xe0fff2,transparent:true,opacity:.42,depthWrite:false});own.push(foamMaterial);
 const foamVertices=[];
 for(let i=-45;i<45;i++){const z=x=>35-2*Math.sin(x*.1);foamVertices.push(i,-.83,z(i),i+1,-.83,z(i+1),i+1,-.83,z(i+1)+.42,i,-.83,z(i),i+1,-.83,z(i+1)+.42,i,-.83,z(i)+.42);}
 const foamGeo=new T.BufferGeometry();foamGeo.setAttribute('position',new T.Float32BufferAttribute(foamVertices,3));foamMaterial.side=T.DoubleSide;
 const foam=new T.Mesh(foamGeo,foamMaterial);foam.userData.anim=true;r.add(foam);
 // Offshore silhouettes give the horizon depth without adding collision or streaming assets.
 for(const [x,z,rad,ht,seed] of [[-37,63,8,6,27],[-13,74,5,4,19],[30,81,10,9,12],[46,72,6,5,33]]){
    const skerry=mesh(K.cliffRock(rad,ht,seed,12),cliff);
    skerry.position.set(x,-1.7,z);skerry.castShadow=false;r.add(skerry);
 }
 const scatter=new K.Scatter(r,{shadows:true});
 const distant=new T.Group();r.add(distant);
 const detail=new T.Group();r.add(detail);
 const distantSpots=[];
 for(let i=0;i<69;i++){const x=42*Math.sin(i*12.31),z=30*Math.cos(i*7.77)-7;
   if(Math.abs(x)<6||nodes.some(n=>Math.hypot(n[2]-x,n[3]-z)<3)||Math.hypot(x-27,z+9)<5||Math.hypot(x+29,z-7)<5)continue;
   const scale=.64+.53*Math.abs(Math.cos(i));
   if(Math.abs(x)>11)distantSpots.push([i,x,z,scale]);
   else scatter.add('wildpine'+i%4,()=>K.treeParts('pine',1+i%4),x,y(x,z),z,i,scale);
   phys.cyl(point(x,z),.31,2.8,{});
 }
 function distantPines(fast){
   const build=new K.Scatter(distant,{shadows:!fast});
   // Keep the layered silhouette but discard tiny needles/edge segments away from the trail.
   const simple=()=>{
     const trunk=new T.CylinderGeometry(.17,.25,4.05,5,1);trunk.translate(0,2,0);
     const tiers=[0,1,2].map(j=>{
       const layer=new T.ConeGeometry(1.65-j*.38,2.1-j*.08,6,1);
       layer.translate(0,2.17+j*1.22,0);
       return {geo:layer,mat:j%2?cloth:pine,cast:false};
     });
     return [{geo:trunk,mat:K.mat('bark'),cast:false},...tiers];
   };
   for(const [i,x,z,scale] of distantSpots){
     build.add(fast?'pines-fast':'pines-full'+(i%4),fast?simple:()=>K.treeParts('pine',1+i%4),x,y(x,z),z,i,scale);
   }
   build.build();
   if(fast)for(const o of distant.children)o.userData.wsOwnedGeo=true;
 }
 distantPines(low);
 for(let i=0;i<28;i++){const x=42*Math.cos(i*11.87),z=32*Math.sin(i*3.91);
   if(Math.abs(x)<4)continue;
   scatter.add('wildrocks'+i%4,()=>K.rockParts(1+i%4,false),x,y(x,z),z,i,.28+.38*Math.abs(Math.sin(i)));
 }
 // A trail of flat stepping stones connects the camp and shore.
 for(let j=0;j<24;j+=2){const z=-34+2.6*j,x=1.5*Math.sin(j*.3);pos(mesh(new T.CylinderGeometry(.67,.8,.12,6),pebble),x,z,.035);}
 for(const [x,z,radius,height] of [[-35,-40,7,12],[-24,-40,5,8],[27,-41,8,11],[39,-34,6,15],[44,-22,7,9],[-44,-23,5,9]]){
   pos(mesh(K.cliffRock(radius,height,radius+2),cliff),x,z,-1);
   phys.cyl(point(x,z),radius*.76,height*.85,{surface:'stone'});
 }
 for(const [x,z,scale,variant] of [[-5,-25,1.08,'oak'],[5,-24,1.16,'pine'],[-8,-24,1.35,'pine'],[8,-29,1.25,'oak'],[-7,-18,.87,'lime'],[8,-14,.9,'pine'],[-5,-12,.88,'pine'],[6,-11,.84,'oak'],[-9,-16,1.05,'pine'],[10,-21,1.06,'pine']]){
   scatter.add('trail'+variant,()=>K.treeParts(variant,19),x,y(x,z),z,x*.27,scale);
   phys.cyl(point(x,z),.32,3,{});
 }
 function scatterUndergrowth(target,start,end){
  for(let i=start;i<end;i++){
   const z=-37+(i*1.61)%67, x=(i%2?-1:1)*(2.7+(i*7.23)%18)+1.5*Math.sin((z+34)/8.7);
   const k=i%12;
   if(k<2)target.add('fern',()=>K.bushParts(0x638750,17),x,y(x,z),z,i,.65+.44*Math.abs(Math.sin(i)));
   else if(k<4)target.add('wildflower'+k,()=>K.flowerParts(k===2?0xf3d799:0xadacf4,13),x,y(x,z),z,i,.84+Math.abs(Math.cos(i)));
   else target.add('reed'+(k%2),()=>K.tuftParts(k%2?0x729354:0x95a75b,11),x,y(x,z),z,i,1.4+.85*Math.abs(Math.sin(i)));
  }
 }
 scatterUndergrowth(scatter,0,86);
 function extraFoliage(){
   if(detail.children.length)return;
   const extras=new K.Scatter(detail,{shadows:false});scatterUndergrowth(extras,86,240);extras.build();
 }
 if(!low)extraFoliage();detail.visible=!low;
 function syncGraphics(){
   const fast=ctx.quality.foliage<.6;if(fast===low)return;
   low=fast;const old=terrain.geometry;terrain.geometry=buildGround(low);old.dispose();
   water.normalMap=low?null:waveNormals;water.needsUpdate=true;
   const release=new Set();
   for(const o of distant.children){if(o.userData.wsOwnedGeo)release.add(o.geometry);o.dispose?.();}
   distant.clear();for(const g of release)g.dispose();
   distantPines(low);if(!low)extraFoliage();detail.visible=!low;
 }
 for(const [x,z,variant] of [[-4,-28,1],[4,-26,2],[-4,-19,3],[4,-13,1],[-4,-3,2],[4,1,3],[3,25,1]]){
   scatter.add('cairn'+variant,()=>K.rockParts(variant,true),x,y(x,z),z,variant,1.2);
 }
 for(const [x,z] of [[-3.4,-27],[3.6,-10],[-3.8,-3],[3.7,24]])scatter.add('beacon',K.lampParts,x,y(x,z),z,.2,.63);
 scatter.build();
 // A weathered viewing rail and a short slatted fishing deck frame the waterline.
 for(const x of [-1.42,1.42])for(const z of [24,26,28,30])pos(box(.16,1.0,.16,wood),x,z,.5);
 for(const x of [-1.42,1.42])pos(box(.13,.13,6.1,lightWood),x,27,.88);
 for(let i=0;i<15;i++)pos(box(2.9,.10,.35,i%3?wood:lightWood),0,24+i*.43,.075);
 sign(2,-26,['WILDSHORE','Base camp ahead','Look for gold trail markers']);
 sign(3,-5,['BASE CAMP','Wood and stone','Build at the workbench']);
 sign(-1,23,['TIDE POOL','Cast from the bank','Watch the bobber']);
 for(const [type,id,x,z] of nodes){
   const item=type==='wood'?box(.38,.36,.9,lightWood):mesh(new T.DodecahedronGeometry(.42),pebble);pos(item,x,z,.4);item.rotation.y=1.2;
   const m=marker(x,z);
   const refresh=()=>{item.visible=m.visible=!e.taken(type,id);};refresh();
   ctx.addInteract({pos:point(x,z),radius:2,get label(){return type==='wood'?'Gather wood':'Collect stone';},enabled:()=>!e.taken(type,id),act:()=>{if(e.gather(type,id)){refresh();fx(type==='wood'?'🪵':'🪨',type==='wood'?'Wood gathered':'Stone gathered');}}});
 }
 pos(box(2,.15,.9,lightWood),2.2,-4,.85);
 phys.box(new V(2.2,y(2.2,-4)+.44,-4),new V(.95,.44,.40),{surface:'wood'});
 for(const x of [-.8,.8])pos(box(.18,.84,.66,wood),2.2+x,-4,.43);
 const tent=new T.Group();pos(tent,2.85,1,.03);
 const roof= new T.BufferGeometry(), w=1.44, d=1.78, ridge=1.90;
 roof.setAttribute('position',new T.Float32BufferAttribute([
  -w,.26,-d,0,ridge,-d,0,ridge,d, -w,.26,-d,0,ridge,d,-w,.26,d,
  0,ridge,-d,w,.26,-d,w,.26,d, 0,ridge,-d,w,.26,d,0,ridge,d,
  -w,.26,d,0,ridge,d,w,.26,d
 ],3));roof.computeVertexNormals();
 canvas.side=T.DoubleSide;tent.add(mesh(roof,canvas));
 const floor=box(2.7,.14,3.4,wood);floor.position.y=.04;tent.add(floor);
 for(const z of [-1.78,1.78]){const post=box(.10,1.9,.10,lightWood);post.position.set(0,.98,z);tent.add(post);}
 const ridgepole=box(.10,.10,3.7,lightWood);ridgepole.position.y=1.92;tent.add(ridgepole);
 const upgrade=new T.Group();tent.add(upgrade);
 const banner=box(.74,.61,.06,cloth);banner.position.set(.73,1.35,-1.78);upgrade.add(banner);
 for(const z of [-1.52,-1.12,-.72,-.32]){const plank=box(2.2,.07,.34,lightWood);plank.position.set(0,.13,z);upgrade.add(plank);}
 const supply=box(.60,.42,.48,lightWood);supply.position.set(.70,.30,.95);upgrade.add(supply);
 const campDetail=new T.Group();pos(campDetail,4.7,.1,.01);
 function fixture(geo,m,x,z,dy){const o=mesh(geo,m);o.position.set(x,y(4.7+x,.1+z)-y(4.7,.1)+dy,z);campDetail.add(o);return o;}
 const tableTop=fixture(K.roundBox(1.48,.12,.76,.045,2,1),lightWood,0,0,.80);
 for(const x of [-.60,.60])for(const z of [-.25,.25])fixture(new T.BoxGeometry(.12,.77,.12),wood,x,z,.38);
 const paper=fixture(new T.BoxGeometry(.43,.017,.33),mat(0xffeac1),-.28,.06,.87);paper.rotation.y=.12;
 for(let i=0;i<3;i++)fixture(new T.BoxGeometry(.28,.007,.012),cloth,-.27,-.012+i*.084,.884);
 const lantern=fixture(new T.CylinderGeometry(.118,.13,.31,8),mat(0xefba62,{emissive:0xc68635,emissiveIntensity:.75}),.46,-.10,1.025);
 fixture(new T.ConeGeometry(.164,.14,8),wood,.46,-.10,1.23);
 fixture(new T.CylinderGeometry(.153,.15,.085,8),wood,.46,-.10,.86);
 const picnic=fixture(K.roundBox(.85,.18,.51,.055,2,1),cloth,-.07,.70,.48);
 for(const x of [-.4,.24])fixture(new T.BoxGeometry(.13,.38,.38),wood,x,.70,.19);
 void tableTop;void lantern;void picnic;
 function shelter(){tent.visible=e.camp;upgrade.visible=e.upgraded;campDetail.visible=e.upgraded;}
 shelter();
 function campWorkbench(){
   ctx.pauseFor(true);
   const body=campPlanBody(e,id=>{
     const made=id==='shelter'?e.build():id==='upgrade'?e.upgrade():false;
     if(!made)return;
     shelter();ctx.ui.closePanel();ctx.save?.('now');
     if(id==='shelter')fx('⛺','Shelter built','+25 Lux Tokens · Fishing is now open');
     else fx('🌿','Ranger camp built','+30 Lux Tokens · Expedition complete');
   },()=>ctx.ui.closePanel());
   ctx.ui.openPanel('Wildshore workbench',body,{cls:'wide',onClose:()=>ctx.pauseFor(false)});
 }
 interact(.65,-4,()=>e.camp?(e.upgraded?'Review camp plans':'Upgrade the shelter'):'Build the shelter',campWorkbench);
 const wildlife=WILDLIFE.map(w=>{
   const model=buildWildlife(w,mat,ctx.quality);
   r.add(model.root);model.pose(0,y,ctx.settings.reducedMotion);
   const mk=marker(w.x,w.z);
   mk.visible=!e.taken('seen',w.id);
   ctx.addInteract({pos:point(w.x,w.z),radius:2.6,label:'Observe '+w.name.toLowerCase(),enabled:()=>!e.taken('seen',w.id),act:()=>{
      if(e.observe(w.id)){mk.visible=false;fx('🔎',w.name+' recorded','A new field note is in your journal.');}
   }});
   return {w,model};
 });
 function openJournal(){
   ctx.pauseFor(true);
   const body=journalBody(e,id=>e.taken('seen',id));
   body.append(el('div',{class:'row end'},el('button',{class:'btn primary',onclick:()=>ctx.ui.closePanel()},'Back to the trail')));
   ctx.ui.openPanel('Wildshore field journal',body,{cls:'wide',onClose:()=>ctx.pauseFor(false)});
 }
 let cast=0,bite=false;
 const bob=new T.Group();bob.position.set(0,-.49,35.4);r.add(bob);bob.visible=false;
 const red=mat(0xc34b30,{emissive:0x762211,emissiveIntensity:.18}), shell=mat(0xfff3c8);
 bob.add(mesh(new T.SphereGeometry(.24,12,10,0,Math.PI*2,0,Math.PI/2),red));
 bob.add(mesh(new T.SphereGeometry(.24,12,10,0,Math.PI*2,Math.PI/2,Math.PI/2),shell));
 const stem=mesh(new T.CylinderGeometry(.035,.035,.25,6),shell);stem.position.y=.25;bob.add(stem);
 const rippleMaterials=[],ripples=[0,1].map(i=>{
   const m=new T.MeshBasicMaterial({color:0xf5fff1,transparent:true,opacity:.55,side:T.DoubleSide,depthWrite:false});own.push(m);rippleMaterials.push(m);
   const a=new T.Mesh(new T.RingGeometry(.48,.56,28).rotateX(-Math.PI/2),m);
   a.position.set(0,-.77,35.4);a.userData.anim=true;a.visible=false;r.add(a);return a;
 });
 const fishMarker=marker(0,27);
 function fishAction(){
   if(!e.camp){fx('🎣','Build the shelter first','Then come back to the tide pool.');return;}
   if(e.fish){fx('🎣','Catch already logged');return;}
   if(!cast){cast=2.2;bite=false;bob.visible=true;fx('🎣','Line cast','Wait for “Bite!” then interact again.','wildshore-cast');return;}
   if(bite){cast=0;bite=false;bob.visible=false;if(e.catchFish())fx('🐟','Catch logged','+5 Lux Tokens · Fish released');}
   else fx('🎣','Not yet','Wait for the bite.');
 }
 interact(0,27,()=>bite?'Reel in!':cast?'Watch the bobber':'Cast a line',fishAction,3);
 const gate=pos(K.archFrame(2.5,3.4,.68,{gem:0x7adaca,stone:'ashlarGrey',thick:.48}),0,-37.5);
 const gateLight=mat(0x4bc3ae,{emissive:0x2f9486,emissiveIntensity:.34,side:T.DoubleSide,transparent:true,opacity:.65,depthWrite:false});
 const opening=new T.Shape();opening.moveTo(-1.20,0);opening.lineTo(1.20,0);opening.lineTo(1.20,2);
 opening.absarc(0,2,1.20,0,Math.PI,false);opening.lineTo(-1.20,0);
 const gateSurface=mesh(new T.ShapeGeometry(opening,20),gateLight);gateSurface.castShadow=false;gate.add(gateSurface);
 sign(-2.7,-36.6,['AURORA JUNCTION','Return portal']);
 interact(0,-36.5,'Return to Aurora Junction',()=>ctx.travel('hub','arrival'),3.4);
 const start=point(0,-30);
 function objective(){
   const s=!e.camp?`Build camp · Wood ${e.wood}/4 · Stone ${e.stones}/3\n${e.wood===4&&e.stones===3?'Return to the camp workbench.':'Follow the trail or open Map to find supplies.'}`:!e.upgraded?`Upgrade camp · Fishing ${e.fish?'1':'0'}/1 · Wildlife ${e.sightings}/2\n${e.fish&&e.sightings===2?'Return to the camp workbench.':!e.fish?'Try the dock south of camp.':'Open Map to find wildlife observation spots.'}`:'Expedition complete · Explore or return to Aurora Junction';
   ctx.ui.objective(s);
 }
 return {id:'wildshore',music:'wildshore',ambience:'wildshore',atmosphere:A,
  enter(){ctx.controller.teleport(start,0);ctx.controller.setCheckpoint(start,0);ctx.hudAction?.('Field journal',openJournal);objective();},
  update(dt){const p=ctx.controller.pos;
    if(Math.abs(p.x)>45||p.z<-42||p.z>34||p.y<-4){ctx.controller.teleport(start,0);ctx.snapCamera();ctx.ui.toast('🧭','Back on the trail','Your discoveries are saved.');cast=0;bite=false;bob.visible=false;}
    if(cast){cast-=dt;if(!bite&&cast<=0){bite=true;cast=4.5;ctx.audio.play('wildshore-bite');ctx.ui.banner('Bite!','Interact now to reel in',4000);}else if(bite&&cast<=0){bite=false;cast=0;bob.visible=false;ctx.ui.toast('🎣','The fish got away','Cast again when you’re ready.');}}
    fishMarker.visible=!e.fish;
  },
  frame(_dt,t){
    syncGraphics();
    for(const {w,model} of wildlife)if(Math.hypot(ctx.controller.pos.x-w.x,ctx.controller.pos.z-w.z)<(ctx.quality.foliage<.6?24:40))model.pose(t,y,ctx.settings.reducedMotion);
    for(let i=0;i<ripples.length;i++){
      const wave=ripples[i];wave.visible=!!cast&&(i===0||bite);
      const phase=ctx.settings.reducedMotion ? .25+i*.45 : (t*(bite?1.05:.47)+i*.5)%1;
      wave.scale.setScalar(.7+phase*(bite?3.2:1.4));
      rippleMaterials[i].opacity=(1-phase)*(bite?.88:.42);
    }
    if(!ctx.settings.reducedMotion){
    for(const [o,dy,x,z] of food){o.position.y=y(x,z)+dy+Math.sin(t*2+x)*.14;o.rotation.y=t*.7;}
    foam.position.z=.36*Math.sin(t*1.12);foamMaterial.opacity=.27+.12*Math.sin(t*1.12+.6);
    bob.position.y=-.48+Math.sin(6*t)*(bite?.15:.045);
  }},
  mapPanel(){
   ctx.pauseFor(true);
   const canvas=el('canvas',{id:'mapCanvas',width:480,height:390});
   canvas.setAttribute('aria-label','Wildshore map: trailhead north, camp center, tide pool south.');
   const g=canvas.getContext('2d'), px=x=>240+x*4.4, pz=z=>188+z*4.4;
   g.fillStyle='#c8d8ab';g.fillRect(0,0,480,390);
   g.fillStyle='#5ea9a9';g.fillRect(0,pz(30),480,390-pz(30));
   g.strokeStyle='#fff6d6';g.lineWidth=6;g.beginPath();g.moveTo(px(0),pz(-36));g.lineTo(px(0),pz(27));g.stroke();
   g.font='bold 15px system-ui';g.textAlign='center';
   for(const [x,z,n] of [[0,-31,'Trailhead'],[0,-4,'Base camp'],[0,25,'Tide pool'],[30,-19,'Pine bluff'],[-25,-16,'West grove']]){
    g.fillStyle='#154741';g.beginPath();g.arc(px(x),pz(z),5,0,Math.PI*2);g.fill();g.fillText(n,px(x),pz(z)-10);
   }
   for(const [type,id,x,z] of nodes)if(!e.taken(type,id)){g.fillStyle='#8b4b19';g.fillRect(px(x)-3,pz(z)-3,6,6);}
   if(e.camp&&!e.upgraded){
    for(const [id,x,z] of [['shorebird',27,-9],['hare',-29,7]])if(!e.taken('seen',id)){g.fillStyle='#4d498a';g.beginPath();g.arc(px(x),pz(z),5,0,7);g.fill();}
   }
   g.fillStyle='#b13830';g.beginPath();g.arc(px(ctx.controller.pos.x),pz(ctx.controller.pos.z),7,0,Math.PI*2);g.fill();
   ctx.ui.openPanel('Wildshore trail map',el('div',{},canvas,el('p',{},'Red dot: you. Brown squares: camp materials. Purple dots: wildlife still to observe.'),el('button',{class:'btn primary',onclick:()=>ctx.ui.closePanel()},'Back to the trail')),{onClose:()=>ctx.pauseFor(false)});
  },
  exit(){ctx.hudAction?.(null);ctx.ui.objective('');},dispose(){for(const m of own)m.dispose();},
 };
}
