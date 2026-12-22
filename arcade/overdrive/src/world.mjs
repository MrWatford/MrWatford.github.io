import * as T from '../lib/three.module.min.js';
import { clamp, FINISH, METROPOLITAN, mix, RAMP, smooth, WIDTH, center } from './track.mjs';
import { mergeMeshes, metal, seeded, sheet, tube } from './geometry.mjs';
import { chevronFace, grit, leafSpray, routeBoard, signTexture, steelMap, texture } from './materials.mjs';
import { asphaltSurface, facadeSurface, paintedLine, seaSurface } from './surfaces.mjs';
import { buildHarbor, shoreEdge } from './harbor.mjs';
import { bayRidgeHeight } from './terrain.mjs';

const boxGeometry = new T.BoxGeometry(1,1,1);
const yardStart=-108;

export function makeWorld(scene,{deck=METROPOLITAN,join=null,reverse=false}={}) {
  const {course,worldPoint}=deck;
  const yardEnd=join??FINISH+115, span=yardEnd-yardStart;
  function strip(u0,u1,s0,s1,dy,mat,xSteps=1) {
    const geo=sheet(Math.ceil((s1-s0)/2),xSteps,(a,b)=>worldPoint(mix(s0,s1,a),mix(u0,u1,b),dy));
    const mesh=new T.Mesh(geo,mat);
    mesh.receiveShadow=true;
    return mesh;
  }
  const rand = seeded(981245);
  const clock={value:0};
  const road = strip(-WIDTH/2,WIDTH/2,yardStart,yardEnd,0,asphaltSurface(span),58);
  const p = road.geometry.attributes.position, uv = road.geometry.attributes.uv;
  const colors = [];
  for(let i=0;i<p.count;i++) {
    const u=(uv.getX(i)-.5)*WIDTH, s=uv.getY(i)*span;
    let tire = 0;
    for(const lane of [-6.36,-2.12,2.12,6.36]) {
      const offset = Math.abs(u-lane);
      tire += .135*Math.exp(-((offset-.83)**2)*4.8)+.05*Math.exp(-(offset**2)*1.9);
    }
    const variation = 1 - tire + .034*Math.sin(s*.048 + u*2.5) + .022*Math.sin(s*.11-u);
    const edge = clamp((Math.abs(u)-7.18)*.06,0,.1);
    colors.push(variation+edge,variation+edge*.67,variation+edge*.32);
  }
  road.geometry.setAttribute('color',new T.Float32BufferAttribute(colors,3));
  scene.add(road);

  const concreteMap = grit(94,[146,140,127],59);
  const concrete = new T.MeshStandardMaterial({ color:0xc2c1b6,map:concreteMap,bumpMap:concreteMap,bumpScale:.028,roughness:.92 });
  const joint = metal(0x343536,.9,.03), white = paintedLine(0xe7e3d1), ochre = paintedLine(0xe6a232);
  const curb = metal(0x9e755b,.83,.03), weatheredSteel = metal(0x8d958e,.46,.68);
  const galvanized = metal(0x697779,.56,.59), dark = metal(0x323e43,.7,.57), amber = metal(0xb76f32,.59,.40);
  const blue = metal(0x33606d,.6,.47), glass = metal(0x45646d,.25,.46), rubber = metal(0x293337,.88,.08);
  const oxide = metal(0x694a38,.70,.38), lamp = new T.MeshStandardMaterial({color:0xfff1bd,emissive:0xffda99,emissiveIntensity:1.75});
  const corrugated = steelMap();
  const cladding = [0x9c694d,0xac9980,0x486a71,0x9a6249,0x596663,0x9b8a6b,0x52697d]
    .map(color=>new T.MeshStandardMaterial({color,map:corrugated,bumpMap:corrugated,bumpScale:.09,roughness:.75,metalness:.23}));
  const ground = grit(242,[122,112,92],59);
  ground.repeat.set(32,254);
  const dirt = new T.MeshStandardMaterial({ color:0xc3b9a4,map:ground,bumpMap:ground,bumpScale:.065,roughness:1 });
  const water = new T.Mesh(new T.PlaneGeometry(2850,2350),seaSurface(clock));
  water.rotation.x = -Math.PI/2;
  water.position.set(470,-3.5,-820);
  scene.add(water);
  const shoreTex = grit(613,[116,121,104],42);
  shoreTex.repeat.set(49,126);
  const shore = new T.Mesh(sheet(186,22,(a,b)=>{
    const s=mix(-240,1710,a);
    const rise=clamp((1-b)*29,0,1);
    return [mix(center(s)-660,shoreEdge(s),b),-3.7+2.62*smooth(rise),-s];
  }),new T.MeshStandardMaterial({map:shoreTex,color:0x959a8f,roughness:.96}));
  shore.receiveShadow=true;
  scene.add(shore);

  const groups = new Map();
  let batch = [];
  function box(mat,x,y,z,w,h,d,yaw=0,pitch=0,roll=0,shadow=true) {
    const m = new T.Mesh(boxGeometry,mat);
    m.position.set(x,y,z);
    m.scale.set(w,h,d);
    m.rotation.set(pitch,yaw,roll,'YXZ');
    m.castShadow=shadow;
    m.receiveShadow=true;
    batch.push(m);
    return m;
  }
  function beam(mat,a,b,w,d=w,shadow=true) {
    const A = new T.Vector3(...a), B = new T.Vector3(...b), C = A.clone().lerp(B,.5);
    const bmesh = box(mat,C.x,C.y,C.z,w,A.distanceTo(B),d,0,0,0,shadow);
    bmesh.quaternion.setFromUnitVectors(new T.Vector3(0,1,0), B.sub(A).normalize());
    return bmesh;
  }
  function cylinder(mat,x,y,z,top,bottom,h,detail=24) {
    const key = [top,bottom,h,detail].join(',');
    if (!groups.has(key)) groups.set(key,new T.CylinderGeometry(top,bottom,h,detail));
    const m = new T.Mesh(groups.get(key),mat);
    m.position.set(x,y,z);
    m.castShadow = m.receiveShadow = true;
    batch.push(m);
    return m;
  }
  function flush() {
    if(!batch.length)return;
    scene.add(...mergeMeshes(batch));
    batch = [];
  }
  function byRoad(mat,s,u,lift,w,h,d,tilt=0) {
    const [x,y,z] = worldPoint(s,u,lift);
    return box(mat,x,y,z,w,h,d,-course(s).yaw,0,tilt);
  }

  const skidMat = new T.MeshStandardMaterial({ color:0x28282a,transparent:true,opacity:.27,depthWrite:false,roughness:.94,polygonOffset:true,polygonOffsetFactor:-1 });
  for(let start=-60;start<(join??FINISH);start+=85) {
    const end = Math.min(start+85,yardEnd);
    for(const side of [-1,1]){
      scene.add(strip(Math.min(side*8.59,side*11.9),Math.max(side*8.59,side*11.9),start,end,-.087,concrete,5));
      const shoulder = strip(Math.min(side*8.12,side*8.255),Math.max(side*8.12,side*8.255),start,end,.014,white);
      scene.add(shoulder);
      for(const offset of [9.20,9.55]) {
        const u=side*offset;
        scene.add(strip(u-.09,u+.09,start,end,.68,weatheredSteel));
        const rail = new T.Mesh(sheet(Math.ceil((end-start)/2.7),1,(a,b)=>worldPoint(mix(start,end,a),u,mix(.46,.68,b))), weatheredSteel);
        rail.material.side=T.DoubleSide;
        rail.castShadow=rail.receiveShadow=true;
        scene.add(rail);
      }
      for(let s=start;s<end;s+=3.9) {
        byRoad(galvanized,s,side*9.48,.285,.102,.76,.126);
        if(Math.round(s/3.9)%3===0) byRoad(side===1?amber:white,s,side*9.19,.62,.035,.069,.137);
      }
      for(let s=start;s<end;s+=8.5) {
        byRoad(curb,s,side*10.77,.025,1.12,.18,8.43);
        byRoad(joint,s,side*10.77,.119,1.12,.014,.026);
      }
    }
    for (const u of [-.14,.14]) scene.add(strip(u-.050,u+.05,start,end,.012,ochre));
    for(let s=start;s<end-4;s+=11.7) {
      for(const u of [-4.25,4.25]) byRoad(white,s,u,.012,.115,.016,4.4);
    }
    for (let j=0;j<5;j++) {
      const s = start+rand()*66, u = (rand()-.5)*14.6, len = 12+rand()*21, wiggle=(rand()-.5)*1.9;
      if (s>RAMP-22 && s<RAMP+30) continue;
      for (const gap of [-.82,.82]) {
        const g = new T.Mesh(sheet(22,1,(a,b)=>worldPoint(s+a*len,u+gap+wiggle*a*a+(b-.5)*(.21*Math.sin(Math.PI*a)+.015),.017)),skidMat);
        scene.add(g);
      }
    }
    if (start<740) {
      for (const [a,b] of [[-173,-11.7],[11.6,start<600?68:31]]) {
        const parcel=strip(a,b,start,end,-.29,dirt,8);
        scene.add(parcel);
      }
    } else {
      scene.add(strip(-13,13,start,end,-.54,concrete,8));
      for(let s=start;s<end;s+=33) {
        byRoad(concrete,s,-6,-5.73,2.3,9.7,2.8);
        byRoad(concrete,s,6,-5.73,2.3,9.7,2.8);
        byRoad(concrete,s,0,-1.43,17.8,1.5,3);
      }
    }
    flush();
  }
  // Slab expansion joints and painted cues at the approach, crest, and timing lines.
  const dockGates=join?[492,1170]:[FINISH];
  for(const s of [0,129,266,344,378,387,414,442,598,747,862,1052,...dockGates]){
    byRoad(joint,s,0,.015,16.5,.017,.10);
    if(s===0 || dockGates.includes(s)) {
      for(let k=0;k<28;k++) for(let j=0;j<2;j++) {
        byRoad((j+k)%2===0?white:joint,s+j*.58,k*.59-8,.023,.59,.018,.58);
      }
    }
  }
  for(let j=0;j<11;j++) {
    byRoad(ochre,387,-7.5+j*1.5,.025,.58,.017,1.4,0);
    byRoad(ochre,414,-7.5+j*1.5,.025,.60,.017,.83,0);
  }
  flush();

  function warehouse(x,z,w,d,h,index) {
    const color=cladding[index%cladding.length];
    box(concrete,x,.05,z,w+.5,.83,d+.55);
    box(color,x,h/2+.25,z,w,h,d);
    const peak = h+.29;
    for(const dir of [-1,1]) {
      box(dark,x+dir*w*.249,peak+w*.04,z,w*.507,.21,d+1.2,0,0,-dir*.157);
      box(oxide,x+dir*(w*.5+.035),peak,z,.14,.23,d+.8);
      for(let dz=-d*.45;dz<d*.48;dz+=3.23) {
        box(dark,x+dir*(w/2+.08),h*.54,z+dz,.185,h*.98,.17);
        box(galvanized,x+dir*(w/2+.105),h*.75,z+dz+1.48,.10,1.21,2.46);
        box(glass,x+dir*(w/2+.159),h*.75,z+dz+1.48,.09,.967,2.23);
        for(const offset of [-.73,0,.73])box(dark,x+dir*(w/2+.226),h*.75,z+dz+1.48+offset,.033,1.0,.048);
        if(dz<d*.44 && Math.floor(dz+50)%3===0) {
          box(galvanized,x+dir*(w/2+.12),2.05,z+dz+1.5,.20,3.7,2.72);
          box(rubber,x+dir*(w/2+.242),2.05,z+dz+1.5,.066,3.25,2.47);
          for(let slat=0;slat<12;slat++)box(dark,x+dir*(w/2+.282),.52+slat*.28,z+dz+1.5,.025,.067,2.42);
        }
      }
    }
    for(const face of [-1,1]){
      for(let k=0;k<8;k++) {
        const s=(k/7-.5)*w*.91;
        box(color,x+s,peak+(.5-Math.abs(s)/w)*w*.155,z+face*d*.505,w*.125,(.5-Math.abs(s)/w)*w*.31,.21);
      }
    }
    for(let k=0;k<3;k++) {
      box(galvanized,x+w*(k/4-.24),peak+w*.065,z+d*.15,1.85,.49,2.8);
      box(dark,x+w*(k/4-.24),peak+w*.065+.28,z+d*.15,1.69,.14,2.56);
    }
  }

  function container(x,y,z,index,turned=false) {
    const w=turned?11.9:2.52,d=turned?2.52:11.9;
    box(cladding[index%cladding.length],x,y+1.3,z,w,2.58,d);
    for(const sx of [-1,1]) for(const sz of [-1,1]) {
      box(oxide,x+sx*w*.487,y+1.29,z+sz*d*.485,.15,2.66,.15);
      box(galvanized,x+sx*w*.483,y+.135,z+sz*d*.484,.23,.235,.25);
    }
    for (const h of [.07,2.57]) {
      for(const side of [-1,1]) {
        box(oxide,x+side*w*.498,y+h,z,.095,.14,d);
        box(oxide,x,y+h,z+side*d*.498,w,.14,.085);
      }
    }
    for(const dx of [-.8,-.3,.3,.8]) {
      if(!turned) box(galvanized,x+dx,y+1.31,z+d/2+.028,.036,2.21,.038);
    }
  }
  for(const [s,side,w,d,h,index] of [[6,-1,39,86,11,0],[123,-1,32,59,9,1],[211,-1,37,74,11,2],[268,1,38,77,9,2],
    [321,-1,43,75,12,1],[391,1,24,70,10,3],[520,-1,46,92,11,3],[638,-1,42,83,15,2]]){
    const edge = Math.max(...Array.from({length:19},(_,i)=>side*center(s+d*(i/18-.5))));
    const x=side*(edge+16.9+w/2);
    if(side===1)box(concrete,x,-1.55,-s,w+5,3.2,d+8);
    warehouse(x,-s,w,d,h,index);
    flush();
  }
  for(let i=0;i<65;i++){
    const s=-28+i*8.6+rand()*11, side=i%5===0?-1:1, u=side*(17+rand()*26);
    if (s>240 && s<301 && side===1) continue;
    const [x,,z]=worldPoint(s,u);
    container(x,-.14,z,i,i%4===0);
    if (i%3===0) container(x,2.45,z,i+2,i%4===0);
    if (i%4===0) flush();
  }
  flush();

  function tower(x,z,y,h,w,mat) {
    for (const a of [-1,1]) for (const b of [-1,1]){
      box(concrete,x+a*w*.5,y+.33,z+b*w*.5,.97,.68,.97);
      box(mat,x+a*w*.5,y+h*.5,z+b*w*.5,.21,h,.29);
    }
    for(let at=1;at<h-.9;at+=3.3) {
      for(const side of [-1,1]){
        const edge = side*w*.5, floor = y+at;
        beam(mat,[x-w*.5,floor,z+edge],[x+w*.5,floor,z+edge],.13);
        beam(mat,[x-w*.5,floor,z+edge],[x+w*.5,floor+3.1,z+edge],.112);
        beam(mat,[x+w*.5,floor,z+edge],[x-w*.5,floor+3.1,z+edge],.106);
        beam(mat,[x+edge,floor,z-w*.5],[x+edge,floor+3.1,z+w*.5],.106);
        beam(mat,[x+edge,floor,z-w*.5],[x+edge,floor,z+w*.5],.127);
      }
    }
  }
  // The diagonal conveyor is a built volume with open trusses, service windows and braced columns.
  function conveyor(s, height, angle) {
    const x=center(s);
    const local=(p,h,d=0)=>[x+p*Math.cos(angle)+d*Math.sin(angle),height+h+p*.062,-s+p*Math.sin(angle)-d*Math.cos(angle)];
    for(const p of [-51,-20,16,47]) {
      const at=local(p,0);
      tower(at[0],at[2],-.1,at[1],4.2,oxide);
    }
    for(let p=-59;p<61;p+=5) {
      const at=local(p,1.66);
      box(cladding[1],...at,5.04,3.21,4.27,-angle,0,.062);
      box(dark,...local(p,3.29),5.08,.24,4.61,-angle,0,.062);
      for(const z of [-2.18,2.18]){
        beam(oxide,local(p-2.50,-.19,z),local(p+2.50,-.19,z),.34);
        beam(oxide,local(p-2.50,-1.89,z),local(p+2.50,-1.89,z),.25);
        beam(oxide,local(p-2.50,-1.89,z),local(p+2.50,-.19,z),.156);
        beam(galvanized,local(p-2.50,-1.9,z),local(p-2.50,3.24,z),.16);
        if(p%3!==0) box(glass,...local(p,1.81,z),2.73,1.19,.046,-angle,0,.062);
      }
    }
    for(const side of [-1,1]) box(lamp,...local(side*9,-1.72,2.3),1.19,.055,.24,-angle);
    flush();
  }
  conveyor(96,11.9,-.30);
  conveyor(308,13.9,.24);

  const meshMap=texture(128,(ctx,n)=>{
    ctx.strokeStyle='#c5cacf';
    ctx.lineWidth=4;
    ctx.beginPath();
    for(let k=-1;k<=2;k++){
      ctx.moveTo(k*n,0);ctx.lineTo((k+1)*n,n);
      ctx.moveTo(k*n,n);ctx.lineTo((k+1)*n,0);
    }
    ctx.stroke();
  });
  const wire=new T.MeshStandardMaterial({
    color:0x819095,roughness:.55,metalness:.52,map:meshMap,side:T.DoubleSide,alphaTest:.17,
  });
  const cream=metal(0xd2ba90,.74,.08), ochreSteel=metal(0xc88b38,.6,.22);
  const panels=Array.from({length:3},(_,i)=>new T.MeshStandardMaterial({
    map:signTexture(['GATE 02','YARD 07','NORTH'][i],['FREIGHT ACCESS','PORT CONTROL','SERVICE ROAD'][i],'route'),
    roughness:.81,
  }));
  // Service bays and transferable cargo sit behind the driving barriers.
  for(const [s,side,signed] of [[13,1,0],[62,-1,1],[105,1,0],[203,-1,1],[350,-1,0],[439,1,1],[566,1,2],[687,-1,2]]){
    const u=side*13.2;
    const row=course(s);
    const base=worldPoint(s,u,-.23);
    const next=worldPoint(s+11,u,-.23);
    const width=new T.Vector3(...base).distanceTo(new T.Vector3(...next));
    const panel = new T.Mesh(new T.PlaneGeometry(width,2.03,20,4),wire);
    const uv=panel.geometry.attributes.uv;
    for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)*32,uv.getY(i)*6);
    panel.position.set((base[0]+next[0])*.5,(base[1]+next[1])*.5+1.18,(base[2]+next[2])*.5);
    panel.rotation.y=Math.atan2(next[0]-base[0],next[2]-base[2])+Math.PI*.5;
    panel.receiveShadow=true;
    scene.add(panel);
    for(const offset of [0,3.67,7.33,11]){
      const [x,y,z]=worldPoint(s+offset,u,-.23);
      cylinder(galvanized,x,y+1.07,z,.055,.061,2.32,8);
      cylinder(concrete,x,y+.085,z,.14,.16,.19,8);
    }
    for(const height of [.18,2.22]){
      const a=base.map((v,i)=>i===1?v+height:v);
      const b=next.map((v,i)=>i===1?v+height:v);
      beam(galvanized,a,b,.067,.058);
    }
    const hatch=worldPoint(s+8.33,side*15.25,.72);
    box(blue,...hatch,1.4,1.84,.81,-row.yaw);
    box(oxide,hatch[0],hatch[1]+.97,hatch[2],1.52,.14,.91,-row.yaw);
    box(galvanized,hatch[0],hatch[1]-.80,hatch[2],1.68,.25,1.08,-row.yaw);
    const placard=worldPoint(s+2.1,u,1.37);
    const face=new T.Mesh(new T.PlaneGeometry(1.63,.69),panels[signed]);
    face.position.set(...placard);
    face.position.x-=side*.048;
    face.rotation.y=-side*Math.PI*.5-row.yaw;
    scene.add(face);
    for(const offset of [3,7,11,19]){
      const [x,y,z]=worldPoint(s+offset,side*11.86,-.095);
      cylinder(ochreSteel,x,y+.43,z,.077,.077,.88,9);
      cylinder(rubber,x,y+.65,z,.081,.081,.15,9);
      cylinder(oxide,x,y+.065,z,.12,.12,.076,9);
    }
    for(const offset of [5.8,7.4,9.1,10.7]){
      const [x,y,z]=worldPoint(s+offset,side*17.5,.14);
      cylinder(ochreSteel,x,y,z,.259,.259,.82,16);
      for(const band of [-.18,.2,.392])cylinder(rubber,x,y+band,z,.266,.266,.041,16);
    }
    // Reflective hazard tape and high-contrast verge paint at each entrance.
    for(let j=0;j<4;j++){
      byRoad(j%2===0?cream:dark,s+14+j*.56,side*10.73,.123,1.05,.016,.53);
    }
    flush();
  }

  for(const side of [-1,1]){
    for(let s=-17;s<FINISH+30;s+=36) {
      const at=worldPoint(s,side*10.45);
      const top=[at[0],at[1]+8.8,at[2]];
      cylinder(galvanized,at[0],at[1]+4.41,at[2],.058,.125,8.83,9);
      const arm=[top,[top[0]-side*.46,top[1]+.77,top[2]],[top[0]-side*1.62,top[1]+.83,top[2]]];
      batch.push(tube(arm,.051,galvanized));
      box(dark,top[0]-side*1.67,top[1]+.78,top[2],.68,.14,.32);
      box(lamp,top[0]-side*1.67,top[1]+.695,top[2],.57,.028,.24);
      if(s%4===3) flush();
    }
    flush();
  }

  for(let i=0;i<15;i++) {
    const s=119+i*39+rand()*20, side=i%3===0?-1:1;
    const [x,,z]=worldPoint(s,side*(39+rand()*35));
    const r=3+rand()*5,h=5+rand()*11;
    cylinder(i%2?cladding[1]:weatheredSteel,x,h*.5,z,r,r,h);
    cylinder(galvanized,x,h+.36,z,r*.82,r,.73);
    for(let j=0;j<4;j++)cylinder(dark,x,h*(j+1)/5,z,r+.075,r+.075,.078);
    cylinder(oxide,x+r+1.03,h*.58,z,.23,.23,h*1.16,12);
    beam(oxide,[x+r+1,h*.84,z],[x+r*.49,h*.84,z],.32);
    if(i%3===0) flush();
  }
  flush();

  function sign(s,u,head,sub,variant,w,h) {
    const [x,y,z]=worldPoint(s,u,3.4);
    const map=signTexture(head,sub,variant);
    const m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshStandardMaterial({map,roughness:.85}));
    m.position.set(x,y,z+.082);
    box(dark,x,y,z,w+.075,h+.075,.16);
    for(const off of [-w*.33,w*.33]) box(galvanized,x+off,y*.5,z-.08,.12,y+.34,.17);
    scene.add(m);
    flush();
  }
  sign(29,-12.4,'HARBOUR','FREIGHT DISTRICT','route',6.6,2.1);
  sign(227,12.5,'QUAY 07','AUTHORIZED ACCESS','route',5.1,1.8);

  const chevrons=[-1,1].map(direction=>new T.MeshStandardMaterial({
    map:chevronFace(direction),roughness:.71,emissive:0xaa7c2c,emissiveIntensity:.10,
  }));
  const reflector=new T.MeshStandardMaterial({
    color:0xffbe55,emissive:0xa76814,emissiveIntensity:.66,roughness:.48,
  });
  for(const [turn,direction] of [[108,-1],[282,1],[565,-1],[853,1],[1110,-1]]){
    const side=-direction;
    for(let j=0;j<4;j++){
      const s=turn+j*19;
      const at=worldPoint(s,side*10.03,1.47);
      const yaw=-course(s).yaw;
      const front=new T.Mesh(new T.PlaneGeometry(1.53,1.07),chevrons[direction<0?0:1]);
      front.position.set(...at);
      front.rotation.y=yaw;
      front.translateZ(.072);
      batch.push(front);
      box(dark,...at,1.60,1.14,.092,yaw);
      byRoad(galvanized,s,side*10.03,.66,.076,1.5,.10);
      byRoad(reflector,s,side*9.83,.87,.082,.09,.13);
    }
    flush();
  }

  function overhead(s, heading, sub, arrow, isWarning, direction=1) {
    const row=course(s), local=(u,y)=>worldPoint(s,u,y);
    const near=local(-12.2,7.36), far=local(12.2,7.36);
    beam(galvanized,near,far,.44,.47);
    beam(dark,local(-12.2,8.1),local(12.2,8.1),.17,.23);
    for(let u=-12;u<12;u+=1.82) {
      beam(galvanized,local(u,7.48),local(u+1.69,8.05),.078);
    }
    for(const side of [-1,1]) {
      byRoad(concrete,s,side*12.2,.27,1.23,.68,1.26);
      byRoad(galvanized,s,side*12.2,4.0,.29,7.82,.38);
      byRoad(dark,s,side*12.2,1.10,.49,1.03,.57);
      beam(galvanized,local(side*11.9,5.3),local(side*8,7.40),.113);
      byRoad(reflector,s,side*12.2,1.82,.33,.12,.41);
    }
    const yaw=-row.yaw+(direction===-1?Math.PI:0);
    const [cx,y,cz]=local(0,7.59);
    const x=cx+Math.sin(yaw)*.32, z=cz+Math.cos(yaw)*.32;
    box(dark,x,y,z,8.82,2.32,.29,yaw);
    const panel=new T.Mesh(new T.PlaneGeometry(8.64,2.23),new T.MeshStandardMaterial({
      map:routeBoard(heading,sub,arrow,isWarning),roughness:.81,metalness:.07,
    }));
    panel.position.set(x,y,z);
    panel.rotation.y=yaw;
    panel.translateZ(.156);
    scene.add(panel);
    for(const side of [-1,1])byRoad(reflector,s-.18,side*4.47,7.54,.15,.21,.23);
    flush();
  }
  if(reverse) {
    overhead(0,'FINISH','FREIGHT DISTRICT','',false,-1);
    overhead(1168,'NORTH SPAN','FREIGHT DISTRICT','↑',false,-1);
    overhead(RAMP+72,'BREAKWATER','DESCENT AHEAD','↑',true,-1);
  } else {
    overhead(RAMP-80,'BREAKWATER','CREST AHEAD','↑',true);
    overhead(734,'NORTH SPAN','KEEP LANES','↑',false);
    if(join)overhead(1294,'WATERFRONT','CITY CENTRE','↑',false);
    else overhead(FINISH,'FINISH','METROPOLITAN RUSH','',false);
  }

  // The ramp's edge markers continue onto the landing and leave the center racing lines open.
  for(const side of [-1,1]){
    for(let s=RAMP-36;s<RAMP+39;s+=3.15){
      scene.add(strip(side*7.66-.114,side*7.66+.114,s,s+1.84,.024,ochre));
      if(Math.round(s/3.15)%2===0)byRoad(reflector,s,side*9.01,.489,.105,.087,.13);
    }
  }
  flush();

  // Visible suspension system, crossmembers, hangers and cable clamps.
  const bridgeS = 852, bridgeEnd=1112, towerA=894, towerB=1048;
  const towerMat=metal(0x80625a,.64,.37);
  for(const s of [towerA,towerB]) {
    for(const side of [-1,1]){
      const [x,y,z]=worldPoint(s,side*12.65);
      box(towerMat,x,y+10.6,z,2.15,42.2,5.2);
      box(towerMat,x,y+32.24,z,2.75,1.01,5.58);
      box(concrete,x,y-5.8,z,3.45,13.9,7.12);
      for(let j=0;j<10;j++) {
        box(galvanized,x,y+4+j*2.62,z+2.62,1.42,.13,.104);
        for(const dx of [-.86,.86]) box(oxide,x+dx,y+15.83,z+2.633,.08,30.8,.064);
      }
    }
    for(const y of [8.9,18.8,29.7]) {
      beam(towerMat,worldPoint(s,-12.65,y),worldPoint(s,12.65,y),1.42,3.6);
      beam(galvanized,worldPoint(s,-12.65,y-1.22),worldPoint(s,12.65,y-1.22),.22,2.04);
    }
  }
  for(const side of [-1,1]){
    const cable=(s)=>{
      const h = s<towerA ? mix(1.5,31.55,smooth((s-bridgeS)/(towerA-bridgeS))) :
        s>towerB ? mix(31.55,1.6,smooth((s-towerB)/(bridgeEnd-towerB))) :
        8.8+22.75*((s-(towerA+towerB)/2)/((towerB-towerA)/2))**2;
      return worldPoint(s,side*12.65,h);
    };
    const pts = Array.from({length:70},(_,i)=>cable(mix(bridgeS,bridgeEnd,i/69)));
    batch.push(tube(pts,.21,galvanized,7));
    for(let s=bridgeS+3;s<bridgeEnd;s+=5.8) {
      beam(dark,worldPoint(s,side*10.9,0),cable(s),.073,.073);
    }
  }
  flush();

  // Quayside cranes, lattice booms, folded winches and stationary hooks.
  for(const [s,u,h] of [[56,42,25],[167,61,29],[254,59,24],[541,44,26],[668,35,27]]) {
    const [x,,z]=worldPoint(s,u);
    tower(x,z,-.8,h,3.6,amber);
    cylinder(oxide,x,h-.25,z,1.97,2.23,1.19);
    box(amber,x,h+1.4,z+1.35,2.89,1.85,2.65);
    box(glass,x+1.457,h+1.59,z+1.56,.044,1.06,1.78);
    const over=[x+27,h+2.75,z-12], apex=[x+1,h+8,z-1.4];
    beam(amber,[x-8,h+2,z+3],over,.52,.75);
    beam(galvanized,apex,over,.13);
    beam(galvanized,[x-8,h+2,z+3],apex,.13);
    beam(amber,[x,h+1,z],apex,.36);
    beam(dark,over,[over[0],h*.36,over[2]],.059);
    box(oxide,over[0],h*.36,over[2],.68,.88,.78);
    flush();
  }

  // Continuous wooded dunes cut across the bay with a low break in the center.
  const ridge = sheet(130,210,(t,k)=>{
    const x=mix(-1010,1370,k), z=mix(-1100,-2190,t);
    const y=bayRidgeHeight(x,z);
    const channel=join?smooth((Math.abs(x-course(-z).x)-105)/132):1;
    return [x,mix(-8.4,y,channel),z];
  });
  const hillVertices=ridge.attributes.position, hillColors=[];
  const stone=new T.Color(0xa29e8b), forest=new T.Color(0x677a65), inland=new T.Color(0x465f55), shade=new T.Color();
  for(let i=0;i<hillVertices.count;i++){
    const x=hillVertices.getX(i), y=hillVertices.getY(i), z=hillVertices.getZ(i);
    shade.copy(stone).lerp(forest,smooth((y-1.0)/9.0)).lerp(inland,.34+.22*Math.sin(x*.13+z*.11));
    shade.multiplyScalar(.90+.13*Math.cos(x*.024+z*.05)+.083*Math.sin(x*.20+z*.29));
    hillColors.push(shade.r,shade.g,shade.b);
  }
  ridge.setAttribute('color',new T.Float32BufferAttribute(hillColors,3));
  scene.add(new T.Mesh(ridge,new T.MeshStandardMaterial({vertexColors:true,roughness:.97})));

  const cityFacades=[0xafb2a7,0x839a9e,0xaba693,0x707f82,0xb3a79d].map(facadeSurface);
  for(let i=0;i<53;i++){
    const s=264+rand()*1050, x=center(s)-68-rand()*245;
    const h=7+rand()**2*67,w=5+rand()*13,d=7+rand()*12;
    box(cityFacades[i%5],x,h/2-2,-s,w,h,d,0,0,0,false);
    box(galvanized,x,h-1.75,-s,w*1.015,.55,d*1.015,0,0,0,false);
    if(i%3===1) {
      box(cityFacades[(i+2)%5],x+w*.38,h*.28-2,-s+d*.16,w*.44,h*.56,d*.77,0,0,0,false);
    }
    for(let floor=7;floor<h-2;floor+=9.75) {
      box(i%4===0?concrete:dark,x,floor-2,-s+d*.505,w*.97,.19,.12,0,0,0,false);
      box(galvanized,x+w*.505,floor-2,-s,.12,.19,d*.95,0,0,0,false);
    }
    if(i%3===0) {
      box(concrete,x+w*.19,h,-s,w*.39,3.1,d*.52,0,0,0,false);
      box(oxide,x+w*.18,h+2.2,-s,.12,2.9,.16,0,0,0,false);
    }
    if(i%10===0)flush();
  }
  flush();

  const leafGeo = new T.PlaneGeometry(2,2);
  const leafMat = new T.MeshStandardMaterial({
    color:0x8e9c6d,map:leafSpray(),roughness:.94,side:T.DoubleSide,alphaTest:.26,
  });
  const leaves = new T.InstancedMesh(leafGeo,leafMat,5250);
  const twig = metal(0x514537,.93,.0);
  const marker = new T.Object3D();
  let count=0;
  function addTree(x,y,z,h){
    cylinder(twig,x,y+h*.32,z,h*.012,h*.026,h*.72,7);
    for(let branch=0;branch<6;branch++){
      const angle=branch*2.399963+rand()*.46;
      const out=h*(.15+rand()*.17);
      const bx=x+Math.cos(angle)*out,bz=z+Math.sin(angle)*out;
      const by=y+h*(.64+rand()*.36);
      beam(twig,[x,y+h*.53,z],[bx,by,bz],.055,.047);
      for(let j=0;j<7;j++){
        const a=rand()*6.28,r=rand()*h*.17;
        marker.position.set(bx+Math.cos(a)*r,by+(rand()-.34)*h*.29,bz+Math.sin(a)*r);
        const spread=(.136+rand()*.113)*h;
        marker.scale.set(spread,spread*.74,1);
        marker.rotation.set((rand()-.5)*2.8,rand()*6.28,(rand()-.5)*2.3);
        marker.updateMatrix();
        leaves.setMatrixAt(count,marker.matrix);
        leaves.setColorAt(count++,new T.Color().setHSL(.17+rand()*.07,.18+rand()*.09,.54+rand()*.22));
      }
    }
  }
  for(let i=0;i<105;i++) {
    const s=20+rand()*1270,u=(i%3===0?1:-1)*(14+rand()*19);
    if(s>742 || (s<350 && i%3!==0))continue;
    addTree(...worldPoint(s,u,-.35),1.65+rand()*3.16);
  }
  for(let s=729;s<1083;s+=8.2){
    addTree(shoreEdge(s)-62-rand()*21,-.84,-s,2.76+rand()*3.57);
  }
  leaves.count=count;
  leaves.castShadow=leaves.receiveShadow=true;
  scene.add(leaves);
  flush();

  // Batch by road sector so distant meshes remain eligible for view and shadow culling.
  const sectors=new Map();
  for(const mesh of [...scene.children]){
    if(!mesh.isMesh || mesh.isInstancedMesh || mesh===road || mesh===water)continue;
    mesh.geometry.computeBoundingBox();
    mesh.updateMatrix();
    const bounds=mesh.geometry.boundingBox.clone().applyMatrix4(mesh.matrix);
    if(bounds.max.z-bounds.min.z>160)continue;
    const sector=Math.floor((bounds.min.z+bounds.max.z)*.5/105);
    // The geometry combiner transfers material-based batches with matching shadow flags.
    const key=[sector,mesh.castShadow,mesh.receiveShadow].join(':');
    if(!sectors.has(key))sectors.set(key,[]);
    sectors.get(key).push(mesh);
  }
  for(const meshes of sectors.values()){
    if(meshes.length<2)continue;
    scene.remove(...meshes);
    scene.add(...mergeMeshes(meshes));
  }
  const harbor=new T.Group();
  const animateHarbor=buildHarbor(harbor,clock);
  scene.add(harbor);
  return {animate:time=>{
    clock.value=time;
    animateHarbor();
  }};
}

export function contactShadow() {
  const map=texture(128,(ctx,n)=>{
    const g=ctx.createRadialGradient(n*.5,n*.5,2,n*.5,n*.5,n*.48);
    g.addColorStop(0,'#000000d4');g.addColorStop(.48,'#000000a2');g.addColorStop(.78,'#00000048');g.addColorStop(1,'#00000000');
    ctx.fillStyle=g;ctx.fillRect(0,0,n,n);
  });
  const mesh = new T.Mesh(new T.PlaneGeometry(3.05,5.8),new T.MeshBasicMaterial({
    map,transparent:true,depthWrite:false,opacity:.85,polygonOffset:true,polygonOffsetFactor:-2,
  }));
  mesh.rotation.x=-Math.PI/2;
  return mesh;
}
