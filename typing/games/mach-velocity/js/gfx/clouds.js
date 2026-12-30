// Volumetric clouds, valley mist and sun shafts: marched through real 3D density at reduced resolution,
// smoothed over several frames, then blended back using scene depth.
import * as T from '../../lib/three.module.min.js';
import { G, u, Pass, rt, NOISE } from './glsl.js';
u('uCloudShape', new T.Vector4(3600, 620, .36, 1)); u('uMist', new T.Vector4(0, 260, 0, 0)); u('uCloudTint', new T.Color(1, 1, 1));
export const CLOUDS = /* glsl */`
uniform sampler3D uNoise3,uDetail3; uniform vec4 uCloudShape,uMist; uniform vec3 uCloudTint; uniform vec4 uStep;
float hg(float c,float g){ float g2=g*g; return (1.-g2)/(12.566*pow(1.+g2-2.*g*c,1.5)); }
float cloudD(vec3 p,float lod,out float hf){ hf=(p.y-uCloud.x)/(uCloud.y-uCloud.x); if(hf<=0.||hf>=1.) return 0.; vec2 q=p.xz+uWind; vec4 w=textureLod(uWeather,q/27306.667,0.); 
  float cov=sat((w.r-(1.-uCloud.z))/.45); cov*=smoothstep(.06,.30,cov); if(cov<=0.) return 0.; float top=mix(.30,1.,w.g)*mix(.42,1.,smoothstep(0.,.65,cov)); float prof=smoothstep(0.,.07,hf)*(1.-smoothstep(top*.45,top,hf)); if(prof<=0.) return 0.;
  vec4 n=textureLod(uNoise3,vec3(q.x,p.y*1.25,q.y)/uCloudShape.x+vec3(0.,uTime*.0009,0.),0.); float base=n.r*.62+n.g*.25+n.b*.13; float d=(base-(1.-cov*prof)*.80)*2.6; if(d<=0.) return 0.; d=min(d,1.);
  if(lod<.5){ vec3 k=textureLod(uDetail3,vec3(q.x,p.y,q.y)/uCloudShape.y+vec3(uTime*.004),0.).rgb; if(lod<.2){ vec3 k2=textureLod(uDetail3,vec3(q.x,p.y,q.y)/(uCloudShape.y*.27)-vec3(uTime*.007),0.).rgb; k=k*.60+k2*.40; if(lod<.05){ vec3 k3=textureLod(uDetail3,vec3(q.x,p.y,q.y)/(uCloudShape.y*.085)+vec3(0.,uTime*.012,0.),0.).rgb; k=k*.80+k3*.20; } } float er=k.r*.5+k.g*.32+k.b*.18; er=sat((er-.40)*2.9); er=mix(1.-er,er,sat(hf*4.)); er=1.-er; float e=min(er*uCloudShape.z*mix(2.5,1.5,smoothstep(.05,.6,cov))*(1.-d*.42),.95); d=(d-e)/max(1.-e,.1); } return sat(d*1.25)*uCloudShape.w; }
float mistD(vec3 p,float ground){ if(uMist.z<=0.) return 0.; float a=p.y-ground; float n=textureLod(uNoise3,vec3(p.x+uWind.x*2.,p.y*2.6,p.z+uWind.y*2.)/2300.,0.).r; float band=exp(-pow((p.y-uMist.x)/uMist.y,2.)); return uMist.z*band*smoothstep(.40,.72,n)*smoothstep(-10.,40.,a); }
`;
export class Clouds {
  constructor(r) {
    this.r = r; this.weather = rt(512, 512, { type: T.UnsignedByteType, wrapS: T.RepeatWrapping, wrapT: T.RepeatWrapping, minFilter: T.LinearMipmapLinearFilter, generateMipmaps: true }); G.uWeather.value = this.weather.texture;
    this.wp = new Pass(NOISE + `uniform float uSeedW; void main(){ vec2 p=vUv+uSeedW; float a=fbmp(p*5.+.3*fbmp(p*3.,3,3),5,5)*.95+.5; float b=vorp(p*9.+fbmp(p*8.,8,3)*1.1,9).x; float c=sat(a*.80+(1.-b)*.24+fbmp(p*26.+2.,26,4)*.30); o_=vec4(c,sat(.5+fbmp(p*7.+4.,7,4)*1.1),0.,1.); }`, { uSeedW: { value: 0 } });
    const U = this.U = { uDepth: { value: null }, uInvVP: { value: new T.Matrix4() }, uPrevVP: { value: new T.Matrix4() }, uEye: { value: new T.Vector3() }, uHist: { value: null }, uCur: { value: null }, uStep: { value: new T.Vector4(56, 5, 0, 0) }, uFrame: { value: 0 }, uJump: { value: 1 }, uPix: { value: new T.Vector2() } };
    this.march = new Pass(NOISE + CLOUDS + /* glsl */`uniform sampler2D uDepth; uniform mat4 uInvVP; uniform vec3 uEye; uniform float uFrame; layout(location=1) out vec4 o2_;
float lightTau(vec3 p){ float t=0.,s=0.,st=(uCloud.y-uCloud.x)*.055,hf; int n=int(uStep.y); for(int i=0;i<n;i++){ s+=st; t+=cloudD(p+uSun*s,i<2?.3:1.,hf)*st; st*=1.75; } return t; }
void main(){ vec4 h=uInvVP*vec4(vUv*2.-1.,1.,1.); vec3 rd=normalize(h.xyz/h.w-uEye), ro=uEye; float z=texture(uDepth,vUv).r; float tmax=1e9; if(z<1.){ vec4 q=uInvVP*vec4(vUv*2.-1.,z*2.-1.,1.); tmax=length(q.xyz/q.w-uEye); }
  float jit=fract(ign(gl_FragCoord.xy)+uFrame*.61803399); vec3 L=vec3(0.); float Tr=1.; float zc=0.,zw=0.; float c=dot(rd,uSun);
  vec3 up=textureLod(uSky,vec2(.5,.9),6.).rgb*1.05+textureLod(uSky,vec2(skyUV(-uSun).x,.62),4.).rgb*.28+uFlash*vec3(.5,.55,.7), dn=ambient(vec3(0.,-1.,0.)); vec3 sunC=uSunCol*uCloudTint;
  // clouds
  float t0=0.,t1=tmax; if(abs(rd.y)>1e-4){ float a=(uCloud.x-ro.y)/rd.y,b=(uCloud.y-ro.y)/rd.y; t0=max(min(a,b),0.); t1=min(max(a,b),tmax); } else if(ro.y<uCloud.x||ro.y>uCloud.y) t1=-1.; float far=42000.; t1=min(t1,far);
  if(t1>t0&&uCloud.z>0.){ int N=int(uStep.x); float t=t0, q0=44./float(N); float ph=mix(hg(c,.62),hg(c,-.2),.45)+hg(c,.93)*.035; t+=(40.+t0*.012)*q0*jit; float hf; bool in_=false; 
    for(int i=0;i<N*3;i++){ if(t>t1||Tr<.012) break; float st=(42.+t*.0125)*q0; vec3 p=ro+rd*t; float d=cloudD(p,t>16000.?1.:t>6500.?.3:t>3200.?.1:0.,hf); if(d>0.){ if(!in_&&i>0){ in_=true; t-=st*(.55+.4*jit); continue; } float tau=lightTau(p)*.030; float od=d*st*.3*.050; 
        float be=exp(-tau)*.80+exp(-tau*.25)*.26+exp(-tau*.07)*.07; float pow_=1.-exp(-(tau*1.3+d*2.4)); vec3 S=sunC*be*mix(1.,pow_,.55)*(ph*2.5+.06)*sunTerrain(p)*1.1+mix(dn*.5+up*.10,up,sat(hf*1.1+.05))*mix(.22,.72,sat(hf))*uCloudTint*mix(1.75,.72,smoothstep(.0,.75,d)); S+=uFlash*vec3(.8,.85,1.)*exp(-tau*.15)*2.;
        float a=1.-exp(-od); vec3 k=airTrans(ro,rd,t); S=S*k+airColor(rd)*(1.-k); S=mix(S,airColor(rd),smoothstep(far*.55,far,t)); L+=Tr*a*S; zc+=t*Tr*a; zw+=Tr*a; Tr*=1.-a; t+=st*.3; } else { in_=false; t+=st; } } }
  // mist lying in the valleys, with real shafts of sun and shade
  if(uMist.z>0.||uMist.w>0.){ float tm=min(tmax,16000.); float Tm=1.; vec3 Lm=vec3(0.); int n=int(uStep.z); float ph=mix(hg(c,.6),.08,.5)*2.4; for(int i=0;i<n;i++){ float a=(float(i)+jit)/float(n), b=1./float(n); float t=tm*a*a, dt=tm*2.*a*b; vec3 p=ro+rd*t; if(p.y>uMist.x+uMist.y*2.6) { if(rd.y>0.) break; continue; } float g=heightAt(p.xz); float d=mistD(p,g)+uMist.w*exp(-max(p.y,0.)/420.); float o=1.-exp(-d*dt); float s=sunTerrain(p)*sunCloud(p); vec3 S=uSunCol*s*ph*.42+up*.55+dn*.1; vec3 k=airTrans(ro,rd,t); S=S*k+airColor(rd)*(1.-k); Lm+=Tm*o*S; Tm*=1.-o; }
    float zm=zw>0.?zc/zw:1e9; if(zm<tm*.5){ L=L+Tr*Lm; } else { L=Lm+Tm*L; } Tr*=Tm; }
  o_=vec4(min(L,vec3(60.)),Tr); o2_=vec4(zw>.001?zc/zw:min(tmax,30000.),0.,0.,1.); }`, U);
    this.taa = new Pass(/* glsl */`uniform sampler2D uCur,uHist,uZ; uniform mat4 uInvVP,uPrevVP; uniform vec3 uEye; uniform float uJump; uniform vec2 uPix; void main(){ vec4 c=texture(uCur,vUv); float t=texture(uZ,vUv).r; vec4 h=uInvVP*vec4(vUv*2.-1.,1.,1.); vec3 rd=normalize(h.xyz/h.w-uEye); vec4 q=uPrevVP*vec4(uEye+rd*t,1.); vec2 p=q.xy/q.w*.5+.5;
      vec4 lo=c,hi=c,m1=c,m2=c*c; for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){ if(x==0&&y==0) continue; vec4 s=texture(uCur,vUv+vec2(x,y)*uPix); m1+=s; m2+=s*s; } m1/=9.; m2/=9.; vec4 sd=sqrt(max(m2-m1*m1,0.)); vec4 o=texture(uHist,p); o=clamp(o,m1-sd*1.35-.004,m1+sd*1.35+.004); float k=.90; if(uJump>.5||p.x<0.||p.y<0.||p.x>1.||p.y>1.||q.w<0.) k=0.; o_=mix(c,o,k); }`, { ...U, uZ: { value: null } });
  }
  size(w, h, scale) { const a = Math.max(2, Math.round(w * scale)), b = Math.max(2, Math.round(h * scale)); this.dispose(); this.cur = new T.WebGLMultipleRenderTargets(a, b, 2, { type: T.HalfFloatType, minFilter: T.LinearFilter, magFilter: T.LinearFilter, depthBuffer: false }); this.a = rt(a, b); this.b = rt(a, b); this.U.uPix.value.set(1 / a, 1 / b); this.jump = 1; }
  dispose() { this.cur?.dispose(); this.a?.dispose(); this.b?.dispose(); }
  set(env) { const c = env.clouds; G.uCloud.value.set(c.lo, c.hi, c.cover, c.shade ?? .6); G.uCloudShape.value.set(c.scale ?? 3600, c.fine ?? 620, c.erode ?? .36, c.dense ?? 1); G.uMist.value.set(...(env.mist || [0, 200, 0, 0])); G.uCloudTint.value.setRGB(...(c.tint || [1, 1, 1])); this.wp.u.uSeedW.value = c.seed || 0; this.wp.run(this.r, this.weather); this.r.setRenderTarget(null); this.jump = 1; }
  render(depth, invVP, eye, prevVP) {
    const U = this.U; U.uDepth.value = depth; U.uInvVP.value.copy(invVP); U.uEye.value.copy(eye); U.uFrame.value = (U.uFrame.value + 1) % 64; this.march.run(this.r, this.cur);
    U.uCur.value = this.cur.texture[0]; this.taa.u.uZ.value = this.cur.texture[1]; U.uHist.value = this.a.texture; U.uPrevVP.value.copy(prevVP); U.uJump.value = this.jump; this.jump = 0; this.taa.run(this.r, this.b); [this.a, this.b] = [this.b, this.a]; return this.a.texture;
  }
}
