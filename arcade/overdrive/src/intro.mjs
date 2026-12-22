import * as T from '../lib/three.module.min.js';
import { disposeCar, makeCar } from './car.mjs';
import { recipeFor } from './car-recipes.mjs';
import { createCarPose } from './car-pose.mjs';
import { buildRace, stepRace, STEP } from './driving.mjs';
import { makeIntroGarage } from './intro-garage.mjs';
import { makeMetroCity } from './metropolitan-city.mjs';
import { CITY_JOIN, METRO_FORWARD } from './metropolitan-route.mjs';
import { buildLighting } from './sky.mjs';
import { SKYFALL } from './skyfall-route.mjs';
import { makeSkyfall, skyfallLighting } from './skyfall-world.mjs';
import { clamp, mix, smooth } from './track.mjs';
import { gearFor, rpmAt } from './transmission.mjs';
import { contactShadow, makeWorld } from './world.mjs';

const shots=[
  {id:'garage',duration:4.35},
  {id:'metropolitan',name:'Metropolitan Rush',duration:5.3},
  {id:'skyfall',name:'Skyfall',duration:5.85},
  {id:'title',duration:3.5},
];
const total=shots.reduce((time,shot)=>time+shot.duration,0);

function sceneResources(scene) {
  const disposables=new Set();
  scene.traverse(object=>{
    if(object.isInstancedMesh)disposables.add(object);
    if(object.geometry)disposables.add(object.geometry);
    if(object.shadow)disposables.add(object.shadow);
    for(const material of [object.material].flat()){
      if(!material)continue;
      disposables.add(material);
      for(const value of Object.values(material))if(value?.isTexture)disposables.add(value);
    }
  });
  return disposables;
}

function makeRouteShot(renderer,shot) {
  const stunt=shot.id==='skyfall';
  const scene=new T.Scene(), track=stunt?SKYFALL:METRO_FORWARD;
  const lighting=buildLighting(scene,renderer,stunt?skyfallLighting:undefined);
  const mode=stunt?'daylight':'sunset';
  lighting.preset(mode);
  const exposure=renderer.toneMappingExposure;
  const first=stunt?makeSkyfall(scene):makeWorld(scene,{deck:track,join:CITY_JOIN});
  const city=stunt?null:makeMetroCity(scene,track,false);
  const roster=stunt?['vanta-gt']:['vanta-gt','arclight-x','grizzline-69','solace'];
  const race=buildRace('Balanced',{},'auto',undefined,roster,track,'clear');
  const grid=stunt?[[946,-.9,51]]:[[1445,-.7,51],[1455,2.45,54],[1468,-4.6,52],[1447,5.05,50]];
  const cars=roster.map((id,i)=>{
    const [s,u,v]=grid[i], car=makeCar(recipeFor(id),undefined,true), shadow=contactShadow();
    const driver=race.cars[i], gear=gearFor(v,6600,driver.gears);
    Object.assign(driver,{s,u,v,y:track.height(s,u),gear,rpm:rpmAt(v,gear,driver.gears)});
    scene.add(car.root,shadow);
    return {car,shadow,lane:u};
  });
  const pose=createCarPose(), aim=new T.Vector3();
  let simulated=0;
  return {
    scene, exposure,
    frame(camera,elapsed,reduced,preset,quality) {
      const [player]=race.cars;
      const actionTime=reduced?(stunt?2.55:2.65):elapsed;
      while(simulated+STEP<=actionTime){
        stepRace(race,{throttle:1,brake:0,drift:false,
          steer:player.air?0:clamp((cars[0].lane-player.u)*.48-player.side*.18,-.85,.85),
          nitro:!stunt && simulated>2.65 && simulated<3.16});
        simulated+=STEP;
      }
      const t=smooth(actionTime/shot.duration);
      const alpha=clamp((actionTime-simulated)/STEP,0,1);
      for(const [i,{car,shadow}] of cars.entries())pose(car,shadow,race.cars[i],alpha,track,false,reduced);
      const hero=cars[0].car.root.position;
      const back=stunt?mix(9.8,7,t):mix(6.9,4.75,t);
      const side=stunt?mix(-2.4,-3.55,t):mix(1.7,.6,t);
      camera.position.fromArray(track.worldPoint(player.s-back,player.u+side));
      camera.position.y=hero.y+(stunt?mix(3.8,2.6,t):mix(2.1,1.65,t));
      aim.fromArray(track.worldPoint(player.s+(stunt?9:12),player.u));
      aim.y=hero.y+(stunt?.59:1.2);
      camera.fov=stunt?54:51;
      camera.lookAt(aim);
      lighting.aim(camera,hero,preset.shadow,preset.range);
      first.animate(actionTime,actionTime,mode,null,quality);
      city?.animate(actionTime,player);
      return {player,track};
    },
    dispose(){
      for(const {car} of cars){
        car.root.removeFromParent();
        disposeCar(car);
      }
      lighting.dispose();
    },
  };
}

export function createIntro(renderer,composite,liveScene) {
  const retained=sceneResources(liveScene);
  const camera=new T.PerspectiveCamera(48,1,.1,4800);
  const parked=buildRace('Balanced',{},'auto',undefined,['vanta-gt'],SKYFALL).cars[0];
  let elapsed=0, index=0, shotTime=0, garage, route;
  function release(stage) {
    if(!stage)return;
    stage.dispose();
    for(const object of sceneResources(stage.scene))if(!retained.has(object))object.dispose();
    stage.scene.clear();
  }
  function frame(dt,{preset,reduced,quality,aspect}) {
    elapsed=Math.min(total,elapsed+dt);
    shotTime+=dt;
    if(elapsed>=total)return null;
    const exposure=renderer.toneMappingExposure;
    try{
      if(shotTime>=shots[index].duration){
        shotTime-=shots[index].duration;
        index++;
        release(route);
        route=null;
      }
      const shot=shots[index], title=shot.id==='title';
      const interior=title||shot.id==='garage';
      const stage=interior?(garage??=makeIntroGarage(renderer)):(route??=makeRouteShot(renderer,shot));
      camera.aspect=aspect;
      renderer.toneMappingExposure=stage.exposure;
      const drive=interior?stage.frame(camera,shotTime,reduced,title):stage.frame(camera,shotTime,reduced,preset,quality);
      camera.updateProjectionMatrix();
      composite.draw(stage.scene,camera,{enabled:preset.post,glow:interior?.27:.22,smear:0,sunset:false});
      const cut=1-smooth(Math.min(shotTime,shot.duration-shotTime)/.24);
      return {shot:shot.id,name:shot.name??'',elapsed,shotTime,progress:elapsed/total,cut:reduced?0:cut,drive,
        car:drive?.player??parked,position:camera.position.toArray(),air:drive?.player.air??false};
    }finally{
      renderer.toneMappingExposure=exposure;
    }
  }
  return {frame,dispose(){release(route);release(garage);route=garage=null;}};
}
