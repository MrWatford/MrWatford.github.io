import { ALPINE, BORE_TUNNEL, GLACIER_VIADUCT } from './alpine-route.mjs';
import { mix, smooth } from './track.mjs';

const edge=ALPINE.width*.5;
const band=(s,a,b,fade)=>smooth((s-a)/fade)*(1-smooth((s-b+fade)/fade));

export function ravine(s) {
  const [a,b]=GLACIER_VIADUCT;
  return band(s,a-18,b+17,55);
}

export function alpineLand(s,u,row=ALPINE.course(s)) {
  const distance=Math.abs(u), d=distance-edge, side=Math.sign(u);
  // Follow the road shoulders exactly. Beyond the cut, the slope fans out into the valley.
  const nearby=Math.min(distance,18)*side;
  const x=row.x+Math.cos(row.yaw)*nearby+u-nearby;
  const z=row.z+Math.sin(row.yaw)*nearby;
  const shoulder=ALPINE.height(s,side*edge)-.10;
  const layers=Math.sin(s*.038+distance*.31)*.25+Math.cos(s*.091-distance*.14)*.16;
  const drift=smooth(d/1.35)*(1-smooth((d-2.5)/8))*(.84+layers);
  const gully=ravine(s), extended=smooth((d-3)/23);
  const [entry,exit]=BORE_TUNNEL;
  const bore=band(s,entry-7,exit+8,17);
  const shelf=band(s,1340,2090,154), saddle=1-band(s,880,1322,160);
  let height;
  if(side<0){
    const drop=10+13*smooth((s-185)/290)+39*shelf+18*band(s,2470,3010,168);
    height=shoulder+drift-extended*drop+saddle*smooth((d-31)/84)*(7+9*Math.sin(s*.011+distance*.048));
    height+=bore*smooth((d-1)/13)*(32+11*Math.cos(s*.018));
  }else{
    const cliff=14+31*band(s,268,749,128)+38*shelf+25*bore;
    const rock=(.58+.42*Math.sin(s*.022+distance*.062)**2)*(7.5+7*Math.sin(s*.017+distance*.09));
    height=shoulder+drift+smooth((d-5)/32)*(cliff+rock)+smooth((d-35)/145)*(20+29*Math.sin(s*.007-distance*.023)**2);
    height-=smooth((d-130)/122)*24;
  }
  height+=extended*(1+smooth(d/24)*4.2)*Math.sin(s*.081+distance*.22)*Math.cos(s*.037-distance*.12);
  const floor=row.y-65-smooth(d/55)*15+(4+4*Math.cos(distance*.058))*Math.sin(s*.028);
  return [x,mix(height,floor,gully),z];
}
