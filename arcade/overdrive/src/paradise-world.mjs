import * as T from '../lib/three.module.min.js';
import { PARADISE, PARADISE_SPAN } from './paradise-route.mjs';
import { beachDistance, CASCADES, channel, fallBase, fallsPoint, landPoint, OCEAN } from './paradise-terrain.mjs';
import { chevronFace, grit, routeBoard, texture } from './materials.mjs';
import { mergeMeshes, metal, seeded, sheet } from './geometry.mjs';
import { coastalGround, stripedAsphalt } from './surfaces.mjs';
import { lighting } from './sky.mjs';
import { palmBatches } from './paradise-palms.mjs';
import { cascadeWater, paradiseWater } from './paradise-water.mjs';
import { clamp, mix, smooth } from './track.mjs';

export const paradiseLighting={
  daylight:{...lighting.daylight,sun:[-.65,.50,-.57],zenith:0x207fc3,horizon:0xb1d9eb,fog:0xb8d4dc,
    sunlight:0xffeed3,fill:0xc7e8ff,groundFill:0x919c82,strength:3.22,ambient:1.57,exposure:1.04,haze:.00068},
  sunset:{...lighting.sunset,sun:[-.80,.235,-.55],zenith:0x386888,horizon:0xf2c5a1,fog:0xe2bea3,
    sunlight:0xffc593,fill:0xc9dfec,groundFill:0x908376,strength:3.22,ambient:1.56,exposure:1.04,haze:.00084},
  night:{...lighting.night,sun:[-.65,.31,-.68],horizon:0x314766,fog:0x354764},
};

const {course,worldPoint:at,width,finish,gates}=PARADISE;
const edge=width*.5,start=-106,end=finish+109;
const cube=new T.BoxGeometry(1,1,1), up=new T.Vector3(0,1,0);
const sand=new T.Color(0xd8bd87), wetSand=new T.Color(0xb4966a);
const brush=new T.Color(0x536d32), jungle=new T.Color(0x294a27), limestone=new T.Color(0x827967);

function terrainTile(a,b,side,material) {
  const cliff=side>0&&b>1194&&a<2161;
  const geometry=sheet(Math.ceil((b-a)/(cliff?2.1:5.2)),cliff?55:30,(t,k)=>{
    const d=edge+(side<0?156:443)*(side<0?1-k:k)**1.72;
    return landPoint(mix(a,b,t),side*d);
  });
  const {position,normal,uv}=geometry.attributes, data=new Float32Array(position.count*3), tint=new T.Color();
  for(let i=0;i<position.count;i++){
    const s=mix(a,b,uv.getY(i)), x=position.getX(i), y=position.getY(i);
    const variation=.51+.49*Math.sin(s*.047+x*.128+Math.sin(x*.16)*.9);
    const roughness=clamp(1-normal.getY(i),0,1);
    if(side<0){
      tint.copy(wetSand).lerp(sand,smooth((y-OCEAN)/2.1));
      tint.lerp(brush,.18*variation*smooth((y-1.3)/8));
    } else {
      const rock=smooth((roughness-.082)/.36);
      tint.copy(jungle).lerp(brush,variation*.88).lerp(limestone,rock*(.66+variation*.32));
      tint.lerp(sand,.69*(1-smooth((y-1.)/8.6)));
    }
    tint.multiplyScalar(.85+.21*variation+.09*Math.sin(s*.071+y*.61));
    tint.toArray(data,i*3);
  }
  geometry.setAttribute('color',new T.BufferAttribute(data,3));
  const mesh=new T.Mesh(geometry,material);
  mesh.castShadow=cliff;
  mesh.receiveShadow=true;
  return mesh;
}

function distantIsland({x,z,rx,rz,height,seed},material) {
  const geometry=sheet(37,52,(t,k)=>{
    const u=k*2-1,v=t*2-1, radius=Math.hypot(u,v);
    const seam=smooth(1-radius);
    const ridge=.50+.21*Math.cos(8*u+seed)+.18*Math.sin(7*v+seed)+.11*Math.cos((u-v)*13+seed);
    const y=OCEAN-2.4+height*seam*(1.35*ridge+.40)+seam*3.1*Math.sin(u*17+v*10+seed);
    return [x+u*rx,y,z-v*rz];
  });
  const {position,normal}=geometry.attributes, data=new Float32Array(position.count*3), tint=new T.Color();
  for(let i=0;i<position.count;i++){
    const y=position.getY(i), s=position.getZ(i), x=position.getX(i);
    tint.copy(jungle).lerp(brush,.26+.23*Math.sin(x*.025+s*.049)).lerp(limestone,
      smooth((1-normal.getY(i))/.74)*.34+(1-smooth((y-OCEAN)/5.7))*.31);
    tint.toArray(data,i*3);
  }
  geometry.setAttribute('color',new T.BufferAttribute(data,3));
  return new T.Mesh(geometry,material);
}

export function makeParadise(world,reverse=false) {
  const rand=seeded(71279), placePalms=palmBatches(), clock={value:0};
  const waterLight={value:1};
  const sun=new T.Vector3().fromArray(paradiseLighting.daylight.sun).normalize();
  const asphalt=stripedAsphalt(width,start,end,[0,...gates,finish],.74);
  const ground=coastalGround(), gritMap=grit(92,[159,146,125],48);
  gritMap.repeat.set(2.1,5.2);
  const deck=new T.MeshStandardMaterial({color:0xc1b9aa,map:gritMap,bumpMap:gritMap,bumpScale:.045,roughness:.88,side:T.DoubleSide});
  const white=metal(0xe5ded2,.58,.16), rail=metal(0x6e96a4,.38,.65), dark=metal(0x334e5e,.59,.33);
  const pylon=new T.MeshStandardMaterial({color:0xc0bab0,map:gritMap,bumpMap:gritMap,bumpScale:.039,roughness:.86});
  const cable=metal(0xc28b4d,.48,.52), amber=metal(0xdfaa52,.54,.34);
  const roofTile=metal(0xa55c45,.95,.047), thatch=metal(0x9f8252,.98,.018), clay=metal(0xbf8570,.93,.03);
  const hardwood=metal(0x7d5940,.82,.08), limestoneWall=metal(0xb29c7d,.87,.07);
  const glass=new T.MeshPhysicalMaterial({color:0x4b7e88,metalness:.32,roughness:.27,clearcoat:.7,envMapIntensity:1.12});
  const lamp=new T.MeshStandardMaterial({color:0xffffe9,emissive:0xf2daa0,emissiveIntensity:.37,roughness:.43});
  rail.side=T.DoubleSide;
  const foamMat=paradiseWater(clock,sun,waterLight,true), oceanMat=paradiseWater(clock,sun,waterLight), fallMat=cascadeWater(clock,waterLight);
  const markers=new Map(), dummy=new T.Object3D();
  let batch=[];
  function box(material,p,w,h,d,yaw=0,shadow=true) {
    const mesh=new T.Mesh(cube,material);
    mesh.position.fromArray(p);
    mesh.scale.set(w,h,d);
    mesh.rotation.y=yaw;
    mesh.castShadow=shadow;
    mesh.receiveShadow=true;
    batch.push(mesh);
    return mesh;
  }
  function beam(material,a,b,w,d=w,shadow=true) {
    const delta=new T.Vector3(b[0]-a[0],b[1]-a[1],b[2]-a[2]);
    const mesh=box(material,a.map((n,i)=>(n+b[i])*.5),w,delta.length(),d,0,shadow);
    mesh.quaternion.setFromUnitVectors(up,delta.normalize());
    return mesh;
  }
  function byRoad(material,s,u,h,w,height,d,shadow=true) {
    return box(material,at(s,u,h),w,height,d,-course(s).yaw,shadow);
  }
  function flush() {
    world.add(...mergeMeshes(batch));
    batch=[];
  }
  function strip(a,b,u0,u1,lift,material,columns=1) {
    const geometry=sheet(Math.ceil((b-a)/1.9),columns,(t,k)=>at(mix(a,b,t),mix(u0,u1,k),lift));
    const m=new T.Mesh(geometry,material);
    m.receiveShadow=true;
    world.add(m);
    return geometry;
  }

  const ocean=new T.Mesh(new T.PlaneGeometry(10500,10000),oceanMat);
  ocean.rotation.x=-Math.PI*.5;
  ocean.position.set(-1950,OCEAN,-1690);
  world.add(ocean);
  for(const [a,b] of [[start,652],[1246,end]]){
    const shore=new T.Mesh(sheet(Math.ceil((b-a)/3),27,(t,k)=>{
      const s=mix(a,b,t), d=beachDistance(s)+mix(68,-1.25,k);
      const [x,,z]=landPoint(s,-d);
      return [x,OCEAN+.026,z];
    }),foamMat);
    shore.renderOrder=1;
    world.add(shore);
  }
  for(const island of [
    {x:-476,z:-1120,rx:184,rz:267,height:111,seed:3.1},
    {x:-771,z:-1580,rx:219,rz:255,height:142,seed:0},
    {x:-1100,z:-2129,rx:304,rz:358,height:188,seed:2.1},
    {x:-770,z:-3018,rx:383,rz:312,height:163,seed:1.2},
    {x:-419,z:-2927,rx:160,rz:290,height:100,seed:9},
    {x:306,z:-3610,rx:330,rz:353,height:109,seed:4.8},
  ])world.add(distantIsland(island,ground));

  const stoneShape=new T.IcosahedronGeometry(1,1), shrubShape=new T.IcosahedronGeometry(1,1);
  const cliffStones=new T.MeshStandardMaterial({color:0xa5977d,roughness:.96});
  const shrubMat=new T.MeshStandardMaterial({color:0x678644,roughness:.94});
  for(let a=start;a<end;a+=103){
    const b=Math.min(end,a+103), road=strip(a,b,-edge,edge,0,asphalt,2);
    const uv=road.attributes.uv;
    for(let i=0;i<uv.count;i++)uv.setY(i,(mix(a,b,uv.getY(i))-start)/(end-start));
    const rocks=new T.InstancedMesh(stoneShape,cliffStones,22), shrubs=new T.InstancedMesh(shrubShape,shrubMat,44);
    let rockCount=0, shrubCount=0;
    const palms=[];
    for(const side of [-1,1]){
      world.add(terrainTile(a,b,side,ground));
      const margin=side*10.49;
      strip(a,b,Math.min(side*edge,margin),Math.max(side*edge,margin),-.078,deck,5);
      const railFace=new T.Mesh(sheet(Math.ceil((b-a)/1.95),4,(t,k)=>{
        const u=side*(edge+.09+.052*Math.sin(k*Math.PI*3));
        return at(mix(a,b,t),u,.40+.28*k);
      }),rail);
      railFace.castShadow=railFace.receiveShadow=true;
      world.add(railFace);
      for(let s=Math.ceil(a/4.25)*4.25;s<b;s+=4.25){
        byRoad(dark,s,side*(edge+.22),.32,.118,.69,.121,false);
        if(Math.round(s/4.25)%3===0)byRoad(side<0?white:amber,s,side*(edge+.048),.624,.066,.079,.148,false);
      }
      for(let s=a+8+rand()*6;s<b-8;s+=13+rand()*12){
        if(channel(s)>.21||nearCascade(s,16))continue;
        const d=side*(11.6+rand()*12);
        const point=landPoint(s,d);
        if(point[1]>OCEAN+1)palms.push({point,scale:.67+rand()*.65,yaw:rand()*Math.PI*2,hue:rand()});
      }
      for(let i=0;i<22;i++){
        const s=mix(a,b,rand()), d=side*(10.55+rand()**1.8*39.5), point=landPoint(s,d);
        if(point[1]<OCEAN+.34||nearCascade(s,9))continue;
        const scale=.22+rand()**2*1.69;
        dummy.position.fromArray(point);
        dummy.position.y+=scale*.19;
        dummy.rotation.set(rand()*.38,rand()*6.28,rand()*.38);
        dummy.scale.set(scale*1.3,scale*(.36+.49*rand()),scale);
        dummy.updateMatrix();
        shrubs.setMatrixAt(shrubCount,dummy.matrix);
        shrubs.setColorAt(shrubCount++,new T.Color().setHSL(.19+rand()*.05,.26+rand()*.19,.51+rand()*.20));
        if(i%2!==0)continue;
        dummy.position.fromArray(landPoint(s,d+side*.71));
        dummy.position.y+=scale*.14;
        dummy.scale.set(scale*.92,scale*.55,scale*.81);
        dummy.updateMatrix();
        rocks.setMatrixAt(rockCount++,dummy.matrix);
      }
    }
    for(const [mesh,count] of [[rocks,rockCount],[shrubs,shrubCount]]){
      mesh.count=count;mesh.castShadow=mesh.receiveShadow=true;
      if(count)world.add(mesh);
    }
    placePalms(world,palms);
    if(channel((a+b)*.5)>.22||a>644&&a<1180){
      strip(a,b,-10.4,10.4,-.87,deck,14);
      for(let s=Math.ceil(a/32)*32;s<b;s+=32){
        const y=course(s).y;
        for(const side of [-1,1]){
          const base=at(s,side*5.86,-1);
          box(pylon,[base[0],(y+OCEAN-11)*.5,base[2]],2.43,y-OCEAN+9.7,3.18,-course(s).yaw);
          byRoad(pylon,s,side*5.86,-1.40,3.49,.78,4.12);
        }
        beam(deck,at(s,-8.9,-1.13),at(s,8.9,-1.13),.90,2.24);
      }
    }
    flush();
  }

  // Twin cable fans, splayed pylons, and deck anchor plates form an original coastal landmark.
  const [spanStart,spanEnd]=PARADISE_SPAN;
  for(const s of [789,1066]){
    for(const side of [-1,1]){
      const foot=at(s,side*12.83,-1.9), knee=at(s,side*12.22,13.7), mid=at(s,side*10.92,31.2), tip=at(s,side*9.85,43.9);
      const p=at(s,side*12.83);
      box(pylon,[p[0],(p[1]+OCEAN-10)*.5,p[2]],3.74,p[1]-OCEAN+10,5.59,-course(s).yaw);
      beam(white,foot,knee,2.1,2.90);
      beam(pylon,knee,mid,1.76,2.5);
      beam(white,mid,tip,1.29,1.82);
      byRoad(dark,s,side*9.85,43.97,1.49,.33,2.0);
      byRoad(lamp,s,side*9.85,44.24,.29,.29,.30,false);
      for(const endSign of [-1,1]){
        const free=endSign<0?s-spanStart:spanEnd-s;
        for(let fan=1;fan<=8;fan++){
          const endpoint=s+endSign*mix(14,Math.min(free-5,129),fan/8);
          const high=at(s,side*mix(11.25,10.10,fan/8),mix(20.8,39.8,fan/8));
          beam(cable,high,at(endpoint,side*9.26,.19),.084,.092);
          byRoad(dark,endpoint,side*9.26,.28,.40,.57,1.34);
        }
      }
    }
    beam(white,at(s,-onTower(34.6),34.6),at(s,onTower(34.6),34.6),1.30,1.65);
    beam(dark,at(s,-onTower(34.6),33.74),at(s,onTower(34.6),33.74),.26,.69);
    flush();
  }
  for(let s=spanStart+8;s<spanEnd-7;s+=29) for(const side of [-1,1]){
    beam(rail,at(s,side*9.83,.15),at(s,side*9.83,5.1),.11,.11);
    beam(rail,at(s,side*9.83,5.0),at(s,side*7.91,5.38),.095,.10);
    byRoad(lamp,s,side*7.85,5.31,.25,.11,.72,false);
  }
  flush();

  function bungalow(s,u,w,d,h,alternate) {
    const [x,y,z]=landPoint(s,u), material=alternate?thatch:roofTile, front=-Math.sign(u);
    box(deck,[x,y+.27,z],w+1.38,.53,d+1.50);
    box(white,[x,y+h*.5+.38,z],w,h,d);
    box(glass,[x,y+1.8,z+d*.509],w*.67,2.41,.062);
    box(glass,[x-Math.sign(u)*(.505*w),y+1.76,z],.071,2.29,d*.63);
    for(let railStep=-.34;railStep<.35;railStep+=.17){
      box(hardwood,[x+front*w*.513,y+1.82,z+d*railStep],.11,2.31,.09,0,false);
    }
    box(hardwood,[x+front*w*.518,y+2.06,z],.085,.09,d*.70,0,false);
    box(deck,[x+front*w*.63,y+.24,z],w*.31,.51,d+.69);
    box(hardwood,[x+front*w*.633,y+2.74,z],w*.32,.17,d+.55);
    for(const end of [-1,1])box(white,[x+front*w*.761,y+1.54,z+end*d*.46],.13,2.7,.15);
    for(let off=-d*.45;off<d*.5;off+=.77)box(deck,[x+front*w*.636,y+.508,z+off],w*.28,.024,.037,0,false);
    for(let j=-1;j<=1;j++)box(dark,[x,y+1.81,z+j*d*.28],w+.16,.08,.082,0,false);
    for(const side of [-1,1]){
      const eave=box(material,[x+side*w*.248,y+h+.97,z],w*.572,.19,d+1.42);
      eave.rotation.z=-side*.285;
      for(let off=-d*.48;off<d*.48;off+=.68){
        const batten=box(alternate?hardwood:clay,[x+side*w*.245,y+h+1.08,z+off],w*.56,.062,.052,0,false);
        batten.rotation.z=eave.rotation.z;
      }
      box(alternate?deck:clay,[x+side*w*.521,y+h+.51,z],.20,.23,d+1.46);
      for(let off=-d*.45;off<d*.55;off+=2.42){
        box(white,[x+side*w*.567,y+1.58,z+off],.108,2.70,.139);
        box(rail,[x+side*w*.578,y+.94,z+off],.10,.088,2.42,0,false);
      }
    }
    box(material,[x,y+h+1.88,z],.19,.21,d+1.48);
  }
  for(const s of [21,54,88,143,179,211,274,2037,2082,2119,2174,2228,2310,2375,2464,2810,2858,2922]){
    const u=sideOf(s)*(19+rand()*7.8);
    bungalow(s,u,6.5+rand()*4.2,7.7+rand()*3.2,2.55+rand()*.82,Math.floor(s/12)%3===0);
    if(s%3===0)bungalow(s+12,u+Math.sign(u)*12,5.2+rand()*3.9,6.7+rand()*3.4,2.58,true);
    if(s%4===0) {
      const [x,y,z]=landPoint(s+16,u);
      box(deck,[x,y+.11,z],8.2,.22,4.3);
      box(glass,[x,y+.225,z],7.80,.035,3.83,0,false);
    }
    flush();
  }
  // Low retaining terraces, grouped seat walls and recessed drainage follow the resort frontage.
  for(const [a,b,side] of [[80,141,1],[171,232,1],[1991,2082,1],[2131,2210,-1],[2247,2323,1],[2382,2457,-1]]){
    for(let s=a;s<b;s+=5.8){
      const u=side*(12.64+Math.sin(s*.051)*.68), [x,y,z]=landPoint(s,u), yaw=-course(s).yaw;
      const h=.46+.36*Math.sin((s-a)/(b-a)*Math.PI);
      box(limestoneWall,[x,y+h*.39,z],1.19,h,5.76,yaw);
      box(deck,[x,y+h*.90,z],1.25,.107,5.78,yaw,false);
      if(Math.round((s-a)/5.8)%3===0){
        box(hardwood,[x,y+h+.09,z],.91,.108,2.78,yaw,false);
        box(dark,[x+side*.60,y+.16,z],.15,.21,1.73,yaw,false);
      }
    }
    flush();
  }

  function panel(s,u,lift,w,h,mat) {
    const p=at(s,u,lift), yaw=-course(s).yaw+(reverse?Math.PI:0);
    box(dark,p,w+.10,h+.09,.10,yaw);
    const mesh=new T.Mesh(new T.PlaneGeometry(w,h),mat);
    mesh.position.fromArray(p);
    mesh.rotation.y=yaw;
    mesh.translateZ(.055);
    world.add(mesh);
  }
  function gantry(s,title,caption) {
    beam(rail,at(s,-10.93,7.01),at(s,10.93,7.01),.31,.35);
    beam(dark,at(s,-10.93,7.8),at(s,10.93,7.8),.16,.19);
    for(let p=-10.9;p<10;p+=1.61)beam(rail,at(s,p,7.03),at(s,p+1.58,7.78),.065,.076);
    for(const side of [-1,1]){
      byRoad(deck,s,side*10.92,.32,.97,.67,1.27);
      byRoad(rail,s,side*10.93,3.55,.28,7.10,.34);
    }
    const map=routeBoard(title,caption,'',false);
    panel(s,0,6.91,7.62,1.67,new T.MeshStandardMaterial({map,roughness:.75}));
    flush();
  }
  const boards=reverse?[[0,'FINISH','CORAL BEACH'],[171,'CORAL BEACH','FINISH AHEAD'],[1242,'TERN SPAN','OCEAN CROSSING'],
    [1944,'CASCADE BLUFFS','CURVES AHEAD'],[2344,'PALM TERRACE','RESORT STRAIGHT'],[finish-8,'PARADISE COAST','LEEWARD POINT']]:
    [[11,'PARADISE COAST','CORAL BEACH'],[611,'TERN SPAN','OCEAN CROSSING'],
    [1237,'CASCADE BLUFFS','CURVES AHEAD'],[2045,'PALM TERRACE','RESORT STRAIGHT'],[3081,'LEEWARD POINT','FINISH AHEAD'],
    [finish,'FINISH','PARADISE COAST']];
  for(const [s,title,caption] of boards)gantry(s,title,caption);
  for(const [a,b] of [[493,627],[1266,1458],[1582,1778],[1941,2190],[2343,2589]]){
    for(let s=a;s<b;s+=14.1){
      const bend=course(s+(reverse?-8:8)).curvature;
      if(Math.abs(bend)<.0038)continue;
      const turn=Math.sign(bend), u=-turn*(edge+.66);
      const arrow=reverse?-turn:turn;
      if(!markers.has(arrow))markers.set(arrow,new T.MeshStandardMaterial({map:chevronFace(arrow),roughness:.72}));
      panel(s,u,1.31,1.29,.63,markers.get(arrow));
      byRoad(dark,s,u,.68,.079,1.32,.094,false);
    }
  }
  flush();

  // Smooth rock shelves and a separate, animated sheet of water on each cliffside.
  const mistTex=texture(128,(ctx,n)=>{
    const g=ctx.createRadialGradient(n*.5,n*.5,4,n*.5,n*.5,n*.49);
    g.addColorStop(0,'#cceefa94');g.addColorStop(.53,'#c3eff349');g.addColorStop(1,'#cceefa00');
    ctx.fillStyle=g;ctx.fillRect(0,0,n,n);
  });
  const mists=[];
  for(const fall of CASCADES) {
    const stream=new T.Mesh(sheet(27,13,(t,k)=>fallsPoint(fall,t,(k-.5)*1.05)),fallMat);
    stream.renderOrder=2;
    world.add(stream);
    const pool=new T.Mesh(new T.CircleGeometry(1,30),new T.MeshStandardMaterial({
      color:0x55b6b8,metalness:.24,roughness:.28,emissive:0x629d9e,emissiveIntensity:.17,
    }));
    pool.position.fromArray(fallsPoint(fall,1));
    pool.position.y=fallBase(fall)-.095;
    pool.rotateX(-Math.PI*.5);
    pool.scale.set(3.8,fall.width*.76,1);
    world.add(pool);
    for(let i=0;i<7;i++){
      const mist=new T.Sprite(new T.SpriteMaterial({map:mistTex,transparent:true,opacity:.4,depthWrite:false}));
      mist.renderOrder=3;
      world.add(mist);
      mists.push({mist,origin:fallsPoint(fall,.96,(i/6-.5)*.93),seed:rand()*7.13});
    }
  }

  let lastMode;
  return {animate(tick,mode,quality){
    clock.value=tick;
    if(mode!==lastMode){
      sun.fromArray(paradiseLighting[mode].sun).normalize();
      waterLight.value=mode==='night'?.21:1;
      lastMode=mode;
    }
    for(const [i,{mist,origin,seed}] of mists.entries()){
      const t=(tick*.63+seed)%1;
      mist.visible=quality!=='Low'||i%2===0;
      mist.position.set(origin[0]-.8*t,origin[1]+2.35*t,origin[2]+Math.sin(t*3.6+seed)*.76);
      mist.scale.set(1.7+t*3.6,1.16+t*1.45,1);
      mist.material.opacity=.43*(1-t)*smooth(t/.16)*(mode==='night'?.45:1);
    }
  }};
}

function nearCascade(s,radius) {
  return CASCADES.some(fall=>Math.abs(s-fall.s)<radius);
}
const sideOf=s=>s<1980?1:Math.floor(s/41)%3===1?-1:1;
const onTower=height=>mix(10.91,9.87,(height-31.2)/12.7);
