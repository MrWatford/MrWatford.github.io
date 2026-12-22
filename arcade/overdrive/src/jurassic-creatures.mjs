import * as T from '../lib/three.module.min.js';
import { metal, seeded, sheet } from './geometry.mjs';
import { texture } from './materials.mjs';
import { barrierPose } from './stunt-hazards.mjs';
import { mix } from './track.mjs';

const sphere=new T.SphereGeometry(1,27,18);
const smallSphere=new T.SphereGeometry(1,15,10);

function skinMap() {
  return texture(512,(ctx,n)=>{
    const rand=seeded(59328);
    ctx.fillStyle='#7d8065';ctx.fillRect(0,0,n,n);
    for(let row=-1;row<34;row++)for(let col=-1;col<28;col++){
      const x=col*19+(row%2)*9.5+(rand()-.5)*2.4, y=row*15.8+(rand()-.5)*3.2;
      const v=Math.floor(107+rand()*64+14*Math.sin(y*.071+Math.sin(x*.031)));
      ctx.fillStyle=`rgb(${v-10},${v+3},${v-39})`;
      ctx.strokeStyle='#424733';ctx.lineWidth=1.35;
      ctx.beginPath();
      for(let side=0;side<7;side++){
        const a=(side%6)*Math.PI/3;
        const px=x+Math.cos(a)*9.65, py=y+Math.sin(a)*(9.9+rand()*1.23);
        if(side)ctx.lineTo(px,py);else ctx.moveTo(px,py);
      }
      ctx.fill();ctx.stroke();
      ctx.strokeStyle='#d3c29268';ctx.lineWidth=.83;
      ctx.beginPath();ctx.moveTo(x-6.3,y-1.8);ctx.quadraticCurveTo(x-3,y-6.0,x+2.8,y-6.4);ctx.stroke();
    }
    for(let i=0;i<8400;i++){
      ctx.fillStyle=rand()>.5?'#babc9527':'#27362824';
      ctx.fillRect(rand()*n,rand()*n,rand()*1.7+.3,rand()*1.5+.3);
    }
  });
}

function toothGeometry(length,diameter,lean) {
  return sheet(12,13,(a,b)=>{
    const angle=b*Math.PI*2, radius=diameter*(.023+.977*(1-a)**.77);
    return [Math.cos(angle)*radius+lean*.32*a*a,-a*length,Math.sin(angle)*radius*.72-lean*a*a];
  });
}

function skinShape(rings) {
  // Ring profiles define the broad cheek, taper into the snout, and leave the throat clear behind the hinge.
  const geo=sheet(69,54,(a,b)=>{
    const position=a*(rings.length-1), i=Math.floor(position);
    const left=rings[i], right=rings[Math.min(rings.length-1,i+1)];
    const t=position-i, before=rings[Math.max(i-1,0)], after=rings[Math.min(i+2,rings.length-1)];
    const v=left.map((p,k)=>{
      const q=right[k], m0=(q-before[k])*.46, m1=(after[k]-p)*.46;
      return p+(m0+(3*(q-p)-2*m0-m1+(2*(p-q)+m0+m1)*t)*t)*t;
    });
    const [z,x,y,w,h]=v, theta=b*Math.PI*2;
    const wrinkles=1+.032*Math.sin(theta*7+a*27)+.022*Math.sin(theta*15-a*35);
    return [x+Math.cos(theta)*Math.max(.035,w)*wrinkles,
      y+Math.sin(theta)*Math.max(.035,h)*wrinkles,z];
  });
  return geo;
}

export function createCreatures(scene,track) {
  const [jaw,tail]=track.barriers;
  const map=skinMap();
  const skin=new T.MeshStandardMaterial({color:0x94a36a,map,bumpMap:map,bumpScale:.074,roughness:.71,
    metalness:.015,emissive:0x45452a,emissiveIntensity:.14});
  const lightSkin=new T.MeshStandardMaterial({color:0xc4ac6b,map,bumpMap:map,bumpScale:.065,roughness:.79,
    emissive:0x59442c,emissiveIntensity:.12});
  const skinDark=new T.MeshStandardMaterial({color:0x666f43,map,bumpMap:map,bumpScale:.09,roughness:.78});
  const armor=new T.MeshStandardMaterial({color:0x93624a,map,bumpMap:map,bumpScale:.15,roughness:.76});
  const gum=metal(0x6d3026,.64,.012), mouth=metal(0x3c2922,.66,.018), tongue=metal(0x9e4e39,.71,.015);
  const enamel=metal(0xded1a5,.56,.043), dark=metal(0x201b16,.76,.019), rim=metal(0xaf7035,.43,.11);
  const eyeMat=new T.MeshStandardMaterial({color:0xf3b94f,roughness:.27,metalness:.22,emissive:0x9f5416,emissiveIntensity:.16});
  const pupil=metal(0x1b1612,.15,.22);
  const rand=seeded(20007);

  function mesh(group,geometry,material,point=[0,0,0],scale=[1,1,1]) {
    const object=new T.Mesh(geometry,material);
    object.castShadow=object.receiveShadow=true;
    object.position.fromArray(point);object.scale.fromArray(scale);
    group.add(object);
    return object;
  }
  function volume(group,material,point,scale,angles=[0,0,0],small=false) {
    const object=mesh(group,small?smallSphere:sphere,material,point,scale);
    object.rotation.set(angles[0]??0,angles[1]??0,angles[2]??0);
    return object;
  }
  function tooth(group,x,y,z,length,w,lean=1,up=false) {
    const object=mesh(group,toothGeometry(length,w,lean),enamel,[x,y,z]);
    if(up)object.rotation.z=Math.PI;
    return object;
  }
  function eye(group,point,side,scale) {
    const local=new T.Group();local.position.fromArray(point);
    local.rotation.y=side*.33;local.scale.setScalar(scale);
    group.add(local);
    volume(local,dark,[0,0,.12],[1.24,.85,.54]);
    volume(local,rim,[0,0,.33],[.91,.59,.38],[],true);
    volume(local,eyeMat,[0,0,.54],[.72,.48,.30],[],true);
    volume(local,pupil,[0,-.01,.769],[.165,.389,.055],[0,0,-side*.25],true);
    volume(local,enamel,[-.18,.19,.79],[.065,.085,.024],[],true);
    volume(local,skin,[0,.61,.24],[1.42,.39,.63],[0,-side*.12,-side*.22]);
    return local;
  }
  function atObstacle(obstacle) {
    const group=new T.Group();
    group.position.fromArray(track.worldPoint(obstacle.s,0));
    group.rotation.y=-track.course(obstacle.s).yaw;
    scene.add(group);
    return group;
  }

  const predator=atObstacle(jaw);
  const hinge=new T.Group();
  hinge.position.set(0,jaw.hinge,-jaw.lever);
  predator.add(hinge);

  mesh(hinge,skinShape([[-6,0,5.5,.42,.46],[-4,0,5.28,5.96,3.18],[-1,0,4.5,8.89,4.08],
    [4,0,3.35,9.08,3.98],[8,0,2.62,8.85,3.64],[12,0,1.97,8.32,3.20],
    [16,0,1.00,7.90,2.84],[18.40,0,.71,7.49,2.61],[20.9,0,.82,4.6,2.14],[21.62,0,.87,.14,.15]]),skin);
  mesh(hinge,skinShape([[4,0,-.09,.95,.075],[8,0,-.40,7.63,.90],[13,0,-.94,8.03,.98],
    [16,0,-1.14,7.94,.87],[19.5,0,-.98,6.19,.74],[21,0,-.95,1.85,.39],[21.3,0,-.65,.13,.17]]),mouth);
  for(const side of [-1,1]){
    volume(hinge,skinDark,[side*5.5,4.91,5.37],[3.1,1.60,5.5],[.12,side*.17,side*.29]);
    volume(hinge,skin,[side*7.66,2.60,6.3],[1.88,2.27,4.46],[.12,side*.24,side*.21]);
    volume(hinge,skin,[side*6.86,3.69,10.71],[2.49,1.77,3.39],[.21,side*.19,side*.17]);
    eye(hinge,[side*7.26,4.58,12.19],side,1.28);
    volume(hinge,armor,[side*7.37,5.13,10.83],[1.62,.76,2.44],[.24,side*.17,-side*.21]);
    volume(hinge,skinDark,[side*3.02,2.38,18.36],[2.47,.65,1.81],[-.16,side*.21,side*.12]);
    volume(hinge,dark,[side*3.02,2.52,19.64],[1.48,.43,.41],[.20,side*.29,-side*.21]);
    volume(hinge,lightSkin,[side*6.77,.14,15.0],[1.39,1.48,5.11],[.06,side*.18,side*.21]);
    const gumLine=skinShape([[6,side*7.98,-1.04,.12,.14],[10,side*8.06,-1.34,.37,.85],
      [13,side*7.91,-1.53,.51,.79],[17,side*7.4,-1.62,.52,.56],[19,side*6.15,-1.16,.33,.47]]);
    mesh(hinge,gumLine,gum);
    for(let j=0;j<6;j++){
      const z=7.2+j*1.7, x=side*(8.05-j*.065);
      tooth(hinge,x,-1.14,z,1.42+rand()*.65,.37+rand()*.15,.59);
      // Cheek scutes break up the long grazing highlights.
      volume(hinge,armor,[side*(8.45-j*.16),.67+j*.13,z],[.34,.46+rand()*.40,.98],[0,side*.22,side*.4],true);
    }
    for(let j=0;j<11;j++){
      const z=-1+j*1.42, x=side*(4.5-j*.14);
      volume(hinge,armor,[x,5.56-j*.23,z],[1.08,.61+rand()*.32,.96],[.29,side*.18,side*.20],true);
    }
  }
  for(let j=0;j<10;j++){
    const x=(j-4.5)*1.56, z=jaw.lever+1.13-Math.abs(x)*.155;
    tooth(hinge,x,-1.52,z,2.02+(1-Math.abs(x)/8)*.83,.52+rand()*.14,.67+rand()*.32);
    volume(hinge,gum,[x,-1.30,z],[.74,.41,.48],[],true);
  }
  // The lower chin lies beneath the roadbed. Teeth and cheeks stay outside the drivable width.
  mesh(predator,skinShape([[-24,-1,-4.2,.25,.24],[-19,-.7,-3.48,9.3,2.8],
    [-10,0,-2.71,9.96,2.65],[-3,0,-2.17,9.75,2.20],[2,0,-1.72,8.75,1.60],
    [5,0,-1.84,5.02,1.25],[7,0,-1.90,.20,.20]]),lightSkin);
  for(const side of [-1,1]){
    mesh(predator,skinShape([[-26,side*9.30,1.4,.24,.42],[-20,side*10.84,2.1,2.43,2.25],
      [-13,side*10.46,1.14,2.16,1.93],[-7,side*10.08,1.01,1.51,1.62],
      [0,side*9.81,.71,1.5,1.32],[4,side*8.85,.24,.86,.97],[8,side*7.69,-1.48,.20,.37]]),lightSkin);
    mesh(predator,skinShape([[-19,side*9.38,3.27,.30,.44],[-13,side*9.24,2.83,.66,.51],
      [-6,side*9.08,2.32,.75,.56],[1,side*8.19,1.78,.58,.51],[5,side*7.72,1.07,.27,.30]]),gum);
    volume(predator,mouth,[side*8.38,-.54,-7.7],[1.05,.85,11.8],[.012,side*.059,side*.16]);
    for(let j=0;j<8;j++){
      const z=2.4-j*2.69, x=side*(8.22+.145*j);
      tooth(predator,x,1.43+.264*j,z,1.17+rand()*.90,.39+rand()*.13,.45,true);
      if(j>0)volume(predator,armor,[side*(11.06+.065*j),1.14+.16*j,z],[.59,.63,.90],[0,side*.12,-side*.28],true);
    }
  }
  volume(predator,tongue,[0,-1.91,-5.1],[5.7,1.43,11.3]);
  mesh(predator,skinShape([[-51,27,-2,.21,.30],[-46,21,-.2,8.71,5.68],
    [-37,16,.98,6.97,5.11],[-30,11,3.12,5.97,5.15],[-23,8.21,5.41,4.93,4.18],
    [-17,7,6.54,3.16,2.73],[-12,5.21,6.17,.23,.26]]),skinDark);
  for(let j=0;j<10;j++){
    const t=j/9;
    volume(predator,armor,[mix(22,8,t),mix(5.15,9.06,t),mix(-46,-19,t)],
      [1.93,1.25,1.25],[.35,.45,-.27],true);
  }
  volume(predator,skin,[23.6,-2.1,-38.4],[8.12,5.25,10.50],[-.17,.59,-.19]);
  volume(predator,skinDark,[18.29,-4.49,-31.48],[3.80,6.44,4.36],[-.27,.16,-.17]);
  volume(predator,lightSkin,[16.82,-9.5,-28.42],[3.36,2.01,4.9],[.08,.35,-.18]);

  const grazer=atObstacle(tail);
  const grazerBody=new T.Group();
  grazerBody.position.set(-22.5,1.27,-15.7);
  grazerBody.rotation.y=.24;
  grazer.add(grazerBody);
  volume(grazerBody,skinDark,[0,1.5,-3.52],[6.27,4.35,12.9],[.11,-.08,-.12]);
  volume(grazerBody,lightSkin,[.18,-.85,1.85],[5.58,3.21,8.80],[.11,-.06,-.13]);
  volume(grazerBody,skin,[.12,1.92,7.77],[3.49,3.15,5.15],[.13,-.23,-.12]);
  volume(grazerBody,armor,[.13,2.61,10.81],[3.76,2.25,4.89],[.13,-.15,-.15]);
  volume(grazerBody,skin,[.31,1.72,13.02],[2.94,1.76,2.9],[-.09,-.15,-.15]);
  for(const side of [-1,1]){
    eye(grazerBody,[side*2.85,3.0,13.53],side,.70);
    for(const z of [-9.4,3.75]){
      volume(grazerBody,skinDark,[side*4.38,-1.01,z],[1.71,3.74,2.38],[-.43,0,-side*.23]);
      volume(grazerBody,skin,[side*4.75,-4.40,z+1.89],[1.18,2.59,1.57],[.33,0,side*.14]);
      volume(grazerBody,lightSkin,[side*4.90,-6.47,z+2.55],[1.71,.66,1.88]);
    }
    for(let j=0;j<13;j++){
      const z=-14.3+j*1.83, w=1.8+.4*Math.sin(j*1.14);
      volume(grazerBody,armor,[side*(3.29+Math.sin(j*.37)*.57),3.88+Math.sin(j*.37)*.88,z],
        [w,1.08,1.11],[.12,side*.43,-side*.39],true);
      volume(grazerBody,skin,[side*(5.02+Math.sin(j*.49)*.52),1.73,z],
        [1.05,.74,1.02],[.10,side*.12,side*.38],true);
      if(j%3===0){
        const spike=tooth(grazerBody,side*3.43,3.86+Math.sin(j*.37)*.92,z,1.61+rand()*.55,.69,.76,true);
        spike.rotateZ(side*.33);
      }
    }
  }

  const chord=new T.CubicBezierCurve3(), spine=new T.Vector3(), tangent=new T.Vector3(), normal=new T.Vector3(), binormal=new T.Vector3();
  const up=new T.Vector3(0,1,0), rings=26,sides=12;
  const tailShape=sheet(rings,sides,(a,b)=>[a,b,0]);
  const deform=tailShape.attributes.position;
  const actualTail=mesh(grazer,tailShape,skinDark);
  actualTail.frustumCulled=false;
  const club=volume(grazer,armor,[0,0,0],[tail.halfWidth,tail.halfHeight,tail.halfLength]);
  for(let i=0;i<=8;i++){
    const angle=i/9*Math.PI*2;
    volume(club,skin,[Math.cos(angle)*.81,.38,Math.sin(angle)*.83],[.20,.26,.19],
      [0,angle,0],true);
  }
  function animate(time) {
    const open=barrierPose(jaw,time);
    hinge.rotation.x=open.pitch;
    const sweep=barrierPose(tail,time);
    grazerBody.rotation.z=.019*Math.sin(time*1.95);
    chord.v0.set(-26.9,3.68,-28.4);
    chord.v1.set(-22.4,7.3,-17.4);
    chord.v2.set(sweep.u-6.6,7.8,-3.75);
    chord.v3.set(sweep.u,sweep.y,0);
    for(let i=0;i<=rings;i++){
      const t=i/rings;
      chord.getPoint(t,spine);chord.getTangent(t,tangent);
      normal.crossVectors(tangent,up).normalize();
      binormal.crossVectors(tangent,normal).normalize();
      const r=mix(2.17,.71,t**.56)*(1+.035*Math.sin(t*112));
      for(let j=0;j<=sides;j++){
        const a=j*2*Math.PI/sides, x=r*Math.cos(a), y=r*Math.sin(a);
        deform.setXYZ(i*(sides+1)+j,spine.x+normal.x*x+binormal.x*y,spine.y+normal.y*x+binormal.y*y,spine.z+normal.z*x+binormal.z*y);
      }
    }
    deform.needsUpdate=true;
    tailShape.computeVertexNormals();
    club.position.set(sweep.u,sweep.y,0);
    club.rotation.z=sweep.angle;
  }
  animate(0);
  return animate;
}
