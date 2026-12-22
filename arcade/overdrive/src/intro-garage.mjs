import * as T from '../lib/three.module.min.js';
import { disposeCar, makeCar } from './car.mjs';
import { recipeFor } from './car-recipes.mjs';
import { grit } from './materials.mjs';
import { contactShadow } from './world.mjs';
import { mix, smooth } from './track.mjs';

export function makeIntroGarage(renderer) {
  const scene=new T.Scene();
  scene.background=new T.Color(0x080c12);
  scene.fog=new T.FogExp2(0x111924,.021);
  const cube=new T.BoxGeometry();
  const stoneMap=grit(213,[77,82,87],21);
  stoneMap.repeat.set(5,6);
  const material=(color,roughness,metalness=0)=>new T.MeshStandardMaterial({color,roughness,metalness});
  const floor=new T.MeshStandardMaterial({color:0xb5b8be,map:stoneMap,bumpMap:stoneMap,bumpScale:.025,roughness:.43,metalness:.22});
  const panel=material(0x202936,.58,.43), dark=material(0x10151b,.63,.45), sill=material(0x455461,.4,.65);
  const lamp=new T.MeshBasicMaterial({color:new T.Color(4.3,5.1,6.0)});
  const ember=new T.MeshBasicMaterial({color:new T.Color(2.8,.43,.13)});
  function box(mat,x,y,z,w,h,d){
    const mesh=new T.Mesh(cube,mat);
    mesh.position.set(x,y,z);
    mesh.scale.set(w,h,d);
    mesh.receiveShadow=mat===floor||mat===panel;
    scene.add(mesh);
    return mesh;
  }
  box(floor,0,-.11,0,16,.22,22);
  box(dark,0,5.22,0,16,.35,22);
  for(let x=-6;x<=6;x+=3)box(dark,x,.002,0,.025,.004,22);
  for(let z=-9;z<=9;z+=3)box(dark,0,.003,z,16,.004,.022);
  for(const side of [-1,1]){
    box(panel,side*7.1,2.5,0,.32,5,22);
    box(sill,side*6.86,.22,0,.16,.22,22);
    box(ember,side*2.3,.008,0,.025,.014,9.4);
    for(let z=-9;z<=9;z+=3){
      box(dark,side*6.88,2.66,z,.16,4.5,2.84);
      box(sill,side*6.76,2.7,z-1.47,.25,5,.16);
    }
    for(const z of [-6,-2,2,6]){
      box(lamp,side*3.05,4.7,z,.47,.04,2.36);
      box(dark,side*3.05,4.82,z,.75,.19,2.62);
    }
  }
  for(const z of [-10,10]){
    box(dark,0,2.45,z,13.8,5,.25);
    box(panel,0,2.15,z-Math.sign(z)*.16,8.1,4.1,.12);
    for(let y=.25;y<4.14;y+=.31)box(sill,0,y,z-Math.sign(z)*.23,8.16,.028,.045);
    box(ember,0,4.37,z-Math.sign(z)*.27,8.4,.055,.10);
    for(const x of [-4.37,4.37]){
      box(sill,x,2.3,z-Math.sign(z)*.24,.38,4.6,.38);
      box(lamp,x,2.6,z-Math.sign(z)*.46,.06,2.45,.06);
    }
  }
  const fill=new T.HemisphereLight(0xb9d6ee,0x35363b,1.23);
  const key=new T.DirectionalLight(0xe3f0ff,3.6), rim=new T.DirectionalLight(0xffa079,2.1);
  key.position.set(-3.4,6.2,-3.9);
  key.castShadow=true;
  key.shadow.mapSize.set(1024,1024);
  key.shadow.normalBias=.024;
  key.shadow.bias=-.0007;
  rim.position.set(4,3,4.2);
  scene.add(fill,key,rim);
  const pmrem=new T.PMREMGenerator(renderer);
  const environment=pmrem.fromScene(scene,.08,.1,32);
  pmrem.dispose();
  scene.environment=environment.texture;

  const car=makeCar(recipeFor('vanta-gt'),undefined,true);
  const shadow=contactShadow();
  shadow.position.y=.028;
  const headlight=new T.SpotLight(0xbeecff,65,13,.42,.76,1.57);
  headlight.position.set(0,.47,-1.68);
  headlight.target.position.set(0,-.23,-8);
  scene.add(car.root,shadow,headlight,headlight.target);

  return {
    scene, exposure:.95,
    frame(camera,elapsed,reduced,title=false) {
      const t=reduced?.62:smooth(elapsed/4.3);
      const ignited=title?1:smooth((elapsed-1.14)/.32);
      car.head.emissiveIntensity=mix(.05,4.2,ignited);
      car.red.emissiveIntensity=mix(.15,1.7,ignited);
      headlight.intensity=65*ignited;
      if(title){
        camera.position.set(3.65,1.92,6.1);
        camera.fov=46;
        camera.lookAt(-.48,1.12,0);
      }else{
        camera.position.set(mix(-5.5,-3.45,t),mix(1.68,1.26,t),mix(-2.8,-4.75,t));
        camera.fov=mix(43,38,t);
        camera.lookAt(.4,.68,-.06);
      }
    },
    dispose(){
      car.root.removeFromParent();
      disposeCar(car);
      environment.dispose();
    },
  };
}
