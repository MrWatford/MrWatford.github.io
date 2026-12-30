// The shape of each world. land(p) returns height in metres; water level is always 0.
// pathD(p) = metres to the nearest authored shoreline / canyon edge (negative inside the water or canyon).
import { NOISE } from './glsl.js';

export const LAND_HEAD = NOISE + /* glsl */`
uniform sampler2D uPath; uniform vec2 uBase; uniform vec4 uFlat; uniform vec4 uFlat2; uniform int uEndless; uniform vec4 uMeander;
// smooth (cubic) reading of the shoreline map: straight-line blending left a crease at every map square
float _cub(sampler2D t,vec2 uv){ ivec2 m=textureSize(t,0)-1; vec2 q=uv*vec2(m+1)-.5, fi=floor(q), f=q-fi; ivec2 i=ivec2(fi); vec2 f2=f*f,f3=f2*f; vec2 w[4]; w[0]=(1.-3.*f+3.*f2-f3)/6.; w[1]=(4.-6.*f2+3.*f3)/6.; w[2]=(1.+3.*f+3.*f2-3.*f3)/6.; w[3]=f3/6.; float s=0.; for(int y=0;y<4;y++)for(int x=0;x<4;x++) s+=w[x].x*w[y].y*texelFetch(t,clamp(i+ivec2(x-1,y-1),ivec2(0),m),0).r; return s; }
float meander(float z){ return 900.*sin(z/3100.+uMeander.x)+520.*sin(z/1370.+uMeander.y)+210.*sin(z/640.+uMeander.z); }
float pathD(vec2 p){ if(uEndless==1){ float z=p.y+uBase.y; float dz=(meander(z+40.)-meander(z-40.))/80.; float w=uMeander.w*(1.+.35*sin(z/2100.+uMeander.y*2.)); return abs(p.x+uBase.x-meander(z))/sqrt(1.+dz*dz)-w; }
  return _cub(uPath,(p+uBase)/40960.+.5); }
// ridged mountains with an erosion-like carving pass: gullies always run downhill
float ridged(vec2 p,int oct,float sharp){ float a=.5,s=0.,prev=1.; for(int i=0;i<oct;i++){ float n=pow(max(1.-abs(gn(p)),0.),sharp); s+=n*a*prev; prev=mix(1.,n,.75); p=mat2(1.6,1.2,-1.2,1.6)*p+7.3; a*=.5; } return s; }
vec2 warp(vec2 p,float s,float a){ return p+a*vec2(gn(p/s+3.1),gn(p/s+17.7)); }
vec3 gully(vec2 p,vec2 dir){ vec2 fi=floor(p),f=p-fi; ivec2 ip=ivec2(fi); vec3 v=vec3(0.); float wt=0.; for(int j=-1;j<=1;j++)for(int i=-1;i<=1;i++){ vec2 o=vec2(i,j)+hash22(ip+ivec2(i,j))-f; float w=exp(-dot(o,o)*2.4); float ph=dot(o,dir)*6.2831853; v+=vec3(cos(ph),sin(ph)*dir)*w; wt+=w; } return v/wt; }
float carve(vec2 p,vec2 grad,float scale,int oct){ float a=1.,h=0.; vec2 d=vec2(-grad.y,grad.x), acc=vec2(0.); float f=1./scale; for(int i=0;i<oct;i++){ vec2 dd=d+vec2(-acc.y,acc.x)*.55; float m=length(dd); dd*=min(1.,1.5/max(m,1e-4)); vec3 g=gully(p*f+float(i)*5.1,dd); h+=g.x*a; acc+=g.yz*a; a*=.52; f*=1.95; } return h; }
float terrace(float h,float step_,float hard){ float k=h/step_, i=floor(k), f=k-i; return (i+mix(f,smoothstep(.5-hard,.5+hard,f),.86))*step_; }
float flatten(vec2 p,float h,vec4 f){ if(f.w<-100.) return h; float c=cos(f.w),s=sin(f.w); vec2 q=p+uBase-f.xy; q=vec2(q.x*c-q.y*s,q.x*s+q.y*c); vec2 d=abs(q)-vec2(130.,1900.); float e=length(max(d,0.)); return mix(f.z,h,smoothstep(0.,900.,e)); }
`;

const alpine = (o) => /* glsl */`
float form(vec2 q,float d,float cliff){ vec2 w=warp(q,2600.,620.); float m=ridged(w/${o.wave}.,6,${o.sharp}); float v=smoothstep(-100.,${o.valley}.,d);
  float top=m*m*${o.peak}.*mix(.05,1.,v)*smoothstep(-6.,mix(210.,95.,cliff),d); top=top>1500.?1500.+1900.*(1.-exp(-(top-1500.)/1900.)):top; float wallH=${o.wall}.*(.65+.7*(gn(q/1500.+9.)*.5+.5)); float wall=wallH*smoothstep(8.,mix(900.,250.,cliff),d); wall=mix(wall,terrace(wall+gn(q/230.)*46.,96.,.40)-gn(q/230.)*46.,cliff*.8*smoothstep(10.,90.,d));
  return wall+top+max(d,0.)*.05; }
float land(vec2 p){ vec2 q=p+uBase; float d0=pathD(p); float d=d0+gn(q/420.)*70.*smoothstep(-260.,200.,d0)+(.32-abs(gn(q/175.+3.)))*74.*smoothstep(-60.,60.,d0)+(.3-abs(gn(q/83.)))*34.*smoothstep(0.,70.,d0)+gn(q/44.)*5.;
  float cliff=smoothstep(-.18,.3,gn(q/1700.+4.)+.12); float h=form(q,d,cliff);
  float e=30.; vec2 g=vec2(form(q+vec2(e,0.),d+(pathD(p+vec2(e,0.))-d0),cliff)-h,form(q+vec2(0.,e),d+(pathD(p+vec2(0.,e))-d0),cliff)-h)/e;
  float k=smoothstep(10.,260.,d); float sl=length(g); vec2 gd=g/max(sl,.001)*min(sl*1.4,1.25);
  h+=carve(q,gd,520.,5)*(${o.carve}.*k)*smoothstep(.05,.7,sl)*(.5+.5*smoothstep(0.,1500.,h));
  float led=smoothstep(.55,1.3,sl)*k; h=mix(h,terrace(h+gn(q/160.)*30.,88.,.40),led*.45*cliff);
  h+=(fbm(q/210.,5)*34.+abs(gn(q/75.))*12.)*k*(.45+sl*.6)+gn(q/28.)*3.*k+(.3-abs(gn(q/43.+7.)))*15.*k*smoothstep(.5,1.4,sl);
  h=d<0.?-3.+max(d,-260.)*.22-gn(q/90.)*2.:h+min(d*.16,4.)-3.+smoothstep(0.,20.,d)*3.;
  h=flatten(p,h,uFlat); return h; }
float forest(vec2 q,float h,float ny){ float f=smoothstep(.56,.74,ny)*smoothstep(3.,16.,h)*(1.-smoothstep(${o.tree}.-260.,${o.tree}.+160.,h+gn(q/420.)*220.)); return f*smoothstep(-.42,.12,gn(q/380.+31.)+.4*gn(q/110.)+.12); }
`;

export const LANDS = {
  alpine: alpine({ wave: 6200, sharp: '1.75', valley: 4200, peak: 5000, wall: 420, carve: 105, tree: 1250 }),
  storm: alpine({ wave: 4700, sharp: '2.2', valley: 3000, peak: 3900, wall: 520, carve: 120, tree: 620 }),
  arctic: /* glsl */`
float form(vec2 q,float d){ vec2 w=warp(q,3000.,700.); float m=ridged(w/7200.,6,2.); float v=smoothstep(200.,4200.,d); float shelf=${46}.*smoothstep(0.,26.,d)+90.*smoothstep(300.,1600.,d); float horn=pow(ridged(warp(q+900.,1700.,300.)/3900.,5,2.6),2.)*1900.*smoothstep(700.,2600.,d); return shelf+m*m*2300.*v+horn; }
float land(vec2 p){ vec2 q=p+uBase; float d0=pathD(p); float d=d0+gn(q/520.)*90.*smoothstep(-300.,200.,d0)+abs(gn(q/120.))*36.+gn(q/38.)*7.; float h=form(q,d); float e=30.;
  vec2 g=vec2(form(q+vec2(e,0.),d+pathD(p+vec2(e,0.))-d0)-h,form(q+vec2(0.,e),d+pathD(p+vec2(0.,e))-d0)-h)/e; float sl=length(g); vec2 gd=g/max(sl,.001)*min(sl*1.6,1.2); float k=smoothstep(200.,900.,d);
  h+=carve(q,gd,640.,5)*85.*k*smoothstep(.08,.7,sl); h+=(fbm(q/260.,5)*26.)*smoothstep(20.,200.,d)*(.3+sl);
  float crev=abs(gn(vec2(q.x*.7+q.y*.7,q.y*.25-q.x*.25)/46.+gn(q/300.)*2.)); h-=(1.-smoothstep(0.,.13,crev))*9.*smoothstep(20.,120.,d)*(1.-smoothstep(300.,1300.,d))*step(.0,gn(q/900.));
  if(d<0.){ vec3 v=vorp((q+gn(q/90.)*14.)/150.,4096); float keep=step(v.z,.42)*smoothstep(-20.,-60.,d); float edge=v.y-v.x; h=-26.+keep*smoothstep(.03,.12,edge)*(27.5+v.z*9.); vec3 b=vorp(q/950.,4096); float berg=step(b.z,.17)*smoothstep(-120.,-260.,d); h=max(h,berg*(150.*(1.-smoothstep(.05,.2,b.x+gn(q/60.)*.035))*(.6+.5*(gn(q/45.)*.5+.5))-24.)); }
  return flatten(p,h,uFlat); }
float forest(vec2 q,float h,float ny){ return 0.; }`,
  desert: /* glsl */`
float strata(vec2 q,float h){ float w=gn(q/900.)*16.; h+=w; float a=terrace(h,118.,.13), b=terrace(h,43.,.2); return mix(a,b,.36)-w; }
float land(vec2 p){ vec2 q=p+uBase; float d0=pathD(p); float d=d0+gn(q/330.)*78.+gn(q/110.)*30.+abs(gn(q/52.))*16.; vec2 w=warp(q,1500.,420.);
  float side=abs(gn(w/1500.+2.)); float slot=smoothstep(.0,.11,side-.02); float pl=430.+gn(q/5200.)*170.+gn(q/1700.)*60.; float butte=smoothstep(.12,.34,gn(w/2300.+8.))*(300.+190.*gn(q/900.));
  float wash=smoothstep(.62,.9,gn(q/6000.+40.)+.45); float rise=smoothstep(0.,520.,d); float raw=(pl*mix(mix(.22,1.,slot),.2,wash)+butte)*rise+smoothstep(0.,60.,d)*34.;
  float h=strata(q,raw)*smoothstep(-10.,40.,d)+9.; h+=(fbm(q/140.,5)*15.+abs(gn(q/40.))*7.)*smoothstep(0.,80.,d);
  float far=smoothstep(9000.,20000.,length(q)); h+=far*pow(ridged(warp(q,4000.,900.)/9000.,6,1.7),2.)*2200.*float(1-uEndless);
  float dune=(1.-abs(gn(vec2(q.x+q.y*.4,q.y*.45)/210.+gn(q/600.))))*13.; h+=dune*max(wash,1.-smoothstep(0.,60.,d))*smoothstep(-300.,-60.,d)*step(-900.,d);
  float riv=smoothstep(-70.,-125.,d0+gn(q/260.)*46.+gn(q/70.)*12.); h=mix(h,-3.5,riv); return flatten(p,h,uFlat); }
float forest(vec2 q,float h,float ny){ return smoothstep(.86,.95,ny)*smoothstep(2.,7.,h)*(.10+.5*smoothstep(26.,9.,h))*smoothstep(-.3,.3,gn(q/240.)); }`,
  tropical: /* glsl */`
float form(vec2 q,float i,float c){ vec2 w=warp(q,1300.,360.); float m=ridged(w/2600.,6,1.5); float hill=smoothstep(60.,1500.,i); return m*m*1550.*hill+mix(i*.055,(130.+150.*(gn(q/620.)*.5+.5))*smoothstep(0.,95.,i),c)+m*120.*smoothstep(40.,500.,i); }
float land(vec2 p){ vec2 q=p+uBase; float d0=pathD(p); if(uEndless==1) d0=-min(d0-60.,gn(q/2300.+uMeander.x)*1500.-150.); float i=-d0+gn(q/560.)*150.+gn(q/170.)*42.+gn(q/52.)*9.; float c=smoothstep(.02,.26,gn(q/1450.+12.));
  float h; if(i<0.){ float reef=smoothstep(.1,.5,gn(q/210.)+.5*gn(q/70.)); h=mix(i*.022,i*.35,c*.8)-1.; h=max(h-smoothstep(-650.,-1500.,i)*60.,-90.)+reef*smoothstep(-40.,-160.,i)*smoothstep(-700.,-400.,i)*4.; h=min(h,-.25); float st=vorp(q/420.,4096).x; float pr=smoothstep(.16,.05,st+(abs(gn(q/62.))-.3)*.075+gn(q/27.)*.022)*step(.35,gn(q/2400.+5.)+.3)*smoothstep(-90.,-200.,i)*smoothstep(-1500.,-1000.,i); h=max(h,mix(-30.,60.+90.*hash12(ivec2(floor(q/420.))),pr)); return h; }
  h=form(q,i,c); float e=26.; vec2 g=uEndless==1?vec2(form(q+vec2(e,0.),i,c)-h,form(q+vec2(0.,e),i,c)-h)/e:vec2(form(q+vec2(e,0.),i-(pathD(p+vec2(e,0.))-d0),c)-h,form(q+vec2(0.,e),i-(pathD(p+vec2(0.,e))-d0),c)-h)/e; float sl=length(g); vec2 gd=g/max(sl,.001)*min(sl*1.4,1.2); float k=smoothstep(40.,260.,i);
  h+=carve(q,gd,330.,5)*62.*k*smoothstep(.08,.6,sl); h+=(fbm(q/150.,5)*20.+abs(gn(q/50.))*9.)*k*(.3+sl*.5); h=max(h,min(i*.05,1.2)); return flatten(p,h,uFlat); }
float forest(vec2 q,float h,float ny){ return smoothstep(.47,.66,ny)*smoothstep(3.2,7.,h)*smoothstep(-.62,-.2,gn(q/200.)); }`,
  metro: /* glsl */`
float land(vec2 p){ vec2 q=p+uBase; float d0=pathD(p); float d=d0+gn(q/900.)*18.; float r=length(q*vec2(1.,.8)); float hills=uEndless==1?smoothstep(3200.,7500.,abs(q.x-meander(q.y))):smoothstep(5600.,10500.,r); vec2 w=warp(q,2200.,500.);
  float m=ridged(w/4300.,6,1.7); float h=d<0.?-14.:7.+smoothstep(0.,3.,d)*0.; h+=hills*smoothstep(0.,700.,d)*(m*m*1500.+fbm(q/240.,5)*26.); return flatten(p,h,uFlat); }
float forest(vec2 q,float h,float ny){ return smoothstep(20.,50.,h)*smoothstep(.6,.8,ny)*smoothstep(-.35,.1,gn(q/300.)); }`,
};
