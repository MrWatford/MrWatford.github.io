import * as T from '../lib/three.module.min.js';
import { mergeMeshes, metal, seeded, sheet } from './geometry.mjs';
import { createCreatures } from './jurassic-creatures.mjs';
import { JURASSIC as track } from './jurassic-route.mjs';
import { grit, routeBoard, texture } from './materials.mjs';
import { palmBatches } from './paradise-palms.mjs';
import { lighting } from './sky.mjs';
import { barrierPose, bridgeBroken } from './stunt-hazards.mjs';
import { paintedLine, seaSurface, stripedAsphalt } from './surfaces.mjs';
import { clamp, mix, smooth } from './track.mjs';

export const jurassicLighting={
  daylight:{...lighting.daylight,sun:[-.60,.53,-.60],sunlight:0xffe8b8,fill:0xd3e3df,
    groundFill:0x626c49,fog:0x9cb7a3,haze:.00104,ambient:1.57,exposure:1.06},
  sunset:{...lighting.sunset,sun:[-.58,.33,-.74],sunlight:0xffc681,fill:0xc4d7c1,
    groundFill:0x655344,fog:0xaeac82,haze:.00120,ambient:1.48,exposure:1.06},
};

const start=-66, end=track.finish+70;
const {course,worldPoint,width,breakaway}=track;
const [jaw,tail]=track.barriers;
const edge=width*.5;
const baseY=.31;

function earthPoint(s,u) {
  const [x,y,z]=worldPoint(s,u);
  const reach=Math.max(0,Math.abs(u)-edge);
  const gorge=smooth((s-350)/70)*(1-smooth((s-486)/57));
  const gully=smooth((s-721)/90)*(1-smooth((s-1130)/100))*(u>0?.81:.43);
  const waves=Math.sin(s*.028+u*.064)*1.22+Math.sin(u*.192+s*.013)*.82+Math.cos(s*.077-u*.077)*.56;
  const shoulder=smooth((reach-1.4)/10.0);
  const slopes=(Math.abs(u)>29?Math.sin(s*.012+Math.abs(u)*.051)*8.4+Math.sin(s*.019-u*.079)*2.81:0)*smooth((reach-17)/34);
  const bank=y-.30+shoulder*(waves+slopes);
  const river=baseY-2.2+1.9*Math.sin(s*.067+u*.044)+waves*.69;
  return [x,mix(bank,river,Math.max(gorge*.98,gully*.69)),z];
}

function timberMap() {
  return texture(512,(ctx,n)=>{
    const rand=seeded(813);
    ctx.fillStyle='#8f6d46';ctx.fillRect(0,0,n,n);
    for(let i=0;i<1800;i++){
      const x=rand()*n,y=rand()*n;
      ctx.strokeStyle=rand()>.42?'#241e1642':'#dfc38b56';
      ctx.lineWidth=.18+rand()*2.15;
      ctx.beginPath();ctx.moveTo(x,y);ctx.bezierCurveTo(x+29,y+rand()*9-4,x+43,y+rand()*12-6,x+92+rand()*180,y+rand()*5-2);ctx.stroke();
    }
    for(let i=0;i<5;i++){
      const x=rand()*n,y=rand()*n;
      for(let r=0;r<10;r++){
        ctx.strokeStyle='#38291568';ctx.lineWidth=.62;
        ctx.beginPath();ctx.ellipse(x,y,1.2+r*3,.7+r*.66,.10,0,Math.PI*2);ctx.stroke();
      }
    }
  });
}

function canopyModel(detail) {
  const random=seeded(detail?57738:37042), vertices=[], colors=[];
  const clusters=detail?13:9, perCluster=detail?24:13;
  for(let k=0;k<clusters;k++){
    const ring=k*2.39996, radial=.41+.42*random();
    const rx=Math.cos(ring)*radial, rz=Math.sin(ring)*radial, ry=(random()-.46)*.90;
    for(let j=0;j<perCluster;j++){
      const yaw=random()*Math.PI*2, x=Math.cos(yaw), z=Math.sin(yaw);
      const width=.053+random()*.055, length=.119+random()*.153;
      const p=[rx+(random()-.5)*.79,ry+(random()-.5)*.67,rz+(random()-.5)*.79];
      const rise=.17+random()*.47;
      const leaf=(along,side,high)=>[p[0]+x*along-z*side,p[1]+rise*along+high,p[2]+z*along+x*side];
      const a=leaf(-length*.64,0,-.035), b=leaf(-length*.22,-width,-.032);
      const c=leaf(length*.43,-width*.86,-.061), d=leaf(length,.018,-.11);
      const e=leaf(length*.52,width*.79,-.06), f=leaf(-length*.22,width,-.039), g=leaf(.04,0,.045);
      vertices.push(...a,...b,...g,...b,...c,...g,...c,...d,...g,...d,...e,...g,...e,...f,...g,...f,...a,...g);
      const tone=.55+random()*.39;
      for(let i=0;i<18;i++){
        const shade=tone*(i%3===2?1.0:.88+.08*random());
        colors.push(shade*(.82+random()*.14),shade*(.95+random()*.10),shade*(.61+random()*.15));
      }
    }
  }
  const model=new T.BufferGeometry();
  model.setAttribute('position',new T.Float32BufferAttribute(vertices,3));
  model.setAttribute('color',new T.Float32BufferAttribute(colors,3));
  model.computeVertexNormals();
  return model;
}

export function makeJurassic(scene) {
  const rand=seeded(11859), skyTrees=palmBatches();
  const clock={value:0};
  const dirt=grit(1720,[137,119,90],68);dirt.repeat.set(28,132);
  const earth=new T.MeshStandardMaterial({map:dirt,bumpMap:dirt,bumpScale:.083,roughness:1,vertexColors:true,side:T.DoubleSide});
  const road=stripedAsphalt(width,start,end,[0,...track.gates,track.finish],1.47);
  road.color.set(0xb7ae91);
  const shale=grit(3217,[136,133,112],64);shale.repeat.set(4,8);
  const rock=new T.MeshStandardMaterial({map:shale,bumpMap:shale,bumpScale:.18,roughness:.93,vertexColors:true});
  const wood=timberMap();
  const timber=new T.MeshStandardMaterial({color:0xc6a371,map:wood,bumpMap:wood,bumpScale:.026,roughness:.88});
  const soot=new T.MeshStandardMaterial({color:0x786250,map:wood,bumpMap:wood,bumpScale:.032,roughness:.94});
  const copper=metal(0x9f5b38,.61,.38), iron=metal(0x4f5548,.64,.57);
  const sandstone=metal(0x82785d,.96,.015), basalt=metal(0x656155,.91,.028);
  const rope=metal(0x514733,.89,.01), ash=paintedLine(0xf0dbac);
  const caution=new T.MeshStandardMaterial({color:0xf3b845,emissive:0xfd8d29,emissiveIntensity:1.5});
  const blue=new T.MeshStandardMaterial({color:0xbfecab,emissive:0x8dcc7c,emissiveIntensity:1.65});
  const boxGeo=new T.BoxGeometry(1,1,1), up=new T.Vector3(0,1,0);
  let batch=[];
  function box(mat,point,w,h,d,yaw=0) {
    const m=new T.Mesh(boxGeo,mat);
    m.position.fromArray(point);m.rotation.y=yaw;m.scale.set(w,h,d);
    m.castShadow=m.receiveShadow=true;
    batch.push(m);
    return m;
  }
  function beam(mat,a,b,w,d=w) {
    const A=new T.Vector3(...a),B=new T.Vector3(...b);
    const m=box(mat,A.clone().lerp(B,.5).toArray(),w,A.distanceTo(B),d);
    m.quaternion.setFromUnitVectors(up,B.sub(A).normalize());
    return m;
  }
  function byRoad(mat,s,u,lift,w,h,d) {
    return box(mat,worldPoint(s,u,lift),w,h,d,-course(s).yaw);
  }
  function flush(parent=scene) {
    if(!batch.length)return;
    parent.add(...mergeMeshes(batch));
    batch=[];
  }
  function roadStrip(a,b) {
    const geo=sheet(Math.ceil((b-a)/1.93),11,(t,u)=>worldPoint(mix(a,b,t),mix(-edge,edge,u)));
    const uv=geo.attributes.uv;
    for(let i=0;i<uv.count;i++)uv.setY(i,(mix(a,b,uv.getY(i))-start)/(end-start));
    const mesh=new T.Mesh(geo,road);mesh.receiveShadow=true;
    scene.add(mesh);
  }
  roadStrip(start,378);
  roadStrip(522,end);

  // The stream crosses beneath the bridge. The lower channel also opens to the predator clearing.
  const waterMaterial=seaSurface(clock);
  const river=new T.Mesh(sheet(172,18,(a,b)=>{
    const u=mix(-320,320,b), s=mix(384,513,a)+Math.sin(u*.023)*8.73;
    const [x,,z]=worldPoint(s,u);
    return [x,baseY+.32*Math.sin(u*.019),z];
  }),waterMaterial);
  scene.add(river);
  const pool=new T.Mesh(sheet(194,10,(a,b)=>{
    const s=mix(715,1196,a), u=mix(20,88,b)+Math.sin(s*.023)*9;
    const [x,,z]=worldPoint(s,u);
    return [x,-.17,z];
  }),waterMaterial);
  scene.add(pool);
  for(const side of [-1,1]){
    for(let chunk=start-52;chunk<end+97;chunk+=130){
      const geo=sheet(57,31,(a,b)=>{
        const s=chunk+130*a, u=(side<0?mix(-245,-edge,b):mix(edge,245,b));
        return earthPoint(s,u);
      });
      const color=[], verts=geo.attributes.position;
      for(let i=0;i<verts.count;i++){
        const wet=smooth((8-verts.getY(i))/7), l=.68+rand()*.23+.12*Math.cos(verts.getZ(i)*.12+verts.getX(i)*.214);
        color.push(l*(.93-wet*.16),l*(1.08+wet*.04),l*(.78-wet*.08));
      }
      const uv=geo.attributes.uv;
      for(let i=0;i<uv.count;i++)uv.setY(i,(chunk-start+uv.getY(i)*130)/(end-start));
      geo.setAttribute('color',new T.Float32BufferAttribute(color,3));
      const terrain=new T.Mesh(geo,earth);terrain.receiveShadow=true;
      scene.add(terrain);
    }
  }
  const bed=sheet(45,7,(a,b)=>{
    const s=mix(415,509,a), u=mix(-edge,edge,b);
    return earthPoint(s,u);
  });
  const bedColors=new Float32Array(bed.attributes.position.count*3);
  bedColors.fill(.83);
  bed.setAttribute('color',new T.Float32BufferAttribute(bedColors,3));
  scene.add(new T.Mesh(bed,earth));

  for(const [first,last] of [[start,378],[522,end]]){
    for(let chunk=first;chunk<last;chunk+=80){
      const stop=Math.min(last,chunk+80);
      for(const side of [-1,1]){
        const u=side*(edge+.18);
        for(let s=chunk;s<stop;s+=4.48){
          const next=Math.min(s+4.48,stop);
          byRoad(soot,s,u,.41,.22,.94,.28);
          beam(soot,worldPoint(s,u,.28),worldPoint(next,u,.28),.128,.15);
          const a=worldPoint(s,u,.83), b=worldPoint(next,u,.83);
          const middle=worldPoint((s+next)*.5,u,.69);
          beam(rope,a,middle,.067);beam(rope,middle,b,.067);
          if(Math.round(s/4.48)%2===0)byRoad(s>786&&s<928?caution:ash,s,u-side*.09,.70,.070,.082,.22);
        }
      }
      flush();
    }
  }
  function planks(a,b,parent=scene) {
    for(let s=a;s<b;s+=1.08){
      const d=Math.min(1.08,b-s), mid=s+d*.5;
      const y=track.height(s+d,0)-track.height(s,0), pitch=Math.atan2(y,d);
      for(let lane=0;lane<4;lane++){
        const u=(lane-1.5)*width*.25, woodMat=(Math.floor(s/1.08)+lane)%5===0?soot:timber;
        const slat=byRoad(woodMat,mid,u,-.147,width*.25+.012,.281,d-.021);
        slat.rotateX(pitch);
        if(Math.floor(s/1.08)%3===0)
          for(const sign of [-1,1])byRoad(iron,mid,u+sign*width*.10,.006,.084,.021,.084);
      }
    }
    for(const side of [-1,1]){
      const u=side*(edge-.19);
      for(let s=a;s<b;s+=4.22){
        const next=Math.min(s+4.22,b);
        beam(soot,worldPoint(s,u,-.52),worldPoint(next,u,-.52),.51,.49);
        beam(timber,worldPoint(s,u,.86),worldPoint(next,u,.86),.19,.21);
        beam(rope,worldPoint(s,u,.51),worldPoint(next,u,.51),.067);
        byRoad(soot,s,u,.33,.22,1.22,.34);
        byRoad(s>=breakaway.from&&s<breakaway.lip?caution:blue,s,u,.98,.26,.099,.25);
      }
    }
    flush(parent);
  }
  planks(378,breakaway.from);
  planks(breakaway.landing,522);
  const panels=[];
  for(let a=breakaway.from;a<breakaway.lip;a+=2.8){
    const group=new T.Group();
    scene.add(group);
    planks(a,Math.min(a+2.8,breakaway.lip),group);
    const pivot=worldPoint(a,0,0);
    // The chunk meshes are constructed in course coordinates. Shift their origin to the edge of the span.
    for(const child of group.children){
      const meshGeom=child.geometry.clone();
      child.updateMatrix();
      meshGeom.applyMatrix4(child.matrix);
      meshGeom.translate(-pivot[0],-pivot[1],-pivot[2]);
      child.geometry=meshGeom;
      child.position.set(0,0,0);child.rotation.set(0,0,0);child.scale.set(1,1,1);
    }
    panels.push({group,pivot,delay:panels.length*.044,twist:(rand()-.5)*.72});
  }
  for(const s of [379,398,422,501,520]){
    for(const side of [-1,1]){
      const u=side*(edge-.70), top=worldPoint(s,u,-.70), [x,,z]=top;
      const [,,terrainZ]=earthPoint(s,u);
      beam(soot,[x+side*.88,-1.7,terrainZ],top,.52,.56);
      beam(iron,[x+side*.85,baseY+3.4,z+2.9],worldPoint(s+4.0,u,-.64),.22);
      beam(soot,worldPoint(s,-u,-2.02),worldPoint(s,u,-.68),.53);
    }
    flush();
  }

  function portal(s,title,sub,hazard=false) {
    const roofH=6.41;
    for(const side of [-1,1]){
      const u=side*(edge+.93);
      byRoad(basalt,s,u,.13,1.75,.69,2.18);
      byRoad(soot,s,u,3.45,.43,6.83,.51);
      beam(timber,worldPoint(s,u,4.05),worldPoint(s,u-side*2.60,roofH),.20);
      byRoad(copper,s,u,4.04,.56,.63,.59);
      byRoad(hazard?caution:blue,s-.36,u,4.08,.32,.22,.15);
    }
    beam(soot,worldPoint(s,-edge-.99,roofH),worldPoint(s,edge+.99,roofH),.41,.51);
    beam(timber,worldPoint(s,-edge-.88,roofH+.41),worldPoint(s,edge+.88,roofH+.41),.14,.19);
    const sign=new T.Mesh(new T.PlaneGeometry(8.9,8.9/3.8),new T.MeshStandardMaterial({
      map:routeBoard(title,sub,'',hazard),roughness:.81,
    }));
    sign.position.fromArray(worldPoint(s-.45,0,5.83));
    sign.rotation.y=-course(s).yaw;
    scene.add(sign);
    flush();
  }
  portal(33,'JURASSIC ESCAPE','FIELD EXPEDITION  /  RAVINE ROUTE');
  portal(324,'RAVINE CROSSING','CHECKPOINT 01');
  portal(388,'BREAKAWAY SPAN','AIM FOR 135 KM/H  /  84 MPH',true);
  portal(641,'PREDATOR NARROWS','CHECKPOINT 02');
  portal(794,'PREDATOR CROSSING','STOP AT THE LINE  /  WAIT FOR GREEN',true);
  portal(1086,'RIVER ESCAPE','CHECKPOINT 03');
  portal(1220,'TAIL SWEEP','FOLLOW THE RIGHT-HAND MARKERS',true);
  portal(1510,'BASALT RUNOUT','CHECKPOINT 04');
  portal(track.finish,'JURASSIC ESCAPE','FINISH');

  const signals=[];
  for(const s of [865,jaw.stopLine+3.2]){
    for(const side of [-1,1]){
      const u=side*(edge+1.28), lamp=new T.MeshStandardMaterial({metalness:.09,roughness:.33,emissiveIntensity:2.1});
      byRoad(soot,s,u,1.64,.35,3.47,.37);
      byRoad(iron,s,u,3.27,.64,1.12,.61);
      byRoad(lamp,s-.34,u,3.31,.41,.54,.16);
      signals.push(lamp);
    }
  }
  byRoad(ash,jaw.stopLine,0,.024,width-.82,.026,.43);
  for(const d of [-1.75,1.75])for(let u=-edge+.34;u<edge-.29;u+=.72)
    byRoad(ash,jaw.s+d,u,.021,.36,.016,.11);
  for(let s=tail.s-95;s<tail.s+23;s+=7.4){
    byRoad(ash,s-.76,tail.safeLane,.021,.16,.025,1.32);
    for(const side of [-1,1]){
      const arm=byRoad(ash,s,tail.safeLane+side*.29,.025,.19,.022,.91);
      arm.rotateY(-side*.69);
    }
    byRoad(blue,s,edge-.18,.045,.18,.057,.36);
  }
  flush();

  function rockGeometry(rows,sides) {
    const geo=sheet(rows,sides,(a,b)=>{
      const angle=-b*2*Math.PI,radius=Math.sin(a*Math.PI)**.83;
      const ridge=.91+Math.sin(angle*5+a*13)*.095+Math.sin(angle*9-a*17)*.063;
      return [Math.cos(angle)*radius*ridge+a*.17,-Math.cos(a*Math.PI),Math.sin(angle)*radius*ridge];
    });
    const positions=geo.attributes.position, colors=[];
    for(let i=0;i<positions.count;i++){
      const x=positions.getX(i),y=positions.getY(i),z=positions.getZ(i);
      const ripple=.95+.088*Math.cos(x*8.3+z*3.9)+.071*Math.sin(y*18.9+x*5.3);
      positions.setXYZ(i,x*ripple,y*(.91+Math.cos(x*9.4+z*6.3)*.082),z*ripple);
      const tonal=.73+.135*Math.sin(y*22.4+z*2.5)+.096*Math.sin(x*13.8+z*4.64);
      colors.push(tonal,tonal*(.96+.16*smooth(y+.31)),tonal*.82);
    }
    geo.setAttribute('color',new T.Float32BufferAttribute(colors,3));
    geo.computeVertexNormals();
    return geo;
  }
  const boulder=rockGeometry(8,15), cliff=rockGeometry(20,31);
  const pose=new T.Object3D(), tint=new T.Color();
  function stones(pieces,geometry=boulder) {
    if(!pieces.length)return;
    const batch=new T.InstancedMesh(geometry,rock,pieces.length);
    pieces.forEach(({p,x,y,z,yaw,hue},i)=>{
      pose.position.fromArray(p);pose.scale.set(x,y,z);pose.rotation.set(0,yaw,0);pose.updateMatrix();
      batch.setMatrixAt(i,pose.matrix);batch.setColorAt(i,tint.setRGB(.84+hue*.18,.83+hue*.16,.69+hue*.23));
    });
    batch.castShadow=batch.receiveShadow=true;
    scene.add(batch);
  }
  for(let chunk=-61;chunk<end+112;chunk+=87){
    const pieces=[];
    for(let n=0;n<30;n++){
      const s=chunk+rand()*87, side=rand()>.5?1:-1,u=side*(edge+1.48+rand()*23);
      const p=earthPoint(s,u), big=rand()>.85, scale=(big?3.65:1.43)*(.48+rand()*.79);
      p[1]-=scale*.11;
      pieces.push({p,x:scale*(.70+rand()),y:scale*(.45+rand()*.64),z:scale*(.71+rand()*.65),yaw:rand()*6.28,hue:rand()});
    }
    stones(pieces);
  }
  for(const [s,u,w,h,d] of [[32,-76,34,40,31],[163,76,28,34,40],[284,-46,27,33,38],
    [388,58,21,31,22],[475,-43,19,26,30],[520,27,16,20,31],[646,81,34,47,40],
    [731,-61,34,45,34],[846,-55,32,36,41],[912,56,28,42,31],[1010,67,36,49,36],
    [1221,-92,31,36,30],[1361,51,21,27,30],[1466,-59,34,48,33],[1604,71,36,45,49],[1810,-89,58,79,60],
    [1903,167,73,84,56],[2113,-150,83,90,68]]){
    const p=earthPoint(s,u);p[1]-=h*.18;
    stones([{p,x:w,y:h,z:d,yaw:rand()*6.28,hue:.69}],cliff);
  }

  const fallsMaterial=new T.ShaderMaterial({
    uniforms:{time:clock},
    vertexShader:`varying vec2 waterUV;
      void main(){waterUV=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader:`varying vec2 waterUV;
      uniform float time;
      void main(){
        float u=waterUV.x, v=waterUV.y, stream=sin(u*128.+sin(u*54.)+sin(v*9.-time*1.8)*.41);
        float foam=sin(u*82.+v*27.-time*12.)*.41+sin(u*42.-v*71.+time*27.)*.22+.45;
        float edge=smoothstep(0.,.22,u)*(1.-smoothstep(.78,1.,u));
        vec3 water=mix(vec3(.21,.45,.39),vec3(.88,1.07,.98),clamp(foam*.52+stream*.16+v*.36,0.,1.));
        gl_FragColor=vec4(water,edge*(.46+.23*stream+.14*foam));
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
    side:T.DoubleSide,transparent:true,depthWrite:false,
  });
  for(const [s,u,h,w] of [[476,-28,18.2,3.45],[491,32,21.5,4.2]]){
    const [x,,z]=worldPoint(s,u);
    stones([{p:[x+Math.sign(u)*3.9,h*.46,z-2.25],x:w*2.64,y:h*.66,z:5.43,yaw:.4,hue:.85},
      {p:[x,h*.835,z-1.71],x:w*1.47,y:h*.13,z:3.73,yaw:.53,hue:.64}]);
    const geometry=sheet(34,11,(a,b)=>{
      const delta=b-.5;
      return [x+delta*w*(.77+a*.49)+Math.sin(a*13+delta*2)*.24,
        mix(h+.05,baseY,a),z+.44+2.40*(1-(1-a)**3)+.84*delta*delta];
    });
    const fall=new T.Mesh(geometry,fallsMaterial);scene.add(fall);
  }
  const log=new T.CylinderGeometry(.50,.76,1,11);
  const nearCrown=canopyModel(true), farCrown=canopyModel(false);
  const bark=new T.MeshStandardMaterial({color:0x654d33,map:wood,bumpMap:wood,bumpScale:.11,roughness:1});
  const leaf=new T.MeshStandardMaterial({color:0x7d9b5c,vertexColors:true,side:T.DoubleSide,roughness:.82,
    emissive:0x4c662b,emissiveIntensity:.20});
  const treeRng=seeded(721770);
  const palmLODs=[], crownLODs=[];
  function grove(a,b){
    const cycads=[], trunks=[], branches=[], crowns=[];
    for(let j=0;j<112;j++){
      const s=mix(a,b,treeRng()), side=j%2===0?1:-1;
      const setPiece=s>389&&s<528?17:s>801&&s<967?15:s>1303&&s<1412?13:0;
      const u=side*(edge+2.65+treeRng()**1.66*52);
      if((setPiece&&Math.abs(u)<edge+setPiece)||(s>1315&&s<1412&&u<0&&u>-36))continue;
      const point=earthPoint(s,u);
      if(point[1]<1.25||s>408&&s<500&&Math.abs(u)<24)continue;
      if(j%3!==0){
        cycads.push({point,scale:.19+treeRng()**1.15*(j%5===0?1.62:.77),yaw:treeRng()*6.28,hue:treeRng()});
      }else{
        const tall=7.22+treeRng()*13.4, bulk=.82+treeRng()*.95;
        trunks.push({point,tall,bulk});
        for(let k=0;k<4;k++){
          const t=k/4, theta=treeRng()*6.28, spread=(1.9+treeRng()*3.8)*bulk;
          const x=bulk*(2.83+treeRng()*2.31), y=bulk*(1.40+treeRng()*1.52), z=bulk*(2.79+treeRng()*2.26);
          const clearance=edge+Math.max(4.9,setPiece)+Math.max(x,z)*1.32;
          const uCrown=side*Math.max(clearance,side*(u+Math.cos(theta)*spread));
          const crownPoint=worldPoint(s+Math.sin(theta)*spread,uCrown);
          crownPoint[1]=point[1]+tall*(.65+t*.39);
          crowns.push({point:crownPoint,x,y,z,hue:treeRng()});
          branches.push({a:[point[0],point[1]+tall*(.56+t*.26),point[2]],b:crownPoint,bulk:bulk*.39});
        }
      }
    }
    for(let j=0;j<35;j++){
      const s=mix(a,b,treeRng()), u=(j%2===0?1:-1)*(edge+1.45+treeRng()*4.1);
      if(s>394&&s<510||s>886&&s<928)continue;
      const point=earthPoint(s,u);
      if(point[1]>1.4)cycads.push({point,scale:.09+treeRng()*.20,yaw:treeRng()*6.28,hue:treeRng()});
    }
    const palms=skyTrees(scene,cycads);
    if(palms)palmLODs.push(palms);
    const trees=new T.InstancedMesh(log,bark,trunks.length);
    trunks.forEach(({point,tall,bulk},i)=>{
      pose.position.set(point[0],point[1]+tall*.46,point[2]);pose.scale.set(bulk,tall,bulk);
      pose.rotation.set(.16*Math.sin(i*2),0,.091*Math.cos(i*4));pose.updateMatrix();
      trees.setMatrixAt(i,pose.matrix);
    });
    trees.castShadow=trees.receiveShadow=true;scene.add(trees);
    const supports=new T.InstancedMesh(log,bark,branches.length), delta=new T.Vector3(), A=new T.Vector3(), B=new T.Vector3();
    branches.forEach(({a,b,bulk},i)=>{
      A.fromArray(a);B.fromArray(b);delta.copy(B).sub(A);
      pose.position.copy(A).lerp(B,.5);pose.scale.set(bulk,delta.length(),bulk);
      pose.quaternion.setFromUnitVectors(up,delta.normalize());pose.updateMatrix();
      supports.setMatrixAt(i,pose.matrix);
    });
    supports.castShadow=supports.receiveShadow=true;scene.add(supports);
    const canopyLOD=new T.LOD();
    canopyLOD.position.fromArray(worldPoint((a+b)*.5,0));
    for(const [geometry,distance] of [[nearCrown,0],[farCrown,133]]){
      const canopy=new T.InstancedMesh(geometry,leaf,crowns.length);
      crowns.forEach(({point,x,y,z,hue},i)=>{
        pose.position.fromArray(point).sub(canopyLOD.position);
        pose.scale.set(x,y,z);pose.rotation.set(.13,i*2.47,.10);pose.updateMatrix();
        canopy.setMatrixAt(i,pose.matrix);canopy.setColorAt(i,tint.setRGB(.84+hue*.28,.81+hue*.25,.64+hue*.38));
      });
      canopy.castShadow=distance===0;canopy.receiveShadow=true;
      canopyLOD.addLevel(canopy,distance,.13);
    }
    canopyLOD.addLevel(new T.Group(),452,.12);
    scene.add(canopyLOD);
    crownLODs.push(canopyLOD);
  }
  for(let s=-42;s<end+80;s+=119)grove(s,s+119);
  const brushRand=seeded(51374);
  const leaves=new T.MeshStandardMaterial({color:0x7d8851,vertexColors:true,side:T.DoubleSide,roughness:.93});
  for(let startS=-10;startS<end;startS+=99){
    const positions=[], colors=[];
    for(let i=0;i<49;i++){
      const s=startS+99*brushRand(), side=i%2?1:-1, u=side*(edge+1.52+5.44*brushRand());
      if(s>387&&s<513 || s>862&&s<934 || side===1&&s>1258&&s<1386)continue;
      const [x,y,z]=earthPoint(s,u);
      if(y<.7)continue;
      const height=.38+brushRand()*.78;
      for(let j=0;j<8;j++){
        const a=j*2.39996+brushRand()*.28, dx=Math.cos(a), dz=Math.sin(a);
        const reach=height*(.44+brushRand()*.91), w=height*(.017+brushRand()*.05);
        const base=[x,y-.043,z], center=[x+dx*reach*.46,y+height*.82,z+dz*reach*.46];
        const tip=[x+dx*reach,y+height*(.32+brushRand()*.56),z+dz*reach];
        const left=[center[0]-dz*w,center[1]-.024,center[2]+dx*w], right=[center[0]+dz*w,center[1]-.026,center[2]-dx*w];
        positions.push(...base,...left,...center,...base,...center,...right,...center,...left,...tip,...center,...tip,...right);
        const tone=.65+brushRand()*.33;
        for(let v=0;v<12;v++)colors.push(tone*(.71+v*.025),tone*(.84+v*.015),tone*(.40+v*.016));
      }
    }
    if(!positions.length)continue;
    const geometry=new T.BufferGeometry();
    geometry.setAttribute('position',new T.Float32BufferAttribute(positions,3));
    geometry.setAttribute('color',new T.Float32BufferAttribute(colors,3));
    geometry.computeVertexNormals();
    const foliage=new T.Mesh(geometry,leaves);
    foliage.receiveShadow=true;
    scene.add(foliage);
  }
  const animateCreatures=createCreatures(scene,track);
  const signalColor={closed:0xf86035,opening:0xffbd45,closing:0xffbd45,open:0x83ed9a};
  let foliageQuality;
  function animate(time,tick,mode,collapseAt,quality='High') {
    if(quality!==foliageQuality){
      foliageQuality=quality;
      const density=quality==='Low'?.47:quality==='Medium'?.75:1;
      for(const lod of palmLODs){
        lod.levels[1].distance=210*density;
        lod.levels[2].distance=960*Math.sqrt(density);
      }
      for(const lod of crownLODs){
        lod.levels[1].distance=133*density;
        lod.levels[2].distance=452*Math.sqrt(density);
      }
    }
    clock.value=tick;
    animateCreatures(time);
    const signal=barrierPose(track.barriers[0],time).signal;
    for(const mat of signals){mat.color.setHex(signalColor[signal]);mat.emissive.setHex(signalColor[signal]);}
    for(const {group,pivot,delay,twist} of panels){
      const broken=bridgeBroken(time,collapseAt), motion=broken?(time-collapseAt)*(1-delay):0;
      group.visible=motion<3.75;
      group.position.set(pivot[0]+twist*motion,pivot[1]-4.7*motion*motion,pivot[2]-motion*.61);
      group.rotation.set(Math.min(2.18,motion*1.61),motion*twist*.29,motion*twist*.75);
    }
  }
  animate(0,0,'daylight',null);
  return {animate};
}
