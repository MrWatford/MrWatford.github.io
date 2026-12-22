import * as T from '../lib/three.module.min.js';
import { courseGap, METROPOLITAN, smooth } from './track.mjs';

const dockSites = [
  {name:'freight', at:64, radius:68},
  {name:'quay', at:188, radius:64},
  {name:'span', at:841, radius:151},
];

// All inputs use r160's 256px PMREM layout, including the sky used between probes.
const physicalReflection = T.ShaderChunk.envmap_physical_pars_fragment.replace(
  'return envMapColor.rgb * envMapIntensity;',
  `vec3 radiance = envMapColor.rgb;
    if (dockReflectionWeight > .001) {
      vec3 localReflection = textureCubeUV(dockReflection, reflectVec, roughness).rgb;
      radiance = mix(radiance, localReflection, dockReflectionWeight);
    }
    return radiance * envMapIntensity;`,
);

export function carReflectionUniforms(materials) {
  const settings = materials.map(([material, strength])=>{
    const map = {value:null}, weight = {value:0};
    material.onBeforeCompile = shader=>{
      shader.uniforms.dockReflection = map;
      shader.uniforms.dockReflectionWeight = weight;
      shader.fragmentShader = shader.fragmentShader.replace(
        '#include <envmap_physical_pars_fragment>',
        `uniform sampler2D dockReflection;
        uniform float dockReflectionWeight;
        ${physicalReflection}`,
      );
    };
    return {map,weight,strength};
  });
  return (texture,blend)=>{
    for(const {map,weight,strength} of settings) {
      map.value=texture;
      weight.value=blend*strength;
    }
  };
}

export function makeReflections(renderer, scene, world, light, {worldPoint,reflectionSites:sites=dockSites}=METROPOLITAN) {
  const supported = renderer.getContext().getExtension('EXT_color_buffer_float') !== null;
  let generator = null;
  const cube = supported ? new T.WebGLCubeRenderTarget(256,{
    type:T.HalfFloatType, depthBuffer:true, minFilter:T.LinearFilter,
  }) : null;
  const camera = cube ? new T.CubeCamera(.12,4750,cube) : null;
  const visible = new Set([world,...light.probeObjects]);
  const modes = new Map();

  function capture(mode, index) {
    if(!camera) return;
    let results=modes.get(mode);
    if(!results){
      if(modes.size>=3){
        const oldest=modes.keys().next().value;
        for(const probe of modes.get(oldest))probe?.dispose();
        modes.delete(oldest);
      }
      results=Array(sites.length).fill(null);
      modes.set(mode,results);
    }else if(index===0){
      modes.delete(mode);
      modes.set(mode,results);
    }
    if(results[index])return;
    generator ??= new T.PMREMGenerator(renderer);
    camera.position.fromArray(worldPoint(sites[index].at,0,1.15));
    const hidden=scene.children.filter(object=>object.visible && !visible.has(object));
    const savedAutoUpdate=renderer.shadowMap.autoUpdate;
    for(const object of hidden)object.visible=false;
    try {
      light.aim(camera,camera.position,1024,55);
      renderer.shadowMap.autoUpdate=false;
      renderer.shadowMap.needsUpdate=true;
      camera.update(renderer,scene);
      results[index]=generator.fromCubemap(cube.texture);
    } finally {
      renderer.shadowMap.autoUpdate=savedAutoUpdate;
      renderer.shadowMap.needsUpdate=true;
      for(const object of hidden)object.visible=true;
    }
  }

  function release() {
    if(!generator)return;
    for(const results of modes.values())for(const probe of results)probe?.dispose();
    modes.clear();
    cube.dispose();
    generator.dispose();
    generator=null;
  }

  function apply(mode, quality, cars, race) {
    const cached=quality==='Low'?null:modes.get(mode);
    for(let i=0;i<cars.length;i++){
      let best=-1, weight=0;
      if(cached) {
        for(let j=0;j<sites.length;j++){
          if(!cached[j])continue;
          const {at,radius}=sites[j];
          const blend=1-smooth((Math.abs(courseGap(race.track,race.cars[i].s-at))-radius*.26)/(radius*.74));
          if(blend>weight){weight=blend;best=j;}
        }
      }
      cars[i].setReflection(best<0?scene.environment:cached[best].texture,weight);
    }
    return cached?.filter(Boolean).length ?? 0;
  }

  return {capture,release,apply,count:supported?sites.length:0};
}
