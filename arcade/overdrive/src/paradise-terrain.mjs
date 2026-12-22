import { PARADISE, PARADISE_SHOALS } from './paradise-route.mjs';
import { mix, smooth } from './track.mjs';

export const OCEAN=-1.4;
export const CASCADES=Object.freeze([
  Object.freeze({s:1519,u:29,drop:26,width:9.3}),
  Object.freeze({s:1746,u:31,drop:19,width:5.6}),
]);

const lip=5, run=12.2;

const [bankIn,bankOut]=PARADISE_SHOALS;
export function channel(s) {
  return smooth((s-bankIn)/112)*(1-smooth((s-(bankOut-99))/99));
}

export function beachDistance(s) {
  return 43+10*Math.sin(s*.008)+8*Math.cos(s*.014)-11*smooth((s-1240)/220)*(1-smooth((s-1960)/200));
}

export function landPoint(s,u) {
  const row=PARADISE.course(s);
  const d=Math.abs(u), straight=smooth((d-24)/59);
  const localX=mix(Math.cos(row.yaw),1,straight)*u;
  const localZ=(1-straight)*Math.sin(row.yaw)*u;
  return [row.x+localX,landHeight(s,u,row.y-row.bank*u-d*.008),row.z+localZ];
}

export function landHeight(s,u,road=PARADISE.height(s,u)) {
  const d=Math.abs(u), bridge=channel(s), wheelEdge=PARADISE.width*.5;
  if(u<0){
    const shore=beachDistance(s), t=smooth((d-wheelEdge)/(shore-wheelEdge));
    const terrace=mix(road-.22,OCEAN,t);
    const dune=smooth((d-13)/12)*(1-smooth((d-(shore-10))/11));
    const under=smooth((d-shore+1.8)/33)*9.5;
    return mix(terrace+dune*(.41*Math.cos(s*.044-d*.16)+.28*Math.sin(s*.086+d*.20))-under,
      OCEAN-10.8,bridge);
  }
  const headland=smooth((s-1194)/225)*(1-smooth((s-1900)/261));
  const out=smooth((d-13)/32);
  const ridges=.58+.25*Math.sin(s*.012)+.17*Math.sin(s*.030+d*.083);
  let near=road-.32+out*(.51*Math.sin(s*.064+d*.23)+.34*Math.cos(s*.11-d*.17));
  const bluff=smooth((d-21-3*Math.cos(s*.018))/22);
  near+=headland*bluff*(22+19*ridges);
  for(const fall of CASCADES) {
    const distance=s-fall.s;
    if(distance < -56 || distance > 24)continue;
    const opening=(1-smooth((Math.abs(distance+14)-8)/31))*smooth((d-14)/5)
      *(1-smooth((d-fall.u-1)/9));
    const apron=fallBase(fall)-1.05+.18*Math.cos(distance*.36);
    near=mix(near,Math.min(near,apron),opening);
    const t=Math.sqrt(Math.max(0,Math.min(1,(fall.u+lip-d)/run)));
    const slot=(1-smooth((Math.abs(distance)-fall.width*.71)/10))
      *smooth((d-(fall.u-12))/3.8)*(1-smooth((d-(fall.u+lip))/8));
    const bed=fallBase(fall)+fall.drop*(1-t)-1.24;
    near=mix(near,bed,slot);
  }
  const hills=smooth((d-45)/129)*(18+38*Math.sin(s*.0053+d*.0084)**2)
    +smooth((d-144)/190)*(18+48*Math.cos(s*.0081-d*.009)**2);
  const island=smooth((d-84)/114);
  return mix(near+hills,OCEAN-10.2+island*(21+hills*.57),bridge);
}

export function fallBase(fall) {
  return PARADISE.height(fall.s,fall.u-run+lip)+1.16;
}

// Both sheets and the foam at their feet share these positions. The water stays off the race deck.
export function fallsPoint(fall,t,lane=0) {
  const spread=fall.width*mix(.85,1.27,t);
  const s=fall.s+lane*spread+Math.sin(t*3.14)*1.0;
  const u=fall.u+lip-run*t*t;
  const [x,,z]=landPoint(s,u);
  const y=fallBase(fall)+fall.drop*(1-t)+.13*Math.sin(t*6.28);
  return [x,y,z];
}
