import * as T from '../lib/three.module.min.js';
import { TOKYO, TOKYO_TUNNEL } from './tokyo-route.mjs';
import { chevronFace, grit, routeBoard, texture } from './materials.mjs';
import { mergeMeshes, metal, seeded, sheet } from './geometry.mjs';
import { seaSurface, stripedAsphalt } from './surfaces.mjs';
import { clamp, mix, smooth } from './track.mjs';

export const tokyoLighting={
  night:{sun:[-.51,.35,-.786],zenith:0x090f24,horizon:0x242b49,cloudLight:0x384569,cloudShade:0x22293c,
    fog:0x252b46,sunlight:0xa6bfff,fill:0xb5c7ec,groundFill:0x35405f,strength:.48,ambient:1.12,
    bounce:.17,exposure:1.19,haze:.00122},
};

const {course,worldPoint:at,width,finish,gates}=TOKYO;
const edge=width*.5, start=-94,end=finish+94, lampPitch=24;
const [tin,tout]=TOKYO_TUNNEL;
const cube=new T.BoxGeometry(1,1,1), up=new T.Vector3(0,1,0);

// A single texture holds the curtain wall and its lit windows. Variants differ in color and occupancy.
function windowTexture(seed,color) {
  return texture(256,(ctx,n)=>{
    const rand=seeded(seed);
    ctx.fillStyle='#1d283b';
    ctx.fillRect(0,0,n,n);
    for(let floor=0;floor<8;floor++)for(let col=0;col<8;col++) {
      const x=col*32,y=floor*32, lit=rand()<.43;
      ctx.fillStyle=lit?(rand()>.38?color:'#c4ab87'):(rand()>.65?'#40506d':'#233347');
      ctx.globalAlpha=lit?.57+rand()*.40:1;
      ctx.fillRect(x+3,y+5,25,21);
      ctx.globalAlpha=1;
      ctx.fillStyle=lit?'#d3d6d952':'#070a13bc';
      ctx.fillRect(x+4,y+22,24,3);
      ctx.fillStyle='#131827ab';
      ctx.fillRect(x+16,y+4,1,22);
      if(lit && rand()>.67)ctx.fillRect(x+7,y+9,17,4);
    }
    for(let i=0;i<740;i++){
      ctx.fillStyle=rand()>.52?'#a5b4ce16':'#10142922';
      ctx.fillRect(rand()*n,rand()*n,1+rand()*2,1+rand()*2);
    }
  });
}

function curtainWall(map,color) {
  map.wrapS=map.wrapT=T.RepeatWrapping;
  const mat=new T.MeshStandardMaterial({color,map,emissive:color,emissiveMap:map,emissiveIntensity:.74,
    metalness:.32,roughness:.47});
  // Windows are a fixed architectural scale whether this mesh is a podium or a tall tower.
  mat.onBeforeCompile=shader=>{
    const varying='varying vec3 facadePoint;';
    shader.vertexShader=shader.vertexShader.replace('#include <common>','#include <common>\n'+varying)
      .replace('#include <begin_vertex>','#include <begin_vertex>\nfacadePoint=(modelMatrix*vec4(position,1.)).xyz;');
    shader.fragmentShader=shader.fragmentShader.replace('#include <common>','#include <common>\n'+varying)
      .replace('#include <map_fragment>',`
        vec3 wallFace=abs(normalize(cross(dFdx(facadePoint),dFdy(facadePoint))));
        vec2 facadeUV=vec2(mix(facadePoint.z,facadePoint.x,step(wallFace.x,wallFace.z)),facadePoint.y)
          /vec2(15.2,25.6);
        ${T.ShaderChunk.map_fragment.replace('vMapUv','facadeUV')}
      `)
      .replace('#include <emissivemap_fragment>',T.ShaderChunk.emissivemap_fragment.replace('vEmissiveMapUv','facadeUV'));
  };
  return mat;
}

function neonArtwork({local,latin,caption,color}) {
  return texture(512,(ctx,n)=>{
    ctx.fillStyle='#0b1325';
    ctx.fillRect(0,0,n,n);
    const glow=ctx.createLinearGradient(0,0,n,n);
    glow.addColorStop(0,color+'33');glow.addColorStop(1,'#14233a');
    ctx.fillStyle=glow;ctx.fillRect(0,0,n,n);
    ctx.strokeStyle=color;ctx.lineWidth=7;ctx.strokeRect(17,17,n-34,n-34);
    ctx.textAlign='center';
    ctx.fillStyle=color;
    ctx.font='700 162px "Hiragino Sans", system-ui, sans-serif';
    ctx.fillText(local,n*.5,224,422);
    ctx.fillStyle='#f1f7ff';
    ctx.font='800 65px system-ui,sans-serif';
    ctx.fillText(latin,n*.5,332,428);
    ctx.fillStyle=color;ctx.font='700 25px system-ui,sans-serif';
    ctx.fillText(caption,n*.5,421,418);
    ctx.fillRect(97,362,n-194,2);
    for(let i=0;i<9;i++)ctx.fillRect(38+i*12,51,7,5);
  });
}

const brands=[
  {local:'夜光',latin:'YAKO',caption:'ARCADE',color:'#ff62ad'},
  {local:'珈琲',latin:'KIRI',caption:'COFFEE',color:'#ffd788'},
  {local:'蒼',latin:'AOI',caption:'MEDIA',color:'#64efff'},
  {local:'東口',latin:'EAST GATE',caption:'METRO',color:'#c5d7ff'},
];

export function makeTokyo(world,reverse=false) {
  const roadway=new T.Group(), rand=seeded(2910783);
  const direction=reverse?-1:1, facing=reverse?Math.PI:0;
  const physical=s=>reverse?finish-s:s;
  const asphalt=stripedAsphalt(width,start,end,[0,...gates,finish],.05,true);
  world.add(roadway);
  const gritMap=grit(891,[107,112,120],57);
  gritMap.repeat.set(2,5);
  const concrete=new T.MeshStandardMaterial({color:0x87919d,map:gritMap,bumpMap:gritMap,bumpScale:.050,roughness:.79,side:T.DoubleSide});
  const cleanPanel=new T.MeshStandardMaterial({color:0x586b7e,map:gritMap,emissive:0x36475b,emissiveIntensity:.28,
    bumpMap:gritMap,bumpScale:.022,metalness:.17,roughness:.61,side:T.DoubleSide});
  const steel=metal(0x526780,.45,.68), dark=metal(0x171f2b,.61,.48), column=metal(0x2b3545,.76,.12);
  const polished=metal(0x596c7c,.31,.59), jade=metal(0x1e424a,.46,.40);
  steel.side=T.DoubleSide;
  const white=new T.MeshStandardMaterial({color:0xdeebfb,emissive:0xbbdbff,emissiveIntensity:2.35});
  const blue=new T.MeshStandardMaterial({color:0x56cbed,emissive:0x38bce2,emissiveIntensity:2.2});
  const rose=new T.MeshStandardMaterial({color:0xf894bf,emissive:0xe93579,emissiveIntensity:1.95});
  const amber=new T.MeshStandardMaterial({color:0xf6d79e,emissive:0xffad52,emissiveIntensity:1.34});
  const aqua=metal(0x335563,.36,.77);
  const buildingLight=[0xadc1ea,0x97bad8,0xd2bbac,0xa0c7c7];
  const facades=buildingLight.map((color,i)=>{
    const map=windowTexture(901+i,['#bad6ff','#aac7ed','#f3ce93','#85c6d6'][i]);
    return curtainWall(map,color);
  });
  const signs=brands.map(brand=>{
    const map=neonArtwork(brand);
    return new T.MeshStandardMaterial({map,emissive:0xffffff,emissiveMap:map,emissiveIntensity:1.9,roughness:.59});
  });
  const routeSigns=new Map(), arrowMat=[-1,1].map(direction=>{
    const map=chevronFace(direction);
    return new T.MeshStandardMaterial({map,emissiveMap:map,emissive:0xe5c777,emissiveIntensity:.57,roughness:.72});
  });
  const clock={value:0};

  let batch=[];
  function box(mat,p,w,h,d,yaw=0,shadow=true) {
    const mesh=new T.Mesh(cube,mat);
    mesh.position.fromArray(p);
    mesh.scale.set(w,h,d);
    mesh.rotation.y=yaw;
    mesh.castShadow=shadow;
    mesh.receiveShadow=true;
    batch.push(mesh);
    return mesh;
  }
  function byRoad(mat,s,u,h,w,height,d,shadow=true) {
    return box(mat,at(s,u,h),w,height,d,-course(s).yaw,shadow);
  }
  function beam(mat,a,b,w,d=w,shadow=true) {
    const delta=new T.Vector3().fromArray(b).sub(new T.Vector3().fromArray(a));
    const mesh=box(mat,a.map((n,i)=>(n+b[i])*.5),w,delta.length(),d,0,shadow);
    mesh.quaternion.setFromUnitVectors(up,delta.normalize());
    return mesh;
  }
  function flush() {
    world.add(...mergeMeshes(batch));
    batch=[];
  }
  function strip(a,b,from,to,lift,mat,columns=2,parent=world) {
    const geometry=sheet(Math.ceil((b-a)/2.1),columns,(t,k)=>at(mix(a,b,t),mix(from,to,k),lift));
    const mesh=new T.Mesh(geometry,mat);
    mesh.receiveShadow=true;
    parent.add(mesh);
    return mesh;
  }
  function board(s,u,lift,w,h,material,yawOffset=0) {
    const p=at(s,u,lift), yaw=-course(s).yaw+yawOffset;
    box(dark,p,w+.17,h+.17,.19,yaw);
    const face=new T.Mesh(new T.PlaneGeometry(w,h),material);
    face.position.fromArray(p);
    face.rotation.y=yaw;
    face.translateZ(.102);
    world.add(face);
    return face;
  }
  function wayfinding(s,heading,sub,warning=false) {
    for(const side of [-1,1]){
      byRoad(dark,s,side*10.63,3.18,.23,6.76,.26);
      byRoad(concrete,s,side*10.63,.26,.72,.62,.74);
    }
    beam(steel,at(s,-10.63,6.63),at(s,10.63,6.63),.22,.35);
    beam(dark,at(s,-10.63,7.50),at(s,10.63,7.50),.16,.19);
    for(let u=-10;u<9;u+=1.65)beam(steel,at(s,u,6.66),at(s,u+1.65,7.47),.071);
    if(!routeSigns.has(heading)){
      const map=routeBoard(heading,sub,'',warning);
      routeSigns.set(heading,new T.MeshStandardMaterial({map,emissiveMap:map,emissive:0xffffff,emissiveIntensity:warning?.49:.63}));
    }
    board(s,0,6.72,6.9,1.64,routeSigns.get(heading),facing);
    byRoad(white,s-.06,0,7.56,6.94,.037,.16,false);
    flush();
  }
  function tower(s,u,w,d,h,kind) {
    const [x,,z]=at(s,u);
    const base=-1.48+rand()*.75;
    const slab=kind%2===0?steel:column, wall=facades[kind%facades.length];
    const belt=kind%3===0?.53:kind%3===1?.69:1;
    const lower=h*belt, top=h-lower;
    box(column,[x,base+3.3,z],w+1.5,6.6,d+1.55);
    box(wall,[x,base+6.55+lower*.5,z],w,lower,d,0,false);
    if(top>0){
      box(facades[(kind+1)%facades.length],[x-w*.10,base+lower+top*.5+6.55,z-d*.05],w*.72,top,d*.77,0,false);
      box(slab,[x,base+lower+6.77,z],w+.28,.49,d+.27,0,false);
    }
    for(let y=base+13;y<base+h+4;y+=9.9) {
      const upper=y>base+lower+6.55;
      box(slab,[x-(upper?w*.1:0),y,z-(upper?d*.05:0)],(upper?.72:1)*w+.26,.20,(upper?.77:1)*d+.28,0,false);
    }
    box(slab,[x-(top>0?w*.10:0),base+h+6.75,z],(top>0?.74:1.04)*w,.73,(top>0?.78:1.04)*d,0,false);
    box(dark,[x,base+h+8.76,z-d*.18],w*.35,3.1,d*.37,0,false);
    if(kind%5===1){
      box(steel,[x,base+h+14.88,z-d*.18],.14,10.8,.14,0,false);
      box(rose,[x,base+h+20.3,z-d*.18],.21,.23,.21,0,false);
    }
    if(kind%4===2) {
      box(kind%2===0?blue:amber,[x+w*.47,base+6.6+lower*.48,z+d*.51],.112,lower*.92,.12,0,false);
    }
  }

  for(let a=start;a<end;a+=100){
    const b=Math.min(a+100,end);
    const road=strip(a,b,-edge,edge,0,asphalt,28,roadway);
    const uv=road.geometry.attributes.uv;
    for(let i=0;i<uv.count;i++)uv.setY(i,(mix(a,b,uv.getY(i))-start)/(end-start));

    // The elevated road has a solid fascia, walkways, bracing and near-road crash rails.
    strip(a,b,-10.10,10.10,-.80,concrete,16);
    for(const side of [-1,1]){
      const u=side*(edge+.08), outer=side*10.05, light=side>0?blue:rose;
      strip(a,b,Math.min(outer,side*edge),Math.max(outer,side*edge),-.075,concrete,4);
      const edgeWall=new T.Mesh(sheet(Math.ceil((b-a)/2),4,(t,k)=>at(mix(a,b,t),outer,mix(-.82,.22,k))),concrete);
      edgeWall.castShadow=true;world.add(edgeWall);
      const rail=new T.Mesh(sheet(Math.ceil((b-a)/2.1),3,(t,k)=>at(mix(a,b,t),u+side*.045*Math.sin(k*Math.PI*3),.38+k*.30)),steel);
      rail.castShadow=rail.receiveShadow=true;world.add(rail);
      for(let s=Math.ceil(a/4.2)*4.2;s<b;s+=4.2) {
        byRoad(dark,s,side*(edge+.205),.30,.11,.67,.124,false);
        if(Math.round(s/4.2)%2===0)byRoad(light,s,u-side*.06,.618,.075,.052,.128,false);
      }
      for(let s=Math.ceil(a/lampPitch)*lampPitch;s<b;s+=lampPitch) {
        if(s>tin-5&&s<tout+5)continue;
        const base=side*9.75, head=side*6.05;
        beam(steel,at(s,base,.27),at(s,base,6.17),.112,.13);
        beam(steel,at(s,base,6.06),at(s,head,6.74),.094,.11);
        byRoad(dark,s,head,6.68,.39,.103,1.43,false);
        byRoad(side>0?white:light,s,head,6.603,.28,.052,1.25,false);
      }
    }
    for(let s=Math.ceil(a/32)*32;s<b;s+=32){
      const deck=course(s).y;
      for(const u of [-5.4,5.4]){
        const [x,,z]=at(s,u);
        box(column,[x,(deck-2.3)*.5-.8,z],1.68,deck+1.38,2.52);
        byRoad(concrete,s,u,-1.41,3.38,.63,4.04);
      }
    }
    for(let s=a+8;s<b-8;s+=23)for(const side of [-1,1]) {
      const nearCanal=s>842&&s<1103&&side<0;
      const aboveTunnel=s>tin-10&&s<tout+11;
      if(!nearCanal && !aboveTunnel){
        tower(s+rand()*5,side*(17.5+rand()*8.5),7.7+rand()*7.9,9.8+rand()*9.0,
          13+rand()**1.58*36,Math.floor(rand()*24));
      }
      if(Math.floor(s/21)%3!==1) {
        tower(s+rand()*19,side*(37+rand()*29),14+rand()*11,14+rand()*14,
          35+rand()**1.5*66,Math.floor(rand()*34));
      }
    }
    flush();
  }

  // Lower-level city blocks and a real canal sit beneath the racing deck.
  const ground=new T.Mesh(new T.PlaneGeometry(540,end-start+410),metal(0x252d40,.84,.13));
  ground.rotation.x=-Math.PI*.5;
  ground.position.set(70,-1.7,-1220);
  ground.receiveShadow=true;
  world.add(ground);
  const canal=new T.Mesh(new T.PlaneGeometry(70,353),seaSurface(clock));
  canal.material.color.setHex(0x153048);
  canal.rotation.x=-Math.PI*.5;
  canal.position.set(-40,-1.54,-974);
  world.add(canal);
  for(const stable of [-1,1]){
    box(concrete,[-40+35*stable,-.47,-974],2.11,1.89,354.2);
    box(blue,[-40+35*stable,.495,-974],.084,.073,348.0,0,false);
  }
  // Braced transverse crossing and suspension ribs form a recognizable skyline over the canal.
  for(const s of [921,979,1037]){
    for(const side of [-1,1]){
      byRoad(jade,s,side*12.16,4.11,.79,9.17,.89);
      byRoad(blue,s,side*12.58,5.13,.10,6.89,.14,false);
    }
    beam(jade,at(s,-12.14,8.3),at(s,12.14,8.3),.63,.74);
  }
  for(const side of [-1,1]){
    for(let s=901;s<1077;s+=9.8){
      const sag=t=>8.92-3.76*Math.sin(clamp((t-901)/175,0,1)*Math.PI);
      const u=side*11.83;
      beam(jade,at(s,u,sag(s)),at(s+9.8,u,sag(s+9.8)),.12,.14);
      beam(steel,at(s,u,.05),at(s,u,sag(s)),.057,.059);
    }
  }
  flush();
  // Cable trays, warm underside fixtures and bulkheads distinguish the older viaduct from the steel crossings.
  for(const [s,side] of [[451,-1],[715,1],[1179,-1],[1782,1],[2079,-1],[2303,1]]){
    for(const u of [-11.08,11.08]){
      byRoad(concrete,s,u,.40,1.09,.90,1.54);
      byRoad(jade,s,u,3.91,.42,7.88,.53);
      beam(steel,at(s,u,5.30),at(s,u*.76,8.14),.19,.22);
      byRoad(amber,s,u-side*.28,1.54,.11,.33,.18,false);
    }
    beam(dark,at(s,-11.03,8.40),at(s,11.03,8.40),.38,.78);
    beam(aluminum,at(s,-11.03,9.28),at(s,11.03,9.28),.22,.37);
    for(let u=-10.75;u<10;u+=1.4){
      beam(steel,at(s,u,8.38),at(s,u+1.39,9.24),.093,.12,false);
      if(Math.round(u/1.4)%2===0)byRoad(side<0?blue:amber,s,u+.28,8.175,.68,.045,.29,false);
    }
    byRoad(steel,s+.62,side*10.94,6.28,.135,3.11,.25,false);
    flush();
  }

  function neonSpan(s,side,index,w,h,lift) {
    const u=side*(edge+2.78), mat=signs[index];
    const rig=board(s,u,lift,w,h,mat,side*.27);
    const [x,y,z]=rig.position.toArray();
    box(dark,[x,y-h*.5-1.15,z],.23,2.34,.33);
    for(const offset of [-1,1]) {
      const stripe=byRoad(index%2===0?rose:blue,s-.14,u+offset*w*.51,lift,.086,h+.19,.086,false);
      stripe.rotation.y+=side*.27;
    }
  }
  for(const [s,side,i,w,h,lift] of [[65,-1,0,4.9,5.4,4.31],[103,1,2,4.75,4.15,4.20],
    [185,-1,1,3.4,4.3,4.35],[277,1,0,3.55,4.5,4.62],[413,-1,2,4.2,5.1,4.72],
    [544,1,1,3.9,4.45,4.4],[655,1,0,3.9,5.2,4.7],[721,-1,2,3.8,4.6,4.3],
    [1130,1,2,4.1,4.9,4.71],[1640,-1,2,4.8,4.1,4.38],[1699,1,0,3.75,4.9,4.46],
    [1882,-1,1,3.6,4.9,4.11],[2170,1,0,3.9,5.1,4.40],[2381,-1,3,4.5,4.2,4.49],
    [2535,1,3,4.8,5.0,4.85]])neonSpan(s,side,i,w,h,lift);
  flush();

  // A continuous tunnel assembled from ribbed wall panels and an arched ceiling.
  const roof=u=>5.81+1.28*(1-(Math.abs(u)/10.20)**4);
  for(let a=tin;a<tout;a+=36){
    const b=Math.min(a+36,tout);
    const shell=new T.Mesh(sheet(Math.ceil((b-a)/1.7),16,(t,k)=>{
      const u=mix(-10.20,10.20,k);
      return at(mix(a,b,t),u,roof(u));
    }),cleanPanel);
    shell.receiveShadow=shell.castShadow=true;
    world.add(shell);
    for(const side of [-1,1]){
      const u=side*10.20;
      const wall=new T.Mesh(sheet(Math.ceil((b-a)/1.7),8,(t,k)=>at(mix(a,b,t),u,mix(-.3,5.85,k))),cleanPanel);
      wall.castShadow=wall.receiveShadow=true;
      world.add(wall);
      for(let s=a;s<b;s+=5.9){
        byRoad(steel,s,u,3.0,.185,5.66,.17,false);
        beam(side>0?blue:rose,at(s,side*10.06,1.61),at(Math.min(b,s+5.6),side*10.06,1.61),.082,.05,false);
        byRoad(dark,s,side*5.46,6.47,.26,.136,4.85,false);
        byRoad(white,s,side*5.46,6.38,.164,.059,4.68,false);
        byRoad(amber,s,side*10.09,.74,.105,.108,.49,false);
      }
    }
    flush();
  }
  for(const [s,side] of [[1395,-1],[1448,1],[1500,-1],[1544,1]]){
    byRoad(dark,s,side*9.98,1.48,.31,2.60,1.96);
    byRoad(jade,s,side*9.79,1.48,.09,2.35,1.71);
    byRoad(amber,s,side*9.72,2.79,.094,.102,.93,false);
    byRoad(polished,s-.56,side*9.69,1.36,.12,.08,.11,false);
    for(const offset of [-1.26,1.26]){
      byRoad(steel,s+offset,side*9.91,1.60,.24,3.04,.14,false);
      byRoad(amber,s+offset,side*9.76,.44,.08,.081,.21,false);
    }
    byRoad(dark,s,side*9.98,3.04,.29,.14,2.70,false);
    byRoad(white,s,side*9.83,2.97,.18,.052,1.65,false);
  }
  flush();
  for(const s of [tin,tout]){
    for(const side of [-1,1]) {
      byRoad(concrete,s,side*10.7,3.5,1.58,7.55,2.21);
      byRoad(jade,s,side*11.6,4.85,.84,4.73,2.35);
      byRoad(blue,s-.95,side*10.17,3.21,.10,6.24,.10,false);
    }
    byRoad(concrete,s,0,7.17,22.8,.91,2.01);
    byRoad(blue,s-1.04,0,6.71,20.8,.12,.12,false);
    flush();
  }
  const boards=reverse?[[0,'FINISH','NEON QUAY',false],[166,'NEON QUAY','FINISH AHEAD',false],
    [807,'KOSEN LINK','S-BENDS AHEAD',true],[1190,'CANAL CROSSING','ELEVATED EXPRESSWAY',false],
    [1640,'MIDORI UNDERPASS','LOW CLEARANCE',true],[2155,'EAST EXCHANGE','KEEP LANES',false],[finish-9,'TOKYO AFTER DARK','EAST GATE',false]]:
    [[9,'TOKYO AFTER DARK','NEON QUAY',false],[355,'KOSEN LINK','S-BENDS AHEAD',true],
    [823,'CANAL CROSSING','ELEVATED EXPRESSWAY',false],[1324,'MIDORI UNDERPASS','LOW CLEARANCE',true],
    [1667,'EAST EXCHANGE','KEEP LANES',false],[2350,'EAST GATE','FINISH AHEAD',false],[finish,'FINISH','EAST GATE',false]];
  for(const [s,heading,note,warn] of boards)wayfinding(s,heading,note,warn);

  for(const [a,b] of [[464,810],[890,1100],[1655,1830],[1900,2170]]){
    for(let s=a;s<b;s+=13){
      const curve=course(s+direction*8).curvature;
      if(Math.abs(curve)<.0041)continue;
      const side=-Math.sign(curve), u=side*(edge+.73);
      board(s,u,1.47,1.23,.64,arrowMat[curve*direction>0?1:0],facing+side*.062);
      byRoad(steel,s,u,.74,.094,1.46,.12,false);
    }
  }
  // Two signature station towers frame the approach to the finish.
  for(const side of [-1,1]){
    const s=side<0?2540:2565, u=side*25.2, p=at(s,u,-8.5);
    box(aqua,[p[0],p[1]+22,p[2]],15.82,44.0,17.67);
    box(facades[2],[p[0],p[1]+13,p[2]+.20],16.05,26.0,17.14);
    for(let y=4;y<44;y+=4.2)box(aluminum,p.map((v,i)=>i===1?v+y:v),16.22,.16,18.0,0,false);
    for(const corner of [-1,1])box(side===1?blue:rose,[p[0]+corner*7.86,p[1]+22,p[2]+8.83],.15,43.53,.19,0,false);
  }
  flush();

  const pools=Array.from({length:5},()=>{
    const lamp=new T.PointLight(0xcde6ff,0,37,2);
    world.add(lamp);
    return lamp;
  });
  const headlight=new T.SpotLight(0xcfe6ff,310,68,.48,.70,2);
  world.add(headlight,headlight.target);
  let lastIndex=NaN;
  return {
    animate(tick,car,quality) {
      clock.value=tick;
      const atS=physical(car.s), u=car.u*direction;
      const index=Math.round(atS/lampPitch), changed=index!==lastIndex;
      for(let i=0;i<pools.length;i++){
        const lamp=pools[i], k=index+i-2, s=k*lampPitch;
        const indoor=s>tin&&s<tout;
        const near=1-smooth((Math.abs(s-atS)-14)/23);
        lamp.intensity=(indoor?150:126)*near*(quality==='Low'?.85:1);
        if(changed){
          lamp.position.fromArray(at(s,k%2===0?1.6:-1.6,indoor?5.82:6.61));
          lamp.color.setHex(indoor?0xeef1ff:k%2===0?0xaee6ff:0xdcc7f7);
        }
      }
      lastIndex=index;
      headlight.position.fromArray(at(atS+direction*1.6,u,.67));
      headlight.target.position.fromArray(at(atS+direction*33,u+direction*car.yaw*8,.02));
    },
  };
}
const aluminum=metal(0x9aa8ba,.42,.61);
