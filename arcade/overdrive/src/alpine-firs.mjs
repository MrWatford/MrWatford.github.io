import * as T from '../lib/three.module.min.js';
import { seeded } from './geometry.mjs';

function firModel(detailed) {
  const rand=seeded(59312), positions=[], colors=[];
  const needle=new T.Color(0x203f37), shade=new T.Color(0x102d2b);
  const snow=new T.Color(0xc9e0ea), bark=new T.Color(0x4f433a);
  function triangle(a,b,c,color,brightness=1) {
    positions.push(...a,...b,...c);
    for(let i=0;i<3;i++)colors.push(color.r*brightness,color.g*brightness,color.b*brightness);
  }
  for(let i=0;i<6;i++){
    const a=i*Math.PI/3,b=(i+1)*Math.PI/3;
    const p=[.21*Math.cos(a),0,.21*Math.sin(a)], q=[.21*Math.cos(b),0,.21*Math.sin(b)];
    triangle(p,q,[.04,6.82,0],bark,.81+.19*Math.cos(a));
  }
  const layers=detailed?9:6;
  for(let layer=0;layer<layers;layer++){
    const t=layer/(layers-1), y=1.37+t*6.01, reach=(.24+(1-t)**.87*1.83)*(.93+rand()*.15);
    const boughs=detailed?9:6;
    for(let bough=0;bough<boughs;bough++){
      const a=(bough+rand()*.46)*Math.PI*2/boughs+layer*1.35;
      const x=Math.cos(a),z=Math.sin(a), radius=reach*(.70+rand()*.47);
      const root=[.035,y+.83,0], tip=[x*radius,y-.62-rand()*.20,z*radius];
      const shoulder=radius*.60, spread=radius*(.23+rand()*.12);
      const left=[x*shoulder-z*spread,y-.22,z*shoulder+x*spread];
      const right=[x*shoulder+z*spread,y-.30,z*shoulder-x*spread];
      const ridge=[x*shoulder,y+.11,z*shoulder];
      triangle(root,left,tip,shade,.85+rand()*.3);
      triangle(root,tip,right,needle,.64+rand()*.26);
      if(detailed){
        triangle(root,ridge,left,needle,.83+rand()*.38);
        triangle(root,right,ridge,needle,.76+rand()*.35);
      }
      if(rand()>.27){
        const cap=[ridge[0],ridge[1]+.065,ridge[2]], base=[root[0],root[1]+.07,root[2]];
        const inset=p=>p.map((v,i)=>v*.63+cap[i]*.37+(i===1?.014:0));
        triangle(base,cap,inset(left),snow,.70+rand()*.25);
        triangle(base,inset(right),cap,snow,.69+rand()*.26);
        if(detailed)triangle(inset(left),cap,inset(tip),snow,.66+rand()*.19);
      }
    }
  }
  const geometry=new T.BufferGeometry();
  geometry.setAttribute('position',new T.Float32BufferAttribute(positions,3));
  geometry.setAttribute('color',new T.Float32BufferAttribute(colors,3));
  geometry.computeVertexNormals();
  return geometry;
}

export function firBatches() {
  const detailed=firModel(true), simple=firModel(false);
  const pine=new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.96});
  const dummy=new T.Object3D(), tint=new T.Color();
  return (world,trees)=>{
    if(!trees.length)return;
    const lod=new T.LOD();
    lod.position.fromArray(trees[Math.floor(trees.length/2)].point);
    for(const [geometry,distance] of [[detailed,0],[simple,215]]){
      const mesh=new T.InstancedMesh(geometry,pine,trees.length);
      trees.forEach(({point,scale,yaw,tone},i)=>{
        dummy.position.fromArray(point).sub(lod.position);
        dummy.scale.set(scale*(.82+tone*.36),scale,scale);
        dummy.rotation.y=yaw;
        dummy.updateMatrix();
        mesh.setMatrixAt(i,dummy.matrix);
        mesh.setColorAt(i,tint.setRGB(.78+tone*.22,.83+tone*.17,.86+tone*.14));
      });
      mesh.castShadow=distance===0;
      mesh.receiveShadow=true;
      lod.addLevel(mesh,distance,.15);
    }
    lod.addLevel(new T.Group(),1050,.14);
    world.add(lod);
  };
}
