// Sky: sunlight scattered by air (Rayleigh), haze (Mie) and ozone, solved once per world into a small lookup picture.
import * as T from '../../lib/three.module.min.js';
import { G, u, Pass, rt, NOISE } from './glsl.js';
const ATM = `const float Rg=6360000.,Rt=6420000.; uniform float uE,uMie,uTurb; uniform vec4 uOver; uniform vec3 uNightLo,uNightHi,uSkyTint;
vec2 sph(vec3 o,vec3 d,float r){ float b=dot(o,d),c=dot(o,o)-r*r,h=b*b-c; if(h<0.) return vec2(1e9,-1e9); h=sqrt(h); return vec2(-b-h,-b+h); }
const vec3 bR=vec3(5.8,13.5,33.1)*1e-6; const vec3 bO=vec3(.65,1.88,.085)*1e-6;
vec3 dens(float h){ return vec3(exp(-h/8000.),exp(-h/1200.),max(0.,1.-abs(h-25000.)/15000.)); }
vec3 ext(vec3 od){ return exp(-(bR*od.x+uMie*1.1*od.y+bO*od.z)); }
vec3 odTo(vec3 p,vec3 d){ float t=sph(p,d,Rt).y; vec3 s=vec3(0.); float dt=t/12.; for(int i=0;i<12;i++){ s+=dens(length(p+d*dt*(float(i)+.5))-Rg)*dt; } return s; }
vec3 scatter(vec3 d,vec3 L){ vec3 o=vec3(0.,Rg+300.,0.); float t=sph(o,d,Rt).y; vec2 g=sph(o,d,Rg); if(g.x>0.) t=min(t,g.x); float dt=t/40.; vec3 od=vec3(0.),r=vec3(0.),m=vec3(0.),ms=vec3(0.); for(int i=0;i<40;i++){ vec3 p=o+d*dt*(float(i)+.5); float h=length(p)-Rg; vec3 k=dens(h)*dt; od+=k; vec3 a=vec3(1.); vec3 up=p/length(p); float sh=smoothstep(-.10,.03,dot(up,L)); a=ext(od+odTo(p,L))*sh; r+=a*k.x; m+=a*k.y; ms+=ext(od)*(k.x*bR+k.y*uMie)*smoothstep(-.25,.35,dot(up,L)); }
  float c=dot(d,L),c2=c*c; float pR=.0596831*(1.+c2); float gg=.78; float pM=.1193662*((1.-gg*gg)*(1.+c2))/((2.+gg*gg)*pow(1.+gg*gg-2.*gg*c,1.5)); return uE*(r*bR*pR+m*uMie*pM+ms*.030*vec3(.75,.9,1.1)); }`;
u('uE', 20);
export class Sky {
  constructor(r) {
    this.r = r; this.t = rt(512, 256, { wrapS: T.RepeatWrapping, minFilter: T.LinearMipmapLinearFilter, generateMipmaps: true }); G.uSky.value = this.t.texture;
    this.un = { uE: G.uE, uMie: { value: 4e-6 }, uTurb: { value: 1 }, uOver: { value: new T.Vector4() }, uNightLo: { value: new T.Color() }, uNightHi: { value: new T.Color() }, uSkyTint: { value: new T.Color(1, 1, 1) }, uGround: { value: new T.Color() } };
    this.p = new Pass(ATM + `uniform vec3 uGround; void main(){ float az=(vUv.x-.5)*2.*PI, y=vUv.y*2.-1.; float e=sign(y)*y*y*PI*.5; vec3 d=vec3(sin(az)*cos(e),sin(e),-cos(az)*cos(e)); vec3 q=normalize(vec3(d.x,abs(d.y)+.004,d.z)); vec3 c=scatter(q,uSun)*uSkyTint; float lum=dot(c,vec3(.25,.6,.15)); vec3 over=uOver.rgb*(.55+.75*pow(abs(d.y),.6)+.5*pow(sat(dot(d,uSun)*.5+.5),6.)); c=mix(c,over,uOver.a); c+=mix(uNightLo,uNightHi,sat(pow(abs(d.y),.45)));
      if(d.y<0.){ c=mix(c,uGround*(c*.6+uSunCol*.05),smoothstep(0.,-.18,d.y)); } o_=vec4(min(c,vec3(200.)),1.); }`, this.un);
  }
  set(env) {
    const el = env.sun[1] * Math.PI / 180, az = env.sun[0] * Math.PI / 180, s = G.uSun.value.set(Math.sin(az) * Math.cos(el), Math.sin(el), -Math.cos(az) * Math.cos(el)); const n = this.un;
    G.uE.value = env.sunPower ?? 20; n.uMie.value = (env.mie ?? 4) * 1e-6; n.uOver.value.set(...(env.overcast || [0, 0, 0, 0])); n.uNightLo.value.setRGB(...(env.nightLo || [0, 0, 0])); n.uNightHi.value.setRGB(...(env.nightHi || [0, 0, 0])); n.uSkyTint.value.setRGB(...(env.skyTint || [1, 1, 1])); n.uGround.value.setRGB(...(env.ground || [.3, .32, .35]));
    // sunlight colour after crossing the atmosphere
    const od = [0, 0, 0], Rg = 6360000, Rt = 6420000, o = [0, Rg + 600, 0], b = o[1] * s.y, t = -b + Math.sqrt(b * b - (o[1] * o[1] - Rt * Rt)), dt = t / 60; for (let i = 0; i < 60; i++) { const k = dt * (i + .5), x = s.x * k, y = o[1] + s.y * k, z = s.z * k, h = Math.hypot(x, y, z) - Rg; od[0] += Math.exp(-h / 8000) * dt; od[1] += Math.exp(-h / 1200) * dt; od[2] += Math.max(0, 1 - Math.abs(h - 25000) / 15000) * dt; }
    const E = G.uE.value * (env.sunScale ?? 1), m = n.uMie.value * 1.1, tr = [[5.8e-6, .65e-6], [13.5e-6, 1.88e-6], [33.1e-6, .085e-6]].map(([r, z]) => Math.exp(-(r * od[0] + m * od[1] + z * od[2]))), c = env.sunTint || [1, 1, 1]; G.uSunCol.value.setRGB(E * tr[0] * c[0], E * tr[1] * c[1], E * tr[2] * c[2]);
    if (env.sunCol) G.uSunCol.value.setRGB(...env.sunCol); this.p.run(this.r, this.t); this.r.setRenderTarget(null);
  }
}
