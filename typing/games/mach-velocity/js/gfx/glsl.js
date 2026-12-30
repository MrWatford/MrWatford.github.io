// Shared shader code. Every surface in the game uses the same sun, sky, shadow and haze functions,
// which is what keeps the aircraft, terrain, water, clouds and smoke looking like one place.
import * as T from '../../lib/three.module.min.js';

export const G = {}; // shared uniforms, filled by the modules that own them
export const u = (name, value) => (G[name] = { value });
u('uTime', 0); u('uSun', new T.Vector3(0, 1, 0)); u('uSunCol', new T.Color(1, 1, 1)); u('uSky', null); u('uSkyGain', 1);
u('uH', null); u('uHC', null); u('uN', null); u('uNC', null); u('uS', null);
u('uWin', new T.Vector4(0, 0, 20480, 10)); u('uWinC', new T.Vector4(0, 0, 98304, 96));
u('uHaze', new T.Vector4(1, 1, 1500, 1)); u('uHazeTint', new T.Color(1, 1, 1)); u('uWeather', null); u('uCloud', new T.Vector4(1500, 3200, 0.5, 1)); u('uWind', new T.Vector2());
u('uRes', new T.Vector2(1, 1)); u('uNear', 1); u('uFar', 1e5); u('uFlash', 0); u('uWet', 0);

export const NOISE = /* glsl */`
uvec2 _h2(uvec2 v){ v=v*1664525u+1013904223u; v.x+=v.y*1664525u; v.y+=v.x*1664525u; v^=v>>16u; v.x+=v.y*1664525u; v.y+=v.x*1664525u; v^=v>>16u; return v; }
uvec3 _h3(uvec3 v){ v=v*1664525u+1013904223u; v.x+=v.y*v.z; v.y+=v.z*v.x; v.z+=v.x*v.y; v^=v>>16u; v.x+=v.y*v.z; v.y+=v.z*v.x; v.z+=v.x*v.y; return v; }
vec2 hash22(ivec2 p){ return vec2(_h2(uvec2(p+ivec2(1<<20))))*(1./4294967295.); }
float hash12(ivec2 p){ return hash22(p).x; }
vec3 hash33(ivec3 p){ return vec3(_h3(uvec3(p+ivec3(1<<20))))*(1./4294967295.); }
vec2 _g2(ivec2 p){ float a=hash12(p)*6.2831853; return vec2(cos(a),sin(a)); }
// gradient noise, about -1..1
float gn(vec2 p){ vec2 fi=floor(p), f=p-fi; ivec2 i=ivec2(fi); vec2 w=f*f*f*(f*(f*6.-15.)+10.);
  return 1.42*mix(mix(dot(_g2(i),f),dot(_g2(i+ivec2(1,0)),f-vec2(1,0)),w.x),mix(dot(_g2(i+ivec2(0,1)),f-vec2(0,1)),dot(_g2(i+ivec2(1,1)),f-vec2(1,1)),w.x),w.y); }
ivec2 _m(ivec2 a,int b){ return ((a%b)+b)%b; }
float gnp(vec2 p,int per){ vec2 fi=floor(p), f=p-fi; ivec2 i=ivec2(fi); vec2 w=f*f*f*(f*(f*6.-15.)+10.);
  return 1.42*mix(mix(dot(_g2(_m(i,per)),f),dot(_g2(_m(i+ivec2(1,0),per)),f-vec2(1,0)),w.x),mix(dot(_g2(_m(i+ivec2(0,1),per)),f-vec2(0,1)),dot(_g2(_m(i+ivec2(1,1),per)),f-vec2(1,1)),w.x),w.y); }
float fbmp(vec2 p,int per,int oct){ float a=.5,s=0.; for(int i=0;i<oct;i++){ s+=a*gnp(p,per); p*=2.; per*=2; a*=.5; } return s; }
float fbm(vec2 p,int oct){ float a=.5,s=0.; for(int i=0;i<oct;i++){ s+=a*gn(p); p=mat2(1.6,1.2,-1.2,1.6)*p; a*=.5; } return s; }
// x: nearest distance, y: second nearest, z: cell id
vec3 vorp(vec2 p,int per){ vec2 fi=floor(p); ivec2 i=ivec2(fi); vec2 f=p-fi; vec3 r=vec3(9.,9.,0.); for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){ ivec2 c=_m(i+ivec2(x,y),per); vec2 h=hash22(c); float d=length(vec2(x,y)+h-f); if(d<r.x){ r.y=r.x; r.x=d; r.z=hash12(c+77); } else if(d<r.y) r.y=d; } return r; }
float ign(vec2 p){ return fract(52.9829189*fract(dot(p,vec2(.06711056,.00583715)))); }
`;

export const COMMON = /* glsl */`
precision highp float; precision highp int; precision highp sampler3D; precision highp sampler2D;
#define PI 3.14159265
uniform float uTime,uSkyGain,uNear,uFar,uFlash,uWet; uniform vec3 uSun,uSunCol,uHazeTint; uniform vec4 uWin,uWinC,uHaze,uCloud; uniform vec2 uWind,uRes;
uniform sampler2D uSky,uH,uHC,uN,uNC,uS,uWeather;
float sat(float x){ return clamp(x,0.,1.); } vec3 sat3(vec3 x){ return clamp(x,0.,1.); }
vec2 skyUV(vec3 d){ float e=asin(clamp(d.y,-1.,1.))/(PI*.5); return vec2(atan(d.x,-d.z)/(2.*PI)+.5,.5+.5*sign(e)*sqrt(abs(e))); }
vec3 sky(vec3 d,float lod){ return textureLod(uSky,skyUV(d),lod).rgb; }
// soft light arriving from the whole sky for a surface facing n
vec3 ambient(vec3 n){ vec3 up=textureLod(uSky,vec2(.5,.93),6.).rgb, ho=mix(textureLod(uSky,vec2(skyUV(uSun).x,.6),5.).rgb,textureLod(uSky,vec2(skyUV(n).x,.6),5.).rgb,.65), dn=textureLod(uSky,vec2(.5,.12),6.).rgb; float t=n.y; return (t>0.?mix(ho*.62+up*.2,up*.9+ho*.12,t):mix(ho*.62+up*.2,dn,-t))+uFlash*vec3(.5,.55,.7); }
vec2 fineUV(vec2 p){ return p/uWin.z; } vec2 coarseUV(vec2 p){ return p/uWinC.z; }
float _bil(sampler2D t,vec2 uv){ ivec2 s=textureSize(t,0), m=s-1; vec2 p=uv*vec2(s)-.5, fi=floor(p), f=p-fi; ivec2 i=ivec2(fi);
  return mix(mix(texelFetch(t,i&m,0).r,texelFetch(t,(i+ivec2(1,0))&m,0).r,f.x),mix(texelFetch(t,(i+ivec2(0,1))&m,0).r,texelFetch(t,(i+ivec2(1,1))&m,0).r,f.x),f.y); }
float farMix(vec2 p){ vec2 q=abs(p-uWin.xy)/uWin.z; return smoothstep(.44,.49,max(q.x,q.y)); }
float heightAt(vec2 p){ float k=farMix(p); if(k<=0.) return _bil(uH,fineUV(p)); if(k>=1.) return _bil(uHC,coarseUV(p)); return mix(_bil(uH,fineUV(p)),_bil(uHC,coarseUV(p)),k); }
// normal.xz, sky openness, forest
vec4 landAt(vec2 p){ float k=farMix(p); vec4 a=texture(uN,fineUV(p)), b=texture(uNC,coarseUV(p)); return mix(a,b,k); }
vec4 landLod(vec2 p,float l){ return mix(textureLod(uN,fineUV(p),l),textureLod(uNC,coarseUV(p),max(l-3.,0.)),farMix(p)); }
float cloudCov(vec2 p){ return texture(uWeather,(p+uWind)/27306.667).r; }
// sunlight reaching a point: mountains (baked horizon height) and drifting cloud shade
float sunTerrain(vec3 p){ vec2 s=texture(uS,coarseUV(p.xz)).rg; vec2 q=abs(p.xz-uWinC.xy)/uWinC.z; if(max(q.x,q.y)>.49) return 1.; return smoothstep(-s.y*.5,s.y*.5,p.y-s.x); }
float sunCloud(vec3 p){ if(p.y>uCloud.y) return 1.; vec2 q=p.xz+uSun.xz/max(uSun.y,.12)*max(uCloud.x+200.-p.y,0.); float c=textureLod(uWeather,(q+uWind)/27306.667,1.).r; return 1.-uCloud.w*smoothstep(1.-uCloud.z,1.25-uCloud.z,c); }
float D_ggx(float nh,float a){ float a2=a*a,d=nh*nh*(a2-1.)+1.; return a2/(PI*d*d); }
float V_smith(float nl,float nv,float a){ float k=a*.5+.0001; return .25/((nl*(1.-k)+k)*(nv*(1.-k)+k)); }
vec3 F_s(vec3 f0,float c){ return f0+(1.-f0)*pow(1.-c,5.); }
vec3 envBRDF(vec3 f0,float r,float nv){ vec4 c0=vec4(-1.,-.0275,-.572,.022),c1=vec4(1.,.0425,1.04,-.04),q=r*c0+c1; float a=min(q.x*q.x,exp2(-9.28*nv))*q.x+q.y; vec2 ab=vec2(-1.04,1.04)*a+q.zw; return f0*ab.x+ab.y; }
vec3 pbr(vec3 alb,float rough,float metal,vec3 n,vec3 v,float shadow,float ao,vec3 refl){
  vec3 f0=mix(vec3(.04),alb,metal), l=uSun, h=normalize(l+v); float nl=sat(dot(n,l)), nv=max(abs(dot(n,v)),.02), a=rough*rough;
  vec3 F=F_s(f0,sat(dot(v,h))); vec3 spec=F*min(D_ggx(sat(dot(n,h)),a)*V_smith(nl,nv,a),60.);
  vec3 dif=alb*(1.-metal)*(1.-F)/PI; vec3 c=(dif+spec)*uSunCol*nl*shadow;
  c+=alb*(1.-metal)*ambient(n)*ao; c+=refl*envBRDF(f0,rough,nv)*mix(ao,1.,.3); return c; }
// air between the eye and a point: x,y,z = how much light survives
vec3 airTrans(vec3 o,vec3 d,float t){ float hr=8000., hm=uHaze.z; float dy=abs(d.y)<1e-4?1e-4:d.y; float y=max(o.y,-50.);
  float r=exp(-y/hr)*(1.-exp(-clamp(dy*t/hr,-20.,60.)))*hr/dy, m=exp(-y/hm)*(1.-exp(-clamp(dy*t/hm,-20.,60.)))*hm/dy;
  return exp(-(vec3(5.8,13.5,33.1)*1e-6*uHaze.x*max(r,0.)+vec3(2.1,2.2,2.3)*1e-5*uHaze.y*max(m,0.))); }
vec3 airColor(vec3 d){ vec3 q=normalize(vec3(d.x,max(d.y,.015)+.02,d.z)); return sky(q,2.5)*uHazeTint+uFlash*vec3(.25,.28,.36); }
vec3 applyAir(vec3 c,vec3 o,vec3 p){ vec3 r=p-o; float t=length(r); r/=max(t,.001); vec3 k=airTrans(o,r,t); return c*k+airColor(r)*(1.-k); }
float linZ(float d){ float z=d*2.-1.; return 2.*uNear*uFar/(uFar+uNear-z*(uFar-uNear)); }
`;

export const mat = (vs, fs, uniforms = {}, o = {}) => new T.RawShaderMaterial({ glslVersion: T.GLSL3, uniforms: { ...G, ...uniforms },
  vertexShader: COMMON + 'uniform mat4 modelMatrix,modelViewMatrix,projectionMatrix,viewMatrix; uniform mat3 normalMatrix; uniform vec3 cameraPosition;\n' + vs,
  fragmentShader: COMMON + 'uniform mat4 viewMatrix; uniform vec3 cameraPosition;\nlayout(location=0) out vec4 o_;\n' + fs, ...o });

// Full-screen pass helper
const tri = new T.BufferGeometry(); tri.setAttribute('position', new T.BufferAttribute(new Float32Array([-1, -1, 0, 3, -1, 0, -1, 3, 0]), 3));
const cam = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1), scene = new T.Scene(), mesh = new T.Mesh(tri); mesh.frustumCulled = false; scene.add(mesh); scene.matrixWorldAutoUpdate = false;
export class Pass {
  constructor(fs, uniforms = {}, o = {}) { this.u = uniforms; this.m = new T.RawShaderMaterial({ glslVersion: T.GLSL3, uniforms: { ...G, ...uniforms }, depthTest: false, depthWrite: false, ...o,
    vertexShader: 'in vec3 position; out vec2 vUv; void main(){ vUv=position.xy*.5+.5; gl_Position=vec4(position.xy,0.,1.); }',
    fragmentShader: COMMON + 'in vec2 vUv; layout(location=0) out vec4 o_;\n' + fs }); }
  run(r, target, layer) { mesh.material = this.m; const a = r.autoClear; r.autoClear = false; r.setRenderTarget(target || null, layer); r.render(scene, cam); r.autoClear = a; }
  dispose() { this.m.dispose(); }
}
export const rt = (w, h, o = {}) => new T.WebGLRenderTarget(w, h, { type: T.HalfFloatType, format: T.RGBAFormat, minFilter: T.LinearFilter, magFilter: T.LinearFilter, depthBuffer: false, generateMipmaps: false, ...o });
