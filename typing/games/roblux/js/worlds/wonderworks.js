import * as T from "../../lib/three.module.min.js";
import * as K from "../engine/kit.js";
import { el } from "../ui/ui.js";
import { W,H,GATE,BASE_SIZE,catalog,coords,adjacent,newPark,restore,connection,forecastVenue,isAttraction,isDecoration } from "../../wonderworks/park.js";
import { C,rideModels } from "../../wonderworks/ride-models.js";
import { addScenery } from "../../wonderworks/scenery.js";
import { boardwalkVisitors } from "../../wonderworks/boardwalk-visitors.js";
import { trafficFrame } from "../../wonderworks/traffic.js";
import { SUNWHEEL_LAP, sunwheelAngle } from "../../wonderworks/sunwheel.js";
import { CAROUSEL_LAP, carouselPose } from "../../wonderworks/carousel.js";
import { GLIDER_LAP, gliderPose } from "../../wonderworks/gliders.js";
import { parkGuide, venueStatus } from "../../wonderworks/park-guide.js";
import { boardingPath, walkRoute } from "../../wonderworks/wayfinding.js";
import { addVisitStamp, cleanVisitStamps, visitorGoals } from "../../wonderworks/visitor-passport.js";
import { firstDay } from "../../wonderworks/first-day.js";
import { lookoutViews } from "../../wonderworks/lookout.js";
import { PLOT_METERS } from "../../wonderworks/camera.js";

export const PARK_KEY="roblux-wonderworks-private-v1";
const atmosphere={top:0x386ba3,horizon:0xffd6b1,bottom:0xa4b7aa,sunColor:0xffd3a2,sunDir:[-.68,.54,.52],sunIntensity:2.45,skyLight:0xc7e6ff,groundLight:0xb48868,hemi:1.15,fog:0xf5dabd,fogNear:43,fogFar:160,exposure:1.04,bloom:.08,bloomThreshold:1.35,saturation:1.06,contrast:1.04,clouds:.63,cloudShade:0xd6add0,envIntensity:.68};
const V=(x,y,z)=>new T.Vector3(x,y,z);
const step=PLOT_METERS*1.58;
const pos=i=>{const [x,z]=coords(i);return [(x-(W-1)/2)*step,(z-(H-1)/2)*step];};
function readPark(key){try{return restore(JSON.parse(localStorage.getItem(key)));}catch{return newPark();}}

export function create(ctx){
 const {root,physics}=ctx, materials=new Map(), spins=[], solids=[], tickets=[];
 const m=c=>{if(!materials.has(c))materials.set(c,new T.MeshStandardMaterial({color:c,roughness:.77}));return materials.get(c);};
 function put(parent,g,c,x,y,z,shadow=true){const o=new T.Mesh(g,typeof c==="number"?m(c):c);o.position.set(x,y,z);o.castShadow=shadow&&ctx.quality.shadows;o.receiveShadow=true;parent.add(o);return o;}
 const box=(p,w,h,d,c,x,y,z,shadow=true)=>put(p,new T.BoxGeometry(w,h,d),c,x,y,z,shadow);
 const sphere=(p,r,c,x,y,z,detail=1)=>put(p,new T.IcosahedronGeometry(r,detail),c,x,y,z);
 const tube=(p,a,b,r,c)=>{const v=b.clone().sub(a),q=a.clone().lerp(b,.5);const o=put(p,new T.CylinderGeometry(r,r,v.length(),7),c,q.x,q.y,q.z);o.quaternion.setFromUnitVectors(V(0,1,0),v.normalize());return o;};
 const models=rideModels({m,put,box,sphere,tube,V,spins});
 const water=K.mat("water");put(root,new T.PlaneGeometry(350,350).rotateX(-Math.PI/2),water,0,-1.25,0,false);
 const halfX=W*step/2,halfZ=H*step/2;
 const [gx,gz]=pos(GATE), spawn=V(gx,0,gz+5.5);
 const outside=()=>ctx.travel("hub","wonderworks");
 const openBuilder=()=>{if(!riding&&!watching)ctx.openWonderworks(rebuild);};
 const staticSolid=(x,y,z,w,h,d)=>physics.box(V(x,y,z),V(w/2,h/2,d/2));
 box(root,halfX*2+.9,1.55,halfZ*2+.9,K.mat("ashlarGrey"),0,-.85,0);
 box(root,halfX*2+.75,.15,halfZ*2+.75,K.mat("grass"),0,-.11,0,false);
 box(root,halfX*2+2,1.23,7.4,K.mat("ashlarGrey"),0,-.71,halfZ+3.6);
 const plaza=box(root,halfX*2+1.8,.16,7.4,K.mat("flagWarm"),0,-.08,halfZ+3.6);
 K.uvScale(plaza.geometry,12,3);
 const scatter=new K.Scatter(root);
 for(const x of [-halfX+1.2,halfX-1.2]){
  for(const z of [-halfZ+1.3,-5.7,1.3,8.1])scatter.add("park-tree",()=>K.treeParts("blossom",21),x,0,z,0,1.05);
  scatter.add("park-tree",()=>K.treeParts("blossom",21),x,0,halfZ+2,0,.88);
 }
 for(const x of [-12,-8,4,8,12]){
  scatter.add("park-lamp",K.lampParts,x,0,halfZ+5.5,0,.83);
  if(x!==4)scatter.add("park-bench",K.benchParts,x,0,halfZ+4.45,Math.PI,.9);
  for(const z of [-halfZ+1.3,halfZ+6.3])scatter.add("park-flowers",()=>K.flowerParts(0xff8d8f,8),x,0,z,0,1.45);
 }
 scatter.build();
 const sign=K.signpost(["WONDERWORKS","Sunset Boardwalk"],{w:5.9,h:1.2,postH:5.3,bg:"#183849",trim:"#ffce78",sizes:[36,23]});
 sign.position.set(gx,0,gz-.53);root.add(sign);
 for(const side of [-1,1]){
  box(root,.28,3.25,.32,K.mat("woodDark"),gx+side*2.53,1.64,gz-.52);
  const flag=K.bannerMesh(.84,1.51,side<0?"#397e91":"#bd674f","#ffd384");flag.position.set(gx+side*2.77,3.12,gz-.26);root.add(flag);
  box(root,.9,.47,1.8,K.mat("ashlar"),gx+side*3.63,.23,gz+.38);
 }
 // Arrival concourse: a signed office, pergola, and a permanent overlook give a new save a destination.
 const officeX=gx-7.7, officeZ=halfZ+2.2;
 box(root,4.35,.28,3.9,K.mat("ashlar"),officeX,.14,officeZ);
 box(root,3.7,2.57,2.75,K.mat("wood"),officeX,1.49,officeZ-.40);
 box(root,1.7,.94,.06,K.mat("navy"),officeX,1.54,officeZ+1.004);
 box(root,1.96,.14,.58,K.mat("cream"),officeX,1.065,officeZ+1.16);
 for(let i=0;i<9;i++)box(root,.46,.13,2.23,i%2?0xf7d3a6:0xa95e4f,officeX+(i-4)*.461,2.70,officeZ+.55).rotation.x=.18;
 const board=K.signpost(["PARK OFFICE","Open Build Park"],{w:3.1,h:.72,postH:2.58,bg:"#244754",trim:"#ffce78",sizes:[44,26]});
 board.position.set(officeX,0,officeZ+1.61);root.add(board);
 staticSolid(officeX,1.42,officeZ-.40,3.75,2.85,2.8);
 const lookoutX=gx+8.4,lookoutZ=halfZ+3.45;
 const terrace=new T.Group();terrace.name="Harbor Lookout";terrace.position.set(lookoutX,0,lookoutZ);root.add(terrace);
 const brass=K.mat("gold"),blue=K.mat("navy"),wood=K.mat("woodDark");
 box(terrace,5.08,.09,3.74,K.mat("ashlar"),0,.047,0,false);
 const deck=box(terrace,4.9,.045,3.57,K.mat("wood"),0,.107,0,false);K.uvScale(deck.geometry,2.45,1.8);
 for(const x of [-2.27,2.27])for(const z of [-1.53,1.53]){
  box(terrace,.19,2.93,.19,wood,x,1.56,z);
  box(terrace,.29,.31,.29,K.mat("ashlarGrey"),x,.26,z);
  box(terrace,.235,.065,.235,brass,x,2.74,z,false);
  staticSolid(lookoutX+x,1.5,lookoutZ+z,.21,2.95,.21);
 }
 for(let i=0;i<9;i++)box(terrace,.115,.145,3.6,wood,(i-4)*.57,3.09,0);
 for(const z of [-1.37,1.37])box(terrace,5.07,.18,.145,blue,0,2.93,z);
 for(let j=0;j<9;j++)box(terrace,.075,.83,.075,wood,2.28,.59,(j-4)*.354);
 box(terrace,.15,.115,3.27,wood,2.28,1.045,0);
 staticSolid(lookoutX+2.28,.58,lookoutZ,.17,1.18,2.98);
 for(const z of [-.8,.83]) {
  put(terrace,new T.CylinderGeometry(.075,.18,.69,10),blue,1.36,.48,z);
  put(terrace,new T.CylinderGeometry(.09,.105,.47,12).rotateZ(Math.PI/2),brass,1.46,.91,z).rotation.y=-.22;
  put(terrace,new T.CylinderGeometry(.116,.116,.06,12).rotateZ(Math.PI/2),0x4c9ea5,1.69,.91,z-.05);
  staticSolid(lookoutX+1.44,.49,lookoutZ+z,.42,.96,.38);
 }
 const rose=put(terrace,new T.CircleGeometry(.65,32).rotateX(-Math.PI/2),blue,-.36,.132,.09,false);
 put(terrace,new T.RingGeometry(.56,.60,32).rotateX(-Math.PI/2),brass,-.36,.135,.09,false);
 for(let i=0;i<8;i++){
  const a=i*Math.PI/4;
  const tick=box(terrace,i%2?.09:.17,.008,.031,brass,rose.position.x+Math.cos(a)*.39,.139,rose.position.z+Math.sin(a)*.39,false);tick.rotation.y=-a;
 }
 const harborSign=K.signpost(["HARBOR LOOKOUT","Passport & bay views"],{w:3.30,h:.78,postH:2.29,bg:"#244754",trim:"#ffce78",sizes:[42,25]});
 harborSign.position.set(-.45,0,-1.46);terrace.add(harborSign);
 ctx.addInteract({pos:V(lookoutX+.24,.13,lookoutZ+.18),radius:1.85,label:"Visit Harbor Lookout",enabled:()=>!riding&&!watching,act:()=>{stamp("lookout");openLookout();}});
 // A small fleet gives the bay view depth without adding a playable water area.
 const fleet=new T.Group();fleet.name="Harbor fleet";root.add(fleet);
 const boat=(offsetX,offsetZ,angle,hull,sail,scale)=>{
  const craft=new T.Group();craft.position.set(lookoutX+offsetX,-1.26,lookoutZ+offsetZ);craft.rotation.y=angle;craft.scale.setScalar(scale);fleet.add(craft);
  const body=new T.SphereGeometry(1,12,6).scale(.42,.24,1.24);
  put(craft,body,hull,0,.09,0,false);
  put(craft,new T.CylinderGeometry(.026,.03,2.22,7),wood,0,1.25,.08,false);
  const cloth=new T.BufferGeometry();
  cloth.setAttribute("position",new T.Float32BufferAttribute([0,.42,.08,0,2.17,.08,0,.61,-1.07],3));cloth.computeVertexNormals();
  const mastCloth=new T.MeshStandardMaterial({color:sail,side:T.DoubleSide,roughness:.85});
  mastCloth.userData.own=true;
  put(craft,cloth,mastCloth,0,0,0,false);
  return craft;
 };
 boat(23,-7.5,-.81,0x275a67,0xffdfab,1.40).name="Near cream sail";
 boat(35,-17.0,-1.09,0x964d47,0xf6ad8a,1.05).name="Far coral sail";
 boat(48,-10.0,-.73,0x3d6074,0xf1ead7,.82).name="Distant white sail";
 const outSign=K.signpost(["AURORA JUNCTION","Return to hub"],{w:2.78,h:.72,postH:1.98,bg:"#244754",trim:"#ffce78",sizes:[45,27]});
 outSign.position.set(12.05,0,halfZ+5.22);outSign.rotation.y=-.55;root.add(outSign);
 ctx.addInteract({pos:V(officeX,.05,officeZ+2.45),radius:2.2,label:"Open park builder",act:openBuilder});
 ctx.addInteract({pos:V(12.05,.05,halfZ+5.06),radius:2.3,label:"Return to Aurora Junction",act:outside});
 const dynamic=new T.Group();dynamic.userData.anim=true;root.add(dynamic);
 let riding=null, pinned=null, watching=null;
 function openLookout(){
  ctx.pauseFor(true);
  const choices=lookoutViews.map(view=>el("div",{class:"course-row"},el("b",{},view.title),el("p",{},view.caption),
   el("button",{class:"btn","aria-label":"View "+view.title,onclick:()=>{ctx.ui.closePanel(true);ctx.pauseFor(false);watch(view);}},"Look through telescope")));
  ctx.ui.openPanel("Harbor Lookout",el("div",{class:"portal-card"},el("p",{},"Take a quiet moment on the waterfront. Pick a view or keep walking."),choices,
   el("div",{class:"row"},el("button",{class:"btn ghost",onclick:()=>{ctx.ui.closePanel(true);openPassport();}},"Visitor Passport"))),{onClose:()=>ctx.pauseFor(false)});
 }
 function watch(view){
  const at=v=>V(lookoutX+v[0],v[1],lookoutZ+v[2]);
  watching={eye:at(view.offset),target:at(view.focus)};
  const c=ctx.controller;c.frozen=true;c.vel.set(0,0,0);c.speed=0;ctx.input.reset();
  ctx.ui.objective(view.title+" · Harbor Lookout");ctx.hudAction("Leave telescope",closeLookout);
 }
 function closeLookout(){
  if(!watching)return;watching=null;ctx.controller.frozen=false;
  ctx.snapCamera();ctx.input.reset();ctx.hudAction("Build Park",openBuilder);objective();
 }
 const trail=new T.Group();root.add(trail);trail.name="Wonderworks walking guide";
 const guideMaterial=new T.MeshStandardMaterial({color:0xffde83,emissive:0xcf8d25,emissiveIntensity:.6,roughness:.53});
 const guideDash=new T.BoxGeometry(.34,.035,.092);
 const guideEnd=new T.TorusGeometry(.31,.04,6,16).rotateX(Math.PI/2);
 function markRoute(id){
  const c=ctx.controller;
  const route=walkRoute(park.cells,id,c.pos.x/step+(W-1)/2,c.pos.z/step+(H-1)/2);
  trail.clear();pinned=route.length?id:null;
  if(pinned==null){objective();return;}
  route.forEach((i,j)=>{
   const [x,z]=pos(i);
   if(j===route.length-1){
    const ring=new T.Mesh(guideEnd,guideMaterial);ring.position.set(x,.162,z);trail.add(ring);return;
   }
   const [nx,nz]=pos(route[j+1]),angle=Math.atan2(nx-x,nz-z);
   const segment=new T.Group();segment.rotation.y=angle;segment.position.set(x,.15,z);
   for(const side of [-1,1]){
    const dash=new T.Mesh(guideDash,guideMaterial);dash.position.x=.128*side;dash.rotation.y=.64*side;segment.add(dash);
   }
   trail.add(segment);
  });
  objective();
 }
 function clearGuide(){pinned=null;trail.clear();objective();}
 let park, prior, visitors=[], walkers=[], visitorStart=0, visitorCycle=0;
 const costumes=[0x397a9e,0xba6756,0x519987,0x927fab,0xd2a351,0x497f76];
 const complexions=[0xe8b07d,0xa36343,0xf0ca97,0x875740];
 function visitor(j){
  const body=new T.Group();body.userData.anim=true;dynamic.add(body);body.visible=false;
  const skin=complexions[j%complexions.length],shirt=costumes[j%costumes.length],pants=0x344451;
  box(body,.34,.38,.24,shirt,0,.68,0,false);
  box(body,.24,.25,.23,skin,0,1.005,0,false);
  box(body,.26,.08,.245,j%2?0x553e33:0x313444,0,1.15,-.012,false);
  const limbs=[];
  for(const side of [-1,1]){
   const leg=new T.Group();leg.position.set(side*.09,.48,0);body.add(leg);
   box(leg,.127,.39,.141,pants,0,-.19,0,false);box(leg,.141,.085,.24,0x413435,0,-.433,.041,false);
   const arm=new T.Group();arm.position.set(side*.223,.81,0);body.add(arm);
   box(arm,.103,.13,.13,shirt,0,-.06,0,false);box(arm,.095,.21,.113,skin,0,-.213,0,false);
   limbs.push({side,leg,arm});
  }
  return {body,limbs};
 }
 function walkGuests(t){
  if(!walkers.length)return;
  const progress=Math.max(0,t-visitorStart)%visitorCycle+.65;
  const seen=trafficFrame(visitors,progress).guests;
  for(const [j,g] of seen.entries()){
   const {body,limbs}=walkers[j],walking=g.phase==="walking";
   body.visible=walking||g.phase==="queued";
   if(!body.visible)continue;
   body.position.set((g.x-(W-1)/2)*step,.025,(g.z-(H-1)/2)*step);
   body.rotation.y=g.yaw;
   const stride=walking&&!ctx.settings.reducedMotion?Math.sin(t*11.4+j)*.49:0;
   for(const {side,leg,arm} of limbs){leg.rotation.x=stride*side;arm.rotation.x=-stride*side*.74;}
  }
 }
 function stamp(id){
  const entry=visitorGoals.find(g=>g.id===id),result=addVisitStamp(ctx.state?.p,id);
  if(!result.added)return;
  ctx.save?.("now");
  if(result.complete)ctx.ui.toast?.("✺","Harbor Explorer","All four visitor stamps collected.");
  else ctx.ui.toast?.(entry.symbol,"Passport stamped",entry.name);
 }
 function openPassport(){
  ctx.pauseFor(true);
  const seen=cleanVisitStamps(ctx.state?.p?.progress?.wonderworks?.stamps),full=seen.length===visitorGoals.length;
  const rows=visitorGoals.map(({id,name,symbol,detail})=>el("div",{class:"course-row"},
   el("div",{class:"cr-top"},el("b",{},symbol+" "+name),el("span",{class:"tag"},seen.includes(id)?"Stamped":"To visit")),el("p",{},detail)));
  const caption=full?"Harbor Explorer · All four stamps collected.":seen.length+" of "+visitorGoals.length+" stamps · Finish each ride to earn its stamp.";
  ctx.ui.openPanel("Wonderworks Visitor Passport",el("div",{class:"portal-card"},el("p",{},caption),rows,
   el("div",{class:"row"},el("button",{class:"btn ghost",onclick:()=>ctx.ui.closePanel()},"Keep exploring"))),{onClose:()=>ctx.pauseFor(false)});
 }
 function endRide(finished=false){
  if(!riding)return;
  const {from,yaw,vehicle,type}=riding;riding=null;
  if(finished===true)stamp(type);
  vehicle.pod.scale.setScalar(1);
  ctx.avatar.root.scale.setScalar(1);
  ctx.controller.frozen=false;
  ctx.controller.teleport(from,yaw);
  ctx.snapCamera();ctx.input.reset();
  ctx.hudAction("Build Park",openBuilder);
  objective();
 }
 const rideSpec={
  wheel:{lap:SUNWHEEL_LAP,profile:(model,t)=>model.setAngle(sunwheelAngle(t)),avatar:.78,scale:1.7,at:[0,-.065,.03],copy:"Take a free lap above the bay."},
  carousel:{lap:CAROUSEL_LAP,profile:(model,t)=>model.setPose(carouselPose(t)),avatar:.49,scale:1,at:[.06,.737,0],copy:"Take a free spin beneath the striped canopy."},
  glider:{lap:GLIDER_LAP,profile:(model,t)=>model.setPose(gliderPose(t,ctx.settings.reducedMotion)),avatar:.56,scale:1.32,at:[0,.106,.06],copy:"Glide above the boardwalk with a view of the bay."}
 };
 function startRide(vehicle,type){
  if(riding)return;
  const c=ctx.controller;
  const spec=rideSpec[type];
  riding={vehicle,spec,type,from:c.pos.clone(),yaw:c.yaw,elapsed:0};
  c.frozen=true;c.speed=0;c.vel.set(0,0,0);ctx.input.reset();
  // Scale the visitor seat only while the player uses it so feet and rail align.
  vehicle.pod.scale.setScalar(spec.scale);
  ctx.avatar.root.scale.setScalar(spec.avatar);
  followRide();
  ctx.hudAction("Leave ride",()=>endRide());
  ctx.ui.objective(catalog[type].name+" · Enjoy the view, or choose Leave ride");
  ctx.snapCamera();
 }
 const seat=V(0,0,0);
 function followRide(){
  const {vehicle,spec,elapsed}=riding;
  spec.profile(vehicle,elapsed);
  vehicle.pod.localToWorld(seat.set(...spec.at));
  const c=ctx.controller;c.pos.copy(seat);c.prev.copy(seat);
  c.yaw=c.prevYaw=0;
 }
 function objective(){
  if(pinned!=null){ctx.ui.objective("Follow the gold markers · "+catalog[park.cells[pinned]].name);return;}
  const next=firstDay(park);
  ctx.ui.objective(next?next.heading+" · Build Park":park.day===1?"Explore the waterfront · 1 park day open":"Explore the waterfront · "+park.day+" park days open");
 }
 function ticketAt(i,type,network,vehicle){
  const [x,z]=pos(i), [col,row]=coords(i);
  const neighbor=boardingPath(park.cells,i,network);
  const [nx,nz]=neighbor==null?[x,z+step]:pos(neighbor);
  const len=Math.hypot(nx-x,nz-z)||1, dx=(nx-x)/len,dz=(nz-z)/len;
  const sign=K.signpost([catalog[type].name],{w:1.78,h:.40,postH:1.47,bg:"#284754",trim:"#ffd384",sizes:[39]});
  sign.position.set(x+dx*1.7+dz*.95,0,z+dz*1.7-dx*.95);
  sign.rotation.y=Math.atan2(dx,dz);dynamic.add(sign);
  const interact=ctx.addInteract({pos:V(x+dx*2.48,.04,z+dz*2.48),radius:1.72,label:"Visit "+catalog[type].name,enabled:()=>!riding&&!watching,act:()=>{
   if(i===pinned)clearGuide();
   const f=forecastVenue(park,i,network.venues);
   const status=f.open?"Ready for guests":venueStatus(f);
   const copy=!f.connected?"Add a connected boardwalk in Build Park.":!f.open?"Service this attraction in Build Park to reopen it.":vehicle?rideSpec[type].copy+" It doesn’t change park coins or attendance.": "You can check this attraction’s price and condition here, or make changes in Build Park.";
   ctx.pauseFor(true);
   ctx.ui.openPanel(catalog[type].name,el("div",{class:"portal-card"},el("div",{class:"course-row"},el("div",{class:"cr-top"},el("b",{},String.fromCharCode(65+col)+(row+1)),el("span",{class:"tag"},status)),el("p",{},copy),el("p",{},`Guest ticket: ${f.op.price} park coins · Condition: ${f.op.condition}%`)),el("div",{class:"row"},f.open&&vehicle?el("button",{class:"btn primary",onclick:()=>{ctx.ui.closePanel(true);ctx.pauseFor(false);startRide(vehicle,type);}},"Take a ride"):null,el("button",{class:"btn",onclick:()=>{ctx.ui.closePanel(true);openBuilder();}},"Build Park"),el("button",{class:"btn ghost",onclick:()=>ctx.ui.closePanel()},"Keep exploring"))),{onClose:()=>ctx.pauseFor(false)});
  }});
  tickets.push(interact);
 }
 const ground=(x,z)=>{
  if(z>=halfZ-.54&&z<=halfZ+7.3&&Math.abs(x)<=halfX+.85)return 0;
  if(z< -halfZ-.36||z>halfZ+.36||x< -halfX-.34||x>halfX+(park?.east?2*step:0)+.34)return -3.2;
  return 0;
 };
 physics.setGround(ground,()=>"grass");
 const barrier=(x,z,w,d)=>solids.push(physics.box(V(x,.66,z),V(w/2,.67,d/2),{camera:false}));
 function rebuild(){
  const fresh=readPark(ctx.parkSaveKey??PARK_KEY),stamp=JSON.stringify(fresh);
  if(stamp===prior)return;
  prior=stamp;park=fresh;
  for(const solid of solids)physics.remove(solid);
  solids.length=0;spins.length=0;
  for(const ticket of tickets)ctx.removeInteract(ticket);tickets.length=0;
  while(dynamic.children.length){const a=dynamic.children[0];a.traverse(o=>{o.geometry?.dispose();if(o.material?.userData?.ephemeral||o.material?.userData?.own){o.material.map?.dispose();o.material.dispose();}});dynamic.remove(a);}
  const span=park.east?2*step:0,right=halfX+span;
  if(park.east){
   box(dynamic,span+.86,1.55,halfZ*2+.9,K.mat("ashlarGrey"),halfX+span/2,-.85,0);
   box(dynamic,span+.77,.15,halfZ*2+.75,K.mat("grass"),halfX+span/2,-.11,0,false);
  }
  for(const z of [-halfZ,halfZ+7.1]){
   const x0=-halfX,x1=z<0?right:halfX+.78;
   barrier((x0+x1)/2,z,x1-x0,.13);
   box(dynamic,x1-x0,.11,.15,K.mat("woodDark"),(x0+x1)/2,1.08,z,false);
   for(let x=x0+.22;x<x1;x+=1.4)box(dynamic,.09,1.07,.10,K.mat("wood"),x,.55,z,false);
  }
  for(const x of [-halfX,right]){
   barrier(x,0,.13,halfZ*2);
   box(dynamic,.15,.11,halfZ*2,K.mat("woodDark"),x,1.08,0,false);
   for(let z=-halfZ+.25;z<halfZ;z+=1.35)box(dynamic,.09,1.07,.1,K.mat("wood"),x,.55,z,false);
  }
  for(const x of [-halfX-.65,halfX+.65])barrier(x,halfZ+3.5,.13,7.1);
  if(park.east)barrier(halfX+span/2,halfZ,span,.13);
  const network=connection(park.cells);
  for(const [i,type] of park.cells.entries()){
   if(!type)continue;
   const [x,z]=pos(i),g=new T.Group();
   g.scale.setScalar(1.58);g.position.set(x,-.04,z);dynamic.add(g);
   if(type==="path"||type==="gate"){
    // Plank texture and alternating seams read at eye level, without changing plot sizes.
    const deck=box(g,2.52,.13,2.52,K.mat("wood"),0,.046,0,false);K.uvScale(deck.geometry,1.24,1.24);
    for(const side of [-1,1])box(g,2.51,.025,.044,0xceaa7a,0,.117,side*1.212,false);
   }
   if(isAttraction(type)){const vehicle=models[type](g,!!forecastVenue(park,i,network.venues)?.open);barrier(x,z,3.1,3.08);ticketAt(i,type,network,rideSpec[type]?vehicle:null);}
   if(isDecoration(type)){addScenery(g,type,{put,box,sphere,base:models.base,C,lamp:K.mat("lampGlass")});if(type!=="overlook")barrier(x,z,2.44,2.26);}
  }
  visitors=boardwalkVisitors(park,ctx.quality.shadows?14:9);
  walkers=visitors.map((_,j)=>visitor(j));visitorStart=ctx.time;
  visitorCycle=Math.max(12,...visitors.map(d=>d.end))+1.5;
  if(pinned!=null)markRoute(pinned);else objective();
 }
 const startHere=(entries)=>{
  const next=firstDay(park),stamps=cleanVisitStamps(ctx.state?.p?.progress?.wonderworks?.stamps);
  const ride=park.day===1&&!stamps.some(id=>id!=="lookout")?entries.find(a=>a.meantToRide&&a.status==="Open"):null;
  if(!next&&!ride)return null;
  return el("div",{class:"portal-card ww-start"},
    el("div",{class:"ww-start-heading"},el("h3",{},next?.heading??"Take your first ride"),el("span",{class:"tag"},"Start here")),
    el("p",{},next?.body??"Your park is open. Walk to "+ride.name+" and use its sign to ride for free."),
    el("div",{class:"row"},el("button",{class:"btn primary",onclick:()=>{
      ctx.ui.closePanel(true);
      if(next){openBuilder();return;}
      ctx.pauseFor(false);markRoute(ride.id);
    }},next?"Open Build Park":"Show route to "+ride.name)),
    next?el("p",{},"Just visiting? Facing the gate, head right to the Harbor Lookout. It’s free and open from the start."):null);
 };
 const staticBoard=()=>{
  ctx.pauseFor(true);
  const entries=parkGuide(park);
  const list=el("div",{class:"portal-card"},el("h3",{},"Park directory"),
   el("p",{},entries.length?"Walk to an attraction’s sign to visit. Spots match the grid in Build Park.":"No attractions yet. Build a ride and connect it to the entrance."),
   entries.map(({id,name,meantToRide,status,section,plot})=>
    el("div",{class:"course-row"},el("div",{class:"cr-top"},el("b",{},name),el("span",{class:"tag"},status)),
     el("p",{},section+" · "+plot+(meantToRide?" · Rideable":"")),
     status==="Open"?el("button",{class:"btn ghost","aria-label":"Show walking route to "+name,onclick:()=>{
      ctx.ui.closePanel(true);ctx.pauseFor(false);markRoute(id);
     }},"Show route"):null)));
  ctx.ui.openPanel("Wonderworks Park",el("div",{},
   startHere(entries),el("div",{class:"row"},el("button",{class:"btn",onclick:()=>{ctx.ui.closePanel(true);openPassport();}},"Visitor Passport")),list,
   el("div",{class:"row"},park.day?el("button",{class:"btn",onclick:()=>{ctx.ui.closePanel(true);openBuilder();}},"Build Park"):null,
    el("button",{class:"btn",onclick:outside},"Return to Aurora Junction"),pinned!=null?el("button",{class:"btn ghost",onclick:()=>{clearGuide();ctx.ui.closePanel();}},"Clear route"):null)),{onClose:()=>ctx.pauseFor(false)});
 };
 return {id:"wonderworks-park",atmosphere,music:"cove",ambience:"shore",killY:-2.65,
  enter(){rebuild();ctx.controller.teleport(spawn,Math.PI);ctx.controller.setCheckpoint(spawn,Math.PI);ctx.hudAction("Build Park",openBuilder);},
  mapPanel(){if(riding)endRide();closeLookout();staticBoard();},
  viewShot:()=>watching,
  update(){},
  // A scenic ride uses active render time rather than the capped collision steps.
  presentationStep(dt){if(!riding)return;riding.elapsed+=dt;if(riding.elapsed>=riding.spec.lap)endRide(true);else followRide();},
  frame(_,t){if(!ctx.settings.reducedMotion)for(const spin of spins)spin(t);if(riding)riding.spec.profile(riding.vehicle,riding.elapsed);walkGuests(t);},
  exit(){endRide();closeLookout();ctx.hudAction(null);ctx.ui.objective("");},dispose(){guideMaterial.dispose();guideDash.dispose();guideEnd.dispose();for(const mat of materials.values())mat.dispose();dynamic.traverse(o=>{if(o.material?.userData?.ephemeral||o.material?.userData?.own){o.material.map?.dispose();o.material.dispose();}});}
 };
}
