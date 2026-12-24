// Shared GLSL snippets and the "atmosphere" patch used by every material in a destination.
// The patch replaces three.js distance fog with aerial perspective: height-based haze that
// glows toward the sun, so far ridges turn blue-grey the way real mountain air looks.
import * as THREE from '../../lib/three.module.min.js';

export const NOISE = /* glsl */`
float dHash12(vec2 p){vec3 p3=fract(vec3(p.xyx)*.1031);p3+=dot(p3,p3.yzx+33.33);return fract((p3.x+p3.y)*p3.z);}
vec2 dHash22(vec2 p){vec3 p3=fract(vec3(p.xyx)*vec3(.1031,.1030,.0973));p3+=dot(p3,p3.yzx+33.33);return fract((p3.xx+p3.yz)*p3.zy);}
float dNoise(vec2 p){vec2 i=floor(p),f=fract(p);vec2 u=f*f*(3.-2.*f);
  return mix(mix(dHash12(i),dHash12(i+vec2(1,0)),u.x),mix(dHash12(i+vec2(0,1)),dHash12(i+vec2(1,1)),u.x),u.y);}
float dFbm(vec2 p,int oct){float a=.5,s=0.;mat2 m=mat2(1.6,1.2,-1.2,1.6);for(int i=0;i<8;i++){if(i>=oct)break;s+=a*dNoise(p);p=m*p;a*=.5;}return s;}
// cellular noise: x = F1, y = F2, zw = id of nearest cell
vec4 dCell(vec2 p){vec2 i=floor(p),f=fract(p);float f1=8.,f2=8.;vec2 id=vec2(0);
  for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){vec2 g=vec2(x,y);vec2 o=dHash22(i+g);vec2 r=g+o*.85+.075-f;float d=dot(r,r);
    if(d<f1){f2=f1;f1=d;id=i+g;}else if(d<f2){f2=d;}}
  return vec4(sqrt(f1),sqrt(f2),id);}
`;

// Shared uniforms (one object, referenced by every patched material, so updating it updates all).
export const ATMOS = {
  uHazeColor: { value: new THREE.Color(0.62, 0.72, 0.85) },
  uSunHaze: { value: new THREE.Color(1.0, 0.85, 0.6) },
  uSunDir: { value: new THREE.Vector3(0, 1, 0) },
  uHazeDensity: { value: 0.00006 },
  uHazeFalloff: { value: 0.0009 },
  uHazeBase: { value: 1900.0 },
  uTime: { value: 0 },
};

const FOG_PARS_V = /* glsl */`
#ifdef USE_FOG
varying vec3 vAtmWorld;
#endif`;
const FOG_V = /* glsl */`
#ifdef USE_FOG
{ vec4 aw = vec4(transformed,1.0);
  #ifdef USE_INSTANCING
  aw = instanceMatrix * aw;
  #endif
  vAtmWorld = (modelMatrix * aw).xyz; }
#endif`;
const FOG_PARS_F = /* glsl */`
#ifdef USE_FOG
varying vec3 vAtmWorld;
uniform vec3 uHazeColor; uniform vec3 uSunHaze; uniform vec3 uSunDir;
uniform float uHazeDensity; uniform float uHazeFalloff; uniform float uHazeBase;
vec3 applyAtmos(vec3 col, vec3 wp){
  vec3 rd = wp - cameraPosition; float dist = length(rd); rd /= max(dist,1e-3);
  // integrated exponential height fog along the ray
  float h0 = max(cameraPosition.y - uHazeBase, 0.0);
  float k = uHazeFalloff; float dy = rd.y * dist;
  float fogAmt = uHazeDensity * exp(-h0*k) * dist * (abs(dy) > 0.01 ? (1.0 - exp(-dy*k)) / (dy*k) : 1.0);
  float f = 1.0 - exp(-fogAmt);
  float s = pow(max(dot(rd, uSunDir), 0.0), 6.0);
  vec3 hc = mix(uHazeColor, uSunHaze, s*0.75);
  return mix(col, hc, clamp(f,0.0,1.0));
}
#endif`;
const FOG_F = /* glsl */`
#ifdef USE_FOG
gl_FragColor.rgb = applyAtmos(gl_FragColor.rgb, vAtmWorld);
#endif`;

let patched = false;
/** Replace three's fog chunks once. Materials still need patchMaterial() to receive the uniforms. */
export function installAtmosphere() {
  if (patched) return; patched = true;
  THREE.ShaderChunk.fog_pars_vertex = FOG_PARS_V;
  THREE.ShaderChunk.fog_vertex = FOG_V;
  THREE.ShaderChunk.fog_pars_fragment = FOG_PARS_F;
  THREE.ShaderChunk.fog_fragment = FOG_F;
}

/** Add shared atmosphere uniforms to a material (chains any existing onBeforeCompile). */
export function patchMaterial(mat, extra) {
  const prev = mat.onBeforeCompile;
  mat.onBeforeCompile = (shader, r) => {
    Object.assign(shader.uniforms, ATMOS);
    if (prev) prev.call(mat, shader, r);
    if (extra) extra(shader, r);
  };
  const key = (mat.customProgramCacheKey && mat.customProgramCacheKey.call(mat)) || '';
  mat.customProgramCacheKey = () => key + '|atm|' + (extra ? extra.toString().length : 0) + (mat.userData.cacheKey || '');
  return mat;
}

/** ACES (same fit three.js uses) + sRGB output; used by the post-processing composite. */
export const TONEMAP = /* glsl */`
vec3 RRTAndODTFit(vec3 v){vec3 a=v*(v+0.0245786)-0.000090537;vec3 b=v*(0.983729*v+0.4329510)+0.238081;return a/b;}
vec3 acesFilmic(vec3 color){
  const mat3 ACESInputMat=mat3(vec3(0.59719,0.07600,0.02840),vec3(0.35458,0.90834,0.13383),vec3(0.04823,0.01566,0.83777));
  const mat3 ACESOutputMat=mat3(vec3(1.60475,-0.10208,-0.00327),vec3(-0.53108,1.10813,-0.07276),vec3(-0.07367,-0.00605,1.07602));
  color*=1.0/0.6; color=ACESInputMat*color; color=RRTAndODTFit(color); color=ACESOutputMat*color; return clamp(color,0.0,1.0);}
vec3 toSRGB(vec3 c){return mix(pow(c,vec3(0.41666))*1.055-vec3(0.055),c*12.92,vec3(lessThanEqual(c,vec3(0.0031308))));}
`;
