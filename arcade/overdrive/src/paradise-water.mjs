import * as T from '../lib/three.module.min.js';

const vertex=`
varying vec2 waterUV;
varying vec3 waterPoint;
#include <fog_pars_vertex>
void main(){
  waterUV=uv;
  waterPoint=(modelMatrix*vec4(position,1.)).xyz;
  vec4 mvPosition=modelViewMatrix*vec4(position,1.);
  gl_Position=projectionMatrix*mvPosition;
  #include <fog_vertex>
}`;

const common=`
varying vec2 waterUV;
varying vec3 waterPoint;
uniform float clock, waterLight;
#include <fog_pars_fragment>
float hash(vec2 p) {
  vec3 q=fract(p.xyx*.1031);
  q+=dot(q,q.yzx+33.33);
  return fract((q.x+q.y)*q.z);
}
float grain(vec2 p) {
  vec2 i=floor(p), f=fract(p);
  f=f*f*(3.-2.*f);
  return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+1.),f.x),f.y);
}
`;

const water=`
uniform float shoals;
uniform vec3 surfaceSun;
void main(){
  vec2 p=waterPoint.xz;
  vec3 viewDir=normalize(cameraPosition-waterPoint);
  float a=dot(p,vec2(.92,.64))+clock*.94;
  float b=dot(p,vec2(-1.86,.63))-clock*1.25;
  float c=dot(p,vec2(2.94,1.85))+clock*2.20;
  float close=1.-smoothstep(84.,510.,distance(waterPoint,cameraPosition));
  vec3 n=normalize(vec3(.048*cos(a)-.034*cos(b),1.,.038*cos(a)+.026*cos(c))*vec3(close,1.,close));
  float fresnel=pow(1.-max(0.,dot(n,viewDir)),3.6);
  float dazzle=pow(clamp(dot(reflect(-surfaceSun,n),viewDir),0.,1.),151.);
  float wind=grain(p*.153+clock*.027);
  vec3 base=mix(vec3(.024,.233,.397),vec3(.043,.369,.488),wind*.71);
  vec3 color=mix(base,vec3(.22,.54,.79),fresnel*.68)+dazzle*.40+max(0.,sin(a)*sin(c))*.035*close;
  float alpha=1.;
  if(shoals>.5){
    float d=1.-waterUV.x;
    float current=grain(p*.072+clock*.022);
    float reef=grain(p*.204+current*.51);
    vec3 shallow=mix(vec3(.029,.40,.49),vec3(.10,.63,.51),smoothstep(.05,.88,1.-d));
    shallow*=.87+.23*reef+.12*max(0.,cos(c)*sin(a));
    color=mix(shallow,vec3(.24,.65,.79),fresnel*.37);
    float front=abs(d-.100-.036*sin(clock*.88+p.y*.082)-.030*current);
    float wave=(1.-smoothstep(.008,.055,front))*smoothstep(.31,.65,reef);
    float shore=1.-smoothstep(.007,.041,d+.029*(reef-.40));
    color=mix(color,vec3(.80,.92,.84),max(shore*.78,wave*.80));
    float along=waterUV.y;
    alpha=(1.-smoothstep(.66,1.,d))*smoothstep(0.,.045,along)*(1.-smoothstep(.955,1.,along));
  }
  gl_FragColor=vec4(color*waterLight,alpha);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
  #include <fog_fragment>
}`;

const falls=`
void main(){
  vec2 uv=waterUV;
  float t=uv.y;
  float flow=grain(vec2(uv.x*29.,(t-clock*.57)*18.));
  float seams=grain(vec2(uv.x*16.+2.4*flow,t*2.-clock*.89));
  float bubbles=smoothstep(.38,.83,flow*.64+seams*.44);
  vec3 color=mix(vec3(.15,.49,.61),vec3(.84,.97,1.),.39+bubbles*.59);
  float edge=smoothstep(0.,.095,uv.x)*(1.-smoothstep(.905,1.,uv.x));
  float alpha=edge*(.73+bubbles*.26)*(1.-smoothstep(.94,1.,t)*.29);
  gl_FragColor=vec4(color*waterLight,alpha);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
  #include <fog_fragment>
}`;

export function paradiseWater(clock,sun,waterLight,shoals=false) {
  return new T.ShaderMaterial({
    vertexShader:vertex,fragmentShader:common+water,fog:true,side:T.DoubleSide,
    uniforms:{...T.UniformsUtils.clone(T.UniformsLib.fog),clock,waterLight,surfaceSun:{value:sun},shoals:{value:Number(shoals)}},
    transparent:shoals,depthWrite:!shoals,polygonOffset:shoals,polygonOffsetFactor:-1,
  });
}

export function cascadeWater(clock,waterLight) {
  return new T.ShaderMaterial({
    vertexShader:vertex,fragmentShader:common+falls,fog:true,side:T.DoubleSide,transparent:true,depthWrite:false,
    uniforms:{...T.UniformsUtils.clone(T.UniformsLib.fog),clock,waterLight},
  });
}
