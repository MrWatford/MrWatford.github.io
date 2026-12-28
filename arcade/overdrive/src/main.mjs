import * as T from '../lib/three.module.min.js';
import { disposeCar, makeCar } from './car.mjs';
import { buildLighting } from './sky.mjs';
import { makeWorld, contactShadow } from './world.mjs';
import { createEffects } from './effects.mjs';
import { createComposite } from './composite.mjs';
import { makeReflections } from './reflections.mjs';
import { engineAudio } from './audio.mjs';
import { raceMusic } from './soundtrack.mjs';
import { createMenuControls } from './menu-controls.mjs';
import { clamp, METROPOLITAN, mix, reverseRoute, station, withLaps } from './track.mjs';
import { CANYON } from './canyon-route.mjs';
import { CITY_JOIN, METRO_FORWARD, METRO_REVERSE, METRO_REVERSE_DECK } from './metropolitan-route.mjs';
import { TOKYO } from './tokyo-route.mjs';
import { PARADISE } from './paradise-route.mjs';
import { ALPINE } from './alpine-route.mjs';
import { SKYFALL } from './skyfall-route.mjs';
import { MECHANICAL } from './mechanical-route.mjs';
import { JURASSIC } from './jurassic-route.mjs';
import { barrierPose, bridgeBroken, hasDeck } from './stunt-hazards.mjs';
import { INDUSTRIAL_CIRCUIT, INDUSTRIAL_REVERSE, shortcutEdge } from './industrial-circuit.mjs';
import { applyDamage, applyHandling, hurt, applyTransmission, buildRace, DEFAULT_HANDLING, perfectWindow, position, raceStandings, recover, stages, stepRace, STEP, WRONG_WAY_TIME } from './driving.mjs';
import { createCarPose } from './car-pose.mjs';
import { cameraFit, CAR_RECIPES, carIds, carStats, DEFAULT_CAR, pickRivals, recipeFor } from './car-recipes.mjs';
import { createDeviceCheck, deviceCheckInput } from './device-check.mjs';
import { actionFor, keyLabel, loadSettings, sanitize, saveSettings, SPEED, withHandling } from './settings.mjs';
import { combine, createShiftQueue, edges, rampSteer, readPad, tiltSteer } from './input.mjs';
import { createSettingsUI } from './settings-ui.mjs';
import { IDLE, LIMITER, REDLINE } from './transmission.mjs';
import { carDamageView } from './car-damage.mjs';
import { damageLevel } from './damage.mjs';
import { makeProps } from './prop-models.mjs';
import { CAMERA_LABELS, cameraName, cinematicShot, nextView } from './cameras.mjs';
import { makeCockpit } from './cockpit.mjs';
import { createRewind, REWIND_SPEED, rewindsLeft } from './rewind.mjs';
import { tireSmoke } from './tire-smoke.mjs';
import { availableLighting, lightChoice, shelterAt, weatherAt, weatherChoice, weatherOptions, weatherSurface, WEATHER_LABELS } from './weather.mjs';
import { wetRoadReflection } from './wet-road.mjs';
import { weatherRoad } from './surfaces.mjs';
import { makePrecipitation } from './precipitation.mjs';
import { routeAmbience } from './route-audio.mjs';
import { FULL_FIELD_SIZE, SHORT_FIELD_SIZE } from './rivals.mjs';
import { SLIPSTREAM_CUE } from './slipstream.mjs';
import { CAPTURE_RANGE, MOST_WANTED_EVENT, PURSUIT_EVENT, PURSUIT_LIMIT, PURSUIT_TARGET, PURSUIT_UNITS, WANTED_CLEAR_HEAT, WANTED_CLEAR_SECONDS } from './pursuit.mjs';
import { pursuitSiren, ROADBLOCKS, upcomingRoadblock } from './pursuit-setpieces.mjs';
import { buildPursuitScene } from './pursuit-scene.mjs';
import { addPursuitResult, PURSUIT_RECORDS_KEY, pursuitRecordId, pursuitResult, readPursuitRecords, recordFor } from './pursuit-records.mjs';
import { mountPatrolLights } from './patrol-lights.mjs';
import { RIVAL_DIFFICULTIES, rivalProfile } from './rival-profiles.mjs';

const $=id=>document.getElementById(id);
const presets={
  Low:{dpr:.72,scale:.77,shadow:512,range:38,fx:.40,post:false,bloom:0,samples:0},
  Medium:{dpr:1,scale:.9,shadow:768,range:53,fx:.63,post:true,bloom:.17,samples:2},
  High:{dpr:1.35,scale:1,shadow:1536,range:68,fx:.86,post:true,bloom:.29,samples:2},
  Ultra:{dpr:1.65,scale:1,shadow:2048,range:85,fx:1,post:true,bloom:.36,samples:4},
};
const handlingNotes={
  Arcade:'Arcade handling: extra grip, quick steering, strong brakes, and forgiving drifts.',
  Balanced:'Balanced handling: the tuned default with steady grip and controllable drifts.',
  Professional:'Professional handling: less grip, more weight transfer, and longer stops. Trail braking can slide the rear.',
};
const LANDING_TEXT={perfect:'PERFECT LANDING',clean:'CLEAN LANDING',rough:'ROUGH LANDING',crash:'CRASH · RESETTING'};
const flags=new URLSearchParams(location.search);
const requestMetrics=flags.has('diagnostics');
const deviceCheck=flags.has('device-check')?createDeviceCheck():null;
const standaloneTracks=new Map([CANYON,TOKYO,PARADISE,ALPINE,SKYFALL,JURASSIC,MECHANICAL].map(track=>[track.id,track]));

export async function initialize(showLoadError) {
  const benchmark=!!deviceCheck||flags.get('track')==='dockside-sprint';
  const base=benchmark?null:standaloneTracks.get(flags.get('track'));
  const reverse=!benchmark&&!base?.solo&&flags.get('direction')==='reverse';
  const circuit=!benchmark&&!base&&flags.get('layout')==='circuit';
  const metro=reverse?METRO_REVERSE:METRO_FORWARD;
  const track=benchmark?METROPOLITAN:base?(reverse?reverseRoute(base):base):circuit
    ?withLaps(reverse?INDUSTRIAL_REVERSE:INDUSTRIAL_CIRCUIT,Number(flags.get('laps')??2)):metro;
  const selection=flags.get('rivals');
  const fixedRivals=selection&&selection!=='mixed'?selection.split(','):null;
  const stuntRace=track.solo && flags.get('event')==='stunt-race';
  const event=flags.get('event');
  const pursuitMode=!benchmark&&!base&&!circuit&&!reverse&&(event===PURSUIT_EVENT||event===MOST_WANTED_EVENT);
  const wantedMode=pursuitMode&&event===MOST_WANTED_EVENT;
  const policeMode=pursuitMode&&!wantedMode&&flags.get('role')==='police';
  const pursuitRole=pursuitMode?(policeMode?'police':'racer'):null;
  const fieldSize=pursuitMode?PURSUIT_UNITS.length+1:track.solo?(stuntRace?FULL_FIELD_SIZE:1):
    benchmark||fixedRivals?.length===SHORT_FIELD_SIZE-1?SHORT_FIELD_SIZE:FULL_FIELD_SIZE;
  const {course,height,finish}=track;
  const canyon=base===CANYON?await import('./canyon-world.mjs'):null;
  const tokyo=base===TOKYO?await import('./tokyo-world.mjs'):null;
  const paradise=base===PARADISE?await import('./paradise-world.mjs'):null;
  const alpine=base===ALPINE?await import('./alpine-world.mjs'):null;
  const skyfall=base===SKYFALL?await import('./skyfall-world.mjs'):null;
  const mechanical=base===MECHANICAL?await import('./mechanical-world.mjs'):null;
  const jurassic=base===JURASSIC?await import('./jurassic-world.mjs'):null;
  const city=track===metro?await import('./metropolitan-city.mjs'):null;
  const industrial=circuit?await import('./industrial-circuit-world.mjs'):null;
  const canvas=document.createElement('canvas');
  const context=canvas.getContext('webgl2',{antialias:true,alpha:false,powerPreference:'high-performance'});
  if(!context){
    showLoadError('WebGL 2 is unavailable. Enable hardware acceleration or try another browser.');
    return;
  }
  const renderer=new T.WebGLRenderer({canvas,context});
  renderer.outputColorSpace=T.SRGBColorSpace;
  renderer.toneMapping=T.ACESFilmicToneMapping;
  renderer.shadowMap.enabled=true;
  renderer.shadowMap.type=T.PCFSoftShadowMap;
  $('viewport').append(canvas);
  const composite=createComposite(renderer);
  const scene=new T.Scene(), camera=new T.PerspectiveCamera(55,1,.1,4900);
  if(!benchmark)camera.layers.enable(1);
  const effectsCamera=new T.Group();
  scene.add(effectsCamera);
  const light=buildLighting(scene,renderer,tokyo?.tokyoLighting??paradise?.paradiseLighting??canyon?.canyonLighting??alpine?.alpineLighting??skyfall?.skyfallLighting??mechanical?.mechanicalLighting??jurassic?.jurassicLighting);
  const motionPreference=matchMedia('(prefers-reduced-motion: reduce)');
  const systemReduced=()=>motionPreference.matches;
  let prefs=sanitize({}), handling=DEFAULT_HANDLING, settingsUI=null;
  try { prefs=loadSettings(localStorage); } catch { /* Storage can be unavailable; defaults apply. */ }
  const settingsDialog=$('settings');
  const introDialog=$('intro');
  const confirmDialog=$('confirm-race'), menuControls=createMenuControls();
  let introduction=null;
  let race=buildRace(handling,{},'auto',undefined,[],track,null,fieldSize,prefs.rivalDifficulty,pursuitRole,event), mode=lightChoice(track,flags.get('lighting'),benchmark);
  let selectedWeather=weatherChoice(track,flags.get('weather'),benchmark), reflectionMode=mode+'/'+selectedWeather;
  let phase='setup', quality='High', reduced=systemReduced();
  let padState=null, padSeen=false, padName='', keyboardSteer=0, tilt={beta:null,listening:false}, lastCue={impact:null,landing:null};
  let sound=true, view='chase', shot=null, shotClock=0, snap=true, count=0, accumulator=0, lastFrame=0, goUntil=0, tick=0, request=0;
  let following=false, nextReflection=0, lookBack=false, lookedBack=false;
  let metrics=null, renderedContact=null, renderedFeedback=null;
  const audio=engineAudio();
  const inputs=new Set(), touchPointers=new Map();
  // Regular grids use distinct garage cars. Dockside keeps the four-car comparison, with fixed cars in
  // diagnostics. Explicit three-rival review links keep their original fields and timing.
  const query=flags, pickCar=id=>Object.hasOwn(CAR_RECIPES,id)?id:DEFAULT_CAR;
  let patrolCar=PURSUIT_UNITS.includes(query.get('patrol'))?query.get('patrol'):PURSUIT_UNITS[0];
  let raceSeed=Math.floor(Math.random()*1000);
  function rosterFor(){
    const player=query.has('car')?pickCar(query.get('car')):deviceCheck?DEFAULT_CAR:prefs.car;
    if(policeMode)return [patrolCar,PURSUIT_TARGET,PURSUIT_UNITS.find(id=>id!==patrolCar)];
    if(pursuitMode)return [player,...PURSUIT_UNITS];
    if(fieldSize===1)return [player];
    const count=fieldSize-1;
    const useFixedRivals=fixedRivals && (!stuntRace || fixedRivals.length===count);
    const rivals=useFixedRivals?Array.from({length:count},(_,i)=>pickCar(fixedRivals[i]))
      :benchmark&&(requestMetrics||deviceCheck)&&selection!=='mixed'?Array(count).fill(DEFAULT_CAR):pickRivals(player,raceSeed,count);
    return [player,...rivals];
  }
  let roster=rosterFor();
  const paintFor=(id,i)=>{const p=recipeFor(id).paints;return p[i%p.length];};
  const paintIndex=i=>i===0&&!deviceCheck&&!policeMode?prefs.paint:i;
  const patrolSlot=i=>pursuitMode&&(policeMode?i!==1:i>0);
  const patrolLights=Array(fieldSize).fill(null);
  function makeGridCar(id,i,index){
    const color=patrolSlot(i)?0x233f62:policeMode?0xe7562c:paintFor(id,index);
    const model=makeCar(recipeFor(id),color,true,i===0);
    model.paintIndex=index;
    patrolLights[i]=patrolSlot(i)?mountPatrolLights(model):null;
    return model;
  }
  const cars=roster.map((id,i)=>makeGridCar(id,i,paintIndex(i)));
  // The soft ground shadow is drawn for the Vanta GT's footprint and stretched to each car's.
  const shadows=cars.map(car=>{const shadow=contactShadow(),{halfWidth,halfLength}=car.recipe.size;shadow.scale.set(halfWidth/1.015,halfLength/2.2,1);return shadow;});
  for(let i=0;i<cars.length;i++)scene.add(cars[i].root,shadows[i]);
  const damageViews=cars.map((car,i)=>carDamageView(car,i+1));
  const roadworks=makeProps(scene,race.props,track);
  let cockpit=makeCockpit(cars[0]);
  const rewind=createRewind();
  let rewindHeld=false, rewindBlend=1, deniedUntil=0;
  const eye=new T.Vector3(), ahead=new T.Vector3(), level=new T.Vector3(), bodyUp=new T.Vector3(), basis=new T.Matrix4();
  const piecePosition=new T.Vector3(), pieceRotation=new T.Quaternion(), pieceScale=new T.Vector3();
  const scenery=new T.Group();
  const nightWorld=tokyo?.makeTokyo(scenery,reverse);
  const coastWorld=paradise?.makeParadise(scenery,reverse);
  const mountainWorld=alpine?.makeAlpine(scenery,reverse);
  const stuntWorld=skyfall?.makeSkyfall(scenery)??mechanical?.makeMechanical(scenery)??jurassic?.makeJurassic(scenery);
  let world, cityWorld;
  if(canyon)canyon.makeCanyon(scenery,reverse);
  else if(industrial)industrial.makeIndustrialCircuit(scenery,reverse);
  else if(city) {
    const deck=reverse?METRO_REVERSE_DECK:track, dockside=new T.Group(), downtown=new T.Group();
    world=makeWorld(dockside,{deck,join:CITY_JOIN,reverse});
    cityWorld=city.makeMetroCity(downtown,deck,reverse);
    scenery.add(dockside,downtown);
  } else if(!nightWorld&&!coastWorld&&!mountainWorld&&!stuntWorld)world=makeWorld(scenery);
  scene.add(scenery);
  const drawPursuit=pursuitMode?buildPursuitScene(scene,track):null;
  const roads=[], roadMaterials=new Set();
  scenery.traverse(mesh=>{
    if(!benchmark&&mesh.isMesh&&mesh.material.userData?.raceRoad){
      roads.push(mesh);
      roadMaterials.add(mesh.material);
    }
  });
  const mirror=roads.length?wetRoadReflection(renderer,scene,roads,track):null;
  const enclosure=base?.enclosure??(city?METRO_FORWARD.enclosure:null);
  const roadWeather={roadRain:{value:0},roadSnow:{value:0},roadShelter:{value:new T.Vector2(...(enclosure??[-6000,-5900]))},
    ...mirror?.uniforms};
  for(const material of roadMaterials)weatherRoad(material,roadWeather);
  const precipitation=benchmark?null:makePrecipitation(scene);
  const headlight=benchmark||tokyo?null:new T.SpotLight(0xe4efff,740,91,.49,.67,1.73);
  if(headlight){headlight.visible=false;scene.add(headlight,headlight.target);}
  const reflection=makeReflections(renderer,scene,scenery,light,track);
  const fx=createEffects(scene,cars);
  const smoke=tireSmoke(scene,cars,track);
  effectsCamera.add(fx.lines);
  const aim=new T.Vector3(), aimFollow=new T.Vector3(), goal=new T.Vector3();
  const cxyz=new T.Vector3(), up=new T.Vector3(0,1,0);
  const poseCar=createCarPose();
  const map=$('map'), mapCtx=map.getContext('2d');
  const mapBase=document.createElement('canvas');
  mapBase.width=map.width;mapBase.height=map.height;
  const mapX=x=>x*(reverse&&!circuit?-1:1);
  const span=track.loop??finish;
  const route=Array.from({length:201},(_,i)=>{
    const s=i*span/200;
    const {x,z}=course(s);
    return {s,x:mapX(x),z};
  });
  const routeMin=Math.min(...route.map(row=>row.x)), routeMax=Math.max(...route.map(row=>row.x));
  const routeNear=Math.max(...route.map(row=>row.z)), routeFar=Math.min(...route.map(row=>row.z));
  const mapCuts=(track.shortcuts??[]).map(cut=>Array.from({length:17},(_,i)=>{
    const s=mix(cut.split,cut.merge,i/16), [x,,z]=track.worldPoint(s,cut.side*(shortcutEdge(track,cut,s)-2.3));
    return {s,x,z};
  }));
  const mw=map.width,mh=map.height;
  const scale=Math.min((mw-30)/Math.max(1,routeMax-routeMin),(mh-24)/Math.max(1,routeNear-routeFar));
  const lateralScale=Math.min(.66,(mh-24)/Math.max(1,routeMax-routeMin));
  const plot=(s,x,z)=>circuit
    ? [mw*.5+(x-(routeMax+routeMin)*.5)*scale,mh*.5+(z-(routeNear+routeFar)*.5)*scale]
    : [15+clamp(s/finish,0,1)*(mw-30),mh*.5+(x-(routeMin+routeMax)*.5)*lateralScale];
  drawMapBase();
  const rev=$('rev-track');
  for(let i=0;i<22;i++)rev.append(document.createElement('i'));
  const hud=[...document.querySelectorAll('.race-hud')];
  const dialog=$('stop');
  const gpuExtension=(deviceCheck||requestMetrics)?context.getExtension('WEBGL_debug_renderer_info'):null;
  const gpuName=()=>context.getParameter(gpuExtension?.UNMASKED_RENDERER_WEBGL??context.RENDERER);
  const touchMode=matchMedia('(pointer: coarse)');
  let deviceReport=null, wasRacing=false;

  // Puts car id in paint paintIndex into grid slot i, rebuilding the model only when the car itself changes.
  function swapCar(i,id,paintIndex){
    const old=cars[i], recipe=recipeFor(id);
    if(old.recipe===recipe){
      if(old.paintIndex!==paintIndex){old.paint.color.setHex(paintFor(id,paintIndex));old.paintIndex=paintIndex;}
      return false;
    }
    const model=makeGridCar(id,i,paintIndex);
    fx.rebind(i,model);
    scene.remove(old.root);
    disposeCar(old);
    cars[i]=model;
    scene.add(model.root);
    const {halfWidth,halfLength}=recipe.size;
    shadows[i].scale.set(halfWidth/1.015,halfLength/2.2,1);
    damageViews[i]=carDamageView(model,i+1);
    if(i===0)cockpit=makeCockpit(model);
    return true;
  }
  // Brings the grid in line with the garage choice and this race's rivals, then rebuilds the race on it.
  function applyRoster(){
    roster=rosterFor();
    for(let i=0;i<roster.length;i++)swapCar(i,roster[i],paintIndex(i));
    race=newRace();
    snap=true;
    showGarage();
  }
  const garageIds=policeMode?PURSUIT_UNITS:carIds();
  function showGarage(){
    const recipe=cars[0].recipe, stats=carStats(recipe);
    $('car-name').textContent=recipe.name;
    $('car-group').textContent=policeMode?'Patrol':recipe.group;
    $('car-blurb').textContent=recipe.blurb;
    $('car-count').textContent=(garageIds.indexOf(recipe.id)+1)+' / '+garageIds.length;
    $('car-stats').replaceChildren(...Object.entries({Speed:stats.speed,Acceleration:stats.acceleration,Grip:stats.grip,Steering:stats.steering,Drift:stats.drift})
      .flatMap(([label,value])=>{
        const dt=document.createElement('dt'), dd=document.createElement('dd'), bar=document.createElement('i');
        dt.textContent=label; dd.append(bar); bar.style.setProperty('--rating',String(value/10));
        dd.setAttribute('aria-label',label+' '+value+' out of 10');
        return [dt,dd];
      }));
    const chosen=cars[0].paintIndex;
    $('car-paints').hidden=policeMode;
    $('car-paints').replaceChildren(...(policeMode?[]:recipe.paints).map((color,i)=>{
      const b=document.createElement('button');
      b.type='button';b.className='paint';b.dataset.paint=String(i);
      b.tabIndex=i===chosen?0:-1;
      b.setAttribute('role','radio');b.setAttribute('aria-checked',String(i===chosen));
      b.setAttribute('aria-label','Paint '+(i+1));
      b.style.setProperty('--swatch','#'+color.toString(16).padStart(6,'0'));
      return b;
    }));
  }
  function chooseCar(step){
    if(phase!=='setup'||deviceCheck||!policeMode&&query.has('car'))return;
    const at=garageIds.indexOf(policeMode?patrolCar:prefs.car), id=garageIds[(at+step+garageIds.length)%garageIds.length];
    if(policeMode)patrolCar=id;
    else settingsUpdate({car:id,paint:0});
    applyRoster();
  }
  function choosePaint(index){
    if(phase!=='setup'||deviceCheck||policeMode)return;
    const restoreFocus=$('car-paints').contains(document.activeElement);
    settingsUpdate({paint:index});
    applyRoster();
    if(restoreFocus)$('car-paints').querySelector('[aria-checked="true"]').focus({preventScroll:true});
  }
  function newRace() {
    return buildRace(handling,{steering:prefs.steeringAssist,traction:prefs.tractionAssist},prefs.transmission,prefs.damage,roster,track,
      benchmark?null:selectedWeather,fieldSize,prefs.rivalDifficulty,pursuitRole,event);
  }
  function applyPrefs() {
    quality=prefs.quality;
    reduced=prefs.reduced??systemReduced();
    sound=prefs.sound;
    audio.configure(prefs);
    handling=prefs.handling;
    if(phase==='setup')view=prefs.camera;
    applyHandling(race,handling,{steering:prefs.steeringAssist,traction:prefs.tractionAssist});
    applyTransmission(race,prefs.transmission);
    applyDamage(race,prefs.damage);
    $('drive').classList.toggle('manual-gearbox',prefs.transmission==='manual');
    $('gearbox').textContent=prefs.transmission==='manual'?'MANUAL':'AUTO';
    const root=$('drive').style;
    root.setProperty('--hud',String(prefs.hudScale));
    root.setProperty('--touch',String(prefs.touchSize));
    $('unit').textContent=SPEED[prefs.units].label;
    $('drive').classList.toggle('tilt-steering',prefs.touchSteering==='tilt');
    $('drive').dataset.motion=reduced?'reduced':'full';
    if(introDialog.open)introDialog.dataset.reduced=String(reduced);
    $('drive').toggleAttribute('data-hud-contrast',prefs.hudContrast);
    $('map').hidden=!prefs.minimap;
    if(prefs.touchSteering==='tilt')listenTilt();
  }
  function settingsSync() {
    for(const control of document.querySelectorAll('[data-setting]')) {
      const name=control.dataset.setting, value=name==='reduced'?reduced:prefs[name];
      if(control.type==='checkbox')control.checked=!!value; else control.value=String(value);
    }
    for(const b of document.querySelectorAll('[data-handling]'))b.setAttribute('aria-pressed',String(b.dataset.handling===handling));
    $('handling-note').textContent=handlingNotes[handling];
    hints();
    settingsUI?.sync();
  }
  function settingsUpdate(patch) {
    if(deviceCheck){
      // The device check keeps its fixed configuration apart from the quality preset.
      if(!('quality' in patch))return;
      patch={quality:patch.quality};
    }
    const before=prefs.quality;
    let next={...prefs,...patch};
    if('handling' in patch)next=withHandling(next,patch.handling);
    prefs=sanitize(next);
    applyPrefs();
    if(phase==='setup' && fieldSize===FULL_FIELD_SIZE && race.rivalDifficulty!==prefs.rivalDifficulty)race=newRace();
    if(!deviceCheck)saveSettings(localStorage,prefs);
    if(quality!==before){
      if(quality==='Low'){
        composite.release();
        reflection.release();
        nextReflection=0;
      }
      if(quality==='Low'||quality==='Medium')mirror?.release();
      resize();
    }
    if(sound)audio.unlock();
    settingsSync();
  }
  function hints() {
    const k=id=>prefs.bindings[id].filter(Boolean).map(keyLabel);
    const first=id=>k(id)[0]??'—';
    const usePad=padSeen && padState;
    const items=usePad?[['RT','DRIVE'],['LT','BRAKE'],['X','DRIFT'],['A','NITRO'],['Y','CAMERA'],['B','LOOK BACK'],['R3','REWIND'],['VIEW','RESET']]:
      [[[first('throttle'),first('left'),first('brake'),first('right')].join(' '),'DRIVE'],[first('drift'),'DRIFT'],[first('nitro'),'NITRO'],
        [first('camera'),'CAMERA'],[first('lookBack'),'LOOK BACK'],[first('rewind'),'REWIND'],[first('recover'),'RESET']];
    if(prefs.transmission==='manual')items.splice(3,0,usePad?['RB LB','SHIFT']:[first('shiftUp')+' '+first('shiftDown'),'SHIFT']);
    const bar=$('controls');
    bar.replaceChildren();
    for(const [key,label] of items){
      if(pursuitMode&&label==='REWIND')continue;
      const b=document.createElement('b');
      b.textContent=key.toUpperCase();
      bar.append(b,' '+label+' ');
    }
    $('keys-hint').textContent=[k('throttle').join(' or ')+' to accelerate',k('left').join(' or ')+' and '+k('right').join(' or ')+' to steer',
      k('brake').join(' or ')+' to brake',k('nitro').join(' or ')+' for nitro',k('drift').join(' or ')+' to drift',
      ...(fieldSize===FULL_FIELD_SIZE?['follow in a rival’s slipstream to build nitro']:[]),
      'in the air, '+first('throttle')+' lifts the nose, '+first('brake')+' dips it and steering rolls the car',
      ...(prefs.transmission==='manual'?[k('shiftUp').join(' or ')+' and '+k('shiftDown').join(' or ')+' to shift up and down']:[]),k('camera').join(' or ')+' for camera',k('lookBack').join(' or ')+' to look back',
      ...(pursuitMode?[]:['hold '+k('rewind').join(' or ')+' to rewind']),k('recover').join(' or ')+' to recover','Esc to pause'].join(' · ');
  }
  function listenTilt() {
    if(tilt.listening)return;
    tilt.listening=true;
    addEventListener('deviceorientation',event=>{tilt.beta=event.beta;});
  }
  async function requestTilt() {
    if(typeof DeviceOrientationEvent==='undefined')return false;
    try {
      if(typeof DeviceOrientationEvent.requestPermission==='function'){
        const answer=await DeviceOrientationEvent.requestPermission();
        if(answer!=='granted')return false;
      }
    } catch { return false; }
    listenTilt();
    return true;
  }
  function resize() {
    if(deviceCheck && (phase==='count'||phase==='race'||phase==='paused'))
      deviceCheck.invalidate('Window size changed during the check.');
    const w=innerWidth,h=innerHeight,p=presets[quality];
    renderer.setPixelRatio(Math.min(devicePixelRatio,p.dpr)*p.scale);
    renderer.setSize(w,h,false);
    if(p.post)composite.resize(canvas.width,canvas.height,p.samples);
    camera.aspect=w/h;
    camera.updateProjectionMatrix();
  }
  function updateLight(newMode) {
    mode=newMode;
    light.preset(mode);
    reflectionMode=mode+'/'+selectedWeather;
    nextReflection=0;
    for(const b of document.querySelectorAll('[data-light]'))b.setAttribute('aria-pressed',String(b.dataset.light===mode));
  }
  function updateWeather(choice){
    selectedWeather=weatherChoice(track,choice,benchmark);
    reflectionMode=mode+'/'+selectedWeather;
    nextReflection=0;
    $('weather').value=selectedWeather;
    const note=$('weather-note');
    note.hidden=selectedWeather!=='changing';
    if(!note.hidden)note.textContent=track.id==='alpine-summit'?'Snow develops after the start.':'Rain develops after the start.';
  }
  // Gear changes are queued per press, so a quick double tap shifts twice even at low frame rates.
  const shifts=createShiftQueue();
  function queueShift(direction) {
    if(phase==='race' && prefs.transmission==='manual')shifts.push(direction);
  }
  const stepInput=input=>shifts.step(input);
  function clearInputs() {
    shifts.clear();
    inputs.clear();
    touchPointers.clear();
  }
  function playIntro(withAudio=false) {
    if(phase!=='setup'||deviceCheck)return;
    clearInputs();
    phase='intro';
    const session={film:null,withAudio:withAudio&&sound,shot:null,cue:null};
    introduction=session;
    $('drive').setAttribute('data-cinematic','');
    introDialog.dataset.reduced=String(reduced);
    delete introDialog.dataset.shot;
    introDialog.style.setProperty('--intro-cut',1);
    introDialog.style.setProperty('--intro-progress',0);
    $('intro-location').hidden=$('intro-title').hidden=true;
    $('intro-audio').hidden=!sound||session.withAudio;
    introDialog.showModal();
    $('skip-intro').focus({preventScroll:true});
    if(session.withAudio)audio.unlock();
    import('./intro.mjs').then(({createIntro})=>{
      if(introduction===session)session.film=createIntro(renderer,composite,scene);
    }).catch(error=>{
      if(introduction!==session)return;
      console.warn('The cinematic could not load.',error);
      endIntro();
    });
  }
  function endIntro() {
    if(!introduction)return;
    const {film}=introduction;
    introduction=null;
    audio.silence();
    $('drive').removeAttribute('data-cinematic');
    introDialog.close();
    phase='setup';
    following=false;
    snap=true;
    if(!prefs.introSeen){
      prefs={...prefs,introSeen:true};
      try { saveSettings(localStorage,prefs); } catch { /* Storage can be unavailable. */ }
    }
    $('start').focus({preventScroll:true});
    film?.dispose();
  }
  function renderIntro(dt,raw) {
    if(!introduction.film||document.hidden)return;
    const sample=introduction.film.frame(dt,{preset:presets[quality],reduced,quality,aspect:innerWidth/innerHeight});
    if(!sample){endIntro();return;}
    introDialog.style.setProperty('--intro-cut',sample.cut);
    introDialog.style.setProperty('--intro-progress',sample.progress);
    if(sample.shot!==introduction.shot){
      introduction.shot=sample.shot;
      introDialog.dataset.shot=sample.shot;
      $('intro-title').hidden=sample.shot!=='title';
      $('intro-location').hidden=!sample.name;
      $('intro-location').textContent=sample.name;
    }
    const running=introduction.withAudio && (sample.shot!=='garage'||sample.shotTime>=1.14);
    const c=sample.car;
    audio.sync(c,running,sample.drive?1:0,null,false,
      sample.drive?routeAmbience(sample.drive.track,c.s,sample.elapsed,null,false):null);
    audio.music('opening',{hold:!introduction.withAudio,offset:sample.elapsed,duck:sample.shot==='garage'?.72:.94});
    const cue=sample.shot==='garage'?'ignition':sample.shot==='title'?'title':null;
    if(running && cue && introduction.cue!==cue && audio.status().state==='running'){
      introduction.cue=cue;
      audio.introCue(cue);
    }
    if(requestMetrics){
      Object.assign(window.overdrive.state,{phase:'intro',intro:{
        shot:sample.shot,elapsed:sample.elapsed,shotTime:sample.shotTime,air:sample.air,
        position:sample.position,speed:c.v,landings:c.landings.clean+c.landings.perfect,
      },audio:audio.status(),calls:renderer.info.render.calls,triangles:renderer.info.render.triangles});
      if(metrics?.phase==='intro' && raw>0 && raw<.33 && metrics.samples.length<1800)metrics.samples.push(raw*1000);
    }
  }
  function start() {
    if(dialog.open)dialog.close();
    clearInputs();
    phase='count';
    count=2.1;
    accumulator=0;
    race=newRace();
    rewind.clear();
    if(deviceCheck){
      deviceReport=null;
      wasRacing=false;
      deviceCheck.begin({
        lighting:mode,quality,handling,internal:[canvas.width,canvas.height],viewport:[innerWidth,innerHeight],
        reducedMotion:reduced,sound,browser:navigator.userAgent,renderer:gpuName(),
      });
    }
    $('launch').hidden=true;
    $('pause').hidden=false;
    for(const item of hud)item.hidden=false;
    $('signal').hidden=false;
    $('signal').className='';
    snap=true;
    view=prefs.camera;
    shotClock=0;
    if(sound)audio.unlock();
  }
  function setup() {
    dialog.close();
    phase='setup';
    raceSeed++;
    applyRoster();
    rewind.clear();
    $('launch').hidden=false;
    $('pause').hidden=true;
    for(const item of hud)item.hidden=true;
    $('signal').hidden=true;
    clearInputs();
    view=prefs.camera;
    shotClock=0;
    snap=true;
    $('setup-scroll').scrollTop=0;
    $('start').focus({preventScroll:true});
  }
  let pendingRaceAction=null;
  function requestRaceAction(action) {
    const apply=action==='restart'?start:setup;
    if(phase!=='paused'||deviceCheck||race.time<=0){apply();return;}
    const label=action==='restart'?'Restart race':'Return to race setup';
    pendingRaceAction={apply,trigger:$(action)};
    $('confirm-race-title').textContent=label+'?';
    $('confirm-race-action').textContent=label;
    confirmDialog.showModal();
  }
  function cancelRaceAction() {
    confirmDialog.close();
    pendingRaceAction?.trigger.focus({preventScroll:true});
    pendingRaceAction=null;
  }
  const standings=$('finish-standings'), finishStatus=$('finish-status');
  const completeTitle=deviceCheck?'Device check complete':stuntRace?'Stunt race complete':
    track.solo?'Stunt run complete':circuit?'Race complete':'Sprint complete';
  let standingsSignature='';
  function updateStandings() {
    const final=phase==='result';
    const order=raceStandings(race);
    const finished=order.filter(car=>car.finished!==null).length;
    const count=$('finish-count'), windowLabel=$('finish-window');
    const countText=finished+' of '+order.length+' finished';
    if(count.textContent!==countText)count.textContent=countText;
    const timing=final?(finished===order.length?'':(order.length-finished)+' DNF'):
      Math.max(0,Math.ceil(race.classification.deadline-race.time))+' s left to finish';
    if(windowLabel.textContent!==timing)windowLabel.textContent=timing;
    const signature=order.map(car=>car.id+':'+car.finished).join(',')+':'+final;
    if(signature===standingsSignature)return;
    standingsSignature=signature;
    $('standings-heading').textContent=(final?'Final standings':'Live standings')+' · '+race.rivalDifficulty;
    standings.querySelector('ol').replaceChildren(...order.map(car=>{
      const row=document.createElement('li'), time=document.createElement('small');
      const name=recipeFor(car.model).name;
      if(car.id===0)row.setAttribute('aria-current','true');
      row.dataset.status=car.finished!==null?'finished':final?'dnf':'racing';
      time.textContent=car.finished!==null?displayTime(car.finished):final?'DNF':'On course';
      row.append(car.id===0?name+' (you)':name,time);
      if(car.ai){
        const style=document.createElement('span');
        style.className='rival-style';
        style.textContent='· '+rivalProfile(car.id).name;
        row.append(style);
      }
      return row;
    }));
  }
  function pause() {
    if((phase!=='race' && phase!=='count')||dialog.open)return;
    phase='paused';
    showStop(false);
  }
  const recordId=pursuitRecordId(event,pursuitRole);
  const points=new Intl.NumberFormat(undefined,{maximumFractionDigits:0});
  let pursuitRecords={}, savedRecords=true;
  function renderNumbers(list,rows){
    list.replaceChildren(...rows.flatMap(([label,value])=>{
      const name=document.createElement('dt'), number=document.createElement('dd');
      name.textContent=label;
      number.textContent=value;
      return [name,number];
    }));
  }
  function renderPursuitRecords(){
    const row=recordFor(pursuitRecords,recordId);
    $('pursuit-record-note').textContent=!savedRecords?'Records are available until you close this page.':
      row.runs?'Saved on this browser for this event and role.':'Complete a pursuit to start your record.';
    const list=$('pursuit-record-values');
    list.hidden=row.runs===0;
    if(row.runs)renderNumbers(list,[['Completed runs',row.runs],[policeMode?'Captures':'Escapes',row.wins],
      ...(!policeMode?[['Intercepted',row.interceptions]]:[]),['Pursuit time',displayTime(row.totalTime/1000)],
      ['Peak heat',row.peakHeat+' / 5'],['Best score',points.format(row.bestScore)],
      [policeMode?'Fastest capture':'Fastest escape',row.bestWinTime?displayTime(row.bestWinTime/1000):'—']]);
  }
  function refreshPursuitRecords(){
    try { pursuitRecords=readPursuitRecords(localStorage); }
    catch { savedRecords=false; }
    renderPursuitRecords();
  }
  function completePursuit(){
    const target=race.cars[policeMode?1:0];
    const result=pursuitResult(race.pursuit,target.finished??race.time);
    const storeResult=()=>{
      if(savedRecords){
        try { pursuitRecords=readPursuitRecords(localStorage); }
        catch { savedRecords=false; }
      }
      pursuitRecords=addPursuitResult(pursuitRecords,result);
      if(savedRecords){
        try { localStorage.setItem(PURSUIT_RECORDS_KEY,JSON.stringify(pursuitRecords)); }
        catch { savedRecords=false; }
      }
      renderPursuitRecords();
    };
    if(navigator.locks&&savedRecords){
      let started=false;
      navigator.locks.request(PURSUIT_RECORDS_KEY,()=>{
        started=true;
        storeResult();
      }).catch(()=>{if(!started)storeResult();});
    }else storeResult();
  }
  function showStop(finish) {
    clearInputs();
    if(deviceCheck && !finish)deviceCheck.invalidate('The check was paused or the tab lost visibility.');
    const pursuitTitle={escaped:policeMode?'Target escaped':'Escape complete',captured:'Target captured',intercepted:'Intercepted',
      'time-up':'Time expired','exit-locked':'Exit locked'};
    $('stop-title').textContent=finish?(pursuitTitle[race.pursuit?.outcome]??(phase==='finishing'?'You finished':completeTitle)):'Race paused';
    $('device-results').hidden=!(finish && deviceCheck);
    $('touch-tools').hidden=finish||!!deviceCheck||!touchMode.matches;
    $('touch-recover').disabled=count>0;
    $('touch-rewind').hidden=pursuitMode;
    $('touch-rewind').disabled=count>0||rewindsLeft(prefs.rewind,rewind.used)<=0;
    $('result').hidden=!finish;
    const pursuitNumbers=$('pursuit-result');
    pursuitNumbers.hidden=!finish||!pursuitMode;
    const fullResults=finish && !!race.classification;
    dialog.classList.toggle('full-results',fullResults);
    standings.hidden=finishStatus.hidden=!fullResults;
    standings.open=fullResults;
    if(fullResults){
      standingsSignature='';
      updateStandings();
    }
    if(fullResults||finish&&pursuitMode){
      for(const item of hud)item.hidden=true;
      $('pause').hidden=true;
    }
    const sectorResults=$('sector-results'), player=race.cars[0];
    const times=circuit?player.lapTimes:player.splits;
    sectorResults.hidden=!finish||!times.length||policeMode||wantedMode;
    sectorResults.setAttribute('aria-label',circuit?'Lap times':'Checkpoint times');
    if(!sectorResults.hidden)sectorResults.replaceChildren(...times.flatMap((time,i)=>{
      const name=document.createElement('dt'), value=document.createElement('dd');
      name.textContent=circuit?'Lap '+(i+1):track.sectors[i+1][1];
      value.textContent=displayTime(time);
      return [name,value];
    }));
    const shortcutResult=$('shortcut-result');
    shortcutResult.hidden=!finish||!player.shortcuts.length;
    if(!shortcutResult.hidden){
      const count=new Set(player.shortcuts.map(item=>item.id)).size;
      shortcutResult.textContent=count+(count===1?' shortcut used':' shortcuts used');
    }
    $('resume').hidden=finish;
    if(finish && deviceCheck){
      deviceReport=deviceCheck.result(race.cars[0]);
      const describe=sample=>sample && !deviceReport.interruption?
        sample.meanFps+' FPS · '+sample.p95Ms+' ms p95':'Incomplete';
      $('device-normal').textContent=describe(deviceReport.samples.normal);
      $('device-boost').textContent=describe(deviceReport.samples.overdrive);
      $('result').textContent=deviceReport.interruption??quality+' · '+canvas.width+' × '+canvas.height+' internal pixels';
    }else if(finish&&pursuitMode){
      const pursuit=race.pursuit;
      $('result').textContent=(policeMode?'Target '+recipeFor(race.cars[1].model).name+' · ':'')+
        'Time '+displayTime((policeMode?race.cars[1]:player).finished??race.time)+' · Heat '+pursuit.heat+' / 5';
      renderNumbers(pursuitNumbers,[['Score',points.format(pursuit.score)],['Roadblocks cleared',pursuit.clearedBlocks],
        ...(wantedMode?[['Clear time banked',(Math.floor(pursuit.clearTime*10)/10).toFixed(1)+' / '+WANTED_CLEAR_SECONDS+' s']]:[])]);
    }else if(finish){
      const recoverySummary=track.solo?'   ·   '+player.recoveries+(player.recoveries===1?' recovery':' recoveries'):'';
      const hazard=track.belts?'machinery hit':track.breakaway?'creature hit':null;
      const hazardSummary=hazard?'   ·   '+player.barrierHits+' '+hazard+(player.barrierHits===1?'':'s'):'';
      const place=fieldSize===1?'':'Position '+position(race)+' / '+race.cars.length+'   ·   ';
      $('result').textContent=place+displayTime(player.finished)+recoverySummary+hazardSummary+
        (rewind.used?'   ·   '+rewind.used+(rewind.used===1?' rewind':' rewinds'):'');
    }
    dialog.showModal();
  }
  function resume(){
    if(phase!=='paused')return;
    phase=count>0?'count':'race';
    dialog.close();
    $('pause').focus({preventScroll:true});
  }
  // C cycles the views; the new view's name shows briefly.
  let toastUntil=0;
  function switchCamera() {
    view=nextView(view);
    shotClock=0;
    snap=true;
    const toast=$('camera-name');
    toast.textContent=CAMERA_LABELS[view].toUpperCase()+' CAMERA';
    toast.hidden=false;
    toastUntil=performance.now()+1400;
  }
  function recoverPlayer() {
    shifts.clear();
    recover(race.cars[0],race);
    snap=true;
  }
  function held(action){
    return prefs.bindings[action].some(code=>code && inputs.has(code)) || [...touchPointers.values()].includes(action);
  }
  function pollPad() {
    const pads=navigator.getGamepads?.()??[];
    const pad=[...pads].find(p=>p?.connected && p.mapping==='standard') ?? [...pads].find(p=>p?.connected);
    const next=readPad(pad,prefs.deadzone,prefs.steerSensitivity);
    const name=pad?.connected?pad.id.replace(/\s*\(.*$/,'').slice(0,48):'';
    if(name!==padName){padName=name;settingsUI?.sync();}
    const fired=edges(padState,next);
    padState=next;
    if(next?.active && !padSeen){padSeen=true;hints();}
    if(!next && padSeen){padSeen=false;hints();}
    return {pad:next,fired,device:pad};
  }
  function rumble(device, strength, ms) {
    if(!prefs.vibration || !device?.vibrationActuator)return;
    device.vibrationActuator.playEffect?.('dual-rumble',{duration:ms,strongMagnitude:clamp(strength,0,1),weakMagnitude:clamp(strength*.7,0,1)}).catch?.(()=>{});
  }
  function readInput(dt, pad){
    const target=Number(held('right'))-Number(held('left'));
    keyboardSteer=rampSteer(keyboardSteer,target,dt,prefs.keyboardSteering);
    const keys={steer:keyboardSteer,throttle:Number(held('throttle')),brake:Number(held('brake')),
      drift:held('drift'),nitro:held('nitro'),lookBack:held('lookBack'),rewind:held('rewind')};
    const leaning=prefs.touchSteering==='tilt' && touchMode.matches && tilt.beta!==null
      ? {steer:tiltSteer(tilt.beta,screen.orientation?.angle??window.orientation??0,prefs.tiltSensitivity)} : null;
    return combine(keys,pad,leaning);
  }
  for(const button of document.querySelectorAll('[data-light]'))button.addEventListener('click',()=>updateLight(button.dataset.light));
  for(const button of document.querySelectorAll('[data-handling]'))button.addEventListener('click',()=>{
    if(deviceCheck)return;
    settingsUpdate({handling:button.dataset.handling});
  });
  document.addEventListener('change',event=>{
    const control=event.target, name=control.dataset?.setting;
    if(!name || settingsDialog.contains(control))return;
    settingsUpdate({[name]:control.type==='checkbox'?control.checked:control.value});
  });
  for(const button of document.querySelectorAll('.open-settings'))button.addEventListener('click',()=>settingsUI.open());
  for(const button of document.querySelectorAll('[data-action]')) {
    button.addEventListener('pointerdown',e=>{
      e.preventDefault();button.setPointerCapture(e.pointerId);touchPointers.set(e.pointerId,button.dataset.action);
      if(button.dataset.action==='shiftUp' || button.dataset.action==='shiftDown')queueShift(button.dataset.action);
    });
    for(const type of ['pointercancel','pointerup','lostpointercapture'])button.addEventListener(type,e=>touchPointers.delete(e.pointerId));
  }
  $('start').addEventListener('click',start);
  addEventListener('click',event=>{
    if(event.isTrusted && phase==='setup' && sound && !deviceCheck)audio.unlock();
  });
  $('watch-intro').addEventListener('click',()=>playIntro(true));
  $('skip-intro').addEventListener('click',endIntro);
  $('intro-audio').addEventListener('click',()=>{
    if(!introduction||!sound)return;
    introduction.withAudio=true;
    audio.unlock();
    $('intro-audio').hidden=true;
    $('skip-intro').focus({preventScroll:true});
  });
  introDialog.addEventListener('cancel',event=>{event.preventDefault();endIntro();});
  $('pause').addEventListener('click',()=>pause());
  $('restart').addEventListener('click',()=>requestRaceAction('restart'));
  $('resume').addEventListener('click',resume);
  $('setup').addEventListener('click',()=>requestRaceAction('setup'));
  $('cancel-race-action').addEventListener('click',cancelRaceAction);
  confirmDialog.addEventListener('cancel',event=>{event.preventDefault();cancelRaceAction();});
  $('confirm-race-action').addEventListener('click',()=>{
    const action=pendingRaceAction;
    cancelRaceAction();
    action?.apply();
  });
  $('touch-camera').addEventListener('click',()=>{
    if(phase!=='paused'||deviceCheck)return;
    switchCamera();
    resume();
  });
  $('touch-rewind').addEventListener('click',()=>{
    if(phase!=='paused'||count>0||deviceCheck||pursuitMode)return;
    if(rewind.jump(race,prefs.rewind,3)){roadworks.invalidate();accumulator=0;snap=true;resume();}
    else {deniedUntil=performance.now()+1400;resume();}
  });
  $('touch-recover').addEventListener('click',()=>{
    if(phase!=='paused'||count>0||deviceCheck)return;
    recoverPlayer();
    resume();
  });
  $('device-save').addEventListener('click',()=>{
    if(!deviceReport)return;
    const blob=new Blob([JSON.stringify(deviceReport,null,2)+'\n'],{type:'application/json'});
    const url=URL.createObjectURL(blob), link=document.createElement('a');
    link.href=url;
    link.download='overdrive-device-check-'+deviceReport.quality.toLowerCase()+'.json';
    link.click();
    setTimeout(()=>URL.revokeObjectURL(url),2000);
  });
  dialog.addEventListener('cancel',event=>{event.preventDefault();if(phase==='paused')resume();});
  addEventListener('keydown',event=>{
    if(event.isTrusted && phase==='setup' && sound && !deviceCheck && event.code!=='Tab')audio.unlock();
    if(settingsDialog.open||phase==='intro')return;
    if(event.code==='Enter' && phase==='setup' && event.target===document.body) {start();return;}
    if((event.code==='ArrowLeft'||event.code==='ArrowRight') && phase==='setup' && (event.target===document.body||event.target.closest?.('#garage'))) {
      event.preventDefault();chooseCar(event.code==='ArrowLeft'?-1:1);return;
    }
    const action=actionFor(prefs.bindings,event.code);
    if(action && padSeen){padSeen=false;hints();}
    if(!action||phase==='setup'||dialog.open)return;
    event.preventDefault();
    if(deviceCheck && action!=='pause')return;
    inputs.add(event.code);
    if(event.repeat)return;
    act(action);
  });
  function act(action) {
    if(action==='pause')pause();
    if(action==='camera')switchCamera();
    if(action==='recover' && phase==='race')recoverPlayer();
    if(action==='shiftUp' || action==='shiftDown')queueShift(action);
  }
  addEventListener('keyup',event=>inputs.delete(event.code));
  addEventListener('blur',clearInputs);
  addEventListener('resize',resize);
  motionPreference.addEventListener('change',()=>{
    if(prefs.reduced!==null)return;
    applyPrefs();
    settingsSync();
  });
  document.addEventListener('visibilitychange',()=>{
    if(document.hidden && (phase==='race'||phase==='count'))pause();
    if(document.hidden)audio.silence(true);
  });

  function drawCars(alpha){
    const broken=bridgeBroken(race.time,race.collapseAt);
    for(let i=0;i<cars.length;i++){
      const car=cars[i], frame=poseCar(car,shadows[i],race.cars[i],alpha,track,broken,reduced);
      if(requestMetrics && i===0){
        const wheelClearance=car.wheels.map(({turn},j)=>
          turn.position.y+frame.centerY+frame.altitude-car.recipe.size.tireRadius-frame.grounds[j]);
        renderedContact={altitude:frame.altitude,airBlend:frame.airBlend,wheelClearance};
      }
    }
  }
  // Dents, cracked glass, the torn-off wing, and knocked cones and barriers.
  let propsMoved=0;
  function drawDamage(){
    for(let i=0;i<cars.length;i++)damageViews[i].update(race.cars[i].damage);
    // A rewind can put a torn-off wing back on.
    for(let i=0;i<cars.length;i++)if(!race.props.some(p=>p.kind==='spoiler'&&p.owner===i))damageViews[i].attachSpoiler();
    for(const piece of race.props){
      if(piece.kind!=='spoiler')continue;
      const pivot=damageViews[piece.owner].detachSpoiler(scene);
      roadworks.place(piece).decompose(piecePosition,pieceRotation,pieceScale);
      pivot.position.copy(piecePosition);
      pivot.quaternion.copy(pieceRotation);
    }
    propsMoved=roadworks.update(race);
  }

  // Cameras. Chase, Far chase and Cinematic follow the car with damping; Hood and Cockpit ride on the
  // body. Each view's field of view, shake, speed widening and body motion come from its own settings.
  // Review-only: a fixed camera circling the player's car (angle in degrees, 0 = front), to inspect car models.
  let showcase=null;
  const showcaseAim=new T.Vector3();
  function showcaseCamera(){
    const model=cars[0], {angle,distance,lift}=showcase, a=angle*Math.PI/180;
    model.root.updateMatrixWorld(true);
    camera.position.set(Math.sin(a)*distance,lift,-Math.cos(a)*distance).applyMatrix4(model.root.matrixWorld);
    showcaseAim.set(0,.7,0).applyMatrix4(model.root.matrixWorld);
    camera.up.set(0,1,0);camera.fov=34;camera.updateProjectionMatrix();camera.lookAt(showcaseAim);
  }
  function chase(dt,finishCamera){
    if(finishCamera){
      camera.position.fromArray(track.worldPoint(finish+13,track.width*.5-1.2,3.3));
      aimFollow.fromArray(track.worldPoint(finish-26,0,.8));
      camera.up.copy(up);
      camera.fov=53;
      camera.lookAt(aimFollow);
      camera.updateProjectionMatrix();
      effectsCamera.position.copy(camera.position);
      effectsCamera.quaternion.copy(camera.quaternion);
      following=false;
      snap=false;
      return;
    }
    const c=race.cars[0], model=cars[0], car=model.root.position;
    const velocity=clamp(c.v/86,0,1);
    const yaw=course(c.s).yaw;
    const direction=cxyz.set(Math.sin(yaw),0,-Math.cos(yaw));
    const setupView=phase==='setup';
    const tune=prefs.cameras[view], interior=view==='hood'||view==='cockpit';
    shot=null;
    const shake=reduced?0:tune.shake, widen=reduced||!prefs.speedEffects?0:tune.speedFov, sway=tune.motion;
    const speedFov=widen*(velocity*5+(c.stage===4?4:0));
    if(lookBack!==lookedBack){lookedBack=lookBack;snap=true;}
    if(lookBack && !setupView){
      // Mirror the chase view: ahead of the car, high enough to see the road and rivals behind it.
      goal.copy(car).addScaledVector(direction,interior?2.2:6.2);
      goal.y=car.y+(interior?1.5:2.45);
      aim.copy(car).addScaledVector(direction,-22);
      aim.y+=.4;
      camera.position.copy(goal);aimFollow.copy(aim);camera.fov=58;snap=false;following=false;
      camera.up.copy(up);camera.lookAt(aimFollow);camera.updateProjectionMatrix();
      effectsCamera.position.copy(camera.position);effectsCamera.quaternion.copy(camera.quaternion);
      return;
    }
    if(interior && !setupView){
      // The eye rides on the body. Body motion blends the body's pitch and roll with a level horizon.
      const cockpitView=view==='cockpit';
      model.body.updateWorldMatrix(true,false);
      // The driver's eye and the hood camera's spot come from the car's recipe.
      const seat=model.recipe.cockpit.eye;
      const bonnet=model.recipe.cockpit.hood;
      if(cockpitView)eye.set(seat[0]+(model.recipe.body.seats===1?0:.057),seat[1],seat[2]-.047);
      else eye.set(bonnet[0],bonnet[1],bonnet[2]);
      eye.applyMatrix4(model.body.matrixWorld);
      basis.extractRotation(model.body.matrixWorld);
      ahead.set(0,cockpitView?-.075:-.05,-1).applyMatrix4(basis);
      bodyUp.set(0,1,0).applyMatrix4(basis);
      basis.extractRotation(model.root.matrixWorld);
      level.set(0,cockpitView?-.075:-.05,-1).applyMatrix4(basis);
      ahead.lerp(level,1-sway).normalize();
      bodyUp.lerp(up,1-sway).normalize();
      if(phase==='race' && shake){
        const amount=shake*(.0025+velocity*.004+c.impact*.03+c.landing*.03);
        eye.x+=Math.sin(tick*41)*amount;
        eye.y+=Math.cos(tick*37)*amount;
      }
      camera.position.copy(eye);
      aimFollow.copy(eye).addScaledVector(ahead,30);
      camera.up.copy(bodyUp);
      camera.fov=(cockpitView?68:62)+tune.fov+speedFov;
      following=false;snap=false;
      camera.lookAt(aimFollow);
      camera.updateProjectionMatrix();
      effectsCamera.position.copy(camera.position);
      effectsCamera.quaternion.copy(camera.quaternion);
      return;
    }
    // Cinematic shots, or the chase framings. "tracking" is the close three-quarter view.
    shot=view==='cinematic' && !setupView ? cinematicShot(shotClock,c.air) : null;
    let framing=setupView?{side:-3.9,distance:7.3,y:2.28,aim:15,aimY:1.05,fov:54,rate:9.3}:
      shot==='tracking'?{side:-3.12,distance:3.55,y:1.40,aim:1,aimY:.57,fov:47,rate:8}:
      shot==='helicopter'?{side:-1.2,distance:12.5+velocity*2,y:7.2,aim:16,aimY:0,fov:50,rate:5}:
      shot==='wheel'?{side:-1.55,distance:.9,y:.42,aim:14,aimY:.45,fov:66,rate:12}:
      shot==='jump'?{side:-10.5,distance:-2.5,y:1.4,aim:3,aimY:.3,fov:52,rate:6}:
      view==='far'?{side:-.09-c.side*.04*sway,distance:9.1+velocity*1.3,y:3.05+velocity*.42,aim:12+velocity*4,aimY:1.1,fov:52,rate:7.5}:
      {side:-.09-c.side*.028*sway,distance:5.40+velocity*.68,y:1.96+velocity*.24,aim:8.9+velocity*3.25,aimY:1.04,fov:54,rate:9.3};
    if(benchmark&&view==='chase'&&!setupView){
      framing={...framing,distance:5.66+velocity*.78,y:2.00+velocity*.29,fov:55};
    }
    if(shot!==lastShot){lastShot=shot;if(shot)snap=true;}
    // Longer and taller cars pull the follow cameras back and up; the Vanta GT's fit is zero.
    if(!shot){
      const fit=cameraFit(model.recipe);
      if(fit.back||fit.lift)framing={...framing,distance:framing.distance+fit.back*(setupView?1.3:1),y:framing.y+fit.lift,aimY:framing.aimY+fit.lift*.45};
    }
    if(track.enclosure && c.s>track.enclosure[0]-18 && c.s<track.enclosure[1]+18) {
      const lateral=clamp(c.u+framing.side,-8.8,8.8);
      framing={...framing,side:lateral-c.u,y:Math.min(framing.y,4.55),aimY:Math.min(framing.aimY,1.15)};
    }
    goal.copy(car).addScaledVector(direction,-framing.distance);
    goal.x+=Math.cos(yaw)*framing.side;
    goal.z+=Math.sin(yaw)*framing.side;
    const floorS=c.s-framing.distance, floorU=c.u+framing.side;
    const cameraFloor=track.gaps && (!hasDeck(track,floorS,floorU,bridgeBroken(race.time,race.collapseAt)) || c.y<height(c.s,c.u)-1)
      ? -Infinity:height(floorS,floorU)+(shot==='wheel'?.3:.79);
    goal.y=Math.max(car.y+framing.y,cameraFloor);
    if(shake && phase==='race') {
      goal.x+=Math.sin(tick*36)*(.009+velocity*.016+c.impact*.067+c.landing*.06)*shake;
      goal.y+=Math.cos(tick*31)*(.008+velocity*.013+c.impact*.076+c.landing*.067)*shake;
    }
    aim.copy(car).addScaledVector(direction,framing.aim);
    if(setupView)aim.x-=1.65;
    aim.y+=framing.aimY;
    if(track.breakaway && c.air && !shot){
      const {from,landing}=track.breakaway;
      aim.y-=2.55*clamp((c.s-from)/17,0,1)*clamp((landing+73-c.s)/37,0,1);
    }
    const strength=1-Math.exp(-dt*framing.rate);
    const fov=setupView?54:framing.fov+tune.fov+speedFov;
    if(snap || !following){
      following=true;camera.position.copy(goal);aimFollow.copy(aim);camera.fov=fov;snap=false;
    } else {
      // Follow the car's travel before damping local changes in framing.
      // During a rewind the car travels backwards, faster than real time.
      const travel=rewind.active?-c.v*REWIND_SPEED:c.v;
      camera.position.addScaledVector(direction,travel*dt*.72);
      aimFollow.addScaledVector(direction,travel*dt*.74);
      camera.position.lerp(goal,strength);
      aimFollow.lerp(aim,1-Math.exp(-dt*7.7));
      camera.fov=mix(camera.fov,fov,1-Math.exp(-dt*4));
    }
    camera.up.copy(up);
    camera.lookAt(aimFollow);
    camera.updateProjectionMatrix();
    effectsCamera.position.copy(camera.position);
    effectsCamera.quaternion.copy(camera.quaternion);
  }
  let lastShot=null;

  function displayTime(t){
    const cs=Math.floor(Math.max(0,t)*100), pad=x=>String(x).padStart(2,'0');
    return pad(Math.floor(cs/6000))+':'+pad(Math.floor(cs/100)%60)+'.'+pad(cs%100);
  }

  function drawMapBase(){
    const ctx=mapBase.getContext('2d');
    ctx.beginPath();
    for(let i=0;i<route.length;i++){
      const p=route[i];
      if(!hasDeck(track,p.s,0,true))continue;
      ctx[i&&hasDeck(track,route[i-1].s,0,true)?'lineTo':'moveTo'](...plot(p.s,p.x,p.z));
    }
    ctx.lineJoin='round';ctx.lineCap='round';
    ctx.lineWidth=12;ctx.strokeStyle='#0c1118e0';ctx.stroke();
    ctx.lineWidth=5;ctx.strokeStyle='#bed3d4b4';ctx.stroke();
    for(const gate of track.gates) {
      const {x,z}=course(gate), [px,py]=plot(gate,mapX(x),z);
      ctx.fillStyle='#bed3d4';
      ctx.fillRect(px-2,py-2,4,4);
    }
    for(const path of mapCuts){
      ctx.beginPath();
      for(const [i,{s,x,z}] of path.entries()){
        ctx[i?'lineTo':'moveTo'](...plot(s,x,z));
      }
      ctx.lineWidth=2;ctx.strokeStyle='#f5be67';ctx.stroke();
    }
  }
  function drawMap(){
    mapCtx.clearRect(0,0,mw,mh);
    mapCtx.drawImage(mapBase,0,0);
    if(pursuitMode)for(const block of ROADBLOCKS){
      if(!race.pursuit.roadblocks.includes(block.id))continue;
      const [x,,z]=track.worldPoint(block.s,-block.open*4.4);
      const [px,py]=plot(block.s,mapX(x),z);
      mapCtx.fillStyle='#ffcf7a';
      mapCtx.fillRect(px-3,py-3,6,6);
    }
    for(let i=race.cars.length-1;i>=0;i--){
      const car=race.cars[i];
      const [x,,z]=track.worldPoint(car.s,car.u);
      const [px,py]=plot(car.s,mapX(x),z);
      mapCtx.beginPath();
      mapCtx.arc(px,py,i===0?8:fieldSize===FULL_FIELD_SIZE?4:5,0,Math.PI*2);
      mapCtx.fillStyle=pursuitMode?(patrolSlot(i)?'#79afff':'#ff693f'):i===0?'#ff693f':'#d7edf0';mapCtx.fill();
    }
  }
  function renderHud(frameTime,weather) {
    const c=race.cars[0], pursuit=race.pursuit;
    const progress=(wantedMode?pursuit.clearTime/WANTED_CLEAR_SECONDS:policeMode?pursuit.pressure:clamp(c.s/finish,0,1))*100;
    const at=station(track,c.s);
    $('speed').textContent=String(Math.round(Math.abs(c.v)*SPEED[prefs.units].factor)).padStart(3,'0');
    $('gear').textContent=c.gear;
    $('position').textContent=pursuit?.heat??position(race);
    $('time').textContent=displayTime(pursuit?Math.max(0,PURSUIT_LIMIT-race.time):c.finished??race.time);
    $('progress').style.width=progress.toFixed(2)+'%';
    const progressLabel=wantedMode?Math.floor(pursuit.clearTime)+' / '+WANTED_CLEAR_SECONDS+' S':
      policeMode?Math.floor(progress/10)*10+'%':circuit?'LAP '+Math.min(c.lapTimes.length+1,track.laps)+' / '+track.laps:
      track.solo?'CP '+c.splits.length+' / '+track.gates.length:Math.floor(progress)+'%';
    if($('progress-copy').textContent!==progressLabel)$('progress-copy').textContent=progressLabel;
    if(wantedMode){
      const score=points.format(pursuit.score)+' PTS';
      const exitOpen=pursuit.clearTime===WANTED_CLEAR_SECONDS;
      const progressTitle=$('progress-title'), label=exitOpen?'EXIT OPEN':'CLEAR TIME';
      if(progressTitle.textContent!==label){
        progressTitle.textContent=label;
        progressTitle.toggleAttribute('data-open',exitOpen);
      }
      if($('wanted-score').textContent!==score)$('wanted-score').textContent=score;
    }
    let sector=track.sectors[0][1];
    for(const [from,name] of track.sectors)if(at>=from)sector=name;
    $('leg').textContent=sector.toUpperCase();
    const split=c.splits.at(-1);
    if(track.gates.length){
      const surface=weatherSurface(track,c.s,weather);
      const warning=weather?.warning;
      const gapAhead=track.gaps?.some(({lip})=>at>lip-95 && at<lip);
      const barrier=track.barriers?.find(({s})=>at>s-124 && at<s+3);
      const belt=track.belts?.find(({from,to})=>at>from-43 && at<to);
      const machine=barrier?.kind==='lift'?'LIFT GATE · '+barrierPose(barrier,race.time).signal.toUpperCase()
        :barrier?.kind==='jaw'?'JAWS · '+barrierPose(barrier,race.time).signal.toUpperCase()
        :barrier?.kind==='tail'?'TAIL SWEEP · KEEP RIGHT'
        :barrier?.kind==='hammer'?'SWING HAMMER · KEEP CLEAR':barrier?'MOVING BARRIER'
        :belt?belt.acceleration>0?'FORWARD CONVEYOR':'REVERSE CONVEYOR':null;
      const units=SPEED[prefs.units];
      const crossing=track.breakaway?`BREAKAWAY SPAN · AIM FOR ${Math.round(track.breakaway.targetSpeed*units.factor)} ${units.label}`
        :'GAP AHEAD · KEEP SPEED';
      const condition=gapAhead?crossing:machine??(surface?.ice?'ICE · LOW GRIP':warning?`${WEATHER_LABELS[warning].toUpperCase()} AHEAD`
        :surface?.powder?'SNOW · LOW GRIP':surface?.spray?'WET · LOW GRIP':weather?.fog>.6?'FOG · LOW VISIBILITY':null);
      const cue=$('track-distance');
      const capture=!policeMode&&pursuit?.pressure>0?'INTERCEPTION · '+Math.ceil(pursuit.pressure*10)*10+'%':null;
      let pursuitCue=pursuit?(pursuit.contact?'PATROL CLOSE':'REACH CENTRAL TERMINAL'):null;
      if(wantedMode){
        pursuitCue=pursuit.clearTime===WANTED_CLEAR_SECONDS?'EXIT OPEN · CENTRAL TERMINAL':pursuit.heat<WANTED_CLEAR_HEAT?
          'CLEAR TIME STARTS AT HEAT '+WANTED_CLEAR_HEAT:pursuit.outOfSight?'KEEP MOVING TO BANK CLEAR TIME':'BREAK CONTACT TO BANK CLEAR TIME';
      }
      if(policeMode){
        const gap=race.cars[1].s-c.s;
        pursuitCue=pursuit.matching?'HOLD PACE':pursuit.contact?'MATCH TARGET SPEED':
          gap<CAPTURE_RANGE.near?'GET BEHIND TARGET':gap>CAPTURE_RANGE.far?'CLOSE ON TARGET':'LINE UP WITH TARGET';
        if(pursuit.pressure>0)pursuitCue+=' · '+progressLabel;
      }
      const block=pursuit?upcomingRoadblock(pursuit,c.s):null;
      const roadblock=block&&c.s<block.s?'ROADBLOCK · KEEP '+(block.open>0?'RIGHT':'LEFT'):null;
      const spotlight=pursuit?.air?.tracked&&!pursuit.matching?(policeMode?'TARGET IN SEARCHLIGHT':'SEARCHLIGHT TRACKING'):null;
      const courseState=c.inShortcut?'SHORTCUT':roadblock??capture??condition??spotlight??pursuitCue??(circuit
        ? c.lapTimes.length && race.time-c.lastLine<2 ? 'LAP '+displayTime(c.lapTimes.at(-1)) : (track.loop/1000).toFixed(2)+' KM / LAP'
        : split!==undefined && race.time-split<2
        ? 'SPLIT '+displayTime(split)
        : courseDistance);
      if(cue.textContent!==courseState)cue.textContent=courseState;
      cue.toggleAttribute('data-caution',!!(roadblock??capture??condition??spotlight));
    }
    const slipstream=phase==='race'&&!rewind.active&&!c.stage && (c.wake?.strength??0)>=SLIPSTREAM_CUE;
    const nitroHud=$('nitro');
    nitroHud.classList.toggle('slipstream',slipstream);
    $('nitro-charge').style.width=(c.charge*100).toFixed(2)+'%';
    $('nitro-mode').textContent=c.stage?stages[c.stage].label:slipstream?'SLIPSTREAM':'NITRO';
    const boostControl=padSeen&&padState?'A':touchMode.matches?'NITRO':keyLabel(prefs.bindings.nitro.find(Boolean)).toUpperCase();
    $('nitro-tip').textContent=deviceCheck || (c.stage && !perfectWindow(c))?'':perfectWindow(c)?
      'TAP '+boostControl+' FOR PERFECT':slipstream?(c.charge>=.54?'HOLD ':'TAP ')+boostControl:c.charge>=.985?'HOLD '+boostControl+' · OVERDRIVE READY':
      c.charge>=.54?'HOLD '+boostControl+' · EXTREME READY':'TAP '+boostControl+' TO BOOST';
    const color=c.stage?stages[c.stage].color:0xa8d0fa;
    nitroHud.style.setProperty('--nitro','#'+color.toString(16).padStart(6,'0'));
    $('drive').dataset.boost=String(reduced||!prefs.speedEffects?0:c.stage);
    const rpm=clamp(((c.rpm??IDLE)-IDLE)/(LIMITER-IDLE),0,1), hot=(REDLINE-IDLE)/(LIMITER-IDLE);
    for(let i=0;i<rev.children.length;i++){
      const at=(i+1)/rev.children.length;
      rev.children[i].classList.toggle('on',at<=rpm+.001);
      rev.children[i].classList.toggle('hot',at>hot);
    }
    const damage=damageLevel(c.damage), meter=$('damage');
    meter.hidden=damage<=0;
    if(damage>0){
      for(const zone of ['front','rear','left','right'])meter.style.setProperty('--'+zone,String(c.damage[zone]));
      $('damage-copy').textContent=Math.round(damage*100)+'%';
      meter.dataset.level=damage>=.4?'heavy':damage>=.12?'dent':'light';
    }
    rev.classList.toggle('shift',prefs.transmission==='manual' && c.gear!=='R' && (c.rpm??0)>=REDLINE);
    if(prefs.minimap)drawMap();
    const signal=$('signal');
    // Landing grades show for 1.4 s; a crash shows until the car is set upright.
    const landed=c.landingCue && race.time-c.landingCue.time<1.4 ? c.landingCue.grade : null;
    const crashed=c.crash>0, wrong=c.wrongWay>WRONG_WAY_TIME, denied=frameTime<deniedUntil;
    const fell=c.lastFall!=null && race.time-c.lastFall<1.45;
    const left=rewindsLeft(prefs.rewind,rewind.used);
    const recoverKey=padSeen&&padState?'VIEW':(prefs.bindings.recover.find(Boolean)?keyLabel(prefs.bindings.recover.find(Boolean)):'—').toUpperCase();
    signal.hidden=phase!=='count' && !(phase==='race' && (frameTime<goUntil || c.air || landed || crashed || wrong || denied || fell || rewind.active));
    signal.className=phase==='count'?'':frameTime<goUntil?'go':rewind.active?'jump rewind':denied?'jump crash':
      crashed||fell?'jump crash':wrong?'jump wrong-way':landed&&!c.air?'jump landing-'+landed:'jump';
    const message=phase==='count'?String(Math.max(1,Math.ceil(count))) : frameTime<goUntil?'GO':
      rewind.active?'◀◀ REWIND · '+rewind.available(race).toFixed(1)+' S'+(Number.isFinite(left)?' · '+left+' LEFT':''):
      denied?(prefs.rewind==='Off'?'REWIND IS OFF':'NO REWINDS LEFT'):
      fell?'MISSED GAP · CHECKPOINT RESET':crashed?'CRASH · RESETTING':wrong?'WRONG WAY · '+recoverKey+' TO RECOVER':c.air?'AIRBORNE':landed?LANDING_TEXT[landed]:'';
    if(signal.textContent!==message)signal.textContent=message;
  }
  function loop(frameTime){
    request=requestAnimationFrame(loop);
    const raw=lastFrame?(frameTime-lastFrame)*.001:1/60,dt=clamp(raw,0,.075);
    lastFrame=frameTime;
    const polled=pollPad();
    const menu=confirmDialog.open?confirmDialog:settingsDialog.open?settingsDialog:introDialog.open?introDialog:
      dialog.open?dialog:phase==='setup'&&!deviceCheck?$('launch'):null;
    menuControls(polled.device,menu,()=>{
      if(confirmDialog.open)cancelRaceAction();
      else if(settingsDialog.open)settingsDialog.close();
      else if(introDialog.open)endIntro();
      else if(phase==='paused')resume();
    });
    if(introduction){
      if(polled.fired.includes('pause'))endIntro();
      else{
        try{renderIntro(dt,raw);}catch(error){console.warn('The cinematic could not render.',error);endIntro();}
      }
      return;
    }
    if(!deviceCheck && !settingsDialog.open && !confirmDialog.open){
      for(const action of polled.fired){
        if(action==='pause' && phase==='paused')resume();
        else if(!dialog.open && phase!=='setup')act(action);
      }
    }
    const input=deviceCheck?deviceCheckInput(race.cars[0]):readInput(dt,polled.pad);
    lookBack=!deviceCheck && phase==='race' && !!input.lookBack;
    const player=race.cars[0];
    if(player.impactCue && player.impactCue!==lastCue.impact){lastCue.impact=player.impactCue;rumble(polled.device,player.impactCue.strength,140);}
    if(player.landingCue && player.landingCue!==lastCue.landing){lastCue.landing=player.landingCue;rumble(polled.device,player.landingCue.strength*.8,110);}
    if(phase==='count'){
      count-=dt;
      if(count<=0){phase='race';goUntil=frameTime+590;}
    }
    // Rewind: holding the control plays the race backwards; letting go carries on from there.
    const wantRewind=phase==='race' && !deviceCheck && !pursuitMode && !!input.rewind && race.cars[0].finished===null;
    if(wantRewind && !rewindHeld && !rewind.active){
      if(rewind.begin(race,prefs.rewind)){shifts.clear();accumulator=0;}
      else deniedUntil=frameTime+1400;
    }
    rewindHeld=wantRewind;
    if(rewind.active && !wantRewind){
      rewind.end(race);
      roadworks.invalidate();
      accumulator=0;
      rewindBlend=1;
    }
    $('drive').classList.toggle('rewinding',rewind.active);
    if(phase==='race' && rewind.active){
      rewindBlend=rewind.step(race,dt);
      roadworks.invalidate();
    }else if(phase==='race'||phase==='finishing'&&!document.hidden&&!settingsDialog.open){
      accumulator+=dt;
      const recoveries=player.recoveries;
      while(accumulator>=STEP && race.classification?.completedAt==null && !race.pursuit?.outcome){
        stepRace(race,stepInput(input));
        if(!pursuitMode&&player.finished===null)rewind.record(race);
        accumulator-=STEP;
      }
      if(player.recoveries!==recoveries)snap=true;
      if(deviceCheck && wasRacing)deviceCheck.sample(race.cars[0],raw*1000);
      if(phase==='race' && (pursuitMode?race.pursuit.outcome!==null:player.finished!==null)){
        phase=race.classification?.completedAt===null?'finishing':'result';
        snap=true;
        if(race.pursuit?.outcome)completePursuit();
        showStop(true);
      }else if(phase==='finishing'){
        if(race.classification.completedAt!==null){
          phase='result';
          $('stop-title').textContent=completeTitle;
          snap=true;
        }
        updateStandings();
      }
    }
    wasRacing=phase==='race';
    const active=phase==='race'||phase==='count';
    const finishCamera=!!race.classification && (phase==='finishing'||phase==='result');
    const rolling=phase==='finishing'&&!document.hidden&&!settingsDialog.open;
    const weather=weatherAt(benchmark?null:phase==='setup'?selectedWeather:race.weather,phase==='setup'?0:race.time,track);
    const cover=shelterAt(track,player.s);
    light.atmosphere(weather,race.time,cover,reduced);
    if(weather){
      roadWeather.roadRain.value=weather.rain;
      roadWeather.roadSnow.value=weather.snow;
    }
    tick+=active||rolling||phase==='setup'?dt:0;
    if(active||rolling||snap||phase==='setup'){
      drawCars(phase==='race'||rolling?(rewind.active?rewindBlend:accumulator/STEP):1);
      drawDamage();
      if(phase==='race')shotClock+=dt;
      chase(dt,finishCamera);
      if(showcase)showcaseCamera();
      const cp=race.cars[0];
      cockpit.update(cp,view==='cockpit' && phase!=='setup' && !lookBack && !finishCamera,tick,Math.round(Math.abs(cp.v)*SPEED[prefs.units].factor),SPEED[prefs.units].label,damageLevel(cp.damage));
      world?.animate(tick);
      cityWorld?.animate(tick,cp);
      nightWorld?.animate(tick,cp,quality);
      coastWorld?.animate(tick,mode,quality);
      mountainWorld?.animate(cp.s);
      stuntWorld?.animate(race.time,tick,mode,race.collapseAt,quality);
      renderedFeedback=fx.update(race,dt,tick,!reduced,presets[quality].fx,camera,!reduced&&prefs.speedEffects);
      // Smoke and dust follow tire slip. Reduced motion halves them; a rewind or pause makes none.
      renderedFeedback.smoke=smoke(race,phase==='race'||phase==='count'?dt:0,{emitting:phase==='race' && !rewind.active,
        density:presets[quality].fx*(reduced?.5:1),camera,pixels:canvas.height,sunset:mode==='sunset',weather});
    }
    if(headlight){
      headlight.visible=mode==='night'||weather?.fog>.57||weather?.storm>.55;
      if(headlight.visible){
        headlight.position.fromArray(track.worldPoint(player.s+1.66,player.u,.76));
        headlight.target.position.fromArray(track.worldPoint(player.s+33,player.u+clamp(player.yaw*10,-2.7,2.7),.05));
      }
    }
    const skyTime=phase==='setup'?tick:phase==='count'?-count:race.time;
    for(const lights of patrolLights)lights?.(skyTime,reduced);
    drawPursuit?.(race.pursuit,race.time,reduced);
    const drops=precipitation?.(camera,cars[0].root.position,skyTime,weather,cover,quality,reduced,canvas.height,mode==='night')??0;
    if(phase!=='setup')renderHud(frameTime,weather);
    if(frameTime>toastUntil)$('camera-name').hidden=true;
    const countdown=phase==='count'?Math.max(1,Math.ceil(count)):phase==='race'&&frameTime<goUntil?0:null;
    const cabin=view==='cockpit'&&!lookBack&&!finishCamera;
    const sirenCue=pursuitMode&&phase==='race'&&!document.hidden?pursuitSiren(race.cars,policeMode,race.pursuit.heat):null;
    audio.sync(player,sound&&(active||rolling)&&!rewind.active,rolling?player.throttle:active&&!rewind.active?input.throttle:0,
      countdown,cabin,benchmark?null:routeAmbience(track,player.s,race.time,weather,cabin),sirenCue);
    if(!deviceCheck){
      const place=phase==='finishing'||phase==='result'?(pursuitMode?(race.pursuit.outcome===(policeMode?'captured':'escaped')?1:fieldSize):position(race)):0;
      const cue=raceMusic(phase,track,fieldSize,place);
      audio.music(cue,{hold:document.hidden||phase==='paused'||rewind.active||phase==='finishing'&&settingsDialog.open,
        duck:countdown!==null?.55:player.stage&&phase==='race'?.78:1});
    }
    const preset=presets[quality];
    if ((phase==='setup'||phase==='count'||phase==='paused') && quality!=='Low' && nextReflection<reflection.count) {
      if(mirror)mirror.uniforms.roadMirrorWeight.value=0;
      reflection.capture(reflectionMode,nextReflection++);
    }
    const probes=reflection.apply(reflectionMode,quality,cars,race);
    light.aim(camera,cars[0].root.position,preset.shadow,preset.range);
    let roadReflection=false;
    if(mirror){
      mirror.uniforms.roadMirrorWeight.value=0;
      if(weather?.rain>.10)roadReflection=mirror.draw(camera,player,quality);
    }
    const boost=player.stage===4;
    const speedMix=clamp((player.v-24)/54,0,1);
    const smear=phase==='race' && (view==='chase'||view==='far'||view==='hood') && !reduced && prefs.speedEffects ? speedMix*(boost?.086:.043) : 0;
    const post=composite.draw(scene,camera,{enabled:preset.post,glow:preset.bloom,smear,sunset:mode==='sunset'});
    if(requestMetrics){
      if(active && raw>0 && raw<.33) {
        const state=race.cars[0].stage===4?'overdrive':'normal';
        if(metrics?.phase===state)metrics.samples.push(raw*1000);
        if(metrics?.samples.length>1800)metrics.samples.shift();
      }
      window.overdrive.state={track:track.id,stuntRace:!!stuntRace,direction:track.direction??'forward',layout:track.layout??'sprint',laps:track.laps??1,loop:track.loop??null,distance:track.distance,roadReflection,quality,handling,assists:race.assists,transmission:race.transmission,damage:race.damage,propsMoved,units:prefs.units,hudScale:prefs.hudScale,lookBack,camera:{view,shot,fov:camera.fov},rewind:{active:rewind.active,used:rewind.used,left:rewindsLeft(prefs.rewind,rewind.used),mode:prefs.rewind,available:rewind.available(race)},close:shot==='tracking',input:{...input},keys:[...inputs],pad:padName||null,mode,phase,post,smear,probes,contact:renderedContact,feedback:renderedFeedback,audio:audio.status(),cockpit:cockpit.status(),resolution:[canvas.width,canvas.height],css:[innerWidth,innerHeight],calls:renderer.info.render.calls,
        weather:weather?{...weather,choice:selectedWeather,cover,drops,visibility:scene.fog.density,surface:weatherSurface(track,player.s,weather)}:null,
        triangles:renderer.info.render.triangles,time:race.time,rivalDifficulty:race.rivalDifficulty,
        classification:race.classification?{...race.classification}:null,
        pursuit:race.pursuit?{...race.pursuit,roadblocks:[...race.pursuit.roadblocks],air:race.pursuit.air?{...race.pursuit.air}:null}:null,
        roadblockHits:pursuitMode?race.props.filter(prop=>prop.roadblock&&prop.by===0).length:0,
        bridge:track.breakaway?{collapseAt:race.collapseAt,broken:bridgeBroken(race.time,race.collapseAt)}:null,
        cars:race.cars.map(({id,model,v,s,u,side,yaw,stage,y,air,gear,rpm,limiter,charge,finished,splits,lapTimes,inShortcut,shortcuts,impact,ghost,airPitch,airRoll,crash,landingGrade,landings,wrongWay,recoveries,respawn,falls,barrierHits,wake,ai,damage:{front,rear,left,right,hits,spoilerLost,mech}})=>
          ({model,v,s,u,side,yaw,stage,y,air,gear,rpm,limiter,charge,finished,splits:[...splits],lapTimes:[...lapTimes],inShortcut,shortcuts:shortcuts.map(item=>({...item})),impact,ghost,airPitch,airRoll,crash,landingGrade,landings:{...landings},wrongWay,recoveries,respawn,falls,barrierHits,
            wake:wake?{leader:wake.leader,strength:wake.strength,earned:wake.earned}:null,
            ai:ai?{style:rivalProfile(id).name,lane:ai.lane,
              targetSpeed:ai.speed,passing:ai.pass?.target??null,passes:ai.passes,jumpSetups:ai.jumpSetups,drifts:ai.drifts,
              ...(ai.stunt?{hazard:ai.stunt.hazard,waiting:ai.stunt.waiting,waits:ai.stunt.waits}:{})}:null,
            damage:{front,rear,left,right,hits,spoilerLost:!!spoilerLost,mech}}))};
    }
  }

  if(requestMetrics)window.overdrive={state:null,renderer:gpuName(),
    resources:()=>({...renderer.info.memory,programs:renderer.info.programs.length}),
    measure:phase=>{metrics={phase,samples:[]};}, samples:()=>metrics?.samples.slice()??[],
    // Review-only helpers: move the player's car, or apply a hit of a given closing speed.
    place:(s,u,v)=>{const c=race.cars[0];Object.assign(c,{s,u,v,side:0,yaw:0,previous:null,checkpoint:Math.floor(s/55)*55});snap=true;},
    crash:(shares,closing)=>hurt(race,race.cars[0],shares,closing),
    view:name=>{view=cameraName(name);shotClock=0;snap=true;},
    showcase:(angle,distance=7.5,lift=1.6)=>{showcase=angle===null?null:{angle,distance,lift};}};
  canvas.addEventListener('webglcontextlost',event=>{
    event.preventDefault();cancelAnimationFrame(request);clearInputs();
    audio.silence();
    if(confirmDialog.open)cancelRaceAction();
    if(settingsDialog.open)settingsDialog.close();
    if(dialog.open)dialog.close();
    if(introduction)endIntro();
    phase='setup';
    $('launch').hidden=false;
    $('pause').hidden=$('signal').hidden=$('camera-name').hidden=true;
    for(const item of hud)item.hidden=true;
    showLoadError('The graphics context was lost. Reload the game to continue.');
  });

  $('title-line').textContent=track.title[0];
  $('title-name').textContent=track.title[1];
  $('setup-course').textContent=wantedMode?'MOST WANTED':pursuitMode?'HOT PURSUIT':stuntRace?'STUNT RACE':track.subtitle.toUpperCase();
  $('setup-copy').textContent=policeMode?`Catch the orange Vanta GT before Central Terminal. Stay ${CAPTURE_RANGE.near}–${CAPTURE_RANGE.far} m behind and match its speed until the capture meter fills. You have two minutes. Rewind is disabled.`:
    wantedMode?`Heat rises with time and distance. From Heat ${WANTED_CLEAR_HEAT}, bank ${WANTED_CLEAR_SECONDS} seconds of driving clear of patrols and the searchlight to unlock the exit. Reach Central Terminal within two minutes. Moving time, heat, cleared roadblocks and escape earn points.`:
    pursuitMode?'Reach Central Terminal in two minutes. If a patrol car closes in while you are moving slowly, break contact before the interception meter fills. Rewind is disabled in this event.':track.description;
  const courseDistance=circuit?(track.loop/1000).toFixed(2)+' KM / LAP':
    (stuntRace?'STUNT RACE':track.solo?'STUNT RUN':'SPRINT')+' / '+(track.distance/1000).toFixed(2)+' KM';
  $('track-distance').textContent=courseDistance;
  $('places').hidden=fieldSize===1;
  $('field-size').textContent='/ '+(pursuitMode?5:fieldSize);
  if(pursuitMode){
    $('drive').setAttribute('data-pursuit','');
    $('position-label').textContent='HEAT';
    $('clock-label').textContent='TIME LEFT';
    $('setup-label').textContent=wantedMode?'RACER SURVIVAL':policeMode?'POLICE INTERCEPT':'RACER ESCAPE';
    $('pursuit-records').hidden=false;
    refreshPursuitRecords();
    window.addEventListener('storage',change=>{
      if(savedRecords&&(change.key===PURSUIT_RECORDS_KEY||change.key===null))refreshPursuitRecords();
    });
  }
  if(track.solo)$('setup-label').textContent='STUNT SETUP';
  for(const label of document.querySelectorAll('[data-track-name]'))label.textContent=track.name.toUpperCase();
  if(policeMode)$('progress-title').textContent='CAPTURE';
  if(wantedMode){
    $('drive').setAttribute('data-most-wanted','');
    $('wanted-score').hidden=false;
    $('progress-title').textContent='CLEAR TIME';
  }
  for(const link of document.querySelectorAll('[data-track]')) {
    const url=new URL(location.href);
    url.searchParams.delete('direction');
    url.searchParams.delete('layout');
    url.searchParams.delete('laps');
    url.searchParams.delete('weather');
    url.searchParams.delete('lighting');
    if(pursuitMode||!standaloneTracks.get(link.dataset.track)?.solo)url.searchParams.delete('event');
    url.searchParams.delete('role');
    url.searchParams.delete('patrol');
    if(link.dataset.track===METROPOLITAN.id)url.searchParams.delete('track');
    else url.searchParams.set('track',link.dataset.track);
    link.href=url;
    if(link.dataset.track===track.id)link.setAttribute('aria-current','page');
  }
  $('layout-picker').hidden=track.id!==METROPOLITAN.id||!!deviceCheck;
  $('pursuit-role-picker').hidden=!pursuitMode||wantedMode;
  for(const link of document.querySelectorAll('[data-pursuit-role]')){
    const role=link.dataset.pursuitRole, url=new URL(location.href);
    url.searchParams.delete('patrol');
    if(role==='police')url.searchParams.set('role',role);
    else url.searchParams.delete('role');
    link.href=url;
    link.addEventListener('click',()=>{
      url.searchParams.set('weather',selectedWeather);
      url.searchParams.set('lighting',mode);
      link.href=url;
    });
    if(role===pursuitRole)link.setAttribute('aria-current','page');
  }
  $('route-picker').hidden=benchmark||!!track.solo||pursuitMode;
  $('stunt-event-picker').hidden=!track.solo;
  for(const link of document.querySelectorAll('[data-stunt-event]')){
    const url=new URL(location.href), event=link.dataset.stuntEvent;
    if(event==='solo')url.searchParams.delete('event');
    else url.searchParams.set('event',event);
    link.href=url;
    if(event===(stuntRace?'stunt-race':'solo'))link.setAttribute('aria-current','page');
  }
  const lightingChoices=availableLighting(track,benchmark);
  $('lighting-picker').hidden=lightingChoices.length===1;
  for(const button of document.querySelectorAll('[data-light]'))button.hidden=!lightingChoices.includes(button.dataset.light);
  $('weather-picker').hidden=benchmark||weatherOptions(track).length===1;
  $('weather').replaceChildren(...weatherOptions(track,benchmark).map(id=>new Option(WEATHER_LABELS[id],id)));
  $('weather').addEventListener('change',event=>updateWeather(event.target.value));
  $('rival-picker').hidden=fieldSize!==FULL_FIELD_SIZE;
  $('rival-difficulty').replaceChildren(...Object.keys(RIVAL_DIFFICULTIES).map(name=>new Option(name,name)));
  for(const link of document.querySelectorAll('[data-layout]')){
    const layout=link.dataset.layout, url=new URL(location.href);
    url.searchParams.delete('track');
    url.searchParams.delete('direction');
    url.searchParams.delete('layout');
    url.searchParams.delete('laps');
    url.searchParams.delete('event');
    if(layout!=='pursuit'||!policeMode){
      url.searchParams.delete('role');
      url.searchParams.delete('patrol');
    }
    if(layout==='circuit')url.searchParams.set('layout','circuit');
    if(layout==='dockside')url.searchParams.set('track','dockside-sprint');
    if(layout==='pursuit')url.searchParams.set('event',PURSUIT_EVENT);
    if(layout==='most-wanted')url.searchParams.set('event',MOST_WANTED_EVENT);
    link.href=url;
    if(layout===(wantedMode?'most-wanted':pursuitMode?'pursuit':benchmark?'dockside':circuit?'circuit':'sprint'))link.setAttribute('aria-current','page');
  }
  for(const link of $('route-picker').querySelectorAll('[data-route]')) {
    const direction=link.dataset.route, url=new URL(location.href);
    url.searchParams.delete('direction');
    if(direction==='reverse')url.searchParams.set('direction','reverse');
    link.href=url;
    link.addEventListener('click',()=>{
      url.searchParams.set('weather',selectedWeather);
      url.searchParams.set('lighting',mode);
      link.href=url;
    });
    if(direction===(reverse?'reverse':'forward'))link.setAttribute('aria-current','page');
  }
  $('lap-choice').hidden=!circuit;
  if(circuit){
    $('laps').value=String(track.laps);
    $('laps').addEventListener('change',event=>{
      const url=new URL(location.href);
      url.searchParams.set('laps',event.target.value);
      url.searchParams.set('weather',selectedWeather);
      url.searchParams.set('lighting',mode);
      location.assign(url);
    });
  }
  settingsUI=createSettingsUI({dialog:settingsDialog,read:()=>prefs,write:settingsUpdate,previewAudio:patch=>audio.configure({...prefs,...patch}),
    reducedDefault:systemReduced,requestTilt,padName:()=>padName});
  if(deviceCheck){
    prefs=sanitize({quality:'Low',sound:false,handling:DEFAULT_HANDLING});
    for(const button of document.querySelectorAll('.open-settings'))button.hidden=true;
    for(const b of document.querySelectorAll('[data-handling]'))b.disabled=b.dataset.handling!==DEFAULT_HANDLING;
    $('drive').classList.add('device-check');
    $('setup-label').textContent='DEVICE CHECK';
    $('setup-copy').textContent='Watch the same sprint on each device and download frame timings for normal driving and Overdrive.';
    $('device-instructions').hidden=false;
    $('track-picker').hidden=true;
    $('launch').querySelector('details').open=true;
    dialog.querySelector('.settings-row').hidden=true;
  }
  applyPrefs();
  settingsSync();
  $('car-prev').addEventListener('click',()=>chooseCar(-1));
  $('car-next').addEventListener('click',()=>chooseCar(1));
  $('car-paints').addEventListener('click',event=>{const b=event.target.closest('[data-paint]');if(b)choosePaint(+b.dataset.paint);});
  $('car-paints').addEventListener('keydown',event=>{
    const options=[...event.currentTarget.querySelectorAll('[data-paint]')];
    const current=options.indexOf(event.target);
    const delta=['ArrowLeft','ArrowUp'].includes(event.key)?-1:['ArrowRight','ArrowDown'].includes(event.key)?1:0;
    if(current<0 || !delta && event.key!=='Home' && event.key!=='End')return;
    event.preventDefault();
    event.stopPropagation();
    choosePaint(event.key==='Home'?0:event.key==='End'?options.length-1:(current+delta+options.length)%options.length);
  });
  $('garage').hidden=!!deviceCheck;
  for(const id of ['car-prev','car-next'])$(id).disabled=!policeMode&&query.has('car');
  applyRoster();
  resize();
  updateWeather(selectedWeather);
  updateLight(mode);
  drawCars(1);
  loop(performance.now());
  $('start').textContent=deviceCheck?'Run device check':wantedMode?'Start Most Wanted':policeMode?'Start intercept':pursuitMode?'Start pursuit':
    stuntRace?'Start stunt race':track.solo?'Start stunt run':circuit?'Start race':'Start sprint';
  $('start').disabled=false;
  $('watch-intro').hidden=!!deviceCheck;
  const arcadeLink=document.querySelector('.arcade-link');
  if(!deviceCheck && document.referrer){
    const from=new URL(document.referrer), arcade=new URL(arcadeLink.href);
    arcadeLink.hidden=from.origin!==arcade.origin ||
      from.pathname!==arcade.pathname && from.pathname!==arcade.pathname.replace(/index\.html$/,'');
  }
  const entryQuery=flags.toString();
  const frontDoor=!entryQuery || entryQuery==='track='+METRO_FORWARD.id;
  if(!deviceCheck && frontDoor && prefs.firstLaunchIntro && !prefs.introSeen && !reduced)playIntro();
}
