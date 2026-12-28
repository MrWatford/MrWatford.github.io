import * as T from '../lib/three.module.min.js';
import { METROPOLITAN } from './track.mjs';

// Roadworks cones and water-filled barriers drawn from the simulation's props.
// Each kind is one instanced mesh per material, so the whole set costs a handful of draw calls.
function coneParts() {
  const body=new T.LatheGeometry([[0,.035],[.2,.035],[.19,.05],[.05,.69],[.035,.72],[0,.72]].map(([x,y])=>new T.Vector2(x,y)),24);
  // The reflective collar sits just proud of the cone between 0.30 and 0.47 m.
  const band=new T.LatheGeometry([[.139,.3],[.102,.47]].map(([x,y])=>new T.Vector2(x,y)),24);
  const base=new T.BoxGeometry(.42,.035,.42).translate(0,.0175,0);
  return [
    [body,new T.MeshStandardMaterial({color:0xff5a12,roughness:.52,metalness:0})],
    [band,new T.MeshStandardMaterial({color:0xf2f4f2,roughness:.3,emissive:0x6d7377,emissiveIntensity:.35})],
    [base,new T.MeshStandardMaterial({color:0x17191b,roughness:.86})],
  ];
}

function barrierParts() {
  // A trapezoid section with a rounded top, extruded along the road.
  const section=new T.Shape();
  section.moveTo(-.31,0);
  section.lineTo(.31,0);
  section.lineTo(.29,.12);
  section.lineTo(.17,.28);
  section.lineTo(.15,.78);
  section.quadraticCurveTo(.15,.92,0,.92);
  section.quadraticCurveTo(-.15,.92,-.15,.78);
  section.lineTo(-.17,.28);
  section.lineTo(-.29,.12);
  section.closePath();
  const shell=new T.ExtrudeGeometry(section,{depth:1.82,bevelEnabled:true,bevelThickness:.04,bevelSize:.025,bevelSegments:2,curveSegments:6});
  shell.translate(0,0,-.91);
  const cap=new T.CylinderGeometry(.075,.075,.035,14).translate(0,.935,-.55);
  const cap2=new T.CylinderGeometry(.075,.075,.035,14).translate(0,.935,.55);
  const stripe=new T.BoxGeometry(.312,.1,1.6).translate(0,.6,0);
  return [
    [shell,new T.MeshStandardMaterial({color:0xffffff,roughness:.48,metalness:0})],
    [mergeCaps(cap,cap2),new T.MeshStandardMaterial({color:0x2b2d30,roughness:.7})],
    [stripe,new T.MeshStandardMaterial({color:0xe9eceb,roughness:.32,emissive:0x5e6468,emissiveIntensity:.3})],
  ];
}

function mergeCaps(a, b) {
  const position=new Float32Array([...a.toNonIndexed().attributes.position.array,...b.toNonIndexed().attributes.position.array]);
  const geometry=new T.BufferGeometry();
  geometry.setAttribute('position',new T.BufferAttribute(position,3));
  geometry.computeVertexNormals();
  return geometry;
}

export function makeProps(scene, props, {course,worldPoint}=METROPOLITAN) {
  const groups={};
  for(const [kind,parts] of [['cone',coneParts()],['barrier',barrierParts()]]){
    const members=props.filter(p=>p.kind===kind);
    groups[kind]={members,meshes:parts.map(([geometry,material])=>{
      const mesh=new T.InstancedMesh(geometry,material,members.length);
      mesh.castShadow=mesh.receiveShadow=true;
      mesh.frustumCulled=false;
      scene.add(mesh);
      return mesh;
    })};
  }
  // Barriers alternate orange and white, as on a real lane closure.
  groups.barrier.members.forEach((p,i)=>groups.barrier.meshes[0].setColorAt(i,new T.Color(i%2?0xf2f1ec:0xf05a1a)));
  const matrix=new T.Matrix4(), position=new T.Vector3(), rotation=new T.Quaternion(), euler=new T.Euler(0,0,0,'YXZ'), one=new T.Vector3(1,1,1);
  let lastRace=null, lastBlocks=0, settled=new WeakSet();

  function place(p) {
    const raise=p.kind==='cone'?.19*Math.sin(p.tip):p.kind==='spoiler'?.06:0;
    const [x,y,z]=worldPoint(p.s,p.u,p.lift+raise);
    euler.set(p.tip,-course(p.s).yaw+p.yaw,0);
    position.set(x,y,z);
    rotation.setFromEuler(euler);
    return matrix.compose(position,rotation,one);
  }

  return {
    // Only moving pieces are re-placed; a new race resets every piece.
    update(race) {
      const activeBlocks=race.pursuit?.roadblocks??[];
      const fresh=race!==lastRace || lastBlocks!==activeBlocks.length;
      lastRace=race;
      lastBlocks=activeBlocks.length;
      if(fresh)settled=new WeakSet();
      for(const kind of ['cone','barrier']){
        const {meshes}=groups[kind], members=race.props.filter(p=>p.kind===kind);
        let changed=fresh;
        members.forEach((p,i)=>{
          if(!fresh && settled.has(p))return;
          if(p.roadblock&&!activeBlocks.includes(p.roadblock))matrix.makeScale(0,0,0);
          else place(p);
          if(p.rest)settled.add(p);
          for(const mesh of meshes)mesh.setMatrixAt(i,matrix);
          changed=true;
        });
        if(changed)for(const mesh of meshes)mesh.instanceMatrix.needsUpdate=true;
      }
      return race.props.filter(p=>p.hit && p.kind!=='spoiler').length;
    },
    place,
    // A rewind moves pieces back, so every piece is placed again on the next update.
    invalidate() { lastRace=null; },
  };
}
