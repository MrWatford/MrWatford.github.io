// The picture pipeline: solid world -> clouds -> haze -> effects -> motion blur -> bloom -> film look.
import * as T from '../../lib/three.module.min.js';
import { G, u, Pass, rt, NOISE } from './glsl.js';
import { Clouds } from './clouds.js';
import { Sky } from './sky.js';
u('uSceneZ', null);

export const TIERS = {
  ultra:    { name: 'Ultra',       scale: 1,   msaa: 4, cloud: .5,  steps: [60, 5, 16], tex: 1024, r0: 2600, trees: [1100, 5200], refl: 24, blur: 14, detail: 1, bloom: 6, maxPix: 3.2e6, shadow: 2048 },
  high:     { name: 'High',        scale: 1,   msaa: 4, cloud: .4,  steps: [44, 4, 12], tex: 1024, r0: 2000, trees: [800, 4000], refl: 18, blur: 10, detail: 1, bloom: 6, maxPix: 2.1e6, shadow: 2048 },
  balanced: { name: 'Balanced',    scale: .8,  msaa: 0, cloud: .34, steps: [30, 3, 8], tex: 512, r0: 1400, trees: [420, 2600], refl: 12, blur: 7, detail: 1, bloom: 5, maxPix: 1.05e6, shadow: 1024 },
  performance: { name: 'Performance', scale: .6, msaa: 0, cloud: .25, steps: [18, 2, 5], tex: 512, r0: 900, trees: [0, 1500], refl: 7, blur: 5, detail: 0, bloom: 4, maxPix: .55e6, shadow: 512 },
};

export class Stage {
  constructor(canvas, tier = 'high') {
    const r = this.r = new T.WebGLRenderer({ canvas, antialias: false, alpha: false, depth: false, stencil: false, powerPreference: 'high-performance' });
    r.autoClear = false; r.info.autoReset = false; r.toneMapping = T.NoToneMapping; r.sortObjects = true;
    this.ok = r.capabilities.isWebGL2 && !!r.getContext().getExtension('EXT_color_buffer_float'); r.getContext().getExtension('OES_texture_float_linear');
    this.scene = new T.Scene(); this.fx = new T.Scene(); this.scene.matrixWorldAutoUpdate = this.fx.matrixWorldAutoUpdate = true;
    this.cam = new T.PerspectiveCamera(62, 1, 1, 90000); this.vp = new T.Matrix4(); this.inv = new T.Matrix4(); this.prev = new T.Matrix4(); this.dyn = 1; this.res = 1; this.blurOn = 1; this.pre = [];
    this.setTier(tier, true); this.sky = new Sky(r); this.clouds = new Clouds(r); this.clouds.U.uStep.value.set(...TIERS[tier].steps, 0);
    const U = this.U = { uSrc: { value: null }, uAux: { value: null }, uDepth: { value: null }, uInvVP: { value: this.inv }, uPrevVP: { value: this.prev }, uEye: { value: this.cam.position }, uPix: { value: new T.Vector2() }, uStars: { value: 0 }, uAmt: { value: 0 }, uExp: { value: 1 }, uGrade: { value: new T.Vector4(1, 1, 1, 1) }, uTone: { value: new T.Vector4(1, 1.05, 0, .22) }, uHeat: { value: [new T.Vector4(), new T.Vector4()] }, uHeatK: { value: 0 }, uRad: { value: 0 }, uCP: { value: new T.Vector2() }, uKick: { value: 0 } };
    this.comp = new Pass(NOISE + /* glsl */`uniform sampler2D uSrc,uAux,uDepth; uniform mat4 uInvVP; uniform vec3 uEye; uniform float uStars; uniform vec2 uCP;
void main(){ vec4 c=texture(uSrc,vUv); float z=texture(uDepth,vUv).r; vec4 h=uInvVP*vec4(vUv*2.-1.,1.,1.); vec3 rd=normalize(h.xyz/h.w-uEye); vec3 col;
  // clouds are drawn small, so pick the neighbours whose depth agrees
  vec4 cl; { float zl=linZ(z); vec4 s=vec4(0.); float w=0.; vec2 p=vUv/uCP-.5, f=fract(p), b=(floor(p)+.5)*uCP; for(int y=0;y<2;y++)for(int x=0;x<2;x++){ vec2 q=b+vec2(x,y)*uCP; float zz=linZ(texture(uDepth,q).r); float k=(x==0?1.-f.x:f.x)*(y==0?1.-f.y:f.y)*(1./(.02+abs(zz-zl)/max(zl,1.)))+1e-5; s+=texture(uAux,q)*k; w+=k; } cl=s/w; }
  if(z>=1.){ col=sky(rd,0.); float sd=dot(rd,uSun); col+=uSunCol*(smoothstep(.99996,.99999,sd)*22.+pow(sat(sd),1800.)*.9)*step(uOverA(),.5);
    if(uStars>0.&&rd.y>0.){ vec3 a=rd*260.; vec2 g=vec2(atan(rd.x,rd.z)*90.,rd.y*150.); ivec2 i=ivec2(floor(g)); vec2 k=hash22(i); float s=smoothstep(.12,.0,length(fract(g)-.2-.6*k)); col+=uStars*s*step(.72,hash12(i+91))*pow(hash12(i+7),4.)*smoothstep(0.,.3,rd.y); } }
  else { vec4 q=uInvVP*vec4(vUv*2.-1.,z*2.-1.,1.); vec3 p=q.xyz/q.w; float t=length(p-uEye); vec3 k=airTrans(uEye,rd,t); col=c.rgb*k+airColor(rd)*(1.-k); }
  col=col*cl.a+cl.rgb; o_=vec4(min(col,vec3(80.)),z>=1.?1.:c.a); }`.replace('uOverA()', 'uOverS').replace('uniform float uStars;', 'uniform float uStars,uOverS;'), { ...U, uOverS: { value: 0 } });
    this.mb = new Pass(NOISE + /* glsl */`uniform sampler2D uSrc,uDepth; uniform mat4 uInvVP,uPrevVP; uniform vec3 uEye; uniform float uAmt,uHeatK,uRad,uKick; uniform vec4 uHeat[2]; uniform int uTaps;
float cap(vec2 p,vec4 s,float asp){ vec2 a=(p-s.xy)*vec2(asp,1.),b=(s.zw-s.xy)*vec2(asp,1.); float t=sat(dot(a,b)/max(dot(b,b),1e-6)); float r=mix(.012,.05,t); return smoothstep(r,0.,length(a-b*t))*(1.-t)*smoothstep(0.,.12,t); }
void main(){ vec2 uv=vUv; float asp=uRes.x/uRes.y; if(uHeatK>0.){ float k=(cap(uv,uHeat[0],asp)+cap(uv,uHeat[1],asp))*uHeatK; if(k>.001){ vec2 n=vec2(gn(uv*vec2(asp,1.)*90.+vec2(0.,uTime*13.)),gn(uv*vec2(asp,1.)*90.+vec2(7.,uTime*15.))); vec2 q=uv+n*k*.0075; if(texture(uSrc,q).a>.5) uv=q; } }
  vec4 c=texture(uSrc,uv); if(c.a<.5||uAmt<=0.){ o_=c; return; } float z=texture(uDepth,uv).r; vec4 q=uInvVP*vec4(uv*2.-1.,min(z,.9999999)*2.-1.,1.); q=uPrevVP*vec4(q.xyz/q.w,1.); vec2 v=(uv-(q.xy/q.w*.5+.5)); if(q.w<=0.) v=vec2(0.);
  v*=uAmt; vec2 r=(uv-vec2(.5,.54)); float e=dot(r*vec2(1.,.8),r*vec2(1.,.8)); v+=r*e*uRad; float l=length(v*vec2(asp,1.)); float mx=.11; if(l>mx) v*=mx/l; if(l<.0012){ o_=c; return; }
  float j=ign(gl_FragCoord.xy)-.5; vec3 s=c.rgb; float w=1.; for(int i=0;i<uTaps;i++){ float t=(float(i)+.5+j)/float(uTaps)-.5; vec4 k=texture(uSrc,uv+v*t); if(k.a<.5) continue; s+=min(k.rgb,vec3(24.)); w+=1.; } o_=vec4(s/w,1.); }`, { ...U, uTaps: { value: 10 } });
    this.down = new Pass(`uniform sampler2D uSrc; uniform vec2 uPix; uniform float uKnee; void main(){ vec3 s=vec3(0.); float w=0.; for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){ vec3 c=min(texture(uSrc,vUv+vec2(x,y)*uPix*1.0).rgb,vec3(60.)); float k=(x==0?2.:1.)*(y==0?2.:1.); if(uKnee>0.) k/=1.+max(c.r,max(c.g,c.b)); s+=c*k; w+=k; } s/=w; if(uKnee>0.){ float l=max(s.r,max(s.g,s.b)); s*=max(l-uKnee,0.)/max(l,1e-4); } o_=vec4(s,1.); }`, { uSrc: { value: null }, uPix: { value: new T.Vector2() }, uKnee: { value: 0 } });
    this.up = new Pass(`uniform sampler2D uSrc; uniform vec2 uPix; void main(){ vec3 s=vec3(0.); for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++) s+=texture(uSrc,vUv+vec2(x,y)*uPix).rgb*(x==0?2.:1.)*(y==0?2.:1.); o_=vec4(s/16.,1.); }`, { uSrc: { value: null }, uPix: { value: new T.Vector2() } }, { blending: T.CustomBlending, blendSrc: T.OneFactor, blendDst: T.OneFactor });
    this.film = new Pass(/* glsl */`uniform sampler2D uSrc,uAux; uniform float uExp; uniform vec4 uGrade,uTone; uniform vec2 uPix;
vec3 aces(vec3 v){ v=mat3(.59719,.076,.0284,.35458,.90834,.13383,.04823,.01566,.83777)*v; v=(v*(v+.0245786)-.000090537)/(v*(.983729*v+.432951)+.238081); return sat3(mat3(1.60475,-.10208,-.00327,-.53108,1.10813,-.07276,-.07367,-.00605,1.07602)*v); }
void main(){ vec3 c=texture(uSrc,vUv).rgb; c=c+texture(uAux,vUv).rgb*uGrade.w*.05; c*=uExp; c*=uGrade.rgb; vec2 q=vUv-.5; c*=1.-dot(q,q)*uTone.w*1.6; c=aces(c*1.25); float l=dot(c,vec3(.2126,.7152,.0722)); c=max(mix(vec3(l),c,uTone.y),0.); c=mix(c,c*c*(3.-2.*c),uTone.z); c=mix(12.92*c,1.055*pow(c,vec3(1./2.4))-.055,step(.0031308,c)); c+=(fract(sin(dot(gl_FragCoord.xy+fract(uTime)*91.,vec2(12.9898,78.233)))*43758.5453)-.5)*.012; o_=vec4(c,dot(c,vec3(.299,.587,.114))); }`, { ...U, uSrc: { value: null } });
    this.aa = new Pass(/* glsl */`uniform sampler2D uSrc; uniform vec2 uPix; void main(){ vec4 m=texture(uSrc,vUv); vec2 e=uPix; float n=texture(uSrc,vUv+vec2(0.,e.y)).a,s=texture(uSrc,vUv-vec2(0.,e.y)).a,w=texture(uSrc,vUv-vec2(e.x,0.)).a,o=texture(uSrc,vUv+vec2(e.x,0.)).a; float hi=max(m.a,max(max(n,s),max(w,o))),lo=min(m.a,min(min(n,s),min(w,o))); vec3 nb=(texture(uSrc,vUv+vec2(0.,e.y)).rgb+texture(uSrc,vUv-vec2(0.,e.y)).rgb+texture(uSrc,vUv+vec2(e.x,0.)).rgb+texture(uSrc,vUv-vec2(e.x,0.)).rgb)*.25;
  if(hi-lo<max(.05,hi*.13)){ o_=vec4(clamp(m.rgb+(m.rgb-nb)*.38,0.,1.),1.); return; }
  float nw=texture(uSrc,vUv+vec2(-e.x,e.y)).a,ne=texture(uSrc,vUv+e).a,sw=texture(uSrc,vUv-e).a,se=texture(uSrc,vUv+vec2(e.x,-e.y)).a; vec2 d=vec2(-((nw+ne)-(sw+se)),((nw+sw)-(ne+se))); float rd=max((nw+ne+sw+se)*.03125,.0078); float k=1./(min(abs(d.x),abs(d.y))+rd); d=clamp(d*k,-8.,8.)*e;
  vec3 A=.5*(texture(uSrc,vUv+d*(1./3.-.5)).rgb+texture(uSrc,vUv+d*(2./3.-.5)).rgb),B=A*.5+.25*(texture(uSrc,vUv-d*.5).rgb+texture(uSrc,vUv+d*.5).rgb); float lb=dot(B,vec3(.299,.587,.114)); o_=vec4(lb<lo||lb>hi?A:B,1.); }`, { uSrc: { value: null }, uPix: { value: new T.Vector2() } });
    this.size(innerWidth, innerHeight);
  }
  setTier(name, first) { this.tier = name; this.q = { ...TIERS[name] }; if (!first) { this.clouds.U.uStep.value.set(...this.q.steps, 0); this.size(this.cw, this.ch); } }
  size(w, h) { // w,h in CSS pixels
    this.cw = w; this.ch = h; const q = this.q; let s = q.scale * Math.min(2, window.devicePixelRatio || 1) * this.dyn; const max = q.maxPix * this.dyn * this.dyn; if (w * h * s * s > max) s = Math.sqrt(max / (w * h)); this.res = s;
    const W = this.W = Math.max(2, Math.round(w * s)), H = this.H = Math.max(2, Math.round(h * s)); this.r.setPixelRatio(1); this.r.setSize(W, H, false); this.cam.aspect = w / h; this.cam.updateProjectionMatrix();
    this.free(); const d = new T.DepthTexture(W, H, T.UnsignedIntType); d.format = T.DepthFormat; this.main = new T.WebGLRenderTarget(W, H, { type: T.HalfFloatType, depthTexture: d, samples: q.msaa, minFilter: T.LinearFilter, magFilter: T.LinearFilter });
    this.a = rt(W, H); this.b = rt(W, H); this.ldr = rt(W, H, { type: T.UnsignedByteType }); this.bl = []; let x = W, y = H; for (let i = 0; i < q.bloom; i++) { x = Math.max(2, x >> 1); y = Math.max(2, y >> 1); this.bl.push(rt(x, y, { type: T.HalfFloatType })); }
    if (this.clouds) this.clouds.size(W, H, q.cloud); G.uRes.value.set(W, H); G.uSceneZ.value = d;
  }
  free() { for (const t of [this.main, this.a, this.b, this.ldr, ...(this.bl || [])]) { t?.depthTexture?.dispose(); t?.dispose(); } }
  env(e) { this.sky.set(e); this.clouds.set(e); const h = e.haze; G.uHaze.value.set(h[0], h[1], h[2], 1); G.uHazeTint.value.setRGB(...(e.hazeTint || [1, 1, 1])); const U = this.U; U.uExp.value = e.exposure; U.uStars.value = e.stars || 0; U.uGrade.value.set(...(e.grade || [1, 1, 1]), e.bloom ?? 1); U.uTone.value.set(1, e.sat ?? 1.08, e.contrast ?? .15, e.vignette ?? .22); this.comp.u.uOverS.value = e.overcast?.[3] > .6 ? 1 : 0; this.exp = e.exposure; }
  cut() { this.jumpCut = true; }
  render(dt, blur = 0, radial = 0) {
    const r = this.r, c = this.cam, U = this.U; r.info.reset(); c.updateMatrixWorld(); c.updateProjectionMatrix(); this.vp.multiplyMatrices(c.projectionMatrix, c.matrixWorldInverse); this.inv.copy(this.vp).invert(); G.uNear.value = c.near; G.uFar.value = c.far;
    if (this.jumpCut) { this.prev.copy(this.vp); this.clouds.jump = 1; this.jumpCut = false; }
    for (const f of this.pre) f(r, c);
    r.setRenderTarget(this.main); r.setClearColor(0, 1); r.clear(true, true, false); r.render(this.scene, c); const z = this.main.depthTexture;
    U.uDepth.value = z; const cl = this.clouds.render(z, this.inv, c.position, this.prev); U.uCP.value.set(1 / this.clouds.a.width, 1 / this.clouds.a.height);
    U.uSrc.value = this.main.texture; U.uAux.value = cl; this.comp.run(r, this.a);
    r.setRenderTarget(this.a); r.render(this.fx, c);
    U.uSrc.value = this.a.texture; U.uAmt.value = this.blurOn ? blur * Math.min(3, .0125 / Math.max(dt, .001)) : 0; U.uRad.value = this.blurOn ? radial : 0; this.mb.u.uTaps.value = this.q.blur; this.mb.run(r, this.b);
    let src = this.b; for (const [i, t] of this.bl.entries()) { this.down.u.uSrc.value = src.texture; this.down.u.uPix.value.set(1 / src.width, 1 / src.height); this.down.u.uKnee.value = i ? 0 : 1.6 / this.exp; this.down.run(r, t); src = t; }
    for (let i = this.bl.length - 1; i > 0; i--) { const t = this.bl[i]; this.up.u.uSrc.value = t.texture; this.up.u.uPix.value.set(1 / t.width, 1 / t.height); this.up.run(r, this.bl[i - 1]); }
    this.film.u.uSrc.value = this.b.texture; U.uAux.value = this.bl[0].texture; this.film.run(r, this.ldr); this.aa.u.uSrc.value = this.ldr.texture; this.aa.u.uPix.value.set(1 / this.W, 1 / this.H); this.aa.run(r, null); this.prev.copy(this.vp);
  }
}
