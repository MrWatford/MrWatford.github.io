import { WIDTH } from './track.mjs';

// Loose objects on the course. Cones and water-filled barriers can be knocked over; a torn-off
// rear wing becomes a loose piece too. Positions use the same route coordinates as the cars:
// s is distance along the course and u is the sideways offset (negative is left).
// halfLength and halfWidth are the collision box. slow is the share of speed a car loses on impact,
// harm scales the impact speed used for damage, launch lifts the piece, and tipTo is its resting tilt.
export const PROP_KINDS = Object.freeze({
  cone:Object.freeze({halfLength:.27,halfWidth:.27,slow:.004,harm:0,launch:.12,tipTo:1.36,tipRate:5.5}),
  barrier:Object.freeze({halfLength:.98,halfWidth:.33,slow:.085,harm:.42,launch:.035,tipTo:.12,tipRate:.8}),
  spoiler:Object.freeze({halfLength:.2,halfWidth:1,slow:0,harm:0,launch:0,tipTo:0,tipRate:0}),
});
export const CAR_HALF_LENGTH = 2.2;
export const CAR_HALF_WIDTH = 1.015;

// Two roadworks closures on the shoulders. They sit outside the lines the cars use in normal
// racing, so running wide is what knocks them over.
const LAYOUT = [
  // Left shoulder, Freight District.
  ['cone',112,-8.0],['cone',118,-7.55],['cone',124,-7.1],['cone',130,-6.75],
  ['barrier',138,-7.55],['cone',146,-6.7],['barrier',154,-7.55],['cone',162,-6.7],
  ['cone',170,-7.1],['cone',176,-7.6],
  // Right shoulder, before Breakwater Crest.
  ['cone',250,8.0],['cone',257,7.5],['cone',264,7.0],['cone',271,6.55],
  ['barrier',280,7.45],['cone',289,6.4],['barrier',297,7.45],['cone',306,6.4],
  ['barrier',314,7.45],['cone',323,6.4],['cone',331,6.9],['cone',338,7.45],['cone',345,8.0],
];
export const PROP_LAYOUT = Object.freeze(LAYOUT.map(item=>Object.freeze(item)));

export const buildProps = (layout=PROP_LAYOUT) => layout.map(([kind,s,u],id)=>({
  id,kind,s,u,lift:0,vs:0,vu:0,vy:0,yaw:0,tip:0,spin:0,hit:false,rest:true,by:null,time:null,
}));

// Loose pieces fly, bounce and slide to rest on the fixed step.
export function stepProps(props, dt, width=WIDTH) {
  for(const p of props){
    if(p.rest)continue;
    const kind=PROP_KINDS[p.kind];
    p.s+=p.vs*dt;
    p.u+=p.vu*dt;
    p.vy-=11.1*dt;
    p.lift+=p.vy*dt;
    p.yaw+=p.spin*dt;
    p.tip=Math.min(kind.tipTo,p.tip+kind.tipRate*dt);
    const wall=width*.5+.75-kind.halfWidth;
    if(Math.abs(p.u)>wall){
      p.u=Math.sign(p.u)*wall;
      p.vu*=-.3;
    }
    if(p.lift<=0){
      p.lift=0;
      p.vy=p.vy<-1.4 ? -p.vy*.3 : 0;
      const grip=Math.exp(-dt*3.2);
      p.vs*=grip;
      p.vu*=grip;
      p.spin*=Math.exp(-dt*4.5);
      if(p.vy===0 && Math.hypot(p.vs,p.vu)<.08){
        p.rest=true;
        p.vs=p.vu=p.spin=0;
        p.tip=kind.tipTo;
      }
    }
  }
}
