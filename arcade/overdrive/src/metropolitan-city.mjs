import * as T from '../lib/three.module.min.js';
import { CITY_JOIN, MARKET_TUNNEL } from './metropolitan-route.mjs';
import { grit, leafSpray, routeBoard, chevronFace } from './materials.mjs';
import { facadeSurface, stripedAsphalt } from './surfaces.mjs';
import { mergeMeshes, metal, seeded, sheet } from './geometry.mjs';
import { mix, smooth } from './track.mjs';

const unit=new T.BoxGeometry(1,1,1);
const skyward=new T.Vector3(0,1,0);
const [tunnelIn,tunnelOut]=MARKET_TUNNEL;
const lampPitch=22;

export function makeMetroCity(scene,deck,reverse) {
  const {course,worldPoint,finish,width,gates}=deck;
  const end=finish+96, edge=width*.5, rand=seeded(245095);
  const asphalt=stripedAsphalt(width,CITY_JOIN,end,[...gates,finish],.29);
  const aggregate=grit(731,[154,146,131],46);
  aggregate.repeat.set(2.1,5.5);
  const urbanConcrete=new T.MeshStandardMaterial({color:0xaca99f,map:aggregate,bumpMap:aggregate,bumpScale:.045,roughness:.89,side:T.DoubleSide});
  const tunnelStone=new T.MeshStandardMaterial({color:0x827b6f,map:aggregate,bumpMap:aggregate,bumpScale:.035,
    emissive:0x594434,emissiveIntensity:.16,roughness:.84,side:T.DoubleSide});
  const steel=metal(0x61747b,.47,.64), charcoal=metal(0x262d35,.56,.48), aluminum=metal(0xa0a7a6,.36,.65);
  const retaining=metal(0x776b5e,.86,.04), verge=metal(0x4c534a,.92,.02), plate=metal(0x2d4245,.56,.55);
  const lightBar=new T.MeshStandardMaterial({color:0xe4f3ff,emissive:0xc1dbf7,emissiveIntensity:1.7,roughness:.36});
  const amber=new T.MeshStandardMaterial({color:0xf9c990,emissive:0xff994e,emissiveIntensity:.93,roughness:.55});
  const reflectors=new T.MeshStandardMaterial({color:0xe5e8e1,emissive:0xccdeb9,emissiveIntensity:.27,roughness:.49});
  const glass=facadeSurface(0x6c838d), warm=facadeSurface(0x9a8a79), granite=facadeSurface(0x888e8e);
  const towerFaces=[glass,warm,granite,facadeSurface(0x667580),facadeSurface(0xbcb3a1)];
  const curtain=new T.MeshPhysicalMaterial({color:0x486a77,metalness:.28,roughness:.24,clearcoat:.65,envMapIntensity:1.13});
  const lobby=new T.MeshStandardMaterial({color:0x406066,roughness:.23,metalness:.57,envMapIntensity:1.09});
  const bronze=metal(0x746456,.56,.61);
  const panel=(s,u,lift)=>worldPoint(s,u,lift);
  let batch=[];
  function box(material,point,w,h,d,yaw=0,shadow=true) {
    const mesh=new T.Mesh(unit,material);
    mesh.position.fromArray(point);
    mesh.scale.set(w,h,d);
    mesh.rotation.y=yaw;
    mesh.castShadow=shadow;
    mesh.receiveShadow=true;
    batch.push(mesh);
    return mesh;
  }
  function roadBox(material,s,u,lift,w,h,d,yaw=0,shadow=true) {
    return box(material,panel(s,u,lift),w,h,d,-course(s).yaw+yaw,shadow);
  }
  function beam(material,a,b,w,d=w,shadow=true) {
    const direction=new T.Vector3(b[0]-a[0],b[1]-a[1],b[2]-a[2]);
    const mesh=box(material,a.map((value,i)=>(value+b[i])*.5),w,direction.length(),d,0,shadow);
    mesh.quaternion.setFromUnitVectors(skyward,direction.normalize());
    return mesh;
  }
  function strip(a,b,l0,l1,height,material,columns=1,shadow=false) {
    const geometry=sheet(Math.ceil((b-a)/2),columns,(t,k)=>panel(mix(a,b,t),mix(l0,l1,k),height));
    const mesh=new T.Mesh(geometry,material);
    mesh.receiveShadow=true;
    mesh.castShadow=shadow;
    scene.add(mesh);
    return geometry;
  }
  function flush() {
    scene.add(...mergeMeshes(batch));
    batch=[];
  }
  function board(s,u,lift,w,h,heading,sub,icon,warning=false) {
    const dir=reverse?-1:1, yaw=-course(s).yaw+(reverse?Math.PI:0);
    const point=panel(s,u,lift);
    box(charcoal,point,w+.14,h+.11,.13,yaw);
    const sign=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshStandardMaterial({
      map:routeBoard(heading,sub,icon,warning),roughness:.67,emissive:0x353127,emissiveIntensity:.12,
    }));
    sign.position.fromArray(point);
    sign.rotation.y=yaw;
    sign.translateZ(.073);
    scene.add(sign);
    for(const x of [-.46,.46])roadBox(reflectors,s-dir*.12,u+w*x,lift-h*.52,.10,.10,.10,0,false);
  }
  function gantry(s,heading,sub) {
    for(const side of [-1,1]) {
      const u=side*11.1;
      roadBox(urbanConcrete,s,u,.43,1.25,.91,1.4);
      roadBox(steel,s,u,3.92,.32,7.7,.37);
      beam(steel,panel(s,u,5.1),panel(s,side*8.4,7.02),.115);
    }
    beam(steel,panel(s,-11.1,7.06),panel(s,11.1,7.06),.25,.38);
    beam(steel,panel(s,-11.1,7.84),panel(s,11.1,7.84),.19,.28);
    for(let u=-11;u<10;u+=1.62)beam(aluminum,panel(s,u,7.08),panel(s,u+1.62,7.83),.074,.089);
    board(s,0,6.81,7.75,2.04,heading,sub,'',false);
    flush();
  }
  function tower(x,z,base,w,d,h,i) {
    // A setback podium, curtain-wall volume, projecting slab edges and roof plant break the skyline.
    const facade=towerFaces[i%towerFaces.length], axis=i%3===0?.05:0;
    box(retaining,[x,base+2.35,z],w+3.7,4.7,d+2.9,axis);
    box(lobby,[x,base+2.76,z+(d+2.94)*.5],w-.43,2.99,.14,axis);
    for(let jamb=-.4;jamb<.44;jamb+=.102)
      box(steel,[x+w*jamb,base+2.76,z+(d+3.02)*.5],.083,3.04,.13,axis,false);
    const setBack=i%5===1||i%5===3;
    const split=setBack?h*(i%5===1?.49:.68):h;
    box(facade,[x,base+split*.50+4.66,z],w,split,d,axis);
    if(setBack) {
      box(i%5===1?glass:facade,[x-w*.08,base+4.66+(h+split)*.5,z-d*.105],w*.74,h-split,d*.79,axis);
      box(urbanConcrete,[x,base+4.72+split,z],w+.49,.22,d+.45,axis,false);
    }
    for(let at=8;at<h-2;at+=i%3===0?6.6:9.9) {
      const upper=at>split;
      box(i%4===0?aluminum:urbanConcrete,[x-(upper?w*.08:0),base+at+4.67,z-(upper?d*.105:0)],
        w*(upper?.74:1)+.30,.18,d*(upper?.79:1)+.27,axis,false);
    }
    for(const corner of [-1,1]) {
      box(i%2===0?aluminum:charcoal,[x+corner*w*.477,base+split*.51+4.63,z+d*.502],.17,split*.97,.27,axis,false);
    }
    box(urbanConcrete,[x-(setBack?w*.08:0),base+h+4.91,z-(setBack?d*.105:0)],w*(setBack?.74:1)+.52,.57,d*(setBack?.79:1)+.52,axis);
    box(i%2?steel:facade,[x+w*.11,base+h+6.36,z-d*.07],w*.37,2.41,d*.42,axis);
    if(i%4===1){
      box(charcoal,[x-w*.28,base+h+9.6,z+d*.32],.12,9.0,.12,axis,false);
      box(amber,[x-w*.28,base+h+14.13,z+d*.32],.24,.27,.24,axis,false);
    }
  }
  function elevatedCrossing(s,lift,span,skew,rail=steel) {
    const deckU=support=>panel(s+support*skew,support,lift);
    beam(urbanConcrete,deckU(-span),deckU(span),1.19,10.16);
    for(const edgeOfDeck of [-1,1]){
      const point=u=>panel(s+u*skew+edgeOfDeck*4.82,u,lift+.73);
      beam(charcoal,panel(s-span*skew+edgeOfDeck*3.3,-span,lift-.59),
        panel(s+span*skew+edgeOfDeck*3.3,span,lift-.59),.31,.59);
      beam(rail,point(-span),point(span),.72,.22);
      for(let u=-span;u<=span;u+=4.25){
        const [x,y,z]=point(u);
        box(rail,[x,y-.39,z],.16,.97,.17,0,false);
      }
    }
    for(const u of [-29,-18,18,29]) {
      roadBox(urbanConcrete,s+u*skew,u,lift*.50-1.2,2.6,lift+1.0,2.60);
      roadBox(retaining,s+u*skew,u,lift-.76,4.85,1.1,3.73);
    }
    flush();
  }
  function landmark(s,u,w,h,style) {
    const [x,y,z]=panel(s,u,-3.93), mat=style===0?curtain:lobby;
    const wings=style===0?[[-.27,.87],[.25,1]]:[[-.24,1],[.29,.75]];
    box(urbanConcrete,[x,y+3.1,z],w+3.3,6.2,19.8);
    for(const [offset,scale] of wings) {
      const xx=x+w*offset, height=h*scale;
      box(mat,[xx,y+height*.50+6.15,z],w*.43,height,14.9);
      for(let at=4.3;at<height;at+=4.18)
        box(style===0?aluminum:bronze,[xx,y+at+6.2,z],w*.443,.104,15.1,0,false);
      for(const side of [-1,1]) {
        const corner=xx+side*w*.212;
        box(steel,[corner,y+height*.50+6.20,z+7.5],.22,height,.30,0,false);
        box(steel,[corner,y+height*.50+6.20,z-7.5],.22,height,.30,0,false);
      }
      box(aluminum,[xx,y+height+6.33,z],w*.446,.39,15.44);
      box(plate,[xx,y+height+7.46,z],w*.27,2.01,9.1);
    }
    box(charcoal,[x,y+9.03,z+9.68],w+.7,.48,3.05);
    box(lobby,[x,y+3.46,z+9.97],w-1.3,4.34,.20);
    for(let at=x-w*.42;at<x+w*.44;at+=3.38)box(aluminum,[at,y+3.47,z+10.12],.11,4.43,.19);
    flush();
  }

  for(let a=CITY_JOIN;a<end;a+=106) {
    const b=Math.min(end,a+106);
    const road=strip(a,b,-edge,edge,0,asphalt,30);
    const uv=road.attributes.uv;
    for(let i=0;i<uv.count;i++)uv.setY(i,(mix(a,b,uv.getY(i))-CITY_JOIN)/(end-CITY_JOIN));
    for(const side of [-1,1]) {
      const roadEdge=side*(edge+.16);
      const left=Math.min(side*edge,side*10.62), right=Math.max(side*edge,side*10.62);
      strip(a,b,left,right,-.082,urbanConcrete,5);
      strip(a,b,Math.min(side*10.5,side*89),Math.max(side*10.5,side*89),-3.95,retaining,13);
      const rail=new T.Mesh(sheet(Math.ceil((b-a)/1.8),3,(t,k)=>{
        const profile=.051*Math.sin(k*Math.PI*3);
        return panel(mix(a,b,t),roadEdge+profile*side,.45+k*.235);
      }),steel);
      steel.side=T.DoubleSide;
      rail.castShadow=rail.receiveShadow=true;
      scene.add(rail);
      for(let s=Math.ceil(a/4.2)*4.2;s<b;s+=4.2) {
        roadBox(charcoal,s,side*(edge+.22),.32,.106,.70,.135,0,false);
        if(Math.round(s/4.2)%3===0)roadBox(reflectors,s,roadEdge-side*.06,.662,.076,.068,.127,0,false);
      }
      for(let s=Math.ceil(a/36)*36;s<b;s+=36) {
        if(s>tunnelIn-24 && s<tunnelOut+26)continue;
        const u=side*10.28;
        beam(steel,panel(s,u,.18),panel(s,u,7),.098,.12);
        beam(steel,panel(s,u,6.83),panel(s,side*7.1,7.19),.087,.091);
        roadBox(lightBar,s,side*7.14,7.13,.32,.08,1.32,0,false);
        roadBox(urbanConcrete,s,u,.22,.64,.55,.73,0,false);
      }
    }
    for(let s=a+17;s<b-9;s+=32) {
      if(s>tunnelIn-35 && s<tunnelOut+18)continue;
      for(const side of [-1,1]) {
        if((side===-1&&s>1600&&s<1678)||(side===1&&s>2280&&s<2359))continue;
        const [x,y,z]=panel(s+rand()*10,side*(24+rand()*24),-3.86);
        tower(x,z,y,9.5+rand()*13,10+rand()*15,14+rand()**1.5*49,Math.floor(rand()*28));
        if(s>2230 || s<1710) {
          const [farX,farY,farZ]=panel(s+rand()*20,side*(51+rand()*35),-3.85);
          tower(farX,farZ,farY,17+rand()*16,13+rand()*9,28+rand()**1.4*76,Math.floor(rand()*28));
        }
      }
    }
    flush();
  }

  elevatedCrossing(1510,11.1,68,.31);
  elevatedCrossing(1628,8.1,52,-.26,aluminum);
  elevatedCrossing(2368,10.8,68,-.38);
  elevatedCrossing(2798,8.7,43,.19);
  landmark(1635,-34,31,84,0);
  landmark(2321,38,37,73,1);
  // Recessed platform canopies add a lower layer between the expressway and the office towers.
  for(const [s,side,span] of [[1482,1,21],[1660,-1,29],[2291,1,34],[2347,-1,25],[2460,1,28],[2598,-1,24],[2742,1,33]]){
    const u=side*13.27;
    roadBox(urbanConcrete,s,u,-.72,4.68,.75,span+.8);
    roadBox(charcoal,s,u+side*.21,3.34,4.41,.28,span+.57);
    roadBox(aluminum,s,u-side*1.94,3.17,.23,.19,span+.58,0,false);
    for(let offset=-span*.44;offset<span*.48;offset+=3.9){
      const at=s+offset;
      roadBox(steel,at,u+side*1.38,1.45,.154,3.61,.173);
      roadBox(curtain,at+1.70,u+side*1.51,1.39,.084,2.23,3.3,0,false);
      beam(steel,panel(at,u+side*1.35,2.60),panel(at,u-side*.52,3.20),.088,.104);
      roadBox(lightBar,at+1.3,u-side*.86,3.175,.31,.038,1.66,0,false);
      if(Math.round(offset/3.9)%2===0)roadBox(bronze,at+.98,u,.21,.66,.18,1.42,0,false);
    }
    flush();
  }

  // The barrel roof is a continuous shell with a clear opening at each end.
  const roofY=u=>6.45+1.52*(1-(Math.abs(u)/10.55)**4);
  for(let a=tunnelIn;a<tunnelOut;a+=43) {
    const b=Math.min(a+43,tunnelOut);
    const roof=new T.Mesh(sheet(Math.ceil((b-a)/2.3),18,(t,k)=>{
      const u=mix(-10.55,10.55,k);
      return panel(mix(a,b,t),u,roofY(u));
    }),tunnelStone);
    roof.castShadow=roof.receiveShadow=true;
    scene.add(roof);
    for(const side of [-1,1]){
      const wall=new T.Mesh(sheet(Math.ceil((b-a)/2.3),7,(t,k)=>panel(mix(a,b,t),side*10.54,mix(-.32,6.47,k))),tunnelStone);
      wall.castShadow=wall.receiveShadow=true;
      scene.add(wall);
      strip(a,b,side*10.46-.024,side*10.46+.024,1.10,reflectors);
      for(let s=a;s<b;s+=7.2) {
        roadBox(aluminum,s,side*10.44,3.22,.19,6.42,.16,-.012,false);
        roadBox(amber,s,side*10.32,.86,.13,.10,.43,0,false);
      }
    }
    for(let s=Math.ceil(a/5.5)*5.5;s<b;s+=5.5) {
      for(const u of [-5.6,5.6]) {
        roadBox(charcoal,s,u,roofY(u)-.13,.28,.19,4.38,0,false);
        roadBox(lightBar,s,u,roofY(u)-.234,.19,.05,4.18,0,false);
      }
      beam(aluminum,panel(s,-10.54,6.45),panel(s,10.54,6.45),.083,.14,false);
    }
    flush();
  }
  for(const [s,entry] of [[tunnelIn,true],[tunnelOut,false]]) {
    for(const side of [-1,1]) {
      roadBox(urbanConcrete,s,side*11.08,3.73,1.54,8.32,2.04);
      roadBox(steel,s,side*11.74,5.68,.81,3.99,2.91);
      const wing=entry?-1:1;
      beam(urbanConcrete,panel(s,side*11.5,.98),panel(s+wing*18,side*19.1,1.54),3.15,1.85);
    }
    roadBox(urbanConcrete,s,0,8.38,24.53,1.16,2.34);
    roadBox(aluminum,s,0,8.97,25.18,.31,2.55);
    roadBox(lightBar,s+(entry?-1:1)*1.22,0,7.52,19.33,.09,.17);
    if(entry!==reverse)board(s+(reverse?1:-1)*1.26,0,7.26,6.95,1.13,'MARKET TUNNEL','KEEP LANES','',false);
    flush();
  }
  // Market roofs and planted terraces look out over both portals.
  for(let i=0;i<12;i++) {
    const s=tunnelIn+10+i*27;
    for(const side of [-1,1]) {
      const p=panel(s,side*19.9,5.4);
      box(warm,p,10,10.2,13.7);
      box(charcoal,[p[0],p[1]+5.36,p[2]],10.4,.57,14.3);
      box(i%3!==1?steel:glass,[p[0],p[1]+6.19,p[2]],5.9,1.31,8.7);
    }
    flush();
  }

  const treeMat=new T.MeshStandardMaterial({color:0x8d9d69,map:leafSpray(),alphaTest:.29,side:T.DoubleSide,roughness:.93});
  const leaves=new T.InstancedMesh(new T.PlaneGeometry(1,1),treeMat,432);
  const orient=new T.Object3D();
  let instance=0;
  for(let s=2200;s<finish-45;s+=22.6)for(const side of [-1,1]) {
    const u=side*(13.3+rand()*1.65);
    const point=panel(s,u,-3.9), crown=3.35+rand()*1.58;
    roadBox(retaining,s,u,-3.78,2.50,.39,2.66);
    roadBox(verge,s,u,-3.53,2.10,.18,2.19,0,false);
    roadBox(metalBark,s,u,-2.43,.12,2.41,.15,0,false);
    for(let leaf=0;leaf<5;leaf++) {
      orient.position.set(point[0]+(rand()-.5),point[1]+crown+rand()*.37,point[2]+(rand()-.5));
      orient.rotation.set((rand()-.5)*.67,leaf*1.813+side,.36*(rand()-.5));
      orient.scale.set(3.6+rand()*.62,2.45+rand()*.53,1);
      orient.updateMatrix();
      leaves.setMatrixAt(instance,orient.matrix);
      leaves.setColorAt(instance++,new T.Color().setHSL(.173+rand()*.092,.20+rand()*.11,.45+rand()*.19));
    }
  }
  leaves.count=instance;
  leaves.receiveShadow=true;
  scene.add(leaves);
  flush();

  const destination=reverse?finish:finish-53;
  const signBase=panel(destination,24,-3.95);
  box(urbanConcrete,[signBase[0],signBase[1]+7,signBase[2]],29,14,52);
  const [termX,termY,termZ]=signBase;
  box(lobby,[termX,termY+7.35,termZ+26.09],22.8,8.2,.44);
  box(lobby,[termX-14.54,termY+7.35,termZ],.26,8.2,46.4);
  box(lobby,[termX,termY+7.35,termZ-26.09],22.8,8.2,.44);
  box(plate,[signBase[0],signBase[1]+11.85,signBase[2]],30.8,1.02,53.6);
  for(let j=0;j<5;j++)box(aluminum,[signBase[0]-10.4+j*5.2,signBase[1]+7.3,signBase[2]+26.23],.19,8.2,.44);
  for(let j=-23;j<=24;j+=5.2)
    box(aluminum,[termX-14.73,termY+7.3,termZ+j],.22,8.2,.16,0,false);
  box(plate,[termX-15.76,termY+4.05,termZ],2.81,.42,48.5);
  box(lightBar,[termX-16.88,termY+3.79,termZ],.12,.067,46.9,0,false);
  gantry(finish,reverse?'START':'FINISH','CENTRAL TERMINAL');
  if(reverse)gantry(1722,'WATERFRONT','NORTH SPAN');
  else gantry(2240,'CIVIC SPINE','CENTRAL TERMINAL');

  for(const [begin,stop] of [[1520,1678],[2270,2430],[2478,2735],[2802,2944]]) {
    for(let s=begin;s<stop;s+=15.3) {
      const curvature=course(s+(reverse?-9:9)).curvature;
      if(Math.abs(curvature)<.0048)continue;
      const direction=Math.sign(curvature), outside=-direction*(edge+.77);
      const yaw=-course(s).yaw+(reverse?Math.PI:0);
      const sign=new T.Mesh(signFace,new T.MeshStandardMaterial({
        map:direction*(reverse?-1:1)>0?rightChevron:leftChevron,roughness:.76,
      }));
      sign.position.fromArray(panel(s,outside,1.45));
      sign.rotation.y=yaw;
      scene.add(sign);
      roadBox(charcoal,s,outside,.75,.098,1.48,.10,0,false);
    }
  }
  flush();

  const pooledLights=Array.from({length:4},()=>{
    const lamp=new T.PointLight(0xffdcb5,0,33,2);
    scene.add(lamp);
    return lamp;
  });
  let previous=-1;
  return {animate:(_tick,player)=>{
    const physical=reverse?finish-player.s:player.s;
    const section=physical>tunnelIn-38&&physical<tunnelOut+38?Math.round(physical/lampPitch):-1;
    const changed=section!==previous;
    previous=section;
    for(const [i,lamp] of pooledLights.entries()) {
      const s=(section+i-1)*lampPitch;
      const on=section>=0&&s>tunnelIn&&s<tunnelOut;
      lamp.intensity=on?118*(1-smooth((Math.abs(physical-s)-19)/12)):0;
      if(on&&changed)lamp.position.fromArray(panel(s,Math.round(s/lampPitch)%2===0?-2.3:2.3,5.64));
    }
  }};
}
const metalBark=metal(0x584437,.88,.04);
const signFace=new T.PlaneGeometry(1.46,.76);
const leftChevron=chevronFace(-1), rightChevron=chevronFace(1);
