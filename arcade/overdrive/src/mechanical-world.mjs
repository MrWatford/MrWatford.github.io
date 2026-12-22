import * as T from '../lib/three.module.min.js';
import { mergeMeshes, metal, seeded, sheet } from './geometry.mjs';
import { grit, routeBoard, steelMap, texture } from './materials.mjs';
import { MECHANICAL as track } from './mechanical-route.mjs';
import { lighting } from './sky.mjs';
import { barrierPose } from './stunt-hazards.mjs';
import { paintedLine, stripedAsphalt } from './surfaces.mjs';
import { mix } from './track.mjs';

export const mechanicalLighting={
  daylight:{...lighting.daylight,sun:[-.62,.50,-.604],exposure:1.06,fog:0xaebfc3,haze:.00078},
  sunset:{...lighting.sunset,sun:[-.72,.21,-.66],groundFill:0xa2a3a1,fog:0xbfad9c,haze:.00077},
};

function conveyorMaterial(belt,clock) {
  const material=new T.MeshStandardMaterial({color:0x6e7980,roughness:.54,metalness:.46});
  const length=belt.to-belt.from, reverse=belt.rate<0;
  material.customProgramCacheKey=()=>['moving belt',length,belt.rate].join('/');
  material.onBeforeCompile=shader=>{
    shader.uniforms.beltClock=clock;
    shader.vertexShader=shader.vertexShader.replace('#include <common>','#include <common>\nvarying vec2 beltUv;')
      .replace('#include <begin_vertex>','#include <begin_vertex>\nbeltUv=uv;');
    shader.fragmentShader=shader.fragmentShader.replace('#include <common>',`#include <common>
      uniform float beltClock;
      varying vec2 beltUv;
    `).replace('#include <color_fragment>',`#include <color_fragment>
      float s=beltUv.y*${length.toFixed(2)}-beltClock*${belt.rate.toFixed(2)};
      float u=(beltUv.x-.5)*16.2;
      float rib=abs(fract(s/.64)-.5);
      float aa=clamp(fwidth(s/.64),.014,.26);
      float seam=smoothstep(.41-aa,.46+aa,rib);
      float grain=sin(s*13.+u*79.)*cos(u*51.-s*27.);
      float skid=exp(-pow((abs(mod(u+9.,4.1)-2.05)-.58)*4.,2.));
      float rails=smoothstep(7.43,7.68,abs(u));
      float arrow=abs(mod(s${reverse?'-':'+'}abs(mod(u+9.,6.)-3.)*.86,5.12)-2.56);
      float marks=(1.-smoothstep(.14,.27+fwidth(s),arrow))*smoothstep(.1,.47,abs(u));
      diffuseColor.rgb *= .82+.12*grain-.32*seam-.12*skid;
      diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.50,.27,.065),rails*.81);
      diffuseColor.rgb=mix(diffuseColor.rgb,${reverse?'vec3(.46,.194,.042)':'vec3(.085,.29,.30)'},marks*.79);
    `);
  };
  return material;
}

export function makeMechanical(scene) {
  const {course,worldPoint,width,finish,gates}=track;
  const edge=width*.5, from=-65, to=finish+70;
  const rng=seeded(152913);
  const clock={value:0};
  const frame=metal(0x38464d,.55,.65), zinc=metal(0x9baaa9,.52,.55);
  const black=metal(0x20292e,.68,.35), orange=metal(0xba662d,.49,.48), teal=metal(0x3b666b,.58,.46);
  const old=metal(0x865342,.70,.36), copper=metal(0x785545,.44,.65);
  const amber=paintedLine(0xefae48), laneWhite=paintedLine(0xd5ddd9);
  const gritMap=grit(529,[124,124,117],63);
  const concrete=new T.MeshStandardMaterial({color:0xa6a69a,map:gritMap,bumpMap:gritMap,bumpScale:.027,roughness:.92});
  const groundMap=grit(583,[138,122,105],78);
  groundMap.repeat.set(82,165);
  const gravel=new T.MeshStandardMaterial({color:0x867b69,map:groundMap,bumpMap:groundMap,bumpScale:.083,roughness:1});
  const claddingMap=steelMap();
  const cladding=[0x606b65,0x746758,0xa29986,0x527275,0x7c634a].map(color=>
    new T.MeshStandardMaterial({color,map:claddingMap,bumpMap:claddingMap,bumpScale:.07,roughness:.72,metalness:.26}));
  const visor=metal(0x527583,.23,.53);
  const lightPanel=new T.MeshStandardMaterial({color:0xffeac2,emissive:0xffd9ab,emissiveIntensity:1.78});
  const aqua=new T.MeshStandardMaterial({color:0xb9eeee,emissive:0x72d2e0,emissiveIntensity:1.57});
  const caution=new T.MeshStandardMaterial({color:0xffbb51,emissive:0xff7b28,emissiveIntensity:2.02});
  const rubber=metal(0x323636,.95,.08);
  const asphalt=stripedAsphalt(width,from,to,[0,...gates,finish],.22);
  const warningMap=texture(256,(ctx,n)=>{
    ctx.fillStyle='#c88635';
    ctx.fillRect(0,0,n,n);
    ctx.fillStyle='#292b29';
    for(let x=-n;x<n*2;x+=64){
      ctx.beginPath();
      ctx.moveTo(x,0);ctx.lineTo(x+27,0);ctx.lineTo(x-77,n);ctx.lineTo(x-104,n);ctx.fill();
    }
    const noise=seeded(923);
    for(let i=0;i<2300;i++){
      ctx.fillStyle=noise()>.53?'#ebdaa41a':'#151c1c30';
      ctx.fillRect(noise()*n,noise()*n,noise()*3+.2,noise()*2+.2);
    }
  });
  const warning=new T.MeshStandardMaterial({map:warningMap,roughness:.76,metalness:.16});
  const boxGeometry=new T.BoxGeometry(1,1,1), up=new T.Vector3(0,1,0), cylinders=new Map();
  let batch=[];
  function box(mat,point,w,h,d,yaw=0) {
    const mesh=new T.Mesh(boxGeometry,mat);
    mesh.position.fromArray(point);mesh.scale.set(w,h,d);mesh.rotation.y=yaw;
    mesh.castShadow=mesh.receiveShadow=true;
    batch.push(mesh);
    return mesh;
  }
  function pole(mat,a,b,w,d=w) {
    const A=new T.Vector3(...a), B=new T.Vector3(...b);
    const mesh=box(mat,A.clone().lerp(B,.5).toArray(),w,A.distanceTo(B),d);
    mesh.quaternion.setFromUnitVectors(up,B.sub(A).normalize());
    return mesh;
  }
  function pipe(mat,point,r,length,axis='y',detail=16) {
    if(!cylinders.has(detail))cylinders.set(detail,new T.CylinderGeometry(1,1,1,detail));
    const mesh=new T.Mesh(cylinders.get(detail),mat);
    mesh.position.fromArray(point);mesh.scale.set(r,length,r);
    if(axis==='x')mesh.rotation.z=Math.PI*.5;
    if(axis==='z')mesh.rotation.x=Math.PI*.5;
    mesh.castShadow=mesh.receiveShadow=true;
    batch.push(mesh);
    return mesh;
  }
  function roadBox(mat,s,u,h,w,y,d) {
    return box(mat,worldPoint(s,u,h),w,y,d,-course(s).yaw);
  }
  function flush(group=scene) {
    if(!batch.length)return;
    group.add(...mergeMeshes(batch));
    batch=[];
  }
  function ribbon(mat,a,b,u0,u1,lift,cols=3) {
    const geometry=sheet(Math.ceil((b-a)/2.0),cols,(t,v)=>worldPoint(mix(a,b,t),mix(u0,u1,v),lift));
    if(mat===asphalt){
      const uv=geometry.attributes.uv;
      for(let i=0;i<uv.count;i++)uv.setY(i,(mix(a,b,uv.getY(i))-from)/(to-from));
    }
    const mesh=new T.Mesh(geometry,mat);
    mesh.receiveShadow=true;
    scene.add(mesh);
  }
  const [reverse,forward]=track.belts;
  for(const [a,b] of [[from,reverse.from],[reverse.to,forward.from],[forward.to,to]])ribbon(asphalt,a,b,-edge,edge,0,14);
  for(const belt of track.belts)ribbon(conveyorMaterial(belt,clock),belt.from,belt.to,-edge,edge,.008,10);
  for(const side of [-1,1]){
    const u=side*(edge+.8), terrain=sheet(245,14,(a,b)=>{
      const s=mix(from-145,to+265,a), offset=mix(edge+2.45,395,b)*side;
      const brink=Math.min(1,b*36);
      const landscape=(6.8*Math.sin(s/150+side)+4.7*Math.cos(offset/46+s/104))*Math.min(1,b*4)-b*13;
      const [x,y,z]=worldPoint(s,offset,-.43);
      return [x,mix(y, -.1+landscape,brink),z];
    });
    const ground=new T.Mesh(terrain,gravel);
    ground.material.side=T.DoubleSide;
    ground.receiveShadow=true;
    scene.add(ground);
    ribbon(concrete,from,to,Math.min(side*edge,side*(edge+2.65)),Math.max(side*edge,side*(edge+2.65)),-.078,4);
    for(let start=from;start<to;start+=85){
      const stop=Math.min(start+85,to);
      for(let s=start;s<stop;s+=4.25){
        const next=Math.min(s+4.25,stop), base=worldPoint(s,u,.27);
        pole(zinc,worldPoint(s,u,.66),worldPoint(next,u,.66),.16,.21);
        roadBox(frame,s,u,.34,.15,.74,.21);
        roadBox(s>729&&s<1050?aqua:amber,s,u-side*.12,.68,.035,.08,.19);
        if(s+4<stop){
          roadBox(concrete,s+1.63,side*(edge+.25),-.032,.42,.18,3.12);
          roadBox(black,s+3.45,side*(edge+.35),.003,.48,.05,.31);
        }
        if(Math.round(s/4.25)%3===0)box(concrete,[base[0]+side*.5,base[1]-.45,base[2]],.80,.37,.63);
      }
      flush();
    }
  }
  for(const belt of track.belts){
    for(const s of [belt.from,belt.to]){
      for(const u of [-6.1,-2.1,2.1,6.1])roadBox(warning,s,u,.016,3.83,.035,.30);
      for(const side of [-1,1]){
        roadBox(frame,s,side*(edge+1.48),.72,1.23,1.56,3.75);
        roadBox(orange,s,side*(edge+1.48),1.56,1.42,.19,3.77);
        roadBox(caution,s,side*(edge+1.55),1.68,.38,.11,.31);
      }
    }
  }
  flush();

  function sign(s,title,sub,{hazard=false,u=0,height=5.9,width=9.8}={}) {
    const face=new T.Mesh(new T.PlaneGeometry(width,width/3.8),new T.MeshStandardMaterial({
      map:routeBoard(title,sub,'',hazard),roughness:.76,
    }));
    face.position.fromArray(worldPoint(s,u,height));
    face.rotation.y=-course(s).yaw;
    scene.add(face);
  }
  function gantry(s,title,sub,hazard=false) {
    const u=edge+1.85;
    for(const n of [-1,1]){
      roadBox(concrete,s,n*u,.41,1.57,1.01,2.40);
      roadBox(frame,s,n*u,3.8,.48,7.43,.53);
      pole(zinc,worldPoint(s,n*u,3.0),worldPoint(s,n*(u-2.6),7.15),.18);
      roadBox(hazard?caution:aqua,s-.38,n*u,4.71,.26,.85,.24);
    }
    pole(frame,worldPoint(s,-u,7.15),worldPoint(s,u,7.15),.54,.7);
    for(let offset=-u;offset<u;offset+=1.46)
      pole(zinc,worldPoint(s,offset,7.31),worldPoint(s,Math.min(u,offset+1.46),8.0),.10);
    pole(frame,worldPoint(s,-u,8.0),worldPoint(s,u,8.0),.16,.23);
    sign(s-.46,title,sub,{hazard});
    flush();
  }
  gantry(25,'MECHANICAL MAYHEM','MACHINERY TEST WORKS');
  gantry(254,'SWING HAMMER','PICK AN OPEN LANE',true);
  gantry(gates[0],'ASSEMBLY COMPLETE','CHECKPOINT 01');
  gantry(558,'LIFT GATE','GREEN SIGNAL  /  PROCEED',true);
  gantry(gates[1],'CONVEYOR HALL','CHECKPOINT 02');
  gantry(752,'REVERSE BELT','MAINTAIN THROTTLE',true);
  gantry(911,'FORWARD BELT','ACCELERATION ZONE');
  gantry(gates[2],'HAMMER LINE','CHECKPOINT 03');
  gantry(gates[3],'DISPATCH','CHECKPOINT 04');
  gantry(finish,'MECHANICAL MAYHEM','FINISH');

  function hallBay(s,l,w,h,material) {
    for(const side of [-1,1]){
      const u=side*w*.5;
      roadBox(concrete,s,u,.61,1.04,1.5,l);
      roadBox(material,s,u,3.82,.31,5.11,l);
      roadBox(visor,s,u,h-2.3,.34,3.51,l-.22);
      for(let a=-l*.5;a<l*.5;a+=3.4)
        roadBox(frame,s+a,u-side*.12,h-2.27,.16,3.49,.071);
      roadBox(concrete,s,u,h-.42,.56,.95,l);
      roadBox(frame,s-l*.49,u,4.25,.72,8.45,.55);
      roadBox(zinc,s-l*.49,u-side*.44,1.74,.49,3.71,.69);
      const far=side*w*.41;
      for(const z of [-.23,.23]){
        roadBox(frame,s+l*z,far,h-.48,1.27,.33,4.1);
        roadBox(lightPanel,s+l*z,far,h-.70,1.18,.10,3.9);
      }
      for(const level of [7.67,8.12])
        roadBox(side>0?orange:teal,s,side*(w*.5-.40),level,.17,.19,l-.17);
      const a=worldPoint(s-l*.5,side*3,h+2.3), b=worldPoint(s-l*.5,u,h-.17);
      pole(frame,a,b,.31,.32);
      const roof=roadBox(material,s,side*(w*.25+1.6),h+.97,w*.5-2.85,.19,l);
      roof.rotateZ(-side*.19);
      const seam=roadBox(zinc,s-l*.49,side*(w*.25+1.6),h+1.09,w*.5-2.73,.16,.23);
      seam.rotateZ(-side*.19);
    }
    pole(frame,worldPoint(s-l*.5,-w*.5,8.77),worldPoint(s-l*.5,w*.5,8.77),.45,.58);
    for(let u=-w*.5;u<w*.5;u+=2.15)
      pole(zinc,worldPoint(s-l*.5,u,8.86),worldPoint(s-l*.5,Math.min(w*.5,u+2.15),9.75),.12);
    flush();
  }
  for(let s=743;s<1048;s+=23.4)hallBay(s,23.34,25.8,10.7,cladding[Math.floor((s-743)/23.4)%3]);

  for(const [s,side] of [[795,-1],[833,1],[884,-1],[930,1],[1001,-1],[1027,1]]){
    const u=side*11.67, point=worldPoint(s,u,2.71), base=worldPoint(s,u,.36);
    roadBox(frame,s,u,2.43,1.63,5.06,5.59);
    roadBox(orange,s,u,4.77,1.75,.32,5.82);
    roadBox(zinc,s,u-side*.865,2.79,.16,2.67,4.99);
    for(let i=-4;i<=4;i++)roadBox(black,s+i*.50,u-side*.956,2.76,.11,2.22,.12);
    for(const offset of [-1.42,1.42]){
      const [x,y,z]=point;
      pipe(copper,[x+side*.12,y+1.68,z+offset],.32,4.29);
      for(const lift of [.88,2.94])pipe(zinc,[x+side*.12,y+lift,z+offset],.44,.16);
      const source=[base[0]+side*.20,base[1]+.5,base[2]+offset];
      const sill=[base[0]-side*.55,base[1]+.28,base[2]+offset];
      pole(zinc,source,sill,.19);
    }
    roadBox(black,s-2.14,u-side*.94,1.13,.31,.81,.75);
    roadBox(aqua,s-2.14,u-side*1.10,1.28,.04,.16,.31);
    flush();
  }

  function workshop(s,side,w,d,h,variant) {
    const offset=side*(edge+w*.5+6.7), {x,y,z}=course(s);
    const X=x+offset, mat=cladding[variant];
    box(concrete,[X,y-.17,z],w+2,.59,d+3);
    box(mat,[X,y+h*.5,z],w,h,d);
    for(const end of [-1,1]){
      const roof=box(variant%2?old:frame,[X+end*w*.248,y+h+.75,z],w*.53,.24,d+1.12);
      roof.rotation.z=-end*.087;
      box(concrete,[X+end*w*.507,y+.84,z],.28,2.05,d);
    }
    for(let q=-d*.5+.95;q<d*.5;q+=3.8){
      const wall=X-side*w*.504;
      box(frame,[wall,y+h*.55,z+q],.33,h*1.06,.16);
      box(black,[wall-side*.08,y+h*.67,z+q+1.75],.19,1.52,2.72);
      box(visor,[wall-side*.20,y+h*.67,z+q+1.75],.09,1.24,2.47);
      box(zinc,[wall-side*.26,y+h*.67,z+q+1.75],.066,.07,2.52);
      for(const k of [-.63,.17,.93])box(zinc,[wall-side*.27,y+h*.67,z+q+1.75+k],.067,1.25,.075);
      if(Math.abs(q)<d*.38 && Math.floor((q+d*.5)/3.8)%3===0){
        box(frame,[wall-side*.15,y+1.86,z+q+1.52],.24,3.75,2.86);
        for(let row=0;row<11;row++)
          box(mat,[wall-side*.29,y+.36+.292*row,z+q+1.52],.076,.26,2.49);
      }
    }
    for(const face of [-1,1])for(let i=1;i<7;i++)
      box(zinc,[X+w*(i/7-.5),y+h*.52,z+face*d*.504],.105,h*1.03,.22);
    for(let i=0;i<4;i++){
      const ventZ=z+d*(i/5-.27);
      box(frame,[X+w*.19,y+h+1.22,ventZ],2.32,.75,2.59);
      for(let j=0;j<5;j++)box(zinc,[X+w*.19,y+h+1.42+j*.09,ventZ],2.47,.034,2.76);
    }
    flush();
  }
  for(const [s,side,w,d,h,v] of [[30,-1,20,58,9,3],[52,1,20,73,8.6,2],[135,1,21,58,11.4,1],
    [211,-1,19,52,7.7,0],[459,1,27,63,9.2,3],[509,-1,29,75,11.4,2],[596,1,23,41,8.7,1],
    [676,-1,27,54,11.2,4],[1123,-1,29,47,12.3,0],[1180,1,25,39,9.4,3],[1292,1,24,66,10.2,2],
    [1424,-1,34,68,11.4,3],[1509,1,39,87,13.2,1]])workshop(s,side,w,d,h,v);

  function tank(s,u,r,h) {
    const [x,y,z]=worldPoint(s,u);
    pipe(concrete,[x,y+.17,z],r+.58,.51);
    pipe(cladding[2],[x,y+h*.49,z],r,h,24);
    pipe(zinc,[x,y+h+.12,z],r+.12,.30,24);
    pipe(frame,[x+r*.20,y+h+.53,z-r*.29],r*.36,.7,16);
    for(const v of [.42,1.33,h*.54,h*.72,h-.46])pipe(v===h*.54?teal:zinc,[x,y+v,z],r+.038,.19,24);
    for(let i=0;i<18;i++){
      const angle=i*Math.PI/9;
      box(frame,[x+Math.cos(angle)*r*.98,y+h+.48,z+Math.sin(angle)*r*.98],.094,.62,.094);
      const next=angle+Math.PI/9;
      pole(zinc,[x+Math.cos(angle)*r*.98,y+h+.82,z+Math.sin(angle)*r*.98],
        [x+Math.cos(next)*r*.98,y+h+.82,z+Math.sin(next)*r*.98],.065);
    }
    for(const v of [-.23,.23])pole(zinc,[x+v,y+.26,z+r+.05],[x+v,y+h+.46,z+r+.05],.07);
    for(let rungs=.52;rungs<h;rungs+=.37)pole(zinc,[x-.23,y+rungs,z+r+.08],[x+.23,y+rungs,z+r+.08],.055);
  }
  for(const [s,u,r,h] of [[99,-25,6.4,12],[113,-41,5.2,11],[188,24,6.1,13],[318,-26,5.8,11],
    [359,25,6.5,13],[387,31,5.0,10],[723,-25,7.2,14],[1062,25,6.2,13],[1381,31,6.7,12]]){
    tank(s,u,r,h);flush();
  }
  for(const [start,stop,side] of [[10,237,-1],[37,202,1],[352,566,1],[466,697,-1],
    [778,1045,1],[1094,1288,-1],[1341,1521,1]]){
    for(let s=start;s<stop;s+=11){
      const u=side*(edge+3.65), next=Math.min(s+11,stop);
      pole(copper,worldPoint(s,u,3.25),worldPoint(next,u,3.25),.65,.65);
      pole(teal,worldPoint(s,u+side*.86,4.48),worldPoint(next,u+side*.86,4.48),.48,.48);
      roadBox(frame,s,u+side*.50,2.14,.26,4.74,.27);
      roadBox(zinc,s,u+side*.37,2.77,1.88,.19,.37);
      roadBox(zinc,s,u+side*.25,4.71,1.96,.18,.24);
      if(rng()>.47){
        roadBox(frame,s-2,u+side*.77,.67,1.8,1.42,2.43);
        for(let m=0;m<5;m++)roadBox(zinc,s-.73,u+side*.76,.33+m*.16,.98,.054,.047);
      }
    }
    flush();
  }
  for(let group=0;group<9;group++){
    const at=26+group*180;
    for(let j=0;j<7;j++){
      const s=at+j*17+rng()*10, side=rng()>.49?1:-1;
      const u=side*(41+rng()*91), w=11+rng()*29, d=19+rng()*37, h=3+rng()*10;
      const [x,y,z]=worldPoint(s,u);
      box(cladding[j%cladding.length],[x,y+h*.31,z],w,h,d);
      box(frame,[x,y+h*.81,z],w+.48,.27,d+.36);
      for(let k=-.4;k<.45;k+=.24)box(zinc,[x+w*k,y+h*.81+.45,z],1.7,.93,2.1);
    }
    flush();
  }

  function deviceBase(obstacle) {
    const {s}=obstacle, tower=edge+1.38;
    const height=obstacle.kind==='hammer'?obstacle.pivot:7.47;
    const root=new T.Group();
    root.position.fromArray(worldPoint(s,0));
    root.rotation.y=-course(s).yaw;
    scene.add(root);
    for(const side of [-1,1]){
      const u=side*tower;
      box(concrete,[u,.47,0],2.3,1.11,4.06);
      box(frame,[u,4.36,0],1.05,8.61,1.47);
      for(const depth of [-.67,.67])box(orange,[u,4.50,depth],.83,7.92,.24);
      box(zinc,[u-side*.54,4.63,-.02],.18,7.76,1.15);
      for(const z of [-2.05,2.05])pole(frame,[u+side*.68,.62,z],[u,height-.71,0],.36,.40);
      box(caution,[u-side*.54,1.54,1.03],.24,1.23,.19);
      for(const at of [-.49,.49])box(zinc,[u+at,5.05,1.01],.10,5.3,.14);
      for(let rung=0;rung<15;rung++)box(zinc,[u,2.5+rung*.33,1.01],.99,.07,.11);
    }
    box(frame,[0,height+.45,0],tower*2.08,.96,1.96);
    box(orange,[0,height+1.12,0],tower*2.08,.24,1.83);
    for(let u=-tower+.5;u<tower-.42;u+=1.22){
      box(zinc,[u,height+.46,1.01],.47,.20,.11);
      box(black,[u,height+.40,-1.01],.46,.33,.11);
    }
    // This painted approach box marks the depth swept by the mechanism.
    for(let n=-7;n<=7;n++){
      for(const dz of [-3.57,3.57]){
        const position=[n,track.height(s+dz,n)-track.height(s,0)+.023,-dz];
        box(n%2?amber:rubber,position,.97,.018,.32);
      }
      if(n===-7||n===7)
        box(laneWhite,[n*1.067,.021,0],.083,.023,7.06);
    }
    flush(root);
    return root;
  }
  function hammer(obstacle,root) {
    const mover=new T.Group(), {pivot,length,halfWidth:w,halfHeight:h,halfLength:d}=obstacle;
    mover.position.y=pivot;
    root.add(mover);
    pipe(black,[0,pivot,0],1.28,3.28,'z',28);
    for(const face of [-1,1]){
      pipe(old,[0,pivot,face*1.7],1.14,.37,'z',24);
      pipe(zinc,[0,pivot,face*1.94],.77,.24,'z',22);
      for(let n=0;n<12;n++){
        const a=n*Math.PI/6;
        pipe(frame,[Math.cos(a)*.94,pivot+Math.sin(a)*.94,face*1.92],.071,.16,'z',6);
      }
    }
    flush(root);
    for(const face of [-1,1]){
      box(frame,[0,-length*.47,face*.56],.72,length-.36,.42);
      box(orange,[0,-length*.43,face*.78],.37,length*.70,.12);
      for(let i=0;i<6;i++)box(zinc,[0,-1.40-i*.72,face*.866],.50,.19,.065);
    }
    for(let k=1;k<=5;k++)pole(black,[-.30,-k*.96,-.46],[.3,-k*.96-.46,.46],.17);
    box(frame,[0,-length,0],2*w,2*h,2*d);
    box(orange,[0,-length+.37,0],2*w-.24,1.51,2*d-.024);
    for(const face of [-1,1]){
      box(warning,[0,-length+.46,face*d],2*w-.20,.85,.019);
      box(black,[0,-length-.76,face*(d-.02)],2*w-.09,.34,.052);
      for(const side of [-1,1]){
        pipe(zinc,[side*(w-.31),-length+.07,face*(d+.035)],.089,.07,'z',8);
        box(caution,[side*(w-.22),-length+.83,face*(d-.04)],.18,.22,.13);
      }
    }
    flush(mover);
    return time=>{mover.rotation.z=barrierPose(obstacle,time).angle;};
  }
  function liftGate(obstacle,root) {
    const mover=new T.Group(), {halfWidth:w,halfHeight:h,halfLength:d}=obstacle;
    root.add(mover);
    box(frame,[0,0,0],2*w,2*h,2*d);
    for(const face of [-1,1]){
      for(let i=-7;i<=7;i++){
        box(i%2?old:orange,[i*1.01,.09,face*d],.95,1.73,.026);
        box(black,[i*1.01,.18,face*(d+.019)],.18,1.25,.022).rotateZ(-.29);
        for(const y of [-.77,.85])pipe(zinc,[i*1.014,y,face*(d+.021)],.066,.074,'z',6);
      }
      box(warning,[0,-.95,face*(d+.018)],2*w-.26,.41,.07);
    }
    flush(mover);
    const rods=[], lamps=[];
    for(const side of [-1,1]){
      pipe(frame,[side*7.34,6.57,0],.47,2.65);
      pipe(zinc,[side*7.34,7.23,0],.56,.25);
      box(black,[side*(edge+1.38),5.76,1.69],.96,1.47,.56);
      const signal=new T.MeshStandardMaterial({color:0xf49639,emissive:0xed452d,emissiveIntensity:2.0});
      const lamp=pipe(signal,[side*(edge+1.38),5.78,2.01],.36,.17,'z',16);
      // Position the rods separately because the visible length changes with the lift.
      const rod=new T.Mesh(new T.CylinderGeometry(.185,.185,1,12),zinc);
      rod.position.x=side*7.34;
      rod.castShadow=true;
      root.add(rod);
      rods.push(rod);lamps.push(lamp);
    }
    flush(root);
    const colors={closed:0xed452d,closing:0xffb144,open:0x59e7ad};
    return time=>{
      const pose=barrierPose(obstacle,time);
      mover.position.y=pose.y;
      for(const rod of rods){
        const end=pose.y+h-.05;
        rod.scale.y=7.2-end;
        rod.position.y=(7.2+end)*.5;
      }
      for(const lamp of lamps){
        lamp.material.color.setHex(colors[pose.signal]);
        lamp.material.emissive.setHex(colors[pose.signal]);
      }
    };
  }
  const moving=track.barriers.map(obstacle=>{
    const root=deviceBase(obstacle);
    return obstacle.kind==='hammer'?hammer(obstacle,root):liftGate(obstacle,root);
  });
  function animate(time) {
    clock.value=time;
    for(const update of moving)update(time);
  }
  animate(0);
  return {animate};
}
