import * as T from '../lib/three.module.min.js';

const vertex = `
varying vec3 vRay;
void main() {
  vRay = position;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.);
}
`;

const fragment = `
varying vec3 vRay;
uniform vec3 sun, zenith, horizon, cloudLight, cloudShade;
uniform float sunset, night, reflectionPass, overcast, mist, lightning, cloudTime;
float hash(vec2 p) {
  return fract(sin(dot(p,vec2(127.1,311.7))) * 43758.5453);
}
float noise(vec2 p) {
  vec2 i=floor(p), f=fract(p);
  f=f*f*(3.-2.*f);
  return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+1.),f.x),f.y);
}
float fbm(vec2 p) {
  float s=0., a=.52;
  for(int i=0;i<5;i++){
    s+=a*noise(p);
    p=mat2(.8,.6,-.6,.8)*p*2.09+7.8;
    a*=.48;
  }
  return s;
}
void main() {
  vec3 ray=normalize(vRay);
  float h=max(ray.y,0.);
  float sd=max(dot(ray,sun),0.);
  float clear=1.-overcast*.91;
  float reach=pow(1.-h,6.);
  vec3 sky=mix(horizon,zenith,pow(clamp(h*2.45,0.,1.),.52));
  if(night>.5) {
    vec2 p=ray.xz/max(.19,h+.18)*4.8+vec2(cloudTime*.015,-cloudTime*.009);
    float clouds=smoothstep(.43-overcast*.16,.73-overcast*.14,fbm(p+vec2(13.,7.)));
    float moon=smoothstep(.99986,.99996,sd)*smoothstep(.02,.15,h);
    sky+=vec3(.029,.020,.046)*reach*(.49+.51*noise(ray.xz*3.8));
    sky+=clouds*vec3(.014,.020,.033)*(1.-h*.51);
    sky+=vec3(.20,.29,.48)*(pow(sd,174.)*.20+moon*.81)*(1.-clouds*.53)*clear;
    sky=mix(sky,cloudShade*.61,mist*reach*.65);
    sky+=vec3(.23,.35,.58)*lightning*(.38+clouds*.62);
    sky=mix(sky,vec3(.013,.017,.029),1.-smoothstep(-.32,0.,ray.y));
    gl_FragColor=vec4(sky,1.);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
    return;
  }
  sky+=vec3(.74,.325,.095)*pow(sd,12.)*reach*(.16+.71*sunset)*clear;
  sky+=vec3(1.,.58,.25)*pow(sd,98.)*(.17+.43*sunset)*clear;
  vec2 p=ray.xz/max(.11,h+.17)*2.1+vec2(16.4+cloudTime*.012,8.3-cloudTime*.007);
  float d=fbm(p*1.18+fbm(p*.71)*1.21);
  float mask=smoothstep(.513-overcast*.18,.646-overcast*.16,d)*smoothstep(.003,.125,h);
  float raised=fbm(p+vec2(.15,-.16));
  float facing=clamp((d-raised)*4.+.67,0.,1.);
  vec3 cloud=mix(cloudShade,cloudLight,facing);
  cloud*=.76+.26*pow(sd,4.);
  sky=mix(sky,cloud,mask*.96);
  float disc=smoothstep(.99970,.99986,sd);
  if(ray.y>.0) sky+=vec3(1.,.76,.49)*disc*(6.+5.*reflectionPass)*(1.-mask*.8)*clear*clear;
  sky+=vec3(1.,.64,.36)*pow(sd,520.)*.48*(1.-mask*.6)*clear;
  sky=mix(sky,horizon,mist*reach*.80);
  sky+=vec3(.36,.52,.85)*lightning*(.32+mask*.68);
  sky=mix(sky,mix(vec3(.077,.102,.111),vec3(.14,.105,.072),sunset),1.-smoothstep(-.48,-.016,ray.y));
  gl_FragColor=vec4(sky,1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}
`;

export const lighting = {
  sunset: {sun:[.48,.18,-.858], zenith:0x17485f, horizon:0xd9b085, cloudLight:0xffebc6,
    cloudShade:0x7f8890, fog:0xb8a48f, sunlight:0xffc489, fill:0xc0d5e8, strength:3.48, ambient:1.6, exposure:1.06, haze:.0009},
  daylight: {sun:[-.44,.53,-.73], zenith:0x247dc7, horizon:0xa4d0e3, cloudLight:0xfffaf2,
    cloudShade:0x97b3c9, fog:0xafcbd5, sunlight:0xffebd0, fill:0xc6e5ff, strength:3.1, ambient:1.57, exposure:1.03, haze:.00072},
  night: {sun:[-.35,.37,-.85],zenith:0x10213d,horizon:0x344c70,cloudLight:0x647a9e,
    cloudShade:0x3a4b68,fog:0x374760,sunlight:0xb9d1ff,fill:0xc5dcff,groundFill:0x5f6d95,
    strength:.70,ambient:1.08,bounce:.14,exposure:1.15,haze:.00112},
};

export function buildLighting(scene, renderer, presets=lighting) {
  const sky = new T.Mesh(new T.SphereGeometry(1,36,22), new T.ShaderMaterial({
    vertexShader:vertex, fragmentShader:fragment, side:T.BackSide, depthWrite:false, fog:false,
    uniforms:{
      sun:{value:new T.Vector3()}, zenith:{value:new T.Color()}, horizon:{value:new T.Color()},
      cloudLight:{value:new T.Color()}, cloudShade:{value:new T.Color()}, sunset:{value:0}, night:{value:0}, reflectionPass:{value:0},
      overcast:{value:0},mist:{value:0},lightning:{value:0},cloudTime:{value:0},
    },
  }));
  sky.scale.setScalar(4500);
  sky.frustumCulled = false;
  sky.renderOrder = -20;
  scene.add(sky);
  const sun = new T.DirectionalLight();
  const fill = new T.HemisphereLight();
  const bounce = new T.DirectionalLight(0xb3c9dc,.36);
  bounce.position.set(-3,3,7);
  sun.castShadow = true;
  sun.shadow.bias = -.00045;
  sun.shadow.normalBias = .022;
  sun.shadow.radius = 2;
  sun.shadow.camera.near = 1;
  sun.shadow.camera.far = 195;
  scene.add(fill, bounce, sun, sun.target);
  const pmrem = new T.PMREMGenerator(renderer);
  const env = {};
  let state, mode;
  const hazeDay=new T.Color(0xa5b8c7), hazeNight=new T.Color(0x455572);
  const cloudDay=new T.Color(0x77889b), cloudNight=new T.Color(0x405275), neutral=new T.Color(0xc6d8eb);
  function preset(selected) {
    mode=selected;
    state = presets[mode]??lighting[mode];
    const u = sky.material.uniforms;
    u.sun.value.fromArray(state.sun).normalize();
    for (const key of ['zenith','horizon','cloudLight','cloudShade']) u[key].value.setHex(state[key]);
    u.sunset.value = Number(mode === 'sunset');
    u.night.value = Number(mode === 'night');
    u.overcast.value=u.mist.value=u.lightning.value=u.cloudTime.value=0;
    if (!env[mode]) {
      const envScene = new T.Scene();
      const envSky = new T.Mesh(sky.geometry, sky.material.clone());
      envSky.material.uniforms.reflectionPass.value = 1;
      envSky.material.toneMapped = false;
      envSky.scale.setScalar(70);
      envScene.add(envSky);
      env[mode] = pmrem.fromScene(envScene, .025, .1, 100);
      envSky.material.dispose();
    }
    scene.environment = env[mode].texture;
    scene.fog = new T.FogExp2(state.fog,state.haze);
    sun.color.setHex(state.sunlight);
    sun.intensity = state.strength;
    fill.color.setHex(state.fill);
    fill.groundColor.setHex(state.groundFill??(mode==='sunset'?0x706054:0x71817d));
    fill.intensity = state.ambient;
    bounce.intensity = state.bounce??.36;
    renderer.toneMappingExposure = state.exposure;
  }
  function atmosphere(frame,time,shelter=0,reduced=false) {
    if(!frame)return;
    const {cloud,fog,rain,snow}=frame, dark=mode==='night';
    const strike=reduced?0:frame.flash*(1-shelter*.95);
    const stormColor=dark?cloudNight:cloudDay, fogColor=dark?hazeNight:hazeDay;
    const haze=fog*(1-shelter*.68);
    const u=sky.material.uniforms;
    u.overcast.value=cloud;
    u.mist.value=fog;
    u.cloudTime.value=reduced?0:time*cloud;
    u.lightning.value=strike;
    u.zenith.value.setHex(state.zenith).lerp(stormColor,cloud*.88);
    u.horizon.value.setHex(state.horizon).lerp(fogColor,Math.max(cloud*.68,fog*.84));
    u.cloudLight.value.setHex(state.cloudLight).lerp(fogColor,cloud*.85);
    u.cloudShade.value.setHex(state.cloudShade).lerp(stormColor,cloud*.88);
    scene.fog.color.setHex(state.fog).lerp(fogColor,Math.max(cloud*.52,fog*.91));
    scene.fog.density=state.haze+haze*.00342+rain*.00053+snow*.00045;
    sun.color.setHex(state.sunlight).lerp(neutral,cloud*.88);
    sun.intensity=state.strength*(1-cloud*.82)+strike*.54;
    fill.color.setHex(state.fill).lerp(neutral,cloud*.53);
    fill.intensity=state.ambient*(1-cloud*(dark?.16:.26))+strike*.58;
  }
  function aim(camera, target, resolution, range) {
    sky.position.copy(camera.position);
    const texel = range * 2 / Math.max(1,resolution);
    const x = Math.round(target.x/texel)*texel, z = Math.round(target.z/texel)*texel;
    sun.target.position.set(x, target.y, z);
    sun.position.copy(sun.target.position).addScaledVector(sky.material.uniforms.sun.value,99);
    if (resolution && sun.shadow.mapSize.x !== resolution) {
      sun.shadow.mapSize.set(resolution,resolution);
      sun.shadow.map?.dispose();
      sun.shadow.map = null;
    }
    const box = sun.shadow.camera;
    if (box.right !== range) {
      box.left = box.bottom = -range;
      box.top = box.right = range;
      box.updateProjectionMatrix();
    }
  }
  function dispose() {
    for(const target of Object.values(env))target.dispose();
    pmrem.dispose();
  }
  return {preset, atmosphere, aim, dispose, probeObjects:[sky,fill,bounce,sun,sun.target]};
}
