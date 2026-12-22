import * as T from '../lib/three.module.min.js';
import { seeded } from './geometry.mjs';

function palmModel(detail) {
  const rand=seeded(7321), trunk=[], bark=[], leaves=[], greens=[];
  const stem=t=>[.67*t*t,7.7*t,.41*t*t*t];
  function treePoint(t,a) {
    const [cx,y,cz]=stem(t), root=.14*(1-t)**8, radius=.18+.14*(1-t)+root;
    const rings=1+.105*Math.sin(t*276);
    return [cx+radius*Math.cos(a)*rings,y,cz+radius*Math.sin(a)*rings];
  }
  const rings=detail?24:8, sides=detail?8:5;
  for(let ring=0;ring<rings;ring++)for(let side=0;side<sides;side++) {
    const t=ring/rings,next=(ring+1)/rings,a=side/sides*Math.PI*2,b=(side+1)/sides*Math.PI*2;
    const p=treePoint(t,a), q=treePoint(t,b), r=treePoint(next,a), s=treePoint(next,b);
    trunk.push(...p,...r,...q,...q,...r,...s);
    const shade=.79+.17*Math.cos(ring*2.08);
    for(let i=0;i<6;i++)bark.push(shade,shade*.94,shade*.81);
  }
  const [topX,topY,topZ]=stem(1);
  for(let frond=0;frond<12;frond++){
    const a=frond*2.39996+rand()*.46, x=Math.cos(a), z=Math.sin(a);
    const young=frond>=8, length=young?2.21+rand()*.69:2.7+rand()*1.21;
    const arch=young?1.48+rand()*.65:.9+rand()*.42, droop=young?.42:1.69+rand()*.67;
    const tone=new T.Color().setHSL(.197+rand()*.049,.30+rand()*.27,.21+rand()*.11);
    const spine=t=>[topX+x*length*t,topY+arch*Math.sin(t*Math.PI*.86)-droop*t*t,topZ+z*length*t];
    const segments=detail?14:6;
    for(let i=1;i<segments;i++){
      const t=i/segments, center=spine(t), outer=spine(t+(detail?.046:.14));
      for(const side of [-1,1]){
        const blade=side*(.15+.65*Math.sin(t*Math.PI)**.81);
        const tip=[center[0]+x*.28-z*blade,center[1]-.18-side*.045,center[2]+z*.28+x*blade];
        const lead=[center[0]+x*.05-z*blade*.59,center[1]+.027,center[2]+z*.05+x*blade*.59];
        const trail=[outer[0]+x*.17-z*blade*.52,outer[1]-.046,outer[2]+z*.17+x*blade*.52];
        if(detail)leaves.push(...center,...lead,...outer,...lead,...trail,...outer,...lead,...tip,...trail);
        else leaves.push(...center,...tip,...outer);
        for(let v=0;v<(detail?9:3);v++){
          const brightness=(v===4?.89:1.06)*(v<3?.94:1);
          greens.push(tone.r*brightness,tone.g*brightness,tone.b*brightness);
        }
      }
    }
  }
  function geometry(positions,colors) {
    const geo=new T.BufferGeometry();
    geo.setAttribute('position',new T.Float32BufferAttribute(positions,3));
    geo.setAttribute('color',new T.Float32BufferAttribute(colors,3));
    geo.computeVertexNormals();
    return geo;
  }
  return [geometry(trunk,bark),geometry(leaves,greens)];
}

export function palmBatches() {
  const near=palmModel(true), far=palmModel(false);
  const mats=[
    new T.MeshStandardMaterial({color:0x867465,vertexColors:true,roughness:.96,side:T.DoubleSide}),
    new T.MeshStandardMaterial({vertexColors:true,roughness:.74,side:T.DoubleSide,emissive:0x62733b,emissiveIntensity:.067}),
  ];
  const dummy=new T.Object3D(), tint=new T.Color();
  return (group,trees)=>{
    if(!trees.length)return;
    const lod=new T.LOD();
    lod.position.fromArray(trees[Math.floor(trees.length/2)].point);
    for(const [detail,geometries] of [[true,near],[false,far]]) {
      const level=new T.Group();
      for(const [i,geometry] of geometries.entries()){
        const mesh=new T.InstancedMesh(geometry,mats[i],trees.length);
        trees.forEach(({point,scale,yaw,hue},index)=>{
          dummy.position.fromArray(point).sub(lod.position);
          dummy.scale.set(scale*.97,scale,scale);
          dummy.rotation.y=yaw;
          dummy.updateMatrix();
          mesh.setMatrixAt(index,dummy.matrix);
          if(i===1)mesh.setColorAt(index,tint.setRGB(.92+hue*.17,.86+hue*.21,.81+hue*.19));
        });
        mesh.castShadow=detail;
        mesh.receiveShadow=true;
        level.add(mesh);
      }
      lod.addLevel(level,detail?0:210,.14);
    }
    lod.addLevel(new T.Group(),960,.14);
    group.add(lod);
    return lod;
  };
}
