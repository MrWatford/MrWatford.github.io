// Terrain: height maps made on the graphics chip, read back for collision, drawn as one continuous LOD mesh.
import * as T from '../../lib/three.module.min.js';
import { G, u, mat, Pass, rt, COMMON, NOISE } from './glsl.js';
import { LAND_HEAD, LANDS } from './landforms.js';
import { WINDOWS } from './props.js';

export const FINE = 20480, COARSE = 81920;
u('uTex', null); u('uTreeR', 2600);
for (const n of ['uRockA', 'uRockB', 'uGrassA', 'uGrassB', 'uSoil', 'uSnowC', 'uSandC', 'uForestC', 'uForestD', 'uDeep', 'uShallow']) u(n, new T.Color());
u('uSnow', new T.Vector4(1500, 300, .5, 1)); u('uStrata', 0); u('uFoam', 1); u('uCity', 0);

// colours of the land, shared by the ground itself and by its reflection in the water
export const LANDCOL = NOISE + /* glsl */`
uniform vec3 uRockA,uRockB,uGrassA,uGrassB,uSoil,uSnowC,uSandC,uForestC,uForestD,uDeep,uShallow; uniform vec4 uSnow; uniform float uStrata,uCity,uTreeR;
vec3 rockCol(vec3 p,float tone){ vec3 c=mix(uRockA,uRockB,sat(.5+.55*gn(p.xz/330.+p.y/210.)+.35*gn(vec2(p.x+p.z,p.y*2.2)/90.))); if(uStrata>0.){ float y=p.y+gn(p.xz/900.)*16.; float b=gn(vec2(y/11.,p.x/2600.))*.6+gn(vec2(y/29.+9.,p.z/3000.))*.7; c=mix(c,mix(uRockA*.62,uRockB*1.22,sat(b*.9+.5)),uStrata); } return c*(.62+.76*tone); }
float snowAt(vec3 p,float ny,float n){ float a=smoothstep(uSnow.x-uSnow.y,uSnow.x+uSnow.y,p.y+n*uSnow.y*.9+gn(p.xz/600.)*uSnow.y); float hi=smoothstep(uSnow.x+200.,uSnow.x+1500.,p.y)*.24; return a*smoothstep(uSnow.z-.09-hi,uSnow.z+.12-hi,ny+n*.10)*uSnow.w; }
vec3 landCheap(vec2 q,float h,vec4 L,vec3 n){ vec3 c=mix(uGrassA,uGrassB,.5); c=mix(rockCol(vec3(q.x,h,q.y),.5),c,smoothstep(.62,.8,n.y)); c=mix(c,uForestC,L.a*.85); return mix(c,uSnowC,snowAt(vec3(q.x,h,q.y),n.y,0.)); }
`;

export class Land {
  constructor(r, o = {}) {
    this.r = r; this.nf = 2048; this.nc = 1024;
    const f = { type: T.FloatType, format: T.RedFormat, minFilter: T.NearestFilter, magFilter: T.NearestFilter, wrapS: T.RepeatWrapping, wrapT: T.RepeatWrapping };
    const m = { type: T.UnsignedByteType, minFilter: T.LinearMipmapLinearFilter, generateMipmaps: true, wrapS: T.RepeatWrapping, wrapT: T.RepeatWrapping };
    this.H = rt(this.nf, this.nf, f); this.HC = rt(this.nc, this.nc, f); this.N = rt(this.nf, this.nf, m); this.NC = rt(this.nc, this.nc, m); this.N.texture.anisotropy = 4;
    this.S = rt(this.nc, this.nc, { wrapS: T.RepeatWrapping, wrapT: T.RepeatWrapping, format: T.RGFormat });
    this.path = rt(1024, 1024, { ...f, wrapS: T.ClampToEdgeWrapping, wrapT: T.ClampToEdgeWrapping });
    this.h = new Float32Array(this.nf * this.nf); this.hc = new Float32Array(this.nc * this.nc);
    G.uH.value = this.H.texture; G.uHC.value = this.HC.texture; G.uN.value = this.N.texture; G.uNC.value = this.NC.texture; G.uS.value = this.S.texture;
    this.cx = this.cz = this.ccx = this.ccz = 0; this.base = new T.Vector2(); this.jobs = [];
    this.mesh = new TerrainMesh(this, o); this.buf = new Float32Array(this.nf * 256 * 4);
  }
  // segs: [[x,z,halfWidth], ...] polylines. Islands use the same field (inside = land).
  setup(env, segs, endless) {
    const r = this.r; this.env = env; this.endless = !!endless; this.passes?.forEach(p => p.dispose());
    const pts = []; for (const line of segs || []) { const s = smooth(line); for (let i = 0; i + 1 < s.length; i++) pts.push(...s[i], 0, ...s[i + 1], 0); }
    const n = Math.max(1, pts.length / 8), data = new Float32Array(n * 8); data.set(pts); if (!pts.length) data.set([0, 1e6, 0, 0, 1, 1e6, 0, 0]);
    const seg = new T.DataTexture(data, 2, n, T.RGBAFormat, T.FloatType); seg.needsUpdate = true;
    const pp = new Pass(`uniform sampler2D uSeg; void main(){ vec2 p=(vUv-.5)*40960.; float d=1e9; int n=textureSize(uSeg,0).y; for(int i=0;i<n;i++){ vec3 a=texelFetch(uSeg,ivec2(0,i),0).xyz,b=texelFetch(uSeg,ivec2(1,i),0).xyz; vec2 ab=b.xy-a.xy; float t=sat(dot(p-a.xy,ab)/max(dot(ab,ab),1.)); float e=length(p-a.xy-ab*t)-mix(a.z,b.z,t); d=min(d,e); } o_=vec4(d); }`, { uSeg: { value: seg } });
    pp.run(r, this.path); pp.dispose(); seg.dispose();
    const flat = env.flat && !endless ? new T.Vector4(...env.flat) : new T.Vector4(0, 0, 0, -999);
    const S = this.lu = { uPath: { value: this.path.texture }, uBase: { value: this.base }, uFlat: { value: flat }, uFlat2: { value: new T.Vector4(0, 0, 0, -999) }, uEndless: { value: endless ? 1 : 0 }, uMeander: { value: new T.Vector4(...(endless?.meander || [0, 0, 0, 200])) }, uSpan: { value: new T.Vector4() } };
    const head = LAND_HEAD + LANDS[env.land] + `uniform vec4 uSpan; vec2 here(){ vec2 a=floor(gl_FragCoord.xy)*uSpan.w+uSpan.w*.5; return uSpan.xy+mod(a-uSpan.xy+uSpan.z*.5,uSpan.z)-uSpan.z*.5; }\n`;
    this.pH = new Pass(head + 'void main(){ o_=vec4(land(here())); }', S);
    const nfs = (tex, far) => head + `void main(){ vec2 p=here(); float e=uSpan.w; vec2 I=floor(gl_FragCoord.xy); ivec2 s=textureSize(${tex},0),i=ivec2(I),m=s-1; 
#define AT(x,y) texelFetch(${tex},(i+ivec2(x,y))&m,0).r
      float h=AT(0,0); vec3 n=normalize(vec3(AT(-1,0)-AT(1,0),2.*e,AT(0,-1)-AT(0,1))); float o=0.; for(int k=0;k<16;k++){ float a=float(k)*2.39996,r=${far ? '1.5+float(k)*.7' : '2.+float(k)*float(k)*.32'}; ivec2 c=ivec2(cos(a)*r,sin(a)*r); o+=clamp((AT(c.x,c.y)-h)/(r*e),-.1,1.6); } o=1./(1.+max(o/16.,0.)*2.3);
      float ny=normalize(vec3(AT(-2,0)-AT(2,0),4.*e,AT(0,-2)-AT(0,2))).y; o_=vec4(n.xz*.5+.5,o,uFlat.w>-100.&&abs(h-uFlat.z)<.02?0.:forest(p+uBase,h,${far ? 'min(ny+.08,1.)' : 'ny'})); }`;
    this.pN = new Pass(nfs('uH', false), S); this.pNC = new Pass(nfs('uHC', true), S);
    this.pS = new Pass(`uniform vec4 uSpan; void main(){ vec2 a=floor(gl_FragCoord.xy)*uSpan.w+uSpan.w*.5; vec2 p=uSpan.xy+mod(a-uSpan.xy+uSpan.z*.5,uSpan.z)-uSpan.z*.5; vec2 d=normalize(uSun.xz); float tn=uSun.y/length(uSun.xz); float best=-1e4,w=30.,t=25.; for(int i=0;i<110;i++){ vec2 q=p+d*t; vec2 k=abs(q-uSpan.xy)/uSpan.z; if(max(k.x,k.y)>.5) break; float s=heightAt(q)-t*tn; if(s>best){ best=s; w=24.+t*.045; } t*=1.045; t+=18.; if(t>16000.) break; } o_=vec4(best,w,0.,1.); }`, S);
    this.passes = [this.pH, this.pN, this.pNC, this.pS];
  }
  span(c) { this.lu.uSpan.value.set(c ? this.ccx : this.cx, c ? this.ccz : this.cz, c ? COARSE : FINE, c ? COARSE / this.nc : FINE / this.nf); }
  strip(pass, target, y, n) { target.scissorTest = true; target.scissor.set(0, y, target.width, n); target.viewport.set(0, 0, target.width, target.height); const g = target.texture.generateMipmaps; target.texture.generateMipmaps = false; pass.run(this.r, target); target.texture.generateMipmaps = g; target.scissorTest = false; }
  async build(x = 0, z = 0, progress = () => {}) { // full build
    const gl = this.r.getContext(); this.cx = x; this.cz = z; this.ccx = x; this.ccz = z; this.jobs.length = 0; this.wins();
    const step = 256; const next = () => new Promise(r => { const c = new MessageChannel(); c.port1.onmessage = r; c.port2.postMessage(0); });
    this.span(true); for (let y = 0; y < this.nc; y += step) { this.strip(this.pH, this.HC, y, step); this.read(this.HC, y, step, this.hc, this.nc); progress(.1 * y / this.nc); await next(); }
    this.span(false); for (let y = 0; y < this.nf; y += step) { this.strip(this.pH, this.H, y, step); this.read(this.H, y, step, this.h, this.nf); progress(.1 + .6 * y / this.nf); await next(); }
    this.derive(); progress(.8); gl.flush(); await next(); this.mesh.ranges();
  }
  derive() { this.span(false); this.pN.run(this.r, this.N); this.span(true); this.pNC.run(this.r, this.NC); this.pS.run(this.r, this.S); }
  read(target, y, n, out, w) { const r = this.r, gl = r.getContext(), b = this.buf, k = y * w, e = w * n; r.setRenderTarget(target); if (gl.getParameter(gl.IMPLEMENTATION_COLOR_READ_FORMAT) === gl.RED && gl.getParameter(gl.IMPLEMENTATION_COLOR_READ_TYPE) === gl.FLOAT) { gl.readPixels(0, y, w, n, gl.RED, gl.FLOAT, b.subarray(0, e)); out.set(b.subarray(0, e), k); } else { gl.readPixels(0, y, w, n, gl.RGBA, gl.FLOAT, b.subarray(0, e * 4)); for (let i = 0; i < e; i++) out[k + i] = b[i * 4]; } r.setRenderTarget(null); }
  wins() { G.uWin.value.set(this.cx, this.cz, FINE, FINE / this.nf); G.uWinC.value.set(this.ccx, this.ccz, COARSE, COARSE / this.nc); }
  // Endless Flight: slide the window forward, making only the new strips
  scroll(z) {
    if (!this.endless) return;
    const sf = 640, sc = 1280, ef = FINE / this.nf, ec = COARSE / this.nc; // travel is toward -z
    if (!this.jobs.length) {
      const tz = Math.round((z - 6000) / sf) * sf, tc = Math.round((z - 24000) / sc) * sc;
      if (tc < this.ccz) { this.ccz -= sc; this.wins(); this.range = null; const row = Math.round(mod(this.ccz - COARSE / 2, COARSE) / ec); this.jobs.push(() => this.do(true, row, sc / ec), () => this.fin(true, row, sc / ec)); }
      else if (tz < this.cz) { const row = Math.round(mod(this.cz - sf - FINE / 2, FINE) / ef); this.jobs.push(() => { this.cz -= sf; this.wins(); this.do(false, row, sf / ef); }, () => this.fin(false, row, sf / ef)); }
    }
    this.jobs.shift()?.();
  }
  do(c, row, n) { this.span(c); this.strip(this.pH, c ? this.HC : this.H, row, n); this.read(c ? this.HC : this.H, row, n, c ? this.hc : this.h, c ? this.nc : this.nf); }
  fin(c, row, n) { this.span(c); const N = c ? this.NC : this.N, size = N.width; this.strip(c ? this.pNC : this.pN, N, Math.max(0, row - 24), Math.min(n + 48, size - Math.max(0, row - 24))); if (c) this.strip(this.pS, this.S, 0, this.nc);
    const gl = this.r.getContext(); this.r.state.bindTexture(gl.TEXTURE_2D, this.r.properties.get(N.texture).__webglTexture); gl.generateMipmap(gl.TEXTURE_2D); this.r.state.unbindTexture(); if (c) this.mesh.ranges(row, n); }
  rebase(dz) { this.base.y -= dz; this.cz += dz; this.ccz += dz; this.wins(); }
  height(x, z) { // same bilinear surface the graphics use
    const q = Math.max(Math.abs(x - this.cx), Math.abs(z - this.cz)) / FINE; let k = Math.min(1, Math.max(0, (q - .44) / .05)); k = k * k * (3 - 2 * k);
    if (k <= 0) return bil(this.h, this.nf, x / FINE, z / FINE); const c = bil(this.hc, this.nc, x / COARSE, z / COARSE); return k >= 1 ? c : bil(this.h, this.nf, x / FINE, z / FINE) * (1 - k) + c * k;
  }
  normal(x, z, o = new T.Vector3()) { const e = 12; return o.set(this.height(x - e, z) - this.height(x + e, z), 2 * e, this.height(x, z - e) - this.height(x, z + e)).normalize(); }
}
const mod = (a, b) => ((a % b) + b) % b;
function bil(a, n, u, v) { const m = n - 1, x = u * n - .5, y = v * n - .5, X = Math.floor(x), Y = Math.floor(y), f = x - X, g = y - Y, x0 = X & m, x1 = (X + 1) & m, y0 = (Y & m) * n, y1 = ((Y + 1) & m) * n; return (a[y0 + x0] * (1 - f) + a[y0 + x1] * f) * (1 - g) + (a[y1 + x0] * (1 - f) + a[y1 + x1] * f) * g; }
export function smooth(l, step = 6) { if (l.length < 3) return l; const o = []; for (let i = 0; i + 1 < l.length; i++) { const a = l[Math.max(0, i - 1)], b = l[i], c = l[i + 1], d = l[Math.min(l.length - 1, i + 2)]; for (let k = 0; k < step; k++) { const t = k / step; o.push(b.map((_, j) => .5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t * t + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t * t * t))); } } o.push(l[l.length - 1]); return o; }

const LV = 9, Q = 32;
class TerrainMesh {
  constructor(land, o) {
    this.land = land; this.r0 = 2000; const p = [], ix = []; for (let y = 0; y <= Q; y++) for (let x = 0; x <= Q; x++) p.push(x, y);
    for (let y = 0; y < Q; y++) for (let x = 0; x < Q; x++) { const a = y * (Q + 1) + x, b = a + 1, c = a + Q + 1, d = c + 1; (x + y) & 1 ? ix.push(a, c, b, b, c, d) : ix.push(a, c, d, a, d, b); }
    const g = this.geo = new T.InstancedBufferGeometry(); g.setAttribute('position', new T.BufferAttribute(new Float32Array(p), 2)); g.setIndex(ix); this.inst = new T.InstancedBufferAttribute(new Float32Array(1400 * 4), 4); this.inst.setUsage(T.DynamicDrawUsage); g.setAttribute('aN', this.inst); g.boundingSphere = new T.Sphere(new T.Vector3(), 1e9);
    this.mat = mat(/* glsl */`in vec2 position; in vec4 aN; uniform float uR0; out vec3 vP;
void main(){ float s=aN.z/${Q}.; vec2 w=aN.xy+position*s; float h=heightAt(w); float d=distance(vec3(w.x,h,w.y),cameraPosition); float r=uR0*exp2(aN.w); float k=sat((d-r*.72)/(r*.24)); vec2 o=fract(position*.5)*2.*k; w-=o*s; h=heightAt(w); vP=vec3(w.x,h,w.y); gl_Position=projectionMatrix*viewMatrix*vec4(vP,1.); }`,
      LANDCOL + /* glsl */`in vec3 vP; uniform sampler2D uTexRock,uTexGround,uTexSnow,uTexSand; uniform float uDetail;
vec4 tx(sampler2D t,vec2 p){ vec4 a=texture(t,p); a.xy=a.xy*2.-1.; return a; }
void main(){ vec3 P=vP; vec3 V=cameraPosition-P; float D=length(V); V/=D; vec4 L=landAt(P.xz); vec3 N; N.xz=L.xy*2.-1.; N.y=sqrt(max(1.-dot(N.xz,N.xz),.02)); N=normalize(N);
  // steep faces cross the height grid at an angle; a smoothed slope hides the ribs that would leave
  { vec4 L2=landLod(P.xz,2.6); vec3 M; M.xz=L2.xy*2.-1.; M.y=sqrt(max(1.-dot(M.xz,M.xz),.02)); M=normalize(M); float st=smoothstep(.80,.50,M.y); N=normalize(mix(N,M,st*.88)); L.b=mix(L.b,L2.b,st*.7); }
  float n1=gn(P.xz/70.),n2=gn(P.xz/23.); float near=exp(-D/900.), mid=exp(-D/6500.);
  // rock from three directions so cliffs never smear
  vec3 w=pow(abs(N),vec3(5.)); w/=w.x+w.y+w.z; vec3 bump=vec3(0.); float tone=0.; float rh=0.; vec2 jw=vec2(n1,n2)*.05;
  for(int s=0;s<4;s++){ if(s==0&&(near<.03||uDetail<.5)) continue; if(s==3&&(D>420.||uDetail<.5)) continue; float sc=s==0?1./37.:s==1?1./151.:s==2?1./690.:1./9.; float a=s==0?near*.95:s==1?mix(.75,1.15,1.-near)/(1.+D/9000.):s==2?.8*(1.-near*.5):.6*exp(-D/130.); vec3 q=P*sc; vec4 X=tx(uTexRock,q.zy+jw),Z=tx(uTexRock,q.xy+jw+.37),Y=tx(uTexRock,q.xz+.71); bump+=a*(w.x*vec3(0.,X.y,X.x)+w.z*vec3(Z.x,Z.y,0.)+w.y*vec3(Y.x,0.,Y.y)); float t=w.x*X.a+w.z*Z.a+w.y*Y.a, hh=w.x*X.b+w.z*Z.b+w.y*Y.b; tone+=(t-.5)*a; rh+=(hh-.5)*a; }
  float slopeN=N.y+n1*.05+n2*.035+rh*.12; float soft=smoothstep(.66,.80,slopeN);
  vec3 rock=rockCol(P,sat(.48+tone*1.55)); float cav=sat(.66+rh*2.1); rock*=mix(vec3(1.),mix(vec3(.80,.84,.90),vec3(1.16,1.04,.88),sat(.5+n1*.9+tone*.6)),.8*(1.-uStrata*.6)); rock*=mix(.34,1.16,cav);
  vec4 g1=tx(uTexGround,P.xz/19.),g2=tx(uTexGround,P.xz/113.+.3); vec3 gcol=mix(uGrassA,uGrassB,sat(.5+gn(P.xz/240.)*.7+(g2.a-.5)*.9)); gcol=mix(gcol,uSoil,smoothstep(.12,.55,gn(P.xz/160.+7.)+(g1.a-.5)*.7)); gcol*=.68+.66*mix(g2.a,g1.a,near*.7);
  vec3 c=mix(rock,gcol,soft); vec3 nb=mix(bump*vec3(1.25,1.15,1.25),vec3(g1.x*near+g2.x*.6,0.,g1.y*near+g2.y*.6)*.55,soft); float ro=mix(.82,.93,soft);
  // forest seen from far away, where single trees fade out
  float tr=L.a; float farF=smoothstep(uTreeR*.62,uTreeR*.95,D); vec4 cn=tx(uTexGround,P.xz/61.); float cv=sat(tr*1.35+(cn.b-.5)*.9*step(.02,tr)); vec3 fc=mix(uForestC,uForestD,sat(.45+gn(P.xz/190.)*.8+(cn.a-.5)*1.2)); vec3 floorC=mix(uSoil*.75,gcol*.6,sat(.5+n2*.9+(g1.a-.5)))*1.25; float fk=smoothstep(.22,.6,cv);
  c=mix(c,mix(floorC,fc*(.5+.9*cn.b),farF),fk); nb=mix(nb,vec3(cn.x,.0,cn.y)*1.35*farF,fk); ro=mix(ro,.95,fk);
  // gravel and sand at the water line
  float sh=1.-smoothstep(2.2,6.5,P.y+n1*2.4+n2*1.5); vec4 sd=tx(uTexSand,P.xz/27.); vec3 sc=uSandC*(.72+.56*sd.a); float shS=sh*smoothstep(.72,.9,N.y); c=mix(c,sc,shS); nb=mix(nb,vec3(sd.x,0.,sd.y)*.4,shS);
  float wetl=(1.-smoothstep(.2,2.8,P.y+n2))*.55; c*=1.-wetl; ro=mix(ro,.35,wetl);
  // grass and moss settle on the small ledges of a cliff
  float shelf=nb.y*(1.-soft); float mo=smoothstep(.16,.52,shelf+n2*.16+n1*.12)*(1.-uStrata)*mix(.55,1.,mid)*smoothstep(4.,14.,P.y); c=mix(c,gcol*.82,mo*.8); ro=mix(ro,.93,mo);
  float sn=snowAt(P,N.y+max(shelf,0.)*.34,rh*1.5+n2*.35)*(1.-shS*.6); vec4 st=tx(uTexSnow,P.xz/47.); c=mix(c,uSnowC*(.9+.14*st.a),sn); nb=mix(nb,vec3(st.x,0.,st.y)*.38,sn); ro=mix(ro,.55,sn);
#ifdef CITY
  if(uCity>0.&&P.y<16.&&P.y>0.){ vec2 q=P.xz; vec2 b=abs(fract(q/160.+.5)-.5)*160.; float road=max(1.-smoothstep(10.,12.,b.x),1.-smoothstep(10.,12.,b.y)); c=mix(vec3(.045,.05,.055),vec3(.022),road); float lamp=pow(sat(1.-abs(fract((b.x<12.?q.y:q.x)/40.)-.5)*3.2),3.)*road; nb*=.15; o_.a=1.; c+=vec3(0.); float cars=step(.72,hash12(ivec2(floor(q/9.+vec2(0.,uTime*(b.x<12.?1.4:0.))))))*road*smoothstep(8.,2.,min(b.x,b.y)); o_.rgb=vec3(1.,.56,.26)*(.010+.045*road)+vec3(1.,.55,.22)*lamp*.55+cars*mix(vec3(1.,.9,.7),vec3(1.,.08,.04),step(.5,hash12(ivec2(floor(q/160.)))))*.9; }
  vec3 glow=uCity>0.&&P.y<16.&&P.y>0.?o_.rgb:vec3(0.);
#else
  vec3 glow=vec3(0.);
#endif
  c*=mix(1.,.62,uWet); ro=mix(ro,ro*.55,uWet);
  vec3 n=normalize(N+nb*mix(.75,1.,near)); float ao=L.b*mix(1.,.55+.6*cav,(1.-soft)*.9)*(1.-.15*fk*(1.-farF)); float s=sunTerrain(P)*sunCloud(P); if(s>0.) s*=mix(1.,sat(.35+.9*cav),(1.-soft)*.55);
  vec3 R=reflect(-V,n); vec3 col=pbr(c,ro,0.,n,V,s,ao,sky(vec3(R.x,abs(R.y),R.z),5.)*.5); 
  // light bounced off sunlit slopes keeps the shaded walls readable
  col+=c*uSunCol*.035*ao*max(0.,dot(n,normalize(vec3(-uSun.x,.25,-uSun.z)))+.35);
  o_=vec4(col+glow,1.); }`, { uR0: { value: this.r0 }, uTexRock: G.uTexRock, uTexGround: G.uTexGround, uTexSnow: G.uTexSnow, uTexSand: G.uTexSand, uDetail: G.uDetail }, { defines: {} });
    this.mesh = new T.Mesh(g, this.mat); this.mesh.frustumCulled = false; this.fr = new T.Frustum(); this.m4 = new T.Matrix4(); this.box = new T.Box3();
  }
  ranges(row = 0, rows = 0) { // min/max height pyramid from the coarse map, for culling
    const L = this.land, n = 256, k = L.nc / n, all = !rows || !this.pyr, lo = all ? new Float32Array(n * n) : this.pyr[0][0], hi = all ? new Float32Array(n * n) : this.pyr[0][1];
    // the ground between samples belongs to its neighbours too, and cliffs can overshoot the coarse samples
    const m = L.nc - 1, H = L.hc, g0 = all ? 0 : Math.floor(row / k) - 1, g1 = all ? n : Math.ceil((row + rows) / k) + 1; for (let g = g0; g < g1; g++) for (let gx = 0; gx < n; gx++) { const gy = g & (n - 1), i = gy * n + gx, X = gx * k, Y = gy * k; let a = 1e9, b = -1e9; for (let y = 0; y < k; y++) for (let x = 0; x < k; x++) { const h = H[(Y + y) * L.nc + X + x]; if (h < a) a = h; if (h > b) b = h; } for (let j = -1; j <= k; j++) for (const q of [H[((Y - 1) & m) * L.nc + ((X + j) & m)], H[((Y + k) & m) * L.nc + ((X + j) & m)], H[((Y + j) & m) * L.nc + ((X - 1) & m)], H[((Y + j) & m) * L.nc + ((X + k) & m)]]) { if (q < a) a = q; if (q > b) b = q; } const e = (b - a) * .3; lo[i] = a - e; hi[i] = b + e; }
    this.pyr = [[lo, hi]]; for (let s = n / 2, a = lo, b = hi; s >= 1; s /= 2) { const l = new Float32Array(s * s), h = new Float32Array(s * s); for (let y = 0; y < s; y++) for (let x = 0; x < s; x++) { const i = y * 2 * s * 2 + x * 2, j = i + s * 2; l[y * s + x] = Math.min(a[i], a[i + 1], a[j], a[j + 1]); h[y * s + x] = Math.max(b[i], b[i + 1], b[j], b[j + 1]); } this.pyr.push([l, h]); a = l; b = h; }
  }
  update(cam) {
    if (!this.pyr) return; const L = this.land; this.fr.setFromProjectionMatrix(this.m4.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse)); this.n = 0; this.mat.uniforms.uR0.value = this.r0;
    const c = cam.position, leaf = COARSE / 256, x0 = Math.round((L.ccx - COARSE / 2) / leaf) * leaf, z0 = Math.round((L.ccz - COARSE / 2) / leaf) * leaf; this.x0 = x0; this.z0 = z0; this.node(0, 0, LV - 1, c); this.geo.instanceCount = this.n; this.inst.needsUpdate = true; this.inst.clearUpdateRanges(); this.inst.addUpdateRange(0, this.n * 4);
  }
  node(ix, iz, lv, c) {
    const size = COARSE / 256 * (1 << lv), x = this.x0 + ix * size, z = this.z0 + iz * size; let lo = -80, hi = 5200;
    if (lv < 8) { const s = 256 >> lv, gx = mod(Math.floor((x + size / 2) / size), s), gz = mod(Math.floor((z + size / 2) / size), s); const p = this.pyr[lv]; if (Math.abs(this.x0 / size % 1) < 1e-6 && Math.abs(this.z0 / size % 1) < 1e-6) { lo = p[0][gz * s + gx] - 60 - size * .06; hi = p[1][gz * s + gx] + 60 + size * .06; } }
    this.box.min.set(x, lo, z); this.box.max.set(x + size, hi, z + size); if (!this.fr.intersectsBox(this.box)) return;
    if (lv > 0 && this.box.distanceToPoint(c) < this.r0 * (1 << (lv - 1)) * .96) { for (let k = 0; k < 4; k++) this.node(ix * 2 + (k & 1), iz * 2 + (k >> 1), lv - 1, c); return; }
    if (this.n < 1400) this.inst.array.set([x, z, size, lv], this.n++ * 4);
  }
}

// Water: heightfield-traced mountain reflections, depth colour, sun glitter and shore foam
export function makeWater() {
  const p = [0, 0], ix = [], R = 72, rings = 44; for (let i = 1; i <= rings; i++) { const r = 12 * Math.pow(1.225, i); for (let k = 0; k < R; k++) p.push(Math.cos(k / R * 6.28318) * r, Math.sin(k / R * 6.28318) * r); }
  for (let k = 0; k < R; k++) ix.push(0, 1 + (k + 1) % R, 1 + k); for (let i = 0; i < rings - 1; i++) for (let k = 0; k < R; k++) { const a = 1 + i * R + k, b = 1 + i * R + (k + 1) % R; ix.push(a, b, a + R, b, b + R, a + R); }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(new Float32Array(p), 2)); g.setIndex(ix); g.boundingSphere = new T.Sphere(new T.Vector3(), 1e9);
  const m = mat(`in vec2 position; out vec3 vP; void main(){ vP=vec3(position.x+cameraPosition.x,0.,position.y+cameraPosition.z); gl_Position=projectionMatrix*viewMatrix*vec4(vP,1.); }`,
    LANDCOL + /* glsl */`in vec3 vP; uniform sampler2D uWaterN; uniform float uFoam,uReflSteps,uCityRefl; uniform vec4 uWave; uniform vec4 uJet;
CITYFN
vec2 wn(vec2 p){ return texture(uWaterN,p).xy*2.-1.; }
void main(){ float bed=heightAt(vP.xz); if(bed>1.5) discard; vec3 V=cameraPosition-vP; float D=length(V); V/=D; float dep=max(-bed,0.); vec2 q=vP.xz; float t=uTime;
  vec2 dir=normalize(vec2(.8,.6)); float f1=1./(1.+D/500.), f2=1./(1.+D/2600.);
  vec2 w=wn(q/11.+dir*t*.10)*f1*.9+wn(q/29.-dir.yx*t*.07+.3)*.9*mix(f1,1.,.35)+wn(q/97.+vec2(-dir.y,dir.x)*t*.05)*.85*mix(f2,1.,.5)+wn(q/410.+dir*t*.018)*.6;
  float gust=.55+.75*sat(.5+gn(q/700.+t*.01)*1.1); float calm=mix(.35,1.,smoothstep(.5,14.,dep)); w*=uWave.x*gust*calm;
#ifdef RAIN
  { vec2 rp=q/1.7; vec2 ip=floor(rp); float ph=fract(t*1.7+hash12(ivec2(ip))); vec2 c=rp-ip-.5; float r=length(c); w+=c/max(r,.05)*sin((r-ph*.5)*40.)*smoothstep(.09,0.,abs(r-ph*.5))*(1.-ph)*.35*exp(-D/140.); }
#endif
  // spray wake pushed up when the jet skims the surface
  vec2 jq=q-uJet.xy; float wake=uJet.w*exp(-dot(jq,jq)/900.); w+=wn(q/7.-t*.6)*wake*2.2;
  vec3 n=normalize(vec3(w.x,1.,w.y)); float nv=max(dot(n,V),.02); if(dot(n,V)<.02) n=normalize(n+V*.1); float F=.02+.98*pow(1.-nv,5.); F*=mix(1.,.72,sat(D/9000.));
  vec3 R=reflect(-V,n); R.y=max(R.y,.012); R=normalize(R);
  vec3 refl=sky(R,1.5); { vec2 cp=q+R.xz/max(R.y,.06)*(uCloud.x+300.); float cc=smoothstep(1.-uCloud.z,1.35-uCloud.z,texture(uWeather,(cp+uWind)/27306.667).r)*smoothstep(.03,.2,R.y); refl=mix(refl,(ambient(vec3(0.,1.,0.))*.75+uSunCol*.05)*1.2,cc*.75*uCloud.w); }
  float hitS=0.; if(uReflSteps>0.){ float st=9.+D*.012, k=st*(.8+.35*ign(gl_FragCoord.xy)); int nS=int(uReflSteps); float prev=0.; for(int i=0;i<nS;i++){ vec3 x=vP+R*k; if(x.y>3400.||k>14000.) break; float h=heightAt(x.xz);
#ifdef CITY
 float ch=cityTop(x.xz); bool cb=ch>h; h=max(h,ch);
#endif
 if(h>x.y&&h>.5){ float a=prev,b=k; for(int j=0;j<3;j++){ float m=(a+b)*.5; vec3 y=vP+R*m; float hh=heightAt(y.xz);
#ifdef CITY
 hh=max(hh,cityTop(y.xz));
#endif
 if(hh>y.y) b=m; else a=m; } x=vP+R*b; vec4 L=landLod(x.xz,2.); vec3 ln; ln.xz=L.xy*2.-1.; ln.y=sqrt(max(1.-dot(ln.xz,ln.xz),.02)); vec3 lc=landCheap(x.xz,x.y,L,ln); float s=sunTerrain(x)*sunCloud(x); vec3 c=lc*(uSunCol*sat(dot(ln,uSun))*s/PI+ambient(ln)*L.b*.8);
#ifdef CITY
 if(cb){ vec2 id=floor(x.xz/20.); c=cityWin(vec2(x.x+x.z,x.y),x.y,hash12(ivec2(id/3.)),.3+k*.0006)*.75+vec3(.012,.014,.02); }
#endif
 refl=mix(applyAir(c,vP,x),refl,smoothstep(9000.,14000.,b)); hitS=1.; break; } prev=k; k*=1.33; k+=st; } }
  float s=sunTerrain(vP)*sunCloud(vP); vec3 ab=exp(-dep*vec3(.34,.105,.085)*uWave.y); vec3 body=mix(uDeep,uShallow,ab); vec3 scat=body*(ambient(vec3(0.,1.,0.))*.9+uSunCol*uSun.y*s*.30); scat*=1.+.35*dot(w,vec2(.7,.7));
  float ro=mix(.10,.24,sat(D/7000.))*uWave.z; vec3 h=normalize(uSun+V); float a=ro*ro; float spec=min(D_ggx(sat(dot(n,h)),a),900.)*V_smith(sat(dot(n,uSun)),nv,a)*(.02+.98*pow(1.-sat(dot(V,h)),5.)); vec3 sun=uSunCol*min(spec*sat(dot(n,uSun)),7.)*s;
  vec3 c=mix(scat,refl,F)+sun; 
  float lace=texture(uWaterN,q/17.+t*.02).b*.6+texture(uWaterN,q/6.3-t*.03).b*.5; float edge=smoothstep(3.4,.1,dep+.7*sin(t*.8+gn(q/40.)*5.)); float foam=edge*smoothstep(.42,.72,lace+edge*.32)*uFoam; float caps=smoothstep(.66,.86,lace*gust)*smoothstep(.55,1.1,uWave.x)*smoothstep(8.,30.,dep)*uFoam*.75; foam=max(foam,caps); foam=max(foam,wake*smoothstep(.35,.7,lace)*.9);
  c=mix(c,vec3(.82,.87,.9)*(uSunCol*sat(uSun.y+.1)*s/PI+ambient(vec3(0.,1.,0.))),foam*.85);
  float al=max(max(1.-min(min(ab.r,ab.g),ab.b),F),foam); al=max(al,smoothstep(.0,1.6,dep)*.6); o_=vec4(c,sat(al)); }
`.replace('CITYFN', `
#ifdef CITY
uniform sampler2D uCityH;
${WINDOWS}
float cityTop(vec2 p){ ivec2 i=ivec2(floor(p/20.)); return texelFetch(uCityH,i&1023,0).r; }
#endif
`), { uCityH: G.uCityH, uWaterN: G.uWaterN, uFoam: G.uFoam, uReflSteps: { value: 22 }, uWave: { value: new T.Vector4(.32, 1, 1, 0) }, uJet: { value: new T.Vector4() } },
    { transparent: true, blending: T.CustomBlending, blendSrc: T.SrcAlphaFactor, blendDst: T.OneMinusSrcAlphaFactor, blendSrcAlpha: T.ZeroFactor, blendDstAlpha: T.OneFactor, depthWrite: true, defines: {}, side: T.DoubleSide });
  const mesh = new T.Mesh(g, m); mesh.frustumCulled = false; mesh.renderOrder = 5; return mesh;
}
