import * as T from '../lib/three.module.min.js';
import {W,H,GATE,BASE_SIZE,EAST_SIZE,EAST_PRICE,indexFor,expandEast,catalog,coords,newPark,restore,connection,edit,openDay,operation,adjustPrice,serviceCost,serviceVenue,forecastVenue,WARN_LIMIT,nextDayTip,plotLabel,postcardGoals,isDecoration,isAttraction} from './park.js';
import {cameraFrame,PLOT_METERS} from './camera.js';
import {showcaseCode} from './showcase.js';
import {parkGraphics} from './graphics.js';
import {exportBackup,importBackup} from './backup.js';
import {routeStatus,routeLabel} from './routes.js';
import {atmosphereFor} from './atmosphere.js';
import {addScenery} from './scenery.js';
import {C,rideModels} from './ride-models.js';
import {firstDay} from './first-day.js';
import {planTraffic,trafficFrame} from './traffic.js';

const $=s=>document.querySelector(s), key=parkStorageKey(), cellSize=PLOT_METERS;
let park=newPark();try{park=restore(JSON.parse(localStorage.getItem(key)));}catch{}
const lightKey=key+'-lighting';let lighting='day';try{if(localStorage.getItem(lightKey)==='golden')lighting='golden';}catch{}
let chosen='path', cursor=GATE-2*W, view, visitors=0,attendance=null,managed=null,guideTarget=null,focusedView=false,showRoutes=false,pendingTap=null;
const touch=matchMedia('(pointer:coarse)').matches,reduced=matchMedia('(prefers-reduced-motion:reduce)').matches;
function parkStorageKey(){
 const fallback='roblux-wonderworks-v1-standalone';
 try {const value=window.frameElement?.dataset.saveKey;
  return /^roblux-wonderworks-v1-slot[123]-\d+(?:\.\d+)?$/.test(value??'')?value:fallback;
 } catch {return fallback;}
}
let inherited=null;try{inherited=window.frameElement?.dataset.graphics??null;}catch{}
const graphics=parkGraphics({touch,quality:inherited??new URLSearchParams(location.search).get('gfx')});
document.body.dataset.graphics=graphics.mode;
function el(tag,props,...children){const e=document.createElement(tag);for(const [k,v] of Object.entries(props)){if(k==='class')e.className=v;else e.setAttribute(k,v);}e.append(...children);return e;}
const save=()=>{try{localStorage.setItem(key,JSON.stringify(park));return true;}catch{return false;}};
function note(s,ok=true){const e=$('#notice');e.textContent=s;e.tabIndex=-1;e.className='notice '+(ok?'ok':'error');}
const icons={...Object.fromEntries(Object.entries(catalog).map(([k,d])=>[k,d.icon])),gate:'⌂'};
function cellName(i){const [x,y]=coords(i),t=park.cells[i];return String.fromCharCode(65+x)+(y+1)+' · '+(t==='gate'?'Entrance':t?catalog[t].name:'Empty plot');}
function clearTap(){pendingTap=null;$('#tap-choice').hidden=true;}
function chooseTap(i){
 cursor=i;pendingTap=i;sync();
 const occupied=!!park.cells[i],managedTap=chosen!=='remove'&&!!operation(park,i);
 $('#tap-choice').hidden=false;
 $('#tap-description').textContent=cellName(i)+(managedTap?' — open Ride Office':chosen==='remove'?' — remove this build':' — place '+catalog[chosen].name);
 const b=$('#tap-confirm');b.textContent=managedTap?'Manage':chosen==='remove'?'Remove':'Place';
 b.disabled=!managedTap&&((chosen==='remove')?(!occupied||i===GATE):(occupied||park.coins<catalog[chosen].cost));
 // Bring the confirmation into view without jumping all the way to the park controls.
 $('#tap-choice').scrollIntoView({block:'nearest',behavior:'instant'});
}
function apply(i){
 clearTap();cursor=i;
 if(chosen!=='remove'&&operation(park,i)){managed=i;sync();note('Managing '+catalog[park.cells[i]].name+'.');return;}
 const e=edit(park,i,chosen);const stored=e.ok?save():true;
 if(e.ok){if(managed===i&&!operation(park,i))managed=null;else if(operation(park,i))managed=i;visitors=0;attendance=null;view?.rebuild();}
 note(e.text+(stored?'':' Saving is unavailable in this browser.'),e.ok);sync();
}
function sync(){
 $('#coins').textContent=park.coins.toLocaleString();$('#days').textContent=park.day;$('#guests').textContent=park.guests;
 const network=connection(park.cells),routes=showRoutes?routeStatus(park.cells,network):null;
 const connected=network.venues,count=connected.size,open=[...connected].filter(i=>forecastVenue(park,i,connected).open).length;
 $('#ledger').textContent=count?open+' ready · '+count+' connected'+(park.day?' · '+park.guests+' guests last day':''):'Connect your first attraction.';
 const guide=firstDay(park), card=$('#first-day'), action=$('#first-action');
 if(!guide&&card.contains(document.activeElement))$('#notice').focus({preventScroll:true});
 card.hidden=!guide;
 if(guide){
  $('#first-title').textContent=guide.heading;$('#first-body').textContent=guide.body;
  $('#first-step-build').toggleAttribute('data-done',guide.id==='open');
  $('#first-step-build').setAttribute('aria-current',guide.id==='open'?'false':'step');
  $('#first-step-open').setAttribute('aria-current',guide.id==='open'?'step':'false');
  action.hidden=!guide.action;
  action.textContent=guide.action??'';
  action.onclick=()=>{if(guide.id==='open'){ $('#open').click();return; }
   clearTap();chosen=guide.type;cursor=guide.target;guideTarget=guide.target;
   $('#plots').open=true;sync();
   $('#grid [data-plot="'+guide.target+'"]')?.focus();
   note('Try '+cellName(guide.target).split(' · ')[0]+', highlighted in the plot list. Press Enter or tap the plot to build.');
  };
 }
 if(!guide||guideTarget!==guide.target||chosen!==guide.type)guideTarget=null;
 const f=managed===null?null:forecastVenue(park,managed,connected);
 $('#office-empty').hidden=!!f;$('#office-detail').hidden=!f;
 if(f){const status=$('#venue-state');$('#venue-title').textContent=catalog[park.cells[managed]].name;
  status.textContent=!f.connected?'Needs boardwalk':!f.open?'Closed for service':f.op.condition<WARN_LIMIT?'Service recommended':'Ready to open';
  status.classList.toggle('warn',!f.open||f.op.condition<WARN_LIMIT);
  $('#condition').value=f.op.condition;$('#wear-label').textContent=f.op.condition+'%';
  $('#ticket-price').textContent=f.op.price+' coins';$('#lower-price').disabled=f.op.price<=1;$('#raise-price').disabled=f.op.price>=9;
  const cost=serviceCost(park,managed);$('#service').textContent=cost?'Service attraction · '+cost+' coins':'Condition is full';$('#service').disabled=!cost||park.coins<cost;
  $('#venue-forecast').textContent=f.open?`Next day estimate: ${f.guests} guests · ${f.gross} coins before upkeep.`:'Connect this attraction and service it if needed to admit guests.';
 }
 syncReport();syncPostcardAlbum();
 const e=$('#expand');e.disabled=park.east||park.coins<EAST_PRICE;e.textContent=park.east?'East Terrace open':'Unlock East Terrace · '+EAST_PRICE+' coins';
 $('#land-status').textContent=park.east?'14 plots unlocked':'14 new plots';
 $('#land-hint').textContent=park.east?'Connect the new plots with a boardwalk.':park.coins<EAST_PRICE?`Save ${EAST_PRICE-park.coins} more coins from open days.`:'Extend your boardwalk along the waterfront.';
 $('#selected').textContent=(chosen==='remove'?'Remove':catalog[chosen].name)+' selected';
 document.querySelectorAll('.shelf .item').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.type===chosen)));
 [...$('#grid').children].forEach(b=>{
  const i=Number(b.dataset.plot),t=park.cells[i];b.className='cell '+(t?'kind-'+t:'')+(i>=BASE_SIZE?' east-plot':'')+(i===guideTarget?' guide-plot':'');
  const code=routes?.codes[i],label=cellName(i)+(code?' · '+routeLabel(code):'');
  if(code)b.dataset.route=code;else delete b.dataset.route;
  b.textContent=icons[t]||'·';b.setAttribute('aria-label',label);b.title=label;b.tabIndex=i===cursor?0:-1;b.setAttribute('aria-current',String(i===cursor));
 });view?.highlight(cursor);
 $('#route-toggle').setAttribute('aria-pressed',String(showRoutes));
 $('#route-legend').hidden=!showRoutes;
 $('#route-result').textContent=routes?(routes.gaps===0?'No disconnected attractions.':routes.gaps===1?'1 attraction needs a boardwalk.':routes.gaps+' attractions need a boardwalk.'):'';
 view?.showRoutes(showRoutes);
 $('#view-overview').setAttribute('aria-pressed',String(!focusedView));
 $('#view-focus').setAttribute('aria-pressed',String(focusedView));
 $('#view-focus-name').textContent=focusedView?cellName(cursor):'Whole park';

}
let albumKey=null;
function syncPostcardAlbum(){
 const key=park.stamps.join(':');if(key===albumKey)return;albumKey=key;
 $('#postcard-total').textContent=`${park.stamps.length} of ${postcardGoals.length} collected`;
 $('#postcard-list').replaceChildren(...postcardGoals.map(g=>{
  const won=park.stamps.includes(g.id);
  return el('li',{class:'postcard '+(won?'earned':'pending')},el('span',{class:'postcard-mark','aria-hidden':'true'},g.mark),
   el('div',{},el('strong',{},g.name),el('small',{},g.hint)),el('span',{class:'postcard-status'},won?'Collected':'To earn'));
 }));
}
let renderedReport=null;
const signed=n=>(n<0?'−':'+')+Math.abs(n);
function syncReport(){
 const report=park.report, wrap=$('#day-report'), list=$('#day-report-list'), tip=$('#next-day-tip');
 const hint=park.day?nextDayTip(park):'';tip.textContent=hint;tip.hidden=!hint;
 if(!report){wrap.hidden=true;wrap.open=false;renderedReport=null;list.replaceChildren();return;}
 wrap.hidden=false;
 if(report===renderedReport)return;
 renderedReport=report;
 const total=report.rows.reduce((sum,r)=>sum+r.gross-r.upkeep,0);
 $('#receipt').textContent=`Day ${report.day} report · ${signed(total)} coins`;
 list.replaceChildren(...report.rows.map(r=>{
  const name=catalog[r.type].name+' · '+plotLabel(r.id);
  const line=r.state==='open'?`${r.guests} guests · ${r.gross} earned − ${r.upkeep} upkeep = ${signed(r.gross-r.upkeep)} coins`
   :r.state==='service'?'Closed for service · 0 guests':'Not connected · 0 guests';
  const badge=r.state==='open'?`${r.condition}% condition after opening`:'';
  return el('li',{class:'report-row'},el('strong',{},name),el('span',{},line),...(badge?[el('small',{},badge)]:[]));
 }));
}
function neighbor(i,name){
 const [x,z]=coords(i),d={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[name];
 if(!d)return -1;
 const n=indexFor(x+d[0],z+d[1]);return n<park.cells.length?n:-1;
}
function renderGrid(){
 const grid=$('#grid');grid.replaceChildren();grid.classList.toggle('wide-grid',park.east);
 for(let z=0;z<H;z++)for(let x=0;x<W+(park.east?2:0);x++){
  const i=indexFor(x,z),b=el('button',{class:'cell','data-plot':i});
  b.onclick=()=>apply(i);b.onkeydown=e=>{const n=neighbor(i,e.key);if(n>=0){e.preventDefault();cursor=n;sync();grid.querySelector('[data-plot="'+n+'"]')?.focus();}};grid.append(b);
 }
}
function initUi(){
 for(const [k,d] of [...Object.entries(catalog),['remove',{name:'Remove',detail:'Refunds part of the cost.',icon:'−'}]]){
  const b=el('button',{class:'item','data-type':k,'aria-label':d.name+(d.cost?' — '+d.cost+' coins':'')},
   el('span',{class:'icon','aria-hidden':'true'},d.icon),el('span',{},el('strong',{},d.name),el('small',{},d.detail)),el('span',{class:'price'},d.cost?'◆ '+d.cost:''));
  b.onclick=()=>{clearTap();chosen=k;sync();};$(isDecoration(k)?'#scenery-shelf':'#shelf').append(b);
 }
 renderGrid();
 function showAndFocus(e){e.scrollIntoView({block:'center',behavior:'instant'});e.focus({preventScroll:true});}
 $('#jump-build').onclick=()=>showAndFocus($('#build-heading'));
 $('#jump-map').onclick=()=>{const e=$('#scene canvas');if(e)showAndFocus(e);};
 $('#jump-plots').onclick=()=>{$('#plots').open=true;showAndFocus($('#grid [data-plot="'+cursor+'"]'));};
 $('#tap-cancel').onclick=()=>{clearTap();$('#scene canvas')?.focus({preventScroll:true});};
 $('#tap-confirm').onclick=()=>{if(pendingTap===null)return;const i=pendingTap;apply(i);$('#notice').focus({preventScroll:true});};
 const setView=on=>{if(!view||focusedView===on)return;focusedView=on;view.fit();sync();note(on?'Close-up follows the selected plot. Use the arrow keys to move between plots.':'Showing the whole park.');};
 $('#view-overview').onclick=()=>setView(false);
 $('#view-focus').onclick=()=>setView(true);
 $('#route-toggle').onclick=()=>{
  showRoutes=!showRoutes;
  if(showRoutes&&!view)$('#plots').open=true;
  sync();
 };
 initBackup();
 const price=d=>{if(managed===null)return;const e=adjustPrice(park,managed,operation(park,managed).price+d);if(e.ok)save();sync();note(e.text,e.ok);};
 $('#lower-price').onclick=()=>price(-1);$('#raise-price').onclick=()=>price(1);
 $('#service').onclick=()=>{if(managed===null)return;const e=serviceVenue(park,managed);if(e.ok){visitors=0;attendance=null;save();view?.rebuild();}sync();note(e.text,e.ok);};
 $('#open').onclick=()=>{const r=openDay(park);if(r.ok){visitors=r.guests;attendance=r.attendance;save();view?.rebuild();}sync();note(r.text,r.ok);};
 for(const [id,confirm,run] of [
  ['expand','expand',()=>{const e=expandEast(park);if(e.ok){visitors=0;attendance=null;save();renderGrid();view?.rebuild();}sync();note(e.text,e.ok);}],
  ['reset','reset',()=>{clearTap();park=newPark();visitors=0;attendance=null;managed=null;cursor=GATE-2*W;save();renderGrid();view?.rebuild();sync();note('A fresh park is ready. Try connecting a Sunwheel to the boardwalk.');}]
 ]){const dialog=$('#'+id+'-dialog');$('#'+id).onclick=()=>{dialog.returnValue='cancel';dialog.showModal();};dialog.addEventListener('close',()=>{if(dialog.returnValue===confirm)run();});}
}
function initBackup(){
 const dialog=$('#backup-dialog'),current=$('#backup-current'),input=$('#backup-paste'),
  status=$('#backup-status'),confirm=$('#backup-restore');let reviewed=null;
 function clear(){reviewed=null;confirm.hidden=true;status.textContent='';}
 $('#backup').onclick=()=>{clear();current.value=exportBackup(park);input.value='';dialog.showModal();};
 $('#backup-close').onclick=()=>dialog.close();
 dialog.addEventListener('close',()=>{clear();current.value='';input.value='';});
 $('#backup-copy').onclick=()=>{current.focus();current.select();status.textContent='Code selected. Copy it and keep it somewhere safe.';};
 input.addEventListener('input',clear);
 function review(){
  clear();const r=importBackup(input.value);
  if(!r.ok){status.textContent=r.error;return;}
  reviewed={text:input.value,park:r.park};const next=r.park;
  const count=next.cells.filter(isAttraction).length;
  status.textContent=`Backup: ${next.day} ${next.day===1?'day':'days'} open, ${next.coins.toLocaleString()} coins, ${count} ${count===1?'attraction':'attractions'}${next.east?', East Terrace unlocked':''}. Replacing this park overwrites the current layout.`;
  confirm.hidden=false;confirm.focus();
 }
 $('#backup-preview').onclick=review;
 $('#backup-example').onclick=()=>{input.value=showcaseCode();review();};
 confirm.onclick=()=>{
  if(!reviewed||reviewed.text!==input.value)return;
  try{localStorage.setItem(key,JSON.stringify(reviewed.park));}
  catch{status.textContent='Saving is unavailable in this browser. Your current park has not changed.';return;}
  clearTap();park=reviewed.park;visitors=0;attendance=null;managed=null;guideTarget=null;cursor=GATE-2*W;
  dialog.close();renderGrid();view?.rebuild();sync();note('Park restored from your backup.');
 };
}
initUi();

function createView(){
 const wrap=$('#scene');
 const renderer=new T.WebGLRenderer({antialias:graphics.antialias,powerPreference:'low-power'});
 renderer.setPixelRatio(Math.min(devicePixelRatio,graphics.pixelRatio));
 renderer.shadowMap.enabled=graphics.shadows;renderer.shadowMap.type=T.PCFSoftShadowMap;
 renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.15;renderer.outputColorSpace=T.SRGBColorSpace;
 const canvas=renderer.domElement;canvas.setAttribute('tabindex','0');canvas.setAttribute('aria-label','3D park. Use arrow keys and Enter to build, or open the plot list.');
 wrap.prepend(canvas);
 const scene=new T.Scene();scene.background=new T.Color(0x94cdd5);scene.fog=new T.Fog(0x94cdd5,58,105);
 const camera=new T.OrthographicCamera(-20,20,12,-12,.1,140);
 camera.position.set(18,24,26);camera.lookAt(0,0,.6);
 const hemi=new T.HemisphereLight(0xd9f2ff,0xb87769,2.0);scene.add(hemi);
 const sun=new T.DirectionalLight(0xffdfba,3.1);sun.position.set(-10,18,7);sun.castShadow=graphics.shadows;
 sun.shadow.mapSize.set(1024,1024);Object.assign(sun.shadow.camera,{left:-15,right:15,top:15,bottom:-15,near:1,far:45});sun.shadow.bias=-.00018;scene.add(sun);
 const lookup=new Map(), m=c=>{if(!lookup.has(c))lookup.set(c,new T.MeshStandardMaterial({color:c,roughness:.81}));return lookup.get(c);};
 function put(parent,g,color,x,y,z,shadow=true){
   const o=new T.Mesh(g,typeof color==='number'?m(color):color);o.position.set(x,y,z);o.castShadow=shadow&&graphics.shadows;o.receiveShadow=true;parent.add(o);return o;
 }
 const box=(p,w,h,d,c,x,y,z,shade=true)=>put(p,new T.BoxGeometry(w,h,d),c,x,y,z,shade);
 const sphere=(p,r,c,x,y,z,detail=1)=>put(p,new T.IcosahedronGeometry(r,detail),c,x,y,z);
 const tube=(p,a,b,rad,c)=>{const dir=b.clone().sub(a),v=a.clone().lerp(b,.5);const o=put(p,new T.CylinderGeometry(rad,rad,dir.length(),7),c,v.x,v.y,v.z);o.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),dir.normalize());return o;};
 const V=(x,y,z)=>new T.Vector3(x,y,z);
 const cx=i=>(coords(i)[0]-(W-1)/2)*cellSize, cz=i=>(coords(i)[1]-(H-1)/2)*cellSize;
 const island=new T.Group();scene.add(island);
 const waterMaterial=new T.MeshStandardMaterial({color:C.sea,roughness:.81});
 put(scene,new T.PlaneGeometry(180,180).rotateX(-Math.PI/2),waterMaterial,0,-1.37,0,false);
 // Painted ribbons of reflected light, drawn once. No animation or extra lights.
 const reflections=document.createElement('canvas');reflections.width=512;reflections.height=512;
 const brush=reflections.getContext('2d');
 for(let i=0;i<94;i++){
  const y=12+i*5.17,u=y/512, center=185+(u-.5)*115;
  const x=center+Math.sin(i*2.37)*(30+u*123),w=14+u*41+9*Math.sin(i*3);
  const fade=(Math.sin(Math.PI*u)**1.2)*(.10+.16*Math.sin(i*2.7)**2);
  const ink=brush.createLinearGradient(x-w,y,x+w,y);
  ink.addColorStop(0,'rgba(255,191,141,0)');ink.addColorStop(.5,'rgba(255,201,152,'+fade+')');ink.addColorStop(1,'rgba(255,191,141,0)');
  brush.fillStyle=ink;brush.fillRect(x-w,y,w*2,1.1+u*3.1);
 }
 const shimmer=new T.CanvasTexture(reflections);shimmer.colorSpace=T.SRGBColorSpace;
 const glint=new T.MeshBasicMaterial({map:shimmer,transparent:true,opacity:0,depthWrite:false});
 const ribbon=new T.Mesh(new T.PlaneGeometry(85,80).rotateX(-Math.PI/2),glint);
 ribbon.position.set(-3,-1.35,4);scene.add(ribbon);
 const lamp=new T.MeshStandardMaterial({color:0xffdfa4,emissive:0xe9a445,roughness:.4});
 function light(mode){
  const a=atmosphereFor(mode);scene.background.setHex(a.sky);scene.fog.color.setHex(a.sky);
  hemi.color.setHex(a.overhead);hemi.groundColor.setHex(a.ground);hemi.intensity=a.ambient;
  sun.color.setHex(a.sun);sun.intensity=a.intensity;sun.position.set(...a.direction);
  waterMaterial.color.setHex(a.sea);lamp.emissiveIntensity=a.lamps;
  ribbon.visible=a.glints>0;glint.opacity=a.glints;
 }
 light(lighting);
 box(island,22.2,1.0,19.9,0xb98566,0,-.68,0);
 box(island,22.2,.2,19.9,C.cream,0,-.10,0);
 box(island,21.65,.055,19.35,0x72a979,0,0,0,false);
 const bays=[[-26,13,6],[-22,-12,6.4],[23,-19,7.8],[27,10,5.8],[-31,-29,10]];
 for(const [x,z,r] of bays){
  const b=sphere(scene,1,0xcba589,x,-1.65,z,1);b.scale.set(r,1.75,r*.73);
  const g=sphere(scene,1,0x82b08b,x,-.9,z,1);g.scale.set(r*.85,1.18,r*.62);
 }
 const eastIsland=new T.Group(),oldEastTrees=new T.Group();island.add(eastIsland,oldEastTrees);
 function tree(i,x,z,k=1,parent=island){
  const g=new T.Group();g.position.set(x,.02,z);g.scale.setScalar(k);parent.add(g);
  put(g,new T.CylinderGeometry(.085,.16,1.36,7),C.wood,0,.68,0);
  for(let j=0;j<graphics.leafClusters;j++){const a=j*1.7+i,shade=[0x3f897a,0x64a786,0x70b598][(j+i)%3];
   const leaf=sphere(g,.54,shade,Math.cos(a)*.34,1.38+(j%3)*.28,Math.sin(a)*.35,graphics.leafDetail);leaf.scale.set(1,.95,1);}
 }
 for(let i=0;i<15;i++){const x=-10+i*1.42;tree(i,x,-9.2,.80+.27*Math.abs(Math.sin(i*4)));}
 for(let i=0;i<7;i++){tree(i,10.64,-6.6+i*2.45,.62+.23*Math.cos(i)**2,oldEastTrees);tree(i+4,-10.66,-6.5+i*2.36,.76);}
 for(let i=0;i<10;i++){const x=-10.2+i*2.25;if(Math.abs(x-cx(GATE))<2.3)continue;box(island,.77,.19,.35,0x8d796d,x,.14,9.47);for(let j=0;j<3;j++)sphere(island,.115,j%2?0xffb59b:0xffd289,x+(j-1)*.24,.32,9.47,0);}
 box(eastIsland,5.10,1.0,19.9,0xb98566,13.65,-.68,0);
 box(eastIsland,5.10,.2,19.9,C.cream,13.65,-.10,0);
 box(eastIsland,5.35,.055,19.35,0x73b58e,13.50,.004,0,false);
 for(let i=0;i<7;i++)tree(i+9,15.73,-7.3+i*2.38,.77+.21*Math.sin(i)**2,eastIsland);
 for(const z of [-9.22,9.32])for(let i=0;i<4;i++){const x=11.45+i*1.31;box(eastIsland,.87,.18,.51,0x8e7763,x,.12,z);
  for(let j=0;j<3;j++)sphere(eastIsland,.14,j===1?C.coral:C.gold,x+(j-1)*.23,.27,z,0);}
 const lockedDeck=new T.Group();scene.add(lockedDeck);
 const boundary=new T.MeshBasicMaterial({color:0xeafff0,transparent:true,opacity:.42,depthWrite:false});
 for(const x of [11.03,16.08])box(lockedDeck,.06,.01,17.70,boundary,x,-1.30,0,false);
 for(const z of [-8.85,8.85])box(lockedDeck,5.10,.01,.06,boundary,13.54,-1.30,z,false);
 const gateX=cx(GATE), gateZ=8.95;
 const gate=new T.Group();gate.position.set(gateX,0,gateZ);island.add(gate);
 for(const x of [-1.16,1.16]){
   box(gate,.25,2.6,.27,C.dark,x,1.32,0);box(gate,.36,.35,.38,C.cream,x,.195,0);
   const s=sphere(gate,.17,C.gold,x,2.68,0);s.scale.set(1,1.14,1);
 }
 box(gate,2.53,.56,.22,C.dark,0,2.15,.03);box(gate,2.6,.077,.24,C.gold,0,2.46,.04);
 box(gate,1.88,.09,2.1,0xccad86,0,.091,.20);
 const signCanvas=document.createElement('canvas');signCanvas.width=512;signCanvas.height=112;
 const g=signCanvas.getContext('2d');g.fillStyle='#294860';g.fillRect(0,0,512,112);g.font='bold 54px system-ui';g.fillStyle='#ffe5ad';g.textAlign='center';g.textBaseline='middle';g.fillText('WONDERWORKS',256,60);
 const tex=new T.CanvasTexture(signCanvas);tex.colorSpace=T.SRGBColorSpace;
 put(gate,new T.PlaneGeometry(2.35,.51),new T.MeshStandardMaterial({map:tex}),0,2.16,.15,false);
 const plots=new T.Group();scene.add(plots);
 for(let i=0;i<BASE_SIZE+EAST_SIZE;i++){const p=box(plots,cellSize-.065,.042,cellSize-.065,i>=BASE_SIZE?(i%2?0x80b588:0x8abb8f):(i%2?0x84af83:0x7da97e),cx(i),.050,cz(i),false);p.userData.plot=i;}
 const selectorMat=new T.MeshBasicMaterial({color:0xffe3a8,transparent:true,opacity:.63,depthWrite:false});
 const highlight=new T.Group();scene.add(highlight);
 for(const x of [-1.18,1.18])box(highlight,.052,.012,2.41,selectorMat,x,0,0,false);
 for(const z of [-1.18,1.18])box(highlight,2.41,.012,.052,selectorMat,0,0,z,false);
 const routeLayer=new T.Group();scene.add(routeLayer);
 const clearRouteMat=new T.MeshBasicMaterial({color:0x9bedc8,transparent:true,opacity:.86,depthWrite:false});
 const gapRouteMat=new T.MeshBasicMaterial({color:0xffa26d,transparent:true,opacity:.94,depthWrite:false});
 function drawRoutes(network){
  disposeChildren(routeLayer);routeLayer.visible=showRoutes;
  if(!showRoutes)return;
  const {codes}=routeStatus(park.cells,network);
  for(let i=0;i<codes.length;i++){
   const code=codes[i];if(!code)continue;
   const gap=code.startsWith('gap'),mat=gap?gapRouteMat:clearRouteMat;
   if(code.endsWith('Path')){
    for(const z of [-.86,.86])box(routeLayer,1.88,.013,.126,mat,cx(i),.209,cz(i)+z,false);
    if(gap)for(let j=-1;j<=1;j++)box(routeLayer,.17,.015,.17,mat,cx(i)+j*.4,.21,cz(i),false).rotation.y=Math.PI/4;
   }else{
    const g=new T.RingGeometry(.24,.40,gap?4:16);
    const o=put(routeLayer,g,mat,cx(i)+.7,.313,cz(i)+.73,false);
    o.rotation.set(-Math.PI/2,0,0);if(gap)o.rotateZ(Math.PI/4);
   }
  }
 }
 const builds=new T.Group();scene.add(builds);let spins=[],guests=[],traffic=[],trafficStart=null,lastTraffic="";
 const trafficNote=line=>{if(line!==lastTraffic){lastTraffic=line;$("#traffic").textContent=line;}};
 let models=rideModels({m,put,box,sphere,tube,V,spins});
 function disposeChildren(group){while(group.children.length){const c=group.children[0];c.traverse(o=>{o.geometry?.dispose();if(o.material?.userData?.ephemeral)o.material.dispose();});c.removeFromParent();}}
 function rebuild(){
  disposeChildren(builds);spins.length=0;guests=[];
  eastIsland.visible=park.east;oldEastTrees.visible=!park.east;lockedDeck.visible=!park.east;
  for(const tile of plots.children)tile.visible=tile.userData.plot<park.cells.length;
  fit();
  const network=connection(park.cells),{venues}=network;drawRoutes(network);
  for(let i=0;i<park.cells.length;i++){
   const type=park.cells[i];if(!type)continue;
   const obj=new T.Group();obj.position.set(cx(i),0,cz(i));builds.add(obj);
   if(type==='path'||type==='gate')models.path(obj,type==='gate');
   const running=forecastVenue(park,i,venues)?.open;
   if(isAttraction(type))models[type](obj,!!(running||attendance?.[i]));
   if(isDecoration(type))addScenery(obj,type,{put,box,sphere,base:models.base,C,lamp});
   if(isAttraction(type)){const dot=sphere(obj,.105,running?C.mint:C.coral,.91,.39,.90,0);dot.scale.y=1.35;}
   obj.traverse(o=>{if(o.isMesh)o.userData.plot=i;});
  }
  traffic=planTraffic(park.cells,visitors,attendance);trafficStart=null;
  trafficNote(traffic.length?'Gates open. Guests are arriving.':'Open a park day to watch guests arrive.');
  for(let j=0;j<traffic.length;j++){
   const p=new T.Group();p.visible=false;builds.add(p);
   box(p,.18,.22,.135,hallColors[j%4],0,.248,0);sphere(p,.095,[0xd49468,0xecb991,0xb88366,0x8d6050][j%4],0,.445,0,0);
   const feet=[-.051,.051].map(x=>box(p,.062,.155,.083,C.dark,x,.086,0));guests.push({person:p,feet,wasVisible:false});
  }
 }
 function fit(){
  const w=wrap.clientWidth||700,h=wrap.clientHeight||450;
  const f=cameraFrame({east:park.east,focused:focusedView,cursor,width:w,height:h});
  camera.position.set(18+f.x,24+f.y,25.4+f.z);camera.lookAt(f.x,f.y,f.z);
  Object.assign(camera,{left:-f.horizontal,right:f.horizontal,top:f.vertical,bottom:-f.vertical});
  camera.updateProjectionMatrix();renderer.setSize(w,h,false);
 }
 new ResizeObserver(fit).observe(wrap);fit();
 const ray=new T.Raycaster(), pointer=new T.Vector2();
 function plotAt(e){
  const b=canvas.getBoundingClientRect();pointer.set((e.clientX-b.left)/b.width*2-1,1-(e.clientY-b.top)/b.height*2);ray.setFromCamera(pointer,camera);
  const asset=ray.intersectObjects(builds.children,true).find(h=>h.object.userData.plot!==undefined);
  return asset?.object.userData.plot??ray.intersectObjects(plots.children.filter(o=>o.visible),false)[0]?.object.userData.plot;
 }
 canvas.addEventListener('pointermove',e=>{if(e.pointerType==='mouse'){const i=plotAt(e);if(i!==undefined)highlight.position.set(cx(i),.206,cz(i));}});
 canvas.addEventListener('pointerleave',()=>highlight.position.set(cx(cursor),.206,cz(cursor)));
 canvas.addEventListener('click',e=>{const i=plotAt(e);if(i===undefined)return;if(e.pointerType==='touch'||(touch&&e.detail>0&&e.pointerType!=='mouse'))chooseTap(i);else apply(i);});
 canvas.addEventListener('keydown',e=>{
  if(e.key==='Enter'||e.key===' '){e.preventDefault();apply(cursor);return;}
  const n=neighbor(cursor,e.key);if(n>=0){e.preventDefault();cursor=n;sync();note(cellName(cursor));}
 });
 let then=-1;renderer.setAnimationLoop(ms=>{
   if(document.hidden||ms-then<graphics.frameMs)return;then=ms;
   const t=ms/1000;
   if(!reduced)for(const f of spins)f(t);
   if(traffic.length){
    if(trafficStart===null)trafficStart=t;
    const frame=trafficFrame(traffic,t-trafficStart),a=frame.stats;
    for(let j=0;j<guests.length;j++){
      const g=guests[j],p=frame.guests[j],shown=p.phase==='walking'||p.phase==='queued';g.person.visible=shown;
      if(shown){
        const step=reduced||p.phase==='queued'?0:Math.sin(t*15+j)*.28;
        const v=V((p.x-(W-1)/2)*cellSize,.2+Math.abs(step)*.09,(p.z-(H-1)/2)*cellSize);
        if(!g.wasVisible||reduced)g.person.position.copy(v);else g.person.position.lerp(v,.31);
        g.person.rotation.y=p.yaw;g.feet[0].rotation.x=step;g.feet[1].rotation.x=-step;
      }
      g.wasVisible=shown;
    }
    trafficNote(a.done===traffic.length?'Guest wave complete. Open another park day to watch it again.':`${a.walking} walking · ${a.queued} in line · ${a.visiting} visiting attractions`);
   }
   renderer.render(scene,camera);
 });
 let lastHighlight=null;
 rebuild();return {rebuild,fit,light,showRoutes:on=>{if(on!==routeLayer.visible)drawRoutes();},highlight:i=>{highlight.position.set(cx(i),.206,cz(i));if(focusedView&&lastHighlight!==i)fit();lastHighlight=i;}};

}
function selectLighting(mode){
 lighting=mode;view.light(mode);
 $('#light-day').setAttribute('aria-pressed',String(mode==='day'));
 $('#light-golden').setAttribute('aria-pressed',String(mode==='golden'));
}
try{view=createView();$('#view-tools').hidden=false;$('#jump-map').hidden=false;$('#atmosphere-tools').hidden=false;$('#graphics-status').textContent=graphics.mode==='low'?'Graphics: Low':'Graphics: Standard';
 selectLighting(lighting);
 for(const mode of ['day','golden'])$('#light-'+mode).onclick=()=>{
  selectLighting(mode);try{localStorage.setItem(lightKey,mode);}catch{}
 };
}catch(e){$('#plots').open=true;note('3D is unavailable here. You can still build and run the park with the plot list.',false);}
sync();
