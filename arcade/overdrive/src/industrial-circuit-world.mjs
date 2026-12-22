import * as T from '../lib/three.module.min.js';
import { INDUSTRIAL_CIRCUIT as DECK, shortcutAt, shortcutDivider, shortcutEdge } from './industrial-circuit.mjs';
import { mergeMeshes, metal, seeded, sheet } from './geometry.mjs';
import { grit, routeBoard, steelMap } from './materials.mjs';
import { facadeSurface, stripedAsphalt } from './surfaces.mjs';
import { mix } from './track.mjs';

const {worldPoint:at,course,width,loop,shortcuts,gates}=DECK;
const edge=width*.5, divider=shortcutDivider(DECK);
const cube=new T.BoxGeometry(), cylinder=new T.CylinderGeometry(1,1,1,14), up=new T.Vector3(0,1,0);

export function makeIndustrialCircuit(world,reverse) {
  const rand=seeded(620147), signDirection=reverse?-1:1;
  const map=grit(620,[129,126,119],50), pavement=grit(107,[82,89,95],50);
  map.repeat.set(2.7,3.5);
  pavement.repeat.set(2.8,29);
  const cement=new T.MeshStandardMaterial({color:0xc0b9a8,map,bumpMap:map,bumpScale:.048,roughness:.86,side:T.DoubleSide});
  const service=new T.MeshStandardMaterial({color:0xaba696,map:pavement,bumpMap:pavement,bumpScale:.018,roughness:.79});
  service.userData.raceRoad=true;
  const street=stripedAsphalt(width,0,loop,[0,...gates,loop],.8);
  const steel=metal(0x647787,.45,.60), black=metal(0x28343e,.63,.47), amber=metal(0xe7a243,.70,.29);
  const white=metal(0xc1c6bc,.73,.21), gravel=metal(0x69665e,.89,.02);
  const ribbed=new T.MeshStandardMaterial({color:0x8a9ca0,map:steelMap(),roughness:.76,metalness:.36});
  const roofMat=metal(0x465962,.61,.35), glass=metal(0x46677a,.22,.55);
  const lamp=new T.MeshStandardMaterial({color:0xe5dfcb,emissive:0xe4cfad,emissiveIntensity:.68});
  const warm=new T.MeshStandardMaterial({color:0xf5af49,emissive:0xff9b25,emissiveIntensity:.70});
  const skylines=[0x637987,0x688898,0xaaa899,0x83857a].map(facadeSurface);
  const freight=[0x685b50,0x87624a,0x466d7b,0x56786a,0x8e8d78].map(c=>metal(c,.76,.28));
  let batch=[];
  function piece(material,p,w,h,d,yaw=0,shape=cube,cast=true) {
    const mesh=new T.Mesh(shape,material);
    mesh.position.fromArray(p);mesh.scale.set(w,h,d);mesh.rotation.y=yaw;
    mesh.castShadow=cast;mesh.receiveShadow=true;batch.push(mesh);
    return mesh;
  }
  function roadBox(material,s,u,h,w,height,d,shadow=true){
    return piece(material,at(s,u,h),w,height,d,-course(s).yaw,cube,shadow);
  }
  function beam(material,a,b,w,d=w,cast=true){
    const axis=new T.Vector3(b[0]-a[0],b[1]-a[1],b[2]-a[2]);
    const mesh=piece(material,a.map((v,i)=>(v+b[i])*.5),w,axis.length(),d,0,cube,cast);
    mesh.quaternion.setFromUnitVectors(up,axis.normalize());
  }
  function flush(){world.add(...mergeMeshes(batch));batch=[];}
  function strip(a,b,lateral,material,columns=2,cast=false){
    const geometry=sheet(Math.ceil((b-a)/1.85),columns,(t,k)=>lateral(mix(a,b,t),k));
    if(material===street){
      const uv=geometry.attributes.uv;
      for(let i=0;i<uv.count;i++)uv.setY(i,mix(a,b,uv.getY(i))/loop);
    }
    const mesh=new T.Mesh(geometry,material);mesh.castShadow=cast;mesh.receiveShadow=true;world.add(mesh);
  }
  function sign(s,u,lift,w,h,title,caption,arrow='',warn=false){
    const p=at(s,u,lift), yaw=-course(s).yaw+(reverse?Math.PI:0);
    piece(black,p,w+.09,h+.11,.115,yaw);
    const mat=new T.MeshStandardMaterial({map:routeBoard(title,caption,arrow,warn),roughness:.64});
    const node=new T.Mesh(new T.PlaneGeometry(w,h),mat);
    node.position.fromArray(p);node.rotation.y=yaw;node.translateZ(.064);world.add(node);
  }

  const ground=new T.Mesh(new T.PlaneGeometry(3500,3000),gravel);
  ground.rotateX(-Math.PI*.5);ground.position.set(0,-2.7,0);ground.receiveShadow=true;world.add(ground);
  for(let a=0;a<loop;a+=102){
    const b=Math.min(a+102,loop);
    strip(a,b,(s,k)=>at(s,mix(-edge,edge,k)),street,4);
    for(const side of [-1,1]){
      const border=s=>{
        const cut=shortcutAt(DECK,s);
        return side*(cut?.side===side?shortcutEdge(DECK,cut,s):edge);
      };
      strip(a,b,(s,k)=>at(s,border(s)+side*mix(.021,2.2,k),-.098),cement,3);
      strip(a,b,(s,k)=>at(s,border(s)+side*mix(1.9,24,k),mix(-.13,-1.35,k)),cement,6);
      strip(a,b,(s,k)=>at(s,border(s)+side*(.11+.07*Math.cos(k*Math.PI*2)),mix(.30,.73,k)),steel,4,true);
      for(let s=Math.ceil(a/4.5)*4.5;s<b;s+=4.5){
        const u=border(s)+side*.22;
        roadBox(black,s,u,.31,.13,.72,.15,false);
        if(Math.round(s/4.5)%3===0)roadBox(side>0?amber:white,s,u-side*.14,.61,.10,.09,.14,false);
      }
    }
    for(let s=Math.ceil((a+13)/30)*30;s<b-3;s+=30){
      const cut=shortcutAt(DECK,s), u=-(edge+2.55);
      if(cut && rand()>.6)continue;
      roadBox(cement,s,u,.24,.80,.49,.86);
      roadBox(black,s,u,3.18,.113,6.3,.128);
      beam(steel,at(s,u,6.20),at(s,-edge+.63,6.77),.093,.091);
      roadBox(lamp,s,-edge+.62,6.71,.47,.105,.20,false);
    }
    flush();
  }

  for(const [index,cut] of shortcuts.entries()){
    const {from,split,merge,to}=cut;
    strip(from,to,(s,k)=>at(s,mix(edge-.015,shortcutEdge(DECK,cut,s),k),-.012),service,5);
    strip(from+5,to-5,(s,k)=>at(s,shortcutEdge(DECK,cut,s)-mix(.61,.50,k),.011),white,1);
    strip(split,merge,(s,k)=>at(s,divider+mix(-.22,.22,k),.075),amber,1);
    strip(split,merge,(s,k)=>at(s,divider+mix(-.16,.16,k),mix(.22,.46,k)),cement,2,true);
    for(let s=split+4;s<merge;s+=8.2){
      roadBox(black,s,divider,.33,.18,.62,.19,false);
      roadBox(amber,s,divider,.61,.117,.18,.126,false);
      roadBox(white,s,divider,.53,.13,.060,.14,false);
    }
    for(const s of [split,merge]){
      roadBox(black,s,divider,.21,.60,.43,2.48);
      roadBox(amber,s,divider,.48,.39,.53,.56);
      roadBox(warm,s,divider,.85,.25,.25,.24,false);
    }
    const fork=reverse?Math.min(loop-19,merge+121):split-121;
    const blade=reverse?merge+10:split-10;
    const signU=shortcutEdge(DECK,cut,fork)+1.52;
    roadBox(steel,fork,signU,1.36,.15,2.77,.16);
    sign(fork,signU,2.88,3.16,1.43,cut.name.toUpperCase(),'SHORTCUT AHEAD',reverse?'←':'→',true);
    roadBox(black,blade,shortcutEdge(DECK,cut,blade)+.64,1.34,.13,2.72,.14);
    sign(blade,shortcutEdge(DECK,cut,blade)+.64,2.65,1.71,.80,'SHORTCUT','',reverse?'←':'→',true);

    // Each service road runs through a different piece of the yard.
    const s=mix(split,merge,.42), far=edge+7.7, beamMat=[steel,amber,freight[0],freight[2],freight[3]][index];
    for(const u of [divider,far]){
      roadBox(cement,s,u,.37,.81,.74,.98);
      roadBox(beamMat,s,u,3.61,.28,6.75,.34);
      beam(beamMat,at(s,u,4.69),at(s,u+(u<far?.83:-.83),6.33),.185,.22);
    }
    beam(beamMat,at(s,divider-.2,6.80),at(s,far+.2,6.80),.53,.66);
    for(let lampIndex=0;lampIndex<3;lampIndex++)roadBox(lamp,s,divider+1.55+lampIndex*2.16,6.56,.67,.14,.29,false);
    sign(s,(divider+far)*.5,6.29,4.76,.74,cut.name.toUpperCase(),'SERVICE ROAD');

    for(let j=0;j<4;j++){
      const k=s+25+j*9.5;
      if(index===2 || index===3){
        const u=far+10+rand()*5.5, h=5+rand()*9;
        piece(ribbed,at(k,u,h*.47),2.82,h,2.82,0,cylinder);
        piece(roofMat,at(k,u,h*.98),2.92,.22,2.92,0,cylinder);
        beam(amber,at(k,u-1.55,h*.91),at(k,u-1.55,1),.13);
      }else{
        const u=far+7.7+(j%2)*4.96;
        roadBox(freight[(index+j)%5],k,u,1.32,4.2,2.68,7.1);
        roadBox(roofMat,k,u,2.68,4.37,.18,7.25);
        for(let rib=0;rib<7;rib++)roadBox(steel,k-3+rib, u-2.14,1.35,.082,2.56,.074,false);
      }
    }
    flush();
  }

  // Clusters leave the corners open so the next exit and the city skyline stay visible.
  for(let s=53;s<loop-25;s+=41){
    for(const side of [-1,1]){
      if(side>0&&shortcutAt(DECK,s))continue;
      const u=side*(24+rand()*14), w=13+rand()*13, d=17+rand()*15, h=5.6+rand()*6.8;
      const base=at(s,u,-1.3)[1];
      const [x,,z]=at(s,u), a=-course(s).yaw;
      piece(cement,[x,base+.36,z],w+1.3,.79,d+1.4,a);
      piece(rand()>.31?ribbed:cement,[x,base+h*.5,z],w,h,d,a);
      piece(roofMat,[x,base+h+.15,z],w+.65,.34,d+.62,a);
      const face=u-side*w*.50;
      for(let bay=-1;bay<=1;bay++){
        const q=s+bay*d*.28;
        roadBox(black,q,face-side*.058,h*.32-1.35,.12,h*.46,d*.231,false);
        roadBox(glass,q,face-side*.071,h*.68-1.3,.14,.84,d*.225,false);
        roadBox(roofMat,q,face-side*.57,h*.57-1.3,1.13,.13,d*.238);
        roadBox(lamp,q,face-side*.82,h*.56-1.38,.21,.14,.34,false);
      }
      for(let k=0;k<2;k++)roadBox(steel,s+3+k*4,u-side*w*.18,h-1.21,2.06,.94,2.08);
    }
    flush();
  }
  for(let cluster=0;cluster<9;cluster++){
    const s=(cluster+.5)*loop/9;
    for(let j=0;j<6;j++){
      const [x,,z]=at(s+(rand()-.5)*120,-114-rand()*145);
      const h=28+rand()**.84*114,w=13+rand()*21,d=15+rand()*26;
      piece(skylines[(cluster+j)%4],[x,h*.5-2.2,z],w,h,d);
      piece(cement,[x,h-1.88,z],w+.32,.65,d+.35);
      piece(roofMat,[x+w*.15,h+1.02,z],w*.30,5.22,d*.43);
    }
    flush();
  }
  // Freight transfer racks and ventilated loading bays fill the exposed inner yards.
  for(const [s,u,length] of [[166,23,22],[363,26,26],[842,24,28],[1340,23,24],[1789,26,25],[2510,25,28],[2623,23,24]]){
    const left=u-3.8,right=u+3.5;
    roadBox(cement,s,u,-.55,8.6,.82,length+2.6);
    for(const offset of [-length*.5,0,length*.5]){
      const p=s+offset;
      for(const side of [left,right]){
        roadBox(black,p,side,2.48,.27,5.40,.31);
        roadBox(cement,p,side,.18,.81,.62,.92);
      }
      beam(amber,at(p,left-.33,5.23),at(p,right+.41,5.23),.31,.47);
      beam(steel,at(p,left,4.46),at(p,left+1.25,5.1),.13,.17);
    }
    for(const side of [left+.19,right-.14]){
      beam(steel,at(s-length*.51,side,5.29),at(s+length*.51,side,5.29),.29,.31);
      beam(steel,at(s-length*.51,side,2.98),at(s+length*.51,side,2.98),.15,.16,false);
      for(let j=0;j<3;j++){
        const a=s-length*.5+j*length/3,b=a+length/3;
        beam(steel,at(a,side,3.0),at(b,side,5.15),.079,.092,false);
      }
    }
    for(let j=0;j<3;j++){
      const p=s+(j-1)*length*.28;
      roadBox(freight[(j+Math.floor(s/57))%5],p,u+.45,1.18,4.73,2.31,6.17);
      roadBox(roofMat,p,u+.45,2.39,4.8,.17,6.25);
      for(let k=-2.6;k<3;k+=.73)roadBox(steel,p+k,u-1.97,1.24,.10,2.21,.11,false);
    }
    flush();
  }
  for(const side of [-1,1]){
    const u=side*10.29;
    roadBox(cement,0,u,.29,1.23,.66,1.45);
    roadBox(steel,0,u,3.57,.32,7.13,.40);
    beam(black,at(0,u,5.13),at(0,u-side*3.1,7.18),.19,.19);
  }
  beam(steel,at(0,-10.3,7.11),at(0,10.3,7.11),.31,.47);
  beam(black,at(0,-10.3,7.86),at(0,10.3,7.86),.23,.26);
  for(let u=-10;u<9;u+=1.46)beam(steel,at(0,u,7.12),at(0,u+1.41,7.84),.083,.085,false);
  sign(signDirection*.6,0,6.90,8.2,1.65,'INDUSTRIAL CIRCUIT','START / FINISH');
  flush();
}
