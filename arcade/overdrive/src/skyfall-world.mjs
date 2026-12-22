import * as T from '../lib/three.module.min.js';
import { mergeMeshes, metal, seeded, sheet } from './geometry.mjs';
import { grit, routeBoard } from './materials.mjs';
import { SKYFALL as track } from './skyfall-route.mjs';
import { lighting } from './sky.mjs';
import { barrierOffset } from './stunt-hazards.mjs';
import { paintedLine, stripedAsphalt } from './surfaces.mjs';
import { mix } from './track.mjs';

export const skyfallLighting={
  daylight:{...lighting.daylight,sun:[-.57,.44,-.69],fog:0xa3bfd3,haze:.00062,exposure:1.02},
  sunset:{...lighting.sunset,sun:[-.66,.185,-.73],fog:0xaeb8c9,haze:.00066,exposure:1.05},
};

const cloudVertex=`
varying vec3 cloudPoint;
void main() {
  vec4 world=modelMatrix*vec4(position,1.);
  cloudPoint=world.xyz;
  gl_Position=projectionMatrix*viewMatrix*world;
}`;
const cloudFragment=`
uniform float clock, warm;
varying vec3 cloudPoint;
float hash(vec2 p) {
  return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);
}
float noise(vec2 p) {
  vec2 i=floor(p), f=fract(p);
  f=f*f*(3.-2.*f);
  return mix(mix(hash(i),hash(i+vec2(1.,0.)),f.x),
    mix(hash(i+vec2(0.,1.)),hash(i+1.),f.x),f.y);
}
float billow(vec2 p) {
  return noise(p)*.54+noise(p*2.13+12.)*.26+noise(p*4.49-6.)*.13+noise(p*9.17)*.07;
}
void main() {
  vec2 p=cloudPoint.xz*.006+vec2(.007,-.003)*clock;
  float body=billow(p+vec2(noise(p*.39))*.8);
  float lit=body-billow(p+vec2(.13,-.08));
  float haze=1.-exp(-distance(cameraPosition,cloudPoint)*.00067);
  vec3 sea=mix(vec3(.19,.37,.54),vec3(.29,.31,.44),warm);
  vec3 shade=mix(vec3(.46,.59,.73),vec3(.57,.46,.48),warm);
  vec3 shine=mix(vec3(1.34,1.54,1.67),vec3(1.68,1.19,.87),warm);
  vec3 cloud=mix(shade,shine,smoothstep(-.105,.13,lit)*.73+body*.23);
  vec3 color=mix(sea,cloud,smoothstep(.27,.63,body));
  color=mix(color,mix(vec3(.48,.66,.78),vec3(.53,.46,.46),warm),haze);
  gl_FragColor=vec4(color,1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`;

function cloudSea(scene) {
  const uniforms={clock:{value:0},warm:{value:0}};
  const cloud=new T.Mesh(new T.PlaneGeometry(11400,11400),new T.ShaderMaterial({
    uniforms,vertexShader:cloudVertex,fragmentShader:cloudFragment,
  }));
  cloud.rotation.x=-Math.PI/2;
  cloud.position.set(0,339,-730);
  scene.add(cloud);
  return uniforms;
}

export function makeSkyfall(scene) {
  const clouds=cloudSea(scene);
  const {course,worldPoint,width,finish,gates,gaps}=track, edge=width*.5;
  const chassis=metal(0x313d4a,.58,.57), galv=metal(0x9faaa9,.5,.62);
  const copper=metal(0xa94529,.54,.46), housing=metal(0xc78237,.54,.48);
  const concrete=metal(0x7f8b91,.9,.07), dark=metal(0x252e37,.59,.41);
  const yellow=paintedLine(0xffc361), enamel=paintedLine(0xe0e8e8);
  const beacon=new T.MeshStandardMaterial({color:0xb7eded,emissive:0x66d5dd,emissiveIntensity:2.1});
  const amber=new T.MeshStandardMaterial({color:0xffbd62,emissive:0xff7222,emissiveIntensity:1.9});
  const road=stripedAsphalt(width,-54,finish+61,[0,...gates,finish],.18);
  const unitBox=new T.BoxGeometry(1,1,1);
  const up=new T.Vector3(0,1,0);
  let batch=[];
  function box(mat,point,w,h,d,yaw=0) {
    const obj=new T.Mesh(unitBox,mat);
    obj.position.fromArray(point);
    obj.scale.set(w,h,d);
    obj.rotation.y=yaw;
    obj.castShadow=obj.receiveShadow=true;
    batch.push(obj);
    return obj;
  }
  function beam(mat,a,b,w,d=w) {
    const A=new T.Vector3(...a), B=new T.Vector3(...b), mid=A.clone().lerp(B,.5);
    const m=box(mat,mid.toArray(),w,A.distanceTo(B),d);
    m.quaternion.setFromUnitVectors(up,B.sub(A).normalize());
    return m;
  }
  function byRoad(mat,s,u,lift,w,h,d) {
    return box(mat,worldPoint(s,u,lift),w,h,d,-course(s).yaw);
  }
  function flush(group=scene) {
    group.add(...mergeMeshes(batch));
    batch=[];
  }
  function ribbon(mat,from,to,u0,u1,lo,hi=lo,columns=1) {
    const mesh=new T.Mesh(sheet(Math.ceil((to-from)/1.95),columns,(a,b)=>
      worldPoint(mix(from,to,a),mix(u0,u1,b),mix(lo,hi,b))),mat);
    if(mat===road){
      const uv=mesh.geometry.attributes.uv;
      for(let i=0;i<uv.count;i++)uv.setY(i,(mix(from,to,uv.getY(i))+54)/(finish+115));
    }
    mesh.receiveShadow=true;
    if(mat!==road)mesh.castShadow=true;
    scene.add(mesh);
  }

  concrete.side=T.DoubleSide;
  const ranges=[[-54,gaps[0].lip],[gaps[0].landing,gaps[1].lip],[gaps[1].landing,finish+61]];
  for(const [begin,end] of ranges){
    ribbon(road,begin,end,-edge,edge,0,0,12);
    ribbon(concrete,begin,end,edge,-edge,-1.18);
    for(const side of [-1,1])ribbon(concrete,begin,end,side*edge,side*edge,0,-1.18);
    for(let start=begin;start<end;start+=85){
      const stop=Math.min(start+85,end);
      for(const side of [-1,1]){
        const u=side*(edge-.18);
        for(let s=start;s<stop;s+=4.25){
          const next=Math.min(s+4.25,stop);
          // Each beam ends at the lip. There are no rails or cables across a drivable gap.
          beam(s<begin+20 || s>end-26?copper:galv,worldPoint(s,u,.82),worldPoint(next,u,.82),.19,.24);
          beam(chassis,worldPoint(s,u,.32),worldPoint(next,u,.32),.13,.16);
          byRoad(dark,s,u,.38,.15,.90,.23);
          if(Math.round((s-start)/4.25)%2===0)
            byRoad(s>end-29?amber:beacon,s,u,.89,.21,.065,.45);
        }
        for(let s=start;s<stop;s+=8.5){
          const a=worldPoint(s,u,-1.1), b=worldPoint(Math.min(s+8.5,stop),u,-1.1);
          const low=worldPoint(Math.min(s+4.25,stop),u*.88,-4.0);
          beam(chassis,a,low,.35);beam(chassis,low,b,.35);
          beam(copper,a,b,.40,.39);
        }
        for(let s=start;s<stop-5;s+=17)
          beam(chassis,worldPoint(s,-u,-1.04),worldPoint(s+3.5,u,-3.9),.31);
      }
      flush();
    }
  }

  function portal(s,title,note,marker) {
    const lane=edge+1.15;
    for(const side of [-1,1]){
      const u=lane*side;
      byRoad(concrete,s,u,-.41,2.7,2.15,4.8);
      byRoad(chassis,s,u,3.3,.58,7.2,.77);
      byRoad(copper,s,u,4.55,.22,4.4,.91);
      beam(galv,worldPoint(s,u,2.45),worldPoint(s,u-side*3,6.4),.18);
      byRoad(marker,s,u-side*.36,5.3,.22,1.9,.39);
    }
    beam(chassis,worldPoint(s,-lane,6.43),worldPoint(s,lane,6.43),.64,.72);
    beam(galv,worldPoint(s,-lane,7.1),worldPoint(s,lane,7.1),.19,.25);
    for(let u=-lane;u<lane;u+=1.5)
      beam(copper,worldPoint(s,u,6.47),worldPoint(s,Math.min(lane,u+1.5),7.10),.10);
    const sign=new T.Mesh(new T.PlaneGeometry(8.5,2.24),new T.MeshStandardMaterial({
      map:routeBoard(title,note,'',marker===amber),roughness:.72,
    }));
    sign.position.fromArray(worldPoint(s-.65,0,5.78));
    sign.rotation.y=-course(s).yaw;
    scene.add(sign);
    for(const u of [-5.9,5.9])byRoad(marker,s-.43,u,5.97,1.03,.22,.58);
  }
  portal(26,'SKYFALL','CLOUDWAY FLIGHT TEST',beacon);
  portal(276,'DECK BREAK','KEEP SPEED  /  LINE UP',amber);
  portal(gates[0],'BEACON PLATFORM','CHECKPOINT 01',beacon);
  portal(gates[1],'TRAVERSE','CHECKPOINT 02',beacon);
  portal(816,'MOVING BARRIER','USE THE OPEN LANE',amber);
  portal(1031,'LOWER DECK','LONG DROP  /  KEEP SPEED',amber);
  portal(gates[2],'LOWER ANCHORAGE','CHECKPOINT 03',beacon);
  portal(finish,'SKYFALL','FINISH',beacon);
  flush();

  for(const {lip,landing} of gaps){
    for(const [s,direction,marker] of [[lip-.35,-1,amber],[landing+.35,1,beacon]]){
      beam(chassis,worldPoint(s,-edge,-.85),worldPoint(s,edge,-.85),1.28,1.20);
      for(let u=-edge+.35;u<edge-.28;u+=.80)byRoad(marker,s,u,.029,.48,.038,.30);
      for(const side of [-1,1]){
        for(let i=0;i<5;i++)byRoad(marker,s+direction*(2+i*1.7),side*(edge-.63),.045,.17,.069,.64);
        const sign=new T.Mesh(new T.PlaneGeometry(2.65,1.41),new T.MeshStandardMaterial({
          map:routeBoard(direction<0?'GAP':'LANDING',direction<0?'HOLD SPEED':'PAD',side>0?'↖':'↗',direction<0),roughness:.72,
        }));
        sign.position.fromArray(worldPoint(s+direction*3.3,side*(edge+.53),1.45));
        sign.rotation.y=-course(s).yaw;
        scene.add(sign);
      }
    }
    for(let row=0;row<4;row++){
      const s=lip-6-row*3.9;
      for(const u of [-4.5,0,4.5])for(const side of [-1,1]){
        const stripe=byRoad(yellow,s,u+side*.62,.027,1.48,.026,.23);
        stripe.rotateY(side*.64);
      }
    }
    for(const u of [-4.0,4.0])for(let i=0;i<5;i++)
      byRoad(enamel,landing+3+i*3.1,u,.028,.16,.027,1.5);
    flush();
  }

  // Braced pylons disappear into the cloud deck. Stays attach to the visible truss nodes.
  for(const [s,tall,reach] of [[75,28,49],[209,34,65],[404,31,41],[576,34,70],[713,25,55],
    [931,27,42],[1202,33,66],[1350,25,58],[1516,13,21]]){
    for(const side of [-1,1]){
      const u=side*(edge+2.24), top=worldPoint(s,u,tall);
      const shoulder=worldPoint(s,u,0);
      const foot=[shoulder[0]+side*3,324,shoulder[2]+5];
      beam(concrete,foot,worldPoint(s,u,-11),3.2,3.7);
      beam(chassis,worldPoint(s,u,-13),top,1.1,1.40);
      const brace=worldPoint(s,u+side*1.25,tall*.50);
      beam(copper,worldPoint(s,u,-1),brace,.39);
      beam(copper,brace,top,.39);
      byRoad(galv,s,u,tall-.9,1.53,2.2,1.8);
      byRoad(amber,s,u,tall+.30,.37,.40,.42);
      for(const sign of [-1,1])for(const scale of [.46,.73,1]){
        const end=worldPoint(s+sign*reach*scale,side*(edge-.22),-1.2);
        beam(galv,worldPoint(s,u,tall*(.58+scale*.32)),end,.075+.03*scale);
      }
    }
    flush();
  }

  const ceramic=metal(0xb9c7ca,.49,.39), glass=metal(0x315e76,.24,.69);
  function serviceTower(s,side,height) {
    const anchor=worldPoint(s,side*(edge+13),0), yaw=-course(s).yaw;
    const root=new T.Group();
    root.rotation.y=yaw;
    root.position.fromArray(anchor);
    scene.add(root);
    const shaft=new T.CylinderGeometry(3.06,4.28,anchor[1]-319,10);
    const column=new T.Mesh(shaft,concrete);
    column.position.y=(319-anchor[1])*.5;
    column.castShadow=column.receiveShadow=true;
    root.add(column);
    box(chassis,[0,-1.25,0],14,1.9,17.8);
    box(galv,[0,-.191,0],13.5,.38,17.3);
    for(const a of [-1,1])for(const b of [-1,1]){
      beam(chassis,[a*6.6,-.7,b*7.85],[a*2.9,-12,b*1.57],.54,.53);
      box(galv,[a*4.8,height*.43,b*4.06],.26,height*.87,.28);
    }
    box(ceramic,[0,height*.32,0],9.75,height*.65,8.44);
    box(dark,[0,height*.75,0],9.96,height*.24,8.62);
    for(const face of [-1,1]){
      for(let i=-2;i<=2;i++){
        box(glass,[i*1.83,height*.76,face*4.36],1.64,height*.17,.15);
        box(galv,[face*4.995,height*.75,i*1.64],.13,height*.22,1.58);
        box(glass,[face*5.07,height*.76,i*1.64],.06,height*.17,1.36);
      }
      for(let i=-15;i<=15;i++){
        box(galv,[face*6.6,.49,i*.55],.08,.98,.08);
        box(copper,[i*.29,height*.50,face*4.28],.061,height*.245,.10);
      }
      box(galv,[face*6.6,1,0],.13,.12,16.9);
      box(copper,[0,height*.92,face*4.40],10.25,.34,.16);
    }
    box(ceramic,[0,height,0],11.08,.78,9.55);
    box(chassis,[0,height+.55,0],9.7,.39,8.24);
    for(const x of [-2.8,2.9]){
      const peak=height+(x>0?6.9:4.1);
      beam(galv,[x,height+.5,-1],[x,peak,-1],.13);
      box(amber,[x,peak,-1],.30,.38,.29);
      for(const z of [-2.8,.7])beam(galv,[x,height+.55,z],[x,peak-1,-1],.058);
    }
    box(housing,[3.9,.68,6.17],2.25,1.28,2.4);
    box(dark,[3.9,.60,7.39],1.56,.42,.06);
    flush(root);
  }
  serviceTower(127,1,9.7);
  serviceTower(490,-1,12.8);
  serviceTower(1434,1,9.3);

  const movers=track.barriers.map(obstacle=>{
    const {s,halfWidth,halfLength,travel}=obstacle;
    // Flush trolley rails across the asphalt and motor housings just outside the guardrails.
    for(const d of [-.73,.73])byRoad(galv,s+d,0,.014,2*(travel+halfWidth),.024,.14);
    for(const side of [-1,1]){
      byRoad(chassis,s,side*(edge+.62),.4,1.31,1.41,3.32);
      byRoad(housing,s,side*(edge+.65),1.15,1.21,.20,3.22);
      byRoad(amber,s,side*(edge+.64),1.42,.26,.18,.30);
    }
    flush();
    const group=new T.Group();
    scene.add(group);
    box(chassis,[0,.72,0],2*halfWidth,1.25,2*halfLength);
    box(housing,[0,1.49,0],2*halfWidth,.40,2*halfLength);
    for(const side of [-1,1]){
      box(galv,[side*(halfWidth-.11),.78,0],.21,1.42,2*halfLength);
      box(amber,[side*(halfWidth-.13),1.76,0],.19,.18,.42);
    }
    for(let i=0;i<7;i++){
      const u=(i-3)*.438;
      for(const side of [-1,1]){
        box(i%2?dark:housing,[u,.93,side*(halfLength+.008)],.205,.64,.018).rotateZ(-.53);
        box(galv,[u,.33,side*(halfLength+.013)],.34,.16,.025);
      }
    }
    flush(group);
    return {group,obstacle};
  });

  // Offset silhouettes beyond the deck leave the gap and landing lines clear from chase.
  const stone=grit(92,[129,148,158],77);
  stone.repeat.set(7,5);
  const rock=new T.MeshStandardMaterial({vertexColors:true,roughness:.94,map:stone,bumpMap:stone,bumpScale:1.7});
  const random=seeded(360095);
  for(const [x,s,w,h,d] of [[-199,146,128,180,112],[163,295,130,141,144],[-280,617,168,153,156],
    [246,728,169,172,156],[-176,961,107,125,127],[273,1225,151,135,174],[-351,1380,215,162,191],
    [-486,1725,191,201,200],[369,1920,179,133,156],[-589,2410,240,177,190],[710,2290,275,192,274]]){
    const seed=random()*300;
    const peak=sheet(29,64,(a,b)=>{
      const t=-b*Math.PI*2;
      const ribs=Math.sin(t*3+seed)*.19+Math.sin(t*7+a*11+seed)*.079+Math.sin(t*13+a*3)*.045;
      const strata=Math.sin(a*55+Math.sin(t*2+seed)*1.31)*.045;
      const rim=Math.pow(1-a,.51)*(.70+ribs+strata);
      const taper=Math.sin(a*Math.PI);
      const ridge=Math.sin(t*4+seed)*14+Math.cos(t*8+a*4)*4;
      return [x+Math.cos(t)*w*rim+a*a*w*.44,289+a*h+ridge*taper,
        -s+Math.sin(t)*d*rim-a*a*d*.22];
    });
    const color=[], uvs=peak.attributes.uv;
    for(let i=0;i<uvs.count;i++){
      const a=uvs.getY(i), b=uvs.getX(i);
      const shade=.48+.15*Math.cos(a*57+Math.cos(b*12)*1.5)+random()*.16;
      const frost=Math.max(0,(a-.79)*2.3)*(.35+random()*.5);
      color.push(shade*.46+frost*.65,shade*.53+frost*.66,shade*.62+frost*.69);
    }
    peak.setAttribute('color',new T.Float32BufferAttribute(color,3));
    scene.add(new T.Mesh(peak,rock));
  }
  function animate(time,tick,mode) {
    clouds.clock.value=tick;
    clouds.warm.value=mode==='sunset'?1:0;
    for(const {group,obstacle} of movers){
      group.position.fromArray(worldPoint(obstacle.s,barrierOffset(obstacle,time)));
      group.rotation.set(0,-course(obstacle.s).yaw,-Math.atan(course(obstacle.s).bank),'YXZ');
    }
  }
  animate(0,0,'daylight');
  return {animate};
}
