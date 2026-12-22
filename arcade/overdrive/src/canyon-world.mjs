import * as T from '../lib/three.module.min.js';
import { CANYON } from './canyon-route.mjs';
import { canyonFloor, DRY_WASH } from './canyon-terrain.mjs';
import { clamp, mix, smooth } from './track.mjs';
import { mergeMeshes, metal, seeded, sheet } from './geometry.mjs';
import { chevronFace, grit, routeBoard } from './materials.mjs';
import { sandstone, stripedAsphalt } from './surfaces.mjs';
import { lighting } from './sky.mjs';

export const canyonLighting={
  daylight:{...lighting.daylight,sun:[-.62,.58,.53],zenith:0x237bb8,horizon:0xc0d7d8,fog:0xc3beb1,
    sunlight:0xffe8cb,fill:0xc2dbf3,groundFill:0xa37252,haze:.00114,strength:3.05,ambient:1.54,exposure:1.02},
  sunset:{...lighting.sunset,sun:[-.64,.29,-.72],zenith:0x235774,horizon:0xedc29c,fog:0xd7af97,
    sunlight:0xffbb7c,fill:0xb8cde1,groundFill:0x9b6b51,haze:.00128,strength:3.36,ambient:1.55,exposure:1.03},
};

const {course,worldPoint,width,finish}=CANYON;
const start=-96, end=finish+94, edge=width*.5;
const unit=new T.BoxGeometry(1,1,1);
const sand=new T.Color(0xb58460), ochre=new T.Color(0x8b4931), pale=new T.Color(0xc59a76);
const up=new T.Vector3(0,1,0);

function landPoint(s,u) {
  const row=course(s), blend=smooth((Math.abs(u)-24)/44);
  const localX=mix(Math.cos(row.yaw),1,blend)*u;
  const localZ=(1-blend)*Math.sin(row.yaw)*u;
  return [row.x+localX,canyonFloor(s,u,row.y-row.bank*u-Math.abs(u)*.008),row.z+localZ];
}

function roadStrip(s0,s1,u0,u1,raise,material,columns=1) {
  const geometry=sheet(Math.ceil((s1-s0)/2),columns,
    (t,k)=>worldPoint(mix(s0,s1,t),mix(u0,u1,k),raise));
  const mesh=new T.Mesh(geometry,material);
  mesh.receiveShadow=true;
  return mesh;
}

function terrainTile(s0,s1,side,material) {
  const reach=425;
  const geometry=sheet(Math.ceil((s1-s0)/3.1),58,(t,k)=>{
    const d=edge+(reach-edge)*(side===1?k:1-k)**1.88;
    return landPoint(mix(s0,s1,t),side*d);
  });
  const p=geometry.attributes.position, normal=geometry.attributes.normal, uv=geometry.attributes.uv;
  const rgb=new Float32Array(p.count*3);
  const color=new T.Color();
  for(let i=0;i<p.count;i++) {
    const y=p.getY(i), s=-p.getZ(i);
    const wind=.5+.5*Math.sin(s*.037+p.getX(i)*.091);
    const dx=side===1?uv.getX(i):1-uv.getX(i);
    const steep=clamp(1-normal.getY(i),0,1);
    const scree=.14+.12*Math.sin(s*.016+p.getX(i)*.26);
    const seam=smooth((Math.sin(y*.37+s*.022+p.getX(i)*.038)-.26)/.65);
    color.copy(sand).lerp(ochre,clamp(steep*(.68+.25*seam)+scree,0,1)).lerp(pale,(1-steep)*wind*.21);
    color.multiplyScalar(.80+.10*Math.sin(y*.4+s*.015)+.20*wind+.08*dx);
    color.toArray(rgb,i*3);
  }
  geometry.setAttribute('color',new T.BufferAttribute(rgb,3));
  const mesh=new T.Mesh(geometry,material);
  mesh.castShadow=true;
  mesh.receiveShadow=true;
  return mesh;
}

function rockForm(seed,detail=true) {
  const rand=seeded(seed), rock=new T.SphereGeometry(1,detail?28:12,detail?16:7);
  const p=rock.attributes.position, colors=new Float32Array(p.count*3);
  const phase=rand()*8;
  for(let i=0;i<p.count;i++) {
    const x=p.getX(i), y=p.getY(i), z=p.getZ(i);
    const groove=.054*Math.sin(x*9.1+z*7.4+phase)+.068*Math.cos(y*10.6-x*3.27-phase);
    const noise=1+groove+.12*Math.sin(x*3.6-z*2.8+y*6.2+phase);
    const height=Math.max(-.68,y)*noise;
    const taper=1-.19*smooth((height+.37)/1.3);
    p.setXYZ(i,x*taper*noise,height,z*taper*noise);
    const brightness=.83+.12*Math.sin(y*9.5+x*3.1)+.07*Math.cos(x*4.2+z*5);
    colors.set([brightness,brightness*.98,brightness*.955],i*3);
  }
  rock.setAttribute('color',new T.BufferAttribute(colors,3));
  rock.computeVertexNormals();
  rock.computeBoundingSphere();
  return rock;
}

function outcrop() {
  const geometry=sheet(34,54,(v,k)=>{
    const a=-2*Math.PI*k, x=Math.cos(a), z=Math.sin(a);
    const terrace=.14*smooth((v-.17)/.055)+.095*smooth((v-.48)/.049)+.11*smooth((v-.68)/.032);
    const fluting=.12*Math.cos(a*7+.80*v)+.075*Math.sin(a*13+v*1.8)+.04*Math.cos(a*19-v*4);
    const cliff=(.98-terrace-.08*v+fluting+.06*Math.sin(v*51+a*2))*(1-.993*smooth((v-.89)/.11));
    const lean=.19*(v-.2)**2;
    const height=mix(-.82,.99,v)+(.08*Math.sin(a*2)+.04*Math.sin(a*9))*smooth((v-.7)/.3);
    return [x*cliff+lean,height,z*cliff*.83+v*.10];
  });
  const p=geometry.attributes.position, colors=new Float32Array(p.count*3);
  for(let i=0;i<p.count;i++){
    const light=.81+.14*Math.sin(p.getY(i)*23+p.getX(i)*2)+.08*Math.cos(p.getX(i)*9-p.getZ(i)*4);
    colors.set([light,light*.973,light*.95],i*3);
  }
  geometry.setAttribute('color',new T.BufferAttribute(colors,3));
  return geometry;
}

function scrubForm() {
  const rand=seeded(45829), p=[], color=[];
  for(let i=0;i<26;i++) {
    const a=rand()*Math.PI*2, x=Math.cos(a), z=Math.sin(a);
    const spread=.20+rand()*.97, rise=.19+rand()*.81, thickness=.02+rand()*.053;
    const stem=[x*.09,0,z*.09], mid=[x*spread*.57,rise*.65,z*spread*.57];
    const left=[mid[0]-z*thickness,mid[1],mid[2]+x*thickness];
    const right=[mid[0]+z*thickness,mid[1],mid[2]-x*thickness];
    const tip=[x*spread,rise,z*spread];
    p.push(...stem,...left,...right,...left,...tip,...right);
    const leaf=new T.Color().setHSL(.133+rand()*.050,.29+rand()*.27,.23+rand()*.18);
    for(let v=0;v<6;v++)color.push(...leaf.toArray().map(c=>c*(v===0?.73:1)));
  }
  const geometry=new T.BufferGeometry();
  geometry.setAttribute('position',new T.Float32BufferAttribute(p,3));
  geometry.setAttribute('color',new T.Float32BufferAttribute(color,3));
  geometry.computeVertexNormals();
  return geometry;
}

export function makeCanyon(scene,reverse=false) {
  const rand=seeded(91806), geology=sandstone();
  const asphalt=stripedAsphalt(width,start,end,[0,...CANYON.gates,finish]);
  const concreteMap=grit(84,[155,130,105],48);
  concreteMap.repeat.set(2,6);
  const concrete=new T.MeshStandardMaterial({color:0xc1a283,map:concreteMap,bumpMap:concreteMap,bumpScale:.09,roughness:.92});
  const steel=metal(0x71695d,.55,.60), post=metal(0x464449,.62,.49);
  const truss=metal(0x565d5e,.61,.45), dark=metal(0x202731,.74,.30);
  const reflector=new T.MeshStandardMaterial({color:0xffd291,emissive:0xff8f35,emissiveIntensity:.24});
  const basalt=metal(0x66574b,.92,.06);
  const scrubGeometry=scrubForm(), scrubMat=new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.99});
  const forms=[rockForm(318),rockForm(935)];
  const distantForms=[rockForm(318,false),rockForm(935,false)];
  const orient=new T.Object3D();
  const chevrons=new Map();
  let batch=[];
  function cuboid(mat,point,w,h,d,yaw=0,casts=true) {
    const mesh=new T.Mesh(unit,mat);
    mesh.position.fromArray(point);
    mesh.scale.set(w,h,d);
    mesh.rotation.y=yaw;
    mesh.castShadow=casts;
    mesh.receiveShadow=true;
    batch.push(mesh);
    return mesh;
  }
  function beam(mat,a,b,w,d=w) {
    const center=a.map((n,i)=>(n+b[i])*.5);
    const direction=new T.Vector3(b[0]-a[0],b[1]-a[1],b[2]-a[2]);
    const mesh=cuboid(mat,center,w,direction.length(),d);
    mesh.quaternion.setFromUnitVectors(up,direction.normalize());
    return mesh;
  }
  function flush() {
    scene.add(...mergeMeshes(batch));
    batch=[];
  }
  function roadside(mat,s,u,h,w,height,d,casts=true) {
    return cuboid(mat,worldPoint(s,u,h),w,height,d,-course(s).yaw,casts);
  }
  function rockfall(s0,s1) {
    const rockCount=72, plantCount=92;
    const lod=new T.LOD();
    lod.position.fromArray(worldPoint((s0+s1)*.5,0));
    const levels=[forms,distantForms].map(category=>category.map(form=>new T.InstancedMesh(form,geology,rockCount/2)));
    const plants=new T.InstancedMesh(scrubGeometry,scrubMat,plantCount);
    const stoneTint=new T.Color();
    for(let i=0;i<rockCount;i++) {
      const side=i%2===0?-1:1, s=mix(s0,s1,rand());
      const u=side*(10.1+rand()**1.9*65);
      const scale=.20+rand()**3*2.7;
      orient.position.fromArray(landPoint(s,u)).sub(lod.position);
      orient.position.y+=scale*(.17+rand()*.34);
      orient.scale.set(scale*(1.05+rand()*.65),scale*(.64+rand()*.7),scale*(1+rand()*.27));
      orient.rotation.set((rand()-.5)*.54,rand()*Math.PI*2,(rand()-.5)*.55);
      orient.updateMatrix();
      const index=Math.floor(i/2);
      stoneTint.copy(ochre).lerp(pale,.31+rand()*.47);
      for(const rocks of levels){
        rocks[i%2].setMatrixAt(index,orient.matrix);
        rocks[i%2].setColorAt(index,stoneTint);
      }
    }
    for(let i=0;i<plantCount;i++) {
      const s=mix(s0,s1,rand()), sign=i%2===0?-1:1;
      const u=sign*(9.35+rand()**2.8*29), scale=.31+rand()**1.85*.73;
      orient.position.fromArray(landPoint(s,u));
      orient.scale.set(scale*(.81+rand()*.45),scale,scale);
      orient.rotation.set(0,rand()*Math.PI*2,0);
      orient.updateMatrix();
      plants.setMatrixAt(i,orient.matrix);
    }
    for(const [i,rocks] of levels.entries()){
      const group=new T.Group();
      for(const rock of rocks){
        rock.castShadow=i===0;
        rock.receiveShadow=true;
        group.add(rock);
      }
      lod.addLevel(group,i===0?0:182,.13);
    }
    lod.addLevel(new T.Group(),740,.13);
    scene.add(lod);
    plants.receiveShadow=true;
    scene.add(plants);
  }
  function board(s,u,lift,w,h,texture,angle=0) {
    const point=worldPoint(s,u,lift), yaw=-course(s).yaw+angle+(reverse?Math.PI:0);
    cuboid(dark,point,w+.07,h+.07,.095,yaw);
    const face=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshStandardMaterial({map:texture,roughness:.73}));
    face.position.fromArray(point);
    face.rotation.y=yaw;
    face.translateZ(.053);
    scene.add(face);
  }
  function gantry(s,title,sub) {
    const a=worldPoint(s,-edge-1.02,6.9), b=worldPoint(s,edge+1.02,6.9);
    beam(truss,a,b,.23,.32);
    beam(truss,worldPoint(s,-edge-1.02,7.74),worldPoint(s,edge+1.02,7.74),.19,.28);
    for(let u=-edge-.92;u<edge-.7;u+=1.62)
      beam(truss,worldPoint(s,u,6.89),worldPoint(s,u+1.52,7.74),.078);
    for(const side of [-1,1]) {
      roadside(concrete,s,side*(edge+1.02),.28,1.05,.70,1.15);
      roadside(truss,s,side*(edge+1.02),3.75,.29,7.48,.29);
      roadside(reflector,s-.12,side*(edge+1.02),1.3,.34,.12,.14);
    }
    board(s-.16,0,6.83,6.95,1.79,routeBoard(title,sub,'',false));
    flush();
  }

  for(let s0=start;s0<end;s0+=113) {
    const s1=Math.min(end,s0+113);
    const road=roadStrip(s0,s1,-edge,edge,0,asphalt,32);
    const {uv}=road.geometry.attributes;
    // Use one continuous set of route coordinates for the paint across all chunks.
    for(let i=0;i<uv.count;i++)uv.setY(i,(mix(s0,s1,uv.getY(i))-start)/(end-start));
    scene.add(road);
    for(const side of [-1,1]) {
      scene.add(terrainTile(s0,s1,side,geology));
      const u=side*(edge+.04);
      const rail=new T.Mesh(sheet(Math.ceil((s1-s0)/2),3,(t,k)=>{
        const bend=.069*Math.sin(k*Math.PI*3);
        return worldPoint(mix(s0,s1,t),u+side*bend,.44+k*.29);
      }),steel);
      steel.side=T.DoubleSide;
      rail.castShadow=rail.receiveShadow=true;
      scene.add(rail);
      for(let s=Math.ceil(s0/4.4)*4.4;s<s1;s+=4.4) {
        roadside(post,s,side*(edge+.155),.29,.121,.66,.136,false);
        if(Math.round(s/4.4)%3===0)roadside(reflector,s,u-side*.059,.704,.071,.076,.14,false);
      }
    }
    flush();
    rockfall(s0,s1);
  }

  // A visible deck and braced piers cross the dry river channel while the race retains a continuous road.
  const [bridgeFrom,bridgeTo]=DRY_WASH;
  const river=new T.Mesh(sheet(32,26,(t,k)=>{
    const s=mix(bridgeFrom-8,bridgeTo+30,t), u=mix(-19,19,k);
    return [course(s).x+u,course(s).y-19.5+Math.abs(u)*.10+1.2*Math.sin(s*.043+u*.23),-s];
  }),concrete);
  river.receiveShadow=true;
  scene.add(river);
  for(const side of [-1,1]) {
    for(const s of [bridgeFrom-3,bridgeTo+3]){
      roadside(concrete,s,side*(edge+1.17),.46,1.30,.98,2.18);
      roadside(basalt,s,side*(edge+.99),1.023,1.17,.14,1.93,false);
      for(let layer=1;layer<=3;layer++){
        const u=side*(edge+1.28+layer*1.18), h=-.58-layer*.79;
        roadside(concrete,s,u,h,1.44,1.07,2.78+layer*.34);
        roadside(basalt,s,u,h+.57,1.44,.13,2.78+layer*.34,false);
      }
    }
    for(let s=bridgeFrom;s<bridgeTo;s+=7.4) {
      const next=Math.min(bridgeTo,s+7.4);
      beam(concrete,worldPoint(s,side*(edge+.06),-.49),worldPoint(next,side*(edge+.06),-.49),.78,.82);
      beam(truss,worldPoint(s,side*(edge-.27),-1.63),worldPoint(next,side*(edge-.27),-1.63),.36,.42);
      beam(truss,worldPoint(s,side*(edge-.27),-1.58),worldPoint(next,side*(edge-.27),-.63),.16);
    }
    for(const s of [976,1000,1026]) {
      roadside(concrete,s,side*5.9,-9.5,2.38,17.8,2.67);
      roadside(concrete,s,side*5.9,-1.17,3.8,.75,3.3);
    }
    const bridgeEdge=side*(edge+.50);
    for(let s=bridgeFrom;s<bridgeTo;s+=9.2) {
      const next=Math.min(bridgeTo,s+9.2);
      const height=at=>.96+2.03*Math.sin((at-bridgeFrom)/(bridgeTo-bridgeFrom)*Math.PI);
      const topAt=at=>worldPoint(at,bridgeEdge,height(at));
      beam(truss,topAt(s),topAt(next),.20,.33);
      beam(truss,worldPoint(s,bridgeEdge,.35),topAt(next),.121,.18);
      beam(truss,worldPoint(s,bridgeEdge,.28),worldPoint(next,bridgeEdge,.28),.29,.31);
      roadside(truss,s,bridgeEdge,height(s)*.50,.155,height(s),.18);
    }
  }
  flush();
  gantry(4,reverse?'FINISH':'CANYON RUN','RED BASIN');
  gantry(finish,reverse?'CANYON RUN':'FINISH',reverse?'MESA RIM':'CANYON RUN');

  const boards=reverse?[[1915,1,'MESA RIM','TIGHT BENDS'],[1148,-1,'DRY WASH','BRIDGE AHEAD'],
    [766,1,'SANDSTONE CUT','STEEP DESCENT'],[151,-1,'FINISH','150 M']]:[
    [249,1,'SANDSTONE CUT','TIGHT BENDS'],[839,-1,'DRY WASH','BRIDGE AHEAD'],
    [1250,1,'MESA RIM','STEEP GRADE'],[2032,1,'FINISH','150 M']];
  for(const [s,side,title,note] of boards) {
    const u=side*(edge+1.02);
    board(s,u,2.12,2.86,.94,routeBoard(title,note,'',true));
    roadside(post,s,u,1.10,.104,2.17,.09);
  }
  for(const [from,to] of [[274,359],[529,713],[841,916],[1200,1323],[1535,1768],[1910,2020]]) {
    for(let s=from;s<=to;s+=13.5) {
      const bend=course(s+(reverse?-9:9)).curvature;
      if(Math.abs(bend)<.0032)continue;
      const direction=Math.sign(bend), u=-direction*(edge+.46);
      const arrow=reverse?-direction:direction;
      if(!chevrons.has(arrow))chevrons.set(arrow,chevronFace(arrow));
      board(s,u,1.31,1.19,.60,chevrons.get(arrow),direction*.08);
      roadside(post,s,u,.68,.079,1.29,.095,false);
    }
  }
  flush();

  // Freestanding formations have irregular faces and the same horizontal bedding as the cut.
  const formation=new T.InstancedMesh(outcrop(),geology,12);
  let i=0;
  for(const [s,u,w,h,d] of [
    [196,-42,13,23,18],[247,-56,16,29,15],[336,68,19,36,21],[429,42,14,39,17],
    [540,-36,17,30,25],[592,-52,22,38,23],[713,41,16,31,18],[786,62,18,38,18],
    [1210,72,25,36,29],[1470,-87,28,49,31],[1719,83,21,41,19],[1971,-62,24,36,29],
  ]) {
    orient.position.fromArray(landPoint(s,u));
    orient.position.y+=h*.35;
    orient.scale.set(w,h,d);
    orient.rotation.set(.026,rand()*Math.PI*2,.07*rand());
    orient.updateMatrix();
    formation.setMatrixAt(i,orient.matrix);
    formation.setColorAt(i,new T.Color(i%3===0?0xb87551:0xa96648));
    i++;
  }
  formation.castShadow=formation.receiveShadow=true;
  scene.add(formation);
  // Chunked fans follow the bridge approaches and the exposed rim at the base of the strata.
  const riprapSeed=seeded(88712), riprapTone=new T.Color();
  for(const [from,to,side] of [[883,968,-1],[1044,1138,1],[1356,1454,-1],[1540,1674,-1],[1685,1809,1]]){
    const fan=new T.InstancedMesh(distantForms[1],geology,88);
    for(let n=0;n<fan.count;n++){
      const s=mix(from,to,riprapSeed()), spread=riprapSeed()**1.6*27;
      const size=.32+riprapSeed()**1.37*2.25;
      const u=side*(edge+2.15+size*1.96+spread);
      orient.position.fromArray(landPoint(s,u));
      orient.position.y+=size*.24;
      orient.scale.set(size*(1.05+riprapSeed()*.65),size*(.35+riprapSeed()*.70),size*(.74+riprapSeed()*.54));
      orient.rotation.set(.11,riprapSeed()*6.28,.12);
      orient.updateMatrix();
      fan.setMatrixAt(n,orient.matrix);
      fan.setColorAt(n,riprapTone.copy(ochre).lerp(pale,.32+riprapSeed()*.50));
    }
    fan.receiveShadow=true;
    scene.add(fan);
  }
}
