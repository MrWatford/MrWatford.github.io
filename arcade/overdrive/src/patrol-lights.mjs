import * as T from '../lib/three.module.min.js';

export function mountPatrolLights(model){
  const roof=model.recipe.body.cabin.reduce((top,row)=>row[2]>top[2]?row:top);
  const bar=new T.Group();
  bar.position.set(0,roof[2]+.052,roof[0]+.10);
  model.body.add(bar);
  const housing=new T.Mesh(new T.BoxGeometry(.83,.08,.21),new T.MeshStandardMaterial({color:0x19212b,metalness:.55,roughness:.34}));
  bar.add(housing);
  const emitters=[0xf54246,0x377fff].map((color,index)=>{
    const lens=new T.MeshStandardMaterial({color,emissive:color,emissiveIntensity:2.0,metalness:.16,roughness:.24});
    const mesh=new T.Mesh(new T.BoxGeometry(.365,.065,.17),lens);
    mesh.position.set(index===0?-.208:.208,.067,0);
    bar.add(mesh);
    return lens;
  });
  return (time,reduced)=>{
    const pulse=reduced ? .5 : (1+Math.sin(time*Math.PI*2*1.35))*.5;
    emitters[0].emissiveIntensity=1.2+pulse*3.4;
    emitters[1].emissiveIntensity=1.2+(1-pulse)*3.4;
  };
}
