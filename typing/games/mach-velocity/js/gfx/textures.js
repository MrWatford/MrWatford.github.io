// All surface textures are drawn here by code at load time. rg = surface tilt, b = height, a = tone.
import * as T from '../../lib/three.module.min.js';
import { G, u, Pass, rt, NOISE } from './glsl.js';
for (const n of ['uTexRock', 'uTexGround', 'uTexSnow', 'uTexSand', 'uWaterN', 'uTexPanel', 'uNoise3', 'uDetail3', 'uBlue']) u(n, null); u('uDetail', 1);

const HEIGHTS = {
  rock: `vec4 facet(vec2 p,ivec2 per){ vec2 fi=floor(p); ivec2 i=ivec2(fi); vec2 f=p-fi; float d1=9.,d2=9.; vec2 bv=vec2(0.); ivec2 bc=ivec2(0); for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){ ivec2 c=i+ivec2(x,y); c=ivec2(((c.x%per.x)+per.x)%per.x,((c.y%per.y)+per.y)%per.y); vec2 v=vec2(x,y)+.12+.76*hash22(c)-f; float d=abs(v.x)*.75+abs(v.y)*.62+.5*length(v); if(d<d1){ d2=d1; d1=d; bv=v; bc=c; } else if(d<d2) d2=d; } vec2 t=hash22(bc+311)*2.-1.; return vec4(d2-d1,dot(bv,t),hash12(bc+77),d1); }
  vec2 tex(vec2 p){ vec2 w=p+.016*vec2(fbmp(p*6.,6,5),fbmp(p*6.+3.,6,5)); float big=fbmp(p*3.,3,6); float h=0.,tone=.5,a=.42; ivec2 per=ivec2(5,3); 
    // broken blocks: flat tilted faces at several sizes, only some joints open
    for(int i=0;i<5;i++){ vec4 v=facet(w*vec2(per)+vec2(big*.35*float(i==0),0.),per); float jt=(1.-smoothstep(0.,.05+.03*float(i),v.x))*smoothstep(.35,.75,v.z); h+=a*(v.z*.75+v.y*1.05)-a*.30*jt; tone+=(v.z-.5)*a*.75-jt*a*.32; a*=.56; per=per*2+ivec2(1,1); }
    // bedding: thin shelves that catch light on top and shadow beneath
    float bd=p.y*9.+big*1.4+.35*gnp(p*8.,8), f1=fract(bd), k1=smoothstep(.30,.62,gnp(vec2(p.x*3.,floor(bd)*1.),9)*.5+.55); h+=.17*k1*(smoothstep(0.,.10,f1)*(1.-f1)); tone+=.10*k1*(smoothstep(0.,.12,f1)-.7);
    h+=.13*big+.08*fbmp(p*32.,32,4); tone+=.30*fbmp(p*4.+7.,4,5)+.16*gnp(vec2(p.x*24.,p.y*2.),48)*(.5+big); return vec2(.34+h*.8,tone); }`,
  ground: `vec2 tex(vec2 p){ float a=fbmp(p*5.,5,6); vec3 v=vorp(p*22.+fbmp(p*12.,12,3)*.6,22), v2=vorp(p*47.+a,47); float tuft=(1.-sat(v.x*1.25)); tuft*=tuft; float t2=1.-sat(v2.x*1.3); float h=.36+.22*a+.36*tuft*(.6+.6*v.z)+.14*t2*t2; float tone=.5+.35*fbmp(p*3.+2.,3,6)+.25*(v.z-.5)+.16*(tuft-.4); return vec2(h,tone); }`,
  snow: `vec2 tex(vec2 p){ float a=fbmp(vec2(p.x*4.,p.y*4.)+.25*fbmp(p*3.,3,3),4,5); float rip=gnp(vec2(p.x*9.+a*2.,p.y*27.),27); float h=.5+.34*a+.05*rip*sat(.4+a); return vec2(h,.5+.3*a+.1*rip); }`,
  sand: `vec2 tex(vec2 p){ vec3 v=vorp(p*34.,34), v2=vorp(p*81.,81); float a=fbmp(p*4.,4,5); float peb=(1.-smoothstep(.1,.55,v.x))*step(.5,v.z); float h=.4+.2*a+.26*peb+.12*(1.-smoothstep(.1,.5,v2.x)); return vec2(h,.5+.35*a+(v.z-.5)*.35*peb+(v2.z-.5)*.18); }`,
  water: `vec2 tex(vec2 p){ float s=0.,a=.5; vec2 q=p; int per=4; float f=4.; for(int i=0;i<6;i++){ vec2 k=q*f; float n=gnp(k+float(i)*3.7+s*.35,per); s+=a*(1.-abs(n)*1.6); f*=2.; per*=2; a*=.46; } vec3 v=vorp(p*9.+.35*vec2(fbmp(p*8.,8,3),fbmp(p*8.+2.,8,3)),9); float lace=1.-smoothstep(.0,.23,v.y-v.x); vec3 v2=vorp(p*21.+.2*fbmp(p*20.,20,3),21); lace=max(lace,(1.-smoothstep(0.,.2,v2.y-v2.x))*.75); return vec2(s*.5+.3,lace); }`,
};
export function makeTextures(r, size = 1024) {
  const out = {}, aniso = Math.min(8, r.capabilities.getMaxAnisotropy());
  for (const [n, fs] of Object.entries(HEIGHTS)) {
    const s = n === 'water' ? 512 : size, a = rt(s, s, { wrapS: T.RepeatWrapping, wrapT: T.RepeatWrapping }), b = rt(s, s, { type: T.UnsignedByteType, minFilter: T.LinearMipmapLinearFilter, generateMipmaps: true, wrapS: T.RepeatWrapping, wrapT: T.RepeatWrapping }); b.texture.anisotropy = aniso;
    const p1 = new Pass(NOISE + fs + 'void main(){ o_=vec4(tex(vUv),0.,1.); }'); p1.run(r, a);
    const k = { rock: 21, ground: 13, snow: 8, sand: 9, water: 7 }[n] * s / 1024;
    const p2 = new Pass(`uniform sampler2D uA; void main(){ vec2 e=vec2(1./${s}.,0.); vec2 c=texture(uA,vUv).rg; vec2 d=vec2(texture(uA,vUv-e.xy).r-texture(uA,vUv+e.xy).r,texture(uA,vUv-e.yx).r-texture(uA,vUv+e.yx).r)*${k.toFixed(2)}; vec3 q=normalize(vec3(d,1.)); o_=vec4(q.xy*.5+.5,${n === 'water' ? 'c.g,c.r' : 'c.r,c.g'}); }`, { uA: { value: a.texture } }); p2.run(r, b);
    p1.dispose(); p2.dispose(); a.dispose(); out[n] = b.texture;
  }
  G.uTexRock.value = out.rock; G.uTexGround.value = out.ground; G.uTexSnow.value = out.snow; G.uTexSand.value = out.sand; G.uWaterN.value = out.water; return out;
}

const N3 = NOISE + `ivec3 m3(ivec3 a,int b){ return ((a%b)+b)%b; }
vec3 _g3(ivec3 p){ return normalize(hash33(p)*2.-1.+1e-4); }
float gn3(vec3 p,int per){ vec3 fi=floor(p),f=p-fi; ivec3 i=ivec3(fi); vec3 w=f*f*f*(f*(f*6.-15.)+10.); float r=0.; for(int z=0;z<2;z++)for(int y=0;y<2;y++)for(int x=0;x<2;x++){ ivec3 o=ivec3(x,y,z); vec3 k=mix(1.-w,w,vec3(o)); r+=k.x*k.y*k.z*dot(_g3(m3(i+o,per)),f-vec3(o)); } return r*1.6; }
float wo3(vec3 p,int per){ vec3 fi=floor(p),f=p-fi; ivec3 i=ivec3(fi); float d=9.; for(int z=-1;z<=1;z++)for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){ ivec3 o=ivec3(x,y,z); vec3 h=hash33(m3(i+o,per)); vec3 q=vec3(o)+h-f; d=min(d,dot(q,q)); } return 1.-sat(sqrt(d)); }
float wf(vec3 p,int per){ return wo3(p*float(per),per)*.6+wo3(p*float(per*2),per*2)*.27+wo3(p*float(per*4),per*4)*.13; }
uniform float uZ;`;
export async function makeNoise3(r, big = 96, small = 32) {
  const mk = (n, fs) => { const t = new T.WebGL3DRenderTarget(n, n, n, { depthBuffer: false }); t.texture.format = T.RGBAFormat; t.texture.type = T.UnsignedByteType; t.texture.minFilter = t.texture.magFilter = T.LinearFilter; t.texture.wrapS = t.texture.wrapT = t.texture.wrapR = T.RepeatWrapping; t.texture.generateMipmaps = false; const p = new Pass(N3 + fs, { uZ: { value: 0 } }); return { t, p, n }; };
  const A = mk(big, `void main(){ vec3 p=vec3(vUv,uZ); float pf=0.,a=.55; int per=4; vec3 q=p; for(int i=0;i<5;i++){ pf+=a*gn3(p*float(per)+float(i),per); per*=2; a*=.52; } pf=sat(pf*.62+.55); float w1=wf(p,4),w2=wf(p,8),w3=wf(p,14); float pw=sat((pf-(1.-w1)*.78)/(1.-(1.-w1)*.78)); pw=mix(pf*w1*1.3,pw,.6); o_=vec4(sat(pw),w1,w2,w3); }`);
  const B = mk(small, `void main(){ vec3 p=vec3(vUv,uZ); float a=wf(p,2),b=wf(p,4),c=wf(p,7); o_=vec4(a,b,c,a*.6+b*.28+c*.12); }`);
  for (const k of [A, B]) { for (let i = 0; i < k.n; i++) { k.p.u.uZ.value = (i + .5) / k.n; k.p.run(r, k.t, i); if (i % 16 === 15) await new Promise(f => setTimeout(f)); } k.p.dispose(); }
  r.setRenderTarget(null); G.uNoise3.value = A.t.texture; G.uDetail3.value = B.t.texture;
}
