import * as T from '../lib/three.module.min.js';
import { ALPINE, BORE_TUNNEL, GLACIER_VIADUCT, ICE_FADE, ICE_ZONES } from './alpine-route.mjs';
import { alpineLand, ravine } from './alpine-terrain.mjs';
import { firBatches } from './alpine-firs.mjs';
import { mergeMeshes, metal, seeded, sheet } from './geometry.mjs';
import { chevronFace, grit, routeBoard } from './materials.mjs';
import { lighting } from './sky.mjs';
import { alpineGround, stripedAsphalt } from './surfaces.mjs';
import { clamp, mix, smooth } from './track.mjs';

export const alpineLighting={
  daylight:{...lighting.daylight,sun:[-.56,.555,.60],zenith:0x246ca3,horizon:0xaac7dc,cloudShade:0x8ba6c1,
    fog:0xa4bdd0,sunlight:0xffeee0,fill:0xc0daf8,groundFill:0x8c9aac,strength:2.83,ambient:1.57,exposure:1.02,haze:.00057},
  sunset:{...lighting.sunset,sun:[-.75,.25,-.58],zenith:0x34557b,horizon:0xdfb5a4,cloudShade:0x8a839c,
    fog:0xbbafba,sunlight:0xffc18b,fill:0xb1c8ef,groundFill:0x8d909a,strength:2.81,ambient:1.57,exposure:1.04,haze:.00068},
};

const {course,worldPoint:at,width,finish,gates}=ALPINE;
const edge=width*.5,start=-105,end=finish+93;
const [entry,exit]=BORE_TUNNEL,[bridgeIn,bridgeOut]=GLACIER_VIADUCT;
const cube=new T.BoxGeometry(1,1,1), up=new T.Vector3(0,1,0);
const powder=new T.Color(0xd9e6ef), packed=new T.Color(0xabbfcf), slate=new T.Color(0x414957), seam=new T.Color(0x7a777b);

function snowRock(geometry,material,background=false) {
  const {position,normal}=geometry.attributes;
  const colors=new Float32Array(position.count*3), shade=new T.Color();
  for(let i=0;i<position.count;i++){
    const x=position.getX(i),y=position.getY(i),z=position.getZ(i);
    const grade=clamp(normal.getY(i),0,1);
    const striation=.52+.23*Math.cos((y+z*.22)*.19+x*.07)+.20*Math.sin(x*.041+z*.027);
    const drift=.18*Math.cos(z*.045-x*.058)+.12*Math.sin(z*.079+x*.029)+.12*striation;
    const coating=smooth((grade+drift-(background?.62:.51))/.33);
    shade.copy(slate).lerp(seam,striation*.68).lerp(packed,coating)
      .lerp(powder,coating*smooth((grade+.16)/1.07));
    shade.multiplyScalar(.90+striation*.16);
    shade.toArray(colors,i*3);
  }
  geometry.setAttribute('color',new T.BufferAttribute(colors,3));
  return new T.Mesh(geometry,material);
}

function peak({x,z,rx,rz,height,phase},material) {
  const geometry=sheet(65,64,(t,k)=>{
    const u=k*2-1, v=t*2-1;
    const nx=u+.16*v+.045*Math.sin(v*5+phase);
    const nz=v+.09*Math.sin(u*4-phase);
    const direction=Math.atan2(nz,nx), r=Math.hypot(nx,nz);
    const ridges=.86+.092*Math.cos(direction*3+phase)+.058*Math.sin(direction*5-phase);
    const footprint=Math.max(0,1-r/ridges), head=footprint**.93;
    const scree=footprint*(.072*Math.sin(u*17+v*8+phase)+.051*Math.sin(u*21-v*26)+.027*Math.cos(v*64+u*23));
    const secondary=Math.max(0,1-Math.hypot((u-.27)*1.15,v+.18)/.58)**1.18;
    return [x+u*rx,-66+height*(head+scree+secondary*.33),z-v*rz];
  });
  return snowRock(geometry,material,true);
}

function terrain(a,b,side,material) {
  const closeBend=a<790||a>1240&&a<2140;
  const geometry=sheet(Math.ceil((b-a)/(closeBend?3.6:5.6)),35,(t,k)=>{
    const distance=edge+(side<0?296:342)*(side<0?1-k:k)**2.08;
    return alpineLand(mix(a,b,t),side*distance);
  });
  const mesh=snowRock(geometry,material);
  mesh.receiveShadow=true;
  mesh.castShadow=side>0 && (closeBend || a<exit&&b>entry);
  return mesh;
}

export function makeAlpine(world,reverse=false) {
  const random=seeded(52068), placeFirs=firBatches();
  const snow=alpineGround();
  const asphalt=stripedAsphalt(width,start,end,[0,...gates,finish],0,null,{zones:ICE_ZONES,fade:ICE_FADE,tunnel:BORE_TUNNEL});
  const graniteMap=grit(401,[123,126,134],63);
  graniteMap.repeat.set(2,4);
  const cement=new T.MeshStandardMaterial({color:0xafafb6,map:graniteMap,bumpMap:graniteMap,bumpScale:.065,roughness:.88,side:T.DoubleSide});
  const lining=new T.MeshStandardMaterial({color:0x747e87,map:graniteMap,bumpMap:graniteMap,bumpScale:.031,
    roughness:.72,emissive:0x414d56,emissiveIntensity:.23,side:T.DoubleSide});
  const steel=metal(0xa9b6c2,.38,.61), dark=metal(0x384956,.66,.39), orange=metal(0xe56f25,.59,.19);
  const pale=metal(0xdbe3e5,.83,.05), timber=metal(0x805146,.91,.11), roof=metal(0x455669,.81,.27);
  const roofSnow=metal(0xd8eaf3,.86,.07);
  const darkGranite=metal(0x5d6670,.88,.10);
  const glass=new T.MeshPhysicalMaterial({color:0x4c7888,roughness:.28,metalness:.32,clearcoat:.55});
  const stripLight=new T.MeshStandardMaterial({color:0xf8f7e8,emissive:0xffefca,emissiveIntensity:1.12});
  const safetyLight=new T.MeshStandardMaterial({color:0xedaf60,emissive:0xff8e3a,emissiveIntensity:.54});
  const bridgeSteel=metal(0x577587,.51,.49);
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
  function byRoad(material,s,u,h,w,height,d,shadow=true) {
    return box(material,at(s,u,h),w,height,d,-course(s).yaw,shadow);
  }
  function beam(material,a,b,w,d=w,shadow=true) {
    const delta=new T.Vector3(b[0]-a[0],b[1]-a[1],b[2]-a[2]);
    const mesh=box(material,a.map((v,i)=>(v+b[i])*.5),w,delta.length(),d,0,shadow);
    mesh.quaternion.setFromUnitVectors(up,delta.normalize());
    return mesh;
  }
  function flush() {
    world.add(...mergeMeshes(batch));
    batch=[];
  }
  function surface(geometry,mat,shade=true) {
    const mesh=new T.Mesh(geometry,mat);
    mesh.receiveShadow=shade;
    world.add(mesh);
    return mesh;
  }

  // Separate rock masses give the snowy skyline depth from both mountain traverses.
  for(const [x,z,rx,rz,height,phase] of [
    [-400,-800,339,400,363,2],[-562,-1150,352,429,465,5.6],[387,-930,290,420,351,1.5],
    [584,-1504,434,542,496,.9],[-553,-1878,393,493,524,4],[-356,-2175,327,493,432,2.4],
    [401,-2072,299,377,400,4.7],[-556,-2818,491,526,502,7],[412,-2932,377,463,488,1.7],
    [-31,-3652,423,460,510,2.9],[-605,-3400,417,438,496,5.5],
  ])world.add(peak({x,z,rx,rz,height,phase},snow));

  const boulderGeometry=new T.IcosahedronGeometry(1,1), rockMaterial=new T.MeshStandardMaterial({color:0x747c87,roughness:.95});
  const snowcapMaterial=new T.MeshStandardMaterial({color:0xc8d9e9,roughness:.92});
  const dummy=new T.Object3D();
  for(let a=start;a<end;a+=94){
    const b=Math.min(end,a+94), rows=Math.ceil((b-a)/2.05);
    const deck=sheet(rows,4,(t,k)=>at(mix(a,b,t),mix(-edge,edge,k)));
    for(let i=0;i<deck.attributes.uv.count;i++){
      const uv=deck.attributes.uv;
      uv.setY(i,(mix(a,b,uv.getY(i))-start)/(end-start));
    }
    surface(deck,asphalt);
    const trees=[], rock=new T.InstancedMesh(boulderGeometry,rockMaterial,14);
    const caps=new T.InstancedMesh(boulderGeometry,snowcapMaterial,14);
    let stones=0;
    for(const side of [-1,1]){
      world.add(terrain(a,b,side,snow));
      const rail=sheet(rows,5,(t,k)=>at(mix(a,b,t),side*(edge+.08+.053*Math.cos(k*4*Math.PI)),.37+k*.31));
      const guard=surface(rail,steel);
      guard.material.side=T.DoubleSide;
      guard.castShadow=true;
      for(let s=Math.ceil(a/4.1)*4.1;s<b;s+=4.1){
        byRoad(dark,s,side*(edge+.24),.24,.15,.93,.16,false);
        if(Math.round(s/4.1)%3!==0 || s>=entry&&s<=exit)continue;
        const u=side*(edge+.61);
        byRoad(orange,s,u,1.01,.099,2.04,.102,false);
        byRoad(pale,s,u,1.72,.111,.23,.112,false);
      }
      for(let j=0;j<30;j++){
        const s=mix(a+1,b-1,random()), d=12.3+random()**1.4*(s<795?74:54);
        if(s>entry-35&&s<exit+42 || ravine(s)>.43 || side>0&&d<32&&s>1380&&s<1850)continue;
        const height=(s>1230?.63:.90)+random()**1.2*.83;
        if(s>2220&&random()>.46)continue;
        trees.push({point:alpineLand(s,side*d),scale:height,yaw:random()*Math.PI*2,tone:random()});
      }
      for(let j=0;j<7;j++){
        const s=mix(a+1,b-1,random()), u=side*(13+random()**1.8*20);
        if(s>entry-15&&s<exit+25 || ravine(s)>.53)continue;
        const p=alpineLand(s,u), size=.38+random()**1.8*2.41;
        const grade=Math.abs(alpineLand(s,u+1.65)[1]-alpineLand(s,u-1.65)[1])/3.3;
        if(grade>.87)continue;
        dummy.position.fromArray(p);
        dummy.position.y-=size*.15;
        dummy.rotation.set(random()*.45,random()*Math.PI*2,random()*.48);
        dummy.scale.set(size*.97,size*(.63+random()*.38),size*(.61+random()*.29));
        dummy.updateMatrix();
        rock.setMatrixAt(stones,dummy.matrix);
        dummy.position.y+=size*.40;
        dummy.scale.multiply(new T.Vector3(.86,.38,.94));
        dummy.updateMatrix();
        caps.setMatrixAt(stones++,dummy.matrix);
      }
    }
    if(stones){
      rock.count=caps.count=stones;
      rock.castShadow=rock.receiveShadow=caps.receiveShadow=true;
      world.add(rock,caps);
    }
    placeFirs(world,trees);
    flush();
  }

  function board(s,u,lift,w,h,map) {
    const p=at(s,u,lift), yaw=-course(s).yaw+(reverse?Math.PI:0);
    box(dark,p,w+.07,h+.07,.10,yaw);
    const sign=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshStandardMaterial({map,roughness:.68}));
    sign.position.fromArray(p);
    sign.rotation.y=yaw;
    sign.translateZ(.055);
    world.add(sign);
  }
  function gantry(s,title,caption,warning=false) {
    for(const side of [-1,1]){
      const u=side*10.08;
      byRoad(cement,s,u,.40,.89,.83,1.06);
      byRoad(dark,s,u,3.47,.31,7.05,.34);
    }
    beam(steel,at(s,-10.27,6.45),at(s,10.27,6.45),.31,.27);
    beam(dark,at(s,-10.27,7.19),at(s,10.27,7.19),.20,.20);
    for(let u=-10.1;u<9;u+=1.25)beam(steel,at(s,u,6.46),at(s,u+1.22,7.19),.079,.071);
    board(s,0,6.45,7.2,1.56,routeBoard(title,caption,'',warning));
    flush();
  }
  const signs=reverse?[[0,'FINISH','LARCH VALLEY'],[654,'SNOWGLASS','HAIRPIN AHEAD',true],
    [1202,'BORE TUNNEL','LIGHTS ON'],[1779,'GLACIER SHELF','HAIRPIN AHEAD',true],
    [bridgeOut+42,'GLACIER VIADUCT','ICE ON BRIDGE',true],[finish-13,'ALPINE SUMMIT','SUMMIT REACH']]:
    [[12,'ALPINE SUMMIT','LARCH VALLEY'],[352,'SNOWGLASS','HAIRPIN AHEAD',true],
    [851,'BORE TUNNEL','LIGHTS ON'],[1490,'GLACIER SHELF','HAIRPIN AHEAD',true],
    [bridgeIn-28,'GLACIER VIADUCT','ICE ON BRIDGE',true],[2210,'SUMMIT REACH','UPPER PASS'],[finish,'FINISH','ALPINE SUMMIT']];
  for(const [s,title,caption,warning] of signs){
    gantry(s,title,caption,warning);
  }
  for(const [{from,to},side] of [[ICE_ZONES[0],1],[ICE_ZONES[1],1],[ICE_ZONES[2],-1]]){
    const s=reverse?to+66:from-66, u=side*(edge+1.46);
    for(const du of [-.69,.69])byRoad(steel,s,u+du,.88,.064,1.76,.085,false);
    board(s,u,1.93,2.46,1.21,routeBoard('ICE','BRAKE AHEAD','',true));
  }
  const arrowMaps=[chevronFace(-1),chevronFace(1)];
  for(const [a,b] of [[396,559],[1530,1684],[2216,2468]]){
    for(let s=a;s<b;s+=12){
      const bend=course(s+(reverse?-14:14)).curvature;
      if(Math.abs(bend)<.006)continue;
      const side=-Math.sign(bend), u=side*(edge+.79);
      board(s,u,1.53,1.6,.74,arrowMaps[Number(reverse?bend<0:bend>0)]);
      byRoad(steel,s,u,.78,.089,1.56,.088,false);
    }
  }
  flush();

  // A bore through the rock, with structural rings and amber emergency alcoves.
  const half=9.81, roofAt=u=>5.06+2.19*(1-(Math.abs(u)/half)**4);
  for(let a=entry;a<exit;a+=35){
    const b=Math.min(exit,a+35), rows=Math.ceil((b-a)/2.8);
    const shell=surface(sheet(rows,16,(t,k)=>{
      const u=mix(-half,half,k);
      return at(mix(a,b,t),u,roofAt(u));
    }),lining);
    shell.castShadow=true;
    for(const side of [-1,1]){
      const wall=surface(sheet(rows,4,(t,k)=>at(mix(a,b,t),side*half,mix(-.7,5.08,k))),lining);
      wall.castShadow=true;
      surface(sheet(rows,1,(t,k)=>at(mix(a,b,t),side*(half-.023),mix(.76,1.11,k))),cement);
      surface(sheet(rows,2,(t,k)=>at(mix(a,b,t),side*(half-.037),mix(-.38,.75,k))),dark);
      for(let s=Math.ceil(a/6)*6;s<b;s+=6){
        byRoad(dark,s,side*(half-.078),2.57,.23,5.25,.16,false);
        byRoad(orange,s,side*(half-.15),.88,.095,.14,.67,false);
        byRoad(dark,s,side*4.45,6.86,.35,.19,3.73,false);
        byRoad(stripLight,s,side*4.45,6.73,.24,.063,3.62,false);
        if(Math.round(s/6)%3===0){
          beam(dark,at(s,side*2.75,7.03),at(s,side*8.78,6.26),.14,.21,false);
          byRoad(steel,s,side*(half-.14),2.51,.15,.32,3.19,false);
        }
      }
    }
    flush();
  }
  for(const s of [entry,exit]){
    const widening=1.42;
    const face=s===entry?-1:1;
    for(const side of [-1,1]){
      byRoad(cement,s,side*(half+widening*.5),2.55,widening,6.24,3.2);
      byRoad(dark,s,side*(half+widening+.06),3.55,.18,7.47,3.28);
      byRoad(safetyLight,s-.99,side*(half-.31),2.9,.18,.35,.27,false);
      for(let tier=0;tier<3;tier++){
        const u=side*(half+2.22+tier*.69), h=1.52-tier*.19;
        byRoad(cement,s+1.37,u,h*.50,1.31,h,10.5-tier*.95);
      }
      for(let i=0;i<3;i++){
        const atS=s+face*(5.10+3.08*i), u=side*(half+1.25+.63*i);
        const y=2.38-i*.39;
        byRoad(darkGranite,atS,u,y*.5,1.17,y,3.39);
        byRoad(roofSnow,atS,u,y+.084,1.21,.18,3.26,false);
        byRoad(orange,atS,u-side*.64,.95,.071,.61,.092,false);
      }
    }
    for(let i=0;i<14;i++){
      const a=mix(-half-1.42,half+1.42,i/14), b=mix(-half-1.42,half+1.42,(i+1)/14);
      const h=u=>roofAt(clamp(u,-half,half))+.65;
      beam(cement,at(s,a,h(a)),at(s,b,h(b)),1.38,3.25);
      const rim=s+face*1.72;
      beam(darkGranite,at(rim,a,h(a)-.18),at(rim,b,h(b)-.18),.19,.34,false);
      if(i>0&&i<13)beam(roofSnow,at(rim,a,h(a)+.72),at(rim,b,h(b)+.72),.16,.38,false);
    }
    byRoad(dark,s,0,8.19,5.74,.28,2.81);
    flush();
  }
  const cap=sheet(52,24,(t,k)=>{
    const s=mix(entry+.8,exit-.8,t), u=mix(-16.8,16.8,k);
    const hill=smooth(t/.14)*smooth((1-t)/.14);
    const rise=hill*(12+8*Math.cos(t*7+k*2.7))*(1-Math.abs(u)/20);
    return at(s,u,roofAt(clamp(u,-half,half))+.80+rise+1.13*Math.sin(s*.066+u*.38)**2);
  });
  const capMesh=snowRock(cap,snow);
  capMesh.castShadow=capMesh.receiveShadow=true;
  world.add(capMesh);
  for(const [s,side] of [[966,-1],[1002,1],[1046,-1],[1082,1],[1118,-1]]){
    byRoad(dark,s,side*(half-.11),1.28,.18,2.71,2.1);
    byRoad(orange,s,side*(half-.215),1.29,.052,2.38,1.54);
    byRoad(safetyLight,s,side*(half-.30),2.68,.08,.16,1.15,false);
  }
  flush();

  // The deck spans the ravine, with piers and braces extending into the cut.
  surface(sheet(96,12,(t,k)=>at(mix(bridgeIn-18,bridgeOut+17,t),mix(-edge,edge,k),-.83)),cement);
  for(const side of [-1,1]){
    const web=sheet(90,3,(t,k)=>at(mix(bridgeIn-18,bridgeOut+17,t),side*edge,mix(-.85,-.06,k)));
    surface(web,cement).castShadow=true;
    surface(sheet(90,3,(t,k)=>at(mix(bridgeIn,bridgeOut,t),side*(edge+mix(.35,1.6,k)),-.21)),bridgeSteel);
    for(let s=bridgeIn+3;s<bridgeOut;s+=7.8){
      const u=side*(edge+1.57), next=Math.min(s+7.8,bridgeOut);
      byRoad(bridgeSteel,s,u,.37,.10,1.13,.11,false);
      beam(bridgeSteel,at(s,u,.87),at(next,u,.87),.078,.09,false);
      beam(bridgeSteel,at(s,u,.37),at(next,u,.37),.048,.051,false);
      if(Math.round((s-bridgeIn)/7.8)%4===0)byRoad(safetyLight,s,u,.93,.13,.13,.13,false);
    }
  }
  for(let s=bridgeIn+19;s<bridgeOut;s+=32){
    const drop=17+ravine(s)*57;
    for(const side of [-1,1]){
      const u=side*4.56;
      byRoad(cement,s,u,-drop*.51,2.05,drop,3.55);
      beam(dark,at(s,u,-12.5),at(s,side*7.61,-.79),.73,1.52);
    }
    beam(cement,at(s,-6.9,-1.72),at(s,6.9,-1.72),1.14,1.68);
  }
  flush();

  function lodge(s,u,w,d,h) {
    const [x,y,z]=alpineLand(s,u);
    box(cement,[x,y+.48,z],w+.61,1.31,d+.64);
    box(timber,[x,y+h*.50+.79,z],w,h,d);
    box(glass,[x,y+2.36,z+d*.504],w*.78,1.53,.089);
    box(glass,[x+Math.sign(-u)*w*.504,y+2.31,z],.08,1.37,d*.71);
    for(const side of [-1,1]){
      const xc=x+side*w*.248;
      const eave=box(roof,[xc,y+h+1.49,z],w*.605,.20,d+1.42);
      eave.rotation.z=-side*.39;
      const snowCover=box(roofSnow,[xc-side*.05,y+h+1.64,z],w*.59,.15,d+1.25);
      snowCover.rotation.z=eave.rotation.z;
      box(dark,[x+side*w*.56,y+1.03,z],1.24,.19,d+.52);
    }
    for(let pane=-1;pane<=1;pane++)box(pale,[x+pane*w*.173,y+2.37,z+d*.513],.095,1.64,.098,0,false);
    box(cement,[x+w*.26,y+h+2.55,z-d*.15],.77,2.19,.80);
    box(roof,[x+w*.26,y+h+3.65,z-d*.15],.96,.19,1.01);
    flush();
  }
  for(const [s,u,w,d,h] of [[55,-18.9,10.3,9.6,3.5],[98,-21.1,8.0,7.9,2.8],[140,18.4,9.2,7.9,3.71],
    [2319,-16.5,9.8,11.7,3.71],[2354,-23.2,7.1,7.9,2.7],[2727,17.6,11.7,11.8,4.41],[2770,19.9,8.7,9.1,2.9]])lodge(s,u,w,d,h);

  // Stone-faced snowbanks break up the long slopes by the rail and expose the cut below the viaduct.
  const glacialSeed=seeded(92851), tint=new T.Color();
  for(const [a,b,side] of [[413,524,1],[1328,1516,1],[1620,1765,1],[1874,1989,-1],[2095,2199,1]]){
    const ledges=new T.InstancedMesh(boulderGeometry,darkGranite,30);
    const shelves=new T.InstancedMesh(boulderGeometry,snowcapMaterial,30);
    for(let i=0;i<ledges.count;i++){
      const s=mix(a,b,glacialSeed()), u=side*(16+glacialSeed()**1.85*18), size=.64+glacialSeed()**1.68*2.75;
      dummy.position.fromArray(alpineLand(s,u));
      dummy.position.y-=size*.22;
      dummy.rotation.set(glacialSeed()*.42,glacialSeed()*Math.PI*2,-.17+glacialSeed()*.31);
      dummy.scale.set(size*(1.11+glacialSeed()*.51),size*(.63+glacialSeed()*.19),size*(.84+glacialSeed()*.40));
      dummy.updateMatrix();
      ledges.setMatrixAt(i,dummy.matrix);
      ledges.setColorAt(i,tint.setRGB(.67+glacialSeed()*.32,.72+glacialSeed()*.26,.77+glacialSeed()*.21));
      dummy.position.y+=size*.42;
      dummy.scale.set(dummy.scale.x*.84,dummy.scale.y*.36,dummy.scale.z*.88);
      dummy.updateMatrix();
      shelves.setMatrixAt(i,dummy.matrix);
    }
    ledges.castShadow=ledges.receiveShadow=shelves.receiveShadow=true;
    world.add(ledges,shelves);
  }

  const pools=Array.from({length:3},()=>{
    const light=new T.PointLight(0xcddff2,0,22,2);
    world.add(light);
    return light;
  });
  return {animate(s){
    if(reverse)s=finish-s;
    const nearest=Math.round(s/12)*12;
    for(const [i,pool] of pools.entries()){
      const station=nearest+(i-1)*12;
      pool.position.fromArray(at(station,0,5.35));
      const blend=smooth((station-entry)/22)*smooth((exit-station)/22);
      pool.intensity=42*blend*smooth((20-Math.abs(s-station))/11);
    }
  }};
}
