// Geometry-only scenery. Clusters cost one draw call per material and never alter the drill route.
import * as T from '../../lib/three.module.min.js';

export function firParts({wood,pine,pinePale,snow,low=false,variant=0}) {
 const sides=low?7:10;
 const shape=(levels,seed)=>{
  const verts=[],idx=[];
  const wobble=(u)=> 1 + .16*Math.cos(u*3+seed)+.08*Math.sin(u*5+seed);
  levels.forEach(([rad,y,skirt])=>{
    for(let k=0;k<sides;k++){
      const a=k*Math.PI*2/sides, r=rad*wobble(a);
      verts.push(Math.cos(a)*r+.05*y*Math.sin(seed),y+skirt*Math.sin(a*3+seed),Math.sin(a)*r);
    }
  });
  for(let j=0;j<levels.length-1;j++)for(let k=0;k<sides;k++){
    const a=j*sides+k,b=j*sides+(k+1)%sides,c=a+sides,d=b+sides;
    idx.push(a,c,b,c,d,b);
  }
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(verts,3));g.setIndex(idx);g.computeVertexNormals();return g;
 };
 const trunk=new T.CylinderGeometry(.14,.25,2.4,5);trunk.translate(0,1.2,0);
 const parts=[{geo:trunk,mat:wood,cast:true}], rise=1+variant*.045;
 for(let layer=0;layer<3;layer++){
    const y=(1.38+layer*.84)*rise, r=(1.52-layer*.38)*(1+variant*.045), t=(2.04-layer*.16)*rise, seed=layer*1.77+variant*.9;
    // One shared rim keeps the snow and dark needles flush instead of intersecting.
    const rim=[r*(layer===2?.65:.73),y+.45,.10];
    parts.push({geo:shape([[.39*r,y-.09,0],[r,y,.11],[.84*r,y+.25,.11],rim],seed),mat:layer===1?pinePale:pine,cast:true});
    parts.push({geo:shape([rim,[r*.42,y+t*.61,.065],[r*.19,y+t*.83,.025],[.006,y+t,0]],seed),mat:snow,cast:true});
 }
 return parts;
}

export function hutFurniture({box,mesh,y,material:mat}) {
 const {wood,boards,roof,warm,aqua,snow,iceRock,powder}=mat;
 // Shelf behind the exterior wall, side benches, and a ranger desk off the marked floor.
 for(const x of [-3.35,3.35]){
    box(.74,.14,4.3,boards,x,y+.68,27.53);
    for(const z of [25.88,29.21])box(.4,.52,.20,wood,x,y+.32,z);
 }
 for(const x of [-2.8,2.78]){
    box(.66,.99,.66,roof,x,y+.62,30.6);
    box(.72,.11,.73,iceRock,x,y+1.16,30.6);
    box(.052,.09,.026,wood,x,y+.96,30.236);
 }
 box(2.55,.14,.89,boards,0,y+1.05,30.76);
 for(const x of [-1.06,1.06])box(.18,.94,.17,wood,x,y+.55,30.99);
 box(.63,.045,.43,powder,-.48,y+1.15,30.66).rotation.y=.16;
 box(.33,.21,.34,roof,.70,y+1.24,30.73);
 box(.20,.075,.015,aqua,.70,y+1.275,30.55);
 box(.028,.37,.028,iceRock,.81,y+1.39,30.79).rotation.z=-.12;
 // Inside timber framing and snow-topped window trim give the hut useful depth from the trail.
 for(const x of [-3.03,3.03]){
    box(2.25,.12,.20,wood,x,y+1.13,22.97);
    box(2.29,.065,.21,snow,x,y+1.225,22.96);
    for(const dx of [-1.12,1.12])box(.16,1.25,.14,wood,x+dx,y+1.73,22.97);
    box(2.31,.19,.17,wood,x,y+2.37,22.98);
    box(.13,.21,.12,wood,x,y+2.85,23.02);
    mesh(new T.SphereGeometry(.12,8,5),warm,x,y+2.65,22.99);
 }
 box(.95,1.53,.94,iceRock,2.90,y+4.05,29.88);
 box(1.13,.22,1.13,snow,2.90,y+4.90,29.88);
 box(.81,.045,.81,wood,2.90,y+5.037,29.88);
}
