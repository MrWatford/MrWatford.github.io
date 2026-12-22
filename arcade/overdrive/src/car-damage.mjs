import * as T from '../lib/three.module.min.js';

// Visible damage for one car model. Panels are pushed in where they were hit, scuffed panels
// darken, glass cracks, and the rear wing can be torn off. Everything is rebuilt from the
// undamaged shape, so the same damage always looks the same, and restarting restores the car.
const smooth = t => { t=Math.max(0,Math.min(1,t)); return t*t*(3-2*t); };
const CRACK_AT = .35, CRACK_HEAVY = .62;

function crackTexture() {
  const canvas=document.createElement('canvas');
  canvas.width=canvas.height=256;
  const context=canvas.getContext('2d');
  context.fillStyle='#000';
  context.fillRect(0,0,256,256);
  const texture=new T.CanvasTexture(canvas);
  texture.colorSpace=T.SRGBColorSpace;
  return {canvas,context,texture,level:0};
}

// Draws a star of cracks from a point near a lower corner, with branches. seed keeps it repeatable.
function drawCracks(pane, level, seed) {
  if(level<=pane.level)return;
  let state=seed;
  const random=()=>((state=(state*16807)%2147483647)-1)/2147483646;
  const {context}=pane;
  context.fillStyle='#000';
  context.fillRect(0,0,256,256);
  context.strokeStyle='#fff';
  context.lineCap='round';
  const x0=60+random()*40, y0=150+random()*60, arms=level>1?14:7;
  for(let i=0;i<arms;i++){
    let x=x0, y=y0, angle=i/arms*Math.PI*2+random()*.4;
    const length=(level>1?150:80)*(.5+random()*.7);
    context.lineWidth=1.4;
    context.beginPath();
    context.moveTo(x,y);
    for(let d=0;d<length;d+=10){
      angle+=(random()-.5)*.5;
      x+=Math.cos(angle)*10; y+=Math.sin(angle)*10;
      context.lineTo(x,y);
      if(random()<.18){
        const b=angle+(random()<.5?-1:1)*(.5+random()*.6);
        context.moveTo(x,y);
        context.lineTo(x+Math.cos(b)*18,y+Math.sin(b)*18);
        context.moveTo(x,y);
      }
    }
    context.stroke();
  }
  // Rings around the impact point.
  context.lineWidth=1;
  for(let r=8;r<(level>1?46:22);r+=9+random()*6){
    context.beginPath();
    context.arc(x0,y0,r,0,Math.PI*2);
    context.stroke();
  }
  pane.level=level;
  pane.texture.needsUpdate=true;
}

export function carDamageView(model, seed=1) {
  const panels=model.panels.map(mesh=>{
    const geometry=mesh.geometry;
    const position=geometry.attributes.position, normal=geometry.attributes.normal;
    const color=new T.BufferAttribute(new Float32Array(position.count*3).fill(1),3);
    geometry.setAttribute('color',color);
    // Triangles in the merged body are stored separately, so vertices at the same point are grouped
    // once here. Their bent normals are averaged, which shades a dent smoothly instead of as facets.
    const groups=new Map(), group=new Int32Array(position.count);
    for(let i=0;i<position.count;i++){
      const key=Math.round(position.array[i*3]*2e3)+','+Math.round(position.array[i*3+1]*2e3)+','+Math.round(position.array[i*3+2]*2e3);
      if(!groups.has(key))groups.set(key,groups.size);
      group[i]=groups.get(key);
    }
    return {geometry,position,normal,color,group,sum:new Float32Array(groups.size*3),
      rest:position.array.slice(),restNormal:normal.array.slice(),offset:new Float32Array(position.count)};
  });
  // Vertex colours start white so the undamaged paint is unchanged.
  model.paint.vertexColors=true;
  model.paint.needsUpdate=true;
  const panes=[];
  for(const mesh of [model.frontGlass,model.rearGlass]){
    const pane=crackTexture();
    mesh.material.emissive=new T.Color(0xdfe9ee);
    mesh.material.emissiveMap=pane.texture;
    mesh.material.emissiveIntensity=.62;
    panes.push(pane);
  }
  const spoilerHome={parent:model.spoiler.parent,position:model.spoiler.position.clone(),quaternion:model.spoiler.quaternion.clone()};
  let shown='', pivot=null;
  const a=new T.Vector3(), b=new T.Vector3(), c=new T.Vector3(), face=new T.Vector3();

  function shape(d) {
    for(const panel of panels){
      const {rest,restNormal,offset}=panel, p=panel.position.array, n=panel.normal.array, col=panel.color.array;
      for(let i=0;i<panel.position.count;i++){
        const x=rest[i*3], y=rest[i*3+1], z=rest[i*3+2];
        const ripple=.62+.38*Math.sin(z*7.3+x*3.1+seed)*Math.cos(x*6.1-y*5.2);
        const front=d.front*smooth((-z-1.42)/.92), rear=d.rear*smooth((z-1.48)/.86);
        // Side hits gather into two dents along the flank rather than one even push.
        const along=.55+.45*Math.cos(z*2.3+seed*1.7);
        const left=d.left*smooth((-x-.5)/.42)*along, right=d.right*smooth((x-.5)/.42)*along;
        const dx=(left-right)*.12*ripple;
        const dz=(front*.19-rear*.16)*ripple;
        const dy=-(front+rear)*.045*ripple*smooth((y-.35)/.3);
        p[i*3]=x+dx; p[i*3+1]=y+dy; p[i*3+2]=z+dz;
        offset[i]=Math.hypot(dx,dy,dz);
        const scuff=Math.min(1,offset[i]/.05)*(.5+.18*ripple);
        col[i*3]=1-scuff*.62; col[i*3+1]=1-scuff*.58; col[i*3+2]=1-scuff*.55;
      }
      // Bent areas take the averaged normal of the bent surface; untouched areas keep theirs.
      const {group,sum}=panel;
      sum.fill(0);
      for(let t=0;t<panel.position.count;t+=3){
        if(Math.max(offset[t],offset[t+1],offset[t+2])<1e-4)continue;
        a.fromArray(p,t*3); b.fromArray(p,t*3+3); c.fromArray(p,t*3+6);
        face.subVectors(c,b).cross(b.sub(a));
        for(let k=0;k<3;k++){
          const j=(t+k)*3, g=group[t+k]*3;
          // Orient each face with the original surface so both sides of thin panels agree.
          const sign=face.x*restNormal[j]+face.y*restNormal[j+1]+face.z*restNormal[j+2]<0?-1:1;
          sum[g]+=face.x*sign; sum[g+1]+=face.y*sign; sum[g+2]+=face.z*sign;
        }
      }
      for(let i=0;i<panel.position.count;i++){
        const j=i*3;
        if(offset[i]<1e-4){
          n[j]=restNormal[j]; n[j+1]=restNormal[j+1]; n[j+2]=restNormal[j+2];
          continue;
        }
        const g=group[i]*3, l=Math.hypot(sum[g],sum[g+1],sum[g+2])||1, w=Math.min(1,offset[i]/.04)*.7;
        const rx=restNormal[j], ry=restNormal[j+1], rz=restNormal[j+2];
        const flip=sum[g]*rx+sum[g+1]*ry+sum[g+2]*rz<0?-1:1;
        const nx=rx+(sum[g]*flip/l-rx)*w, ny=ry+(sum[g+1]*flip/l-ry)*w, nz=rz+(sum[g+2]*flip/l-rz)*w;
        const m=Math.hypot(nx,ny,nz)||1;
        n[j]=nx/m; n[j+1]=ny/m; n[j+2]=nz/m;
      }
      panel.position.needsUpdate=true;
      panel.normal.needsUpdate=true;
      panel.color.needsUpdate=true;
      panel.geometry.computeBoundingSphere();
    }
    const crack=value=>value>=CRACK_HEAVY?2:value>=CRACK_AT?1:0;
    drawCracks(panes[0],crack(d.front),seed*7919+11);
    drawCracks(panes[1],crack(d.rear),seed*104729+5);
  }

  return {
    // Rebuilds the visible damage when the simulation's damage changes.
    update(d) {
      const key=[d.front,d.rear,d.left,d.right].map(v=>v.toFixed(3)).join();
      if(key===shown)return false;
      // Less damage than shown (a restart or a rewind) redraws from a clean body.
      const before=shown?shown.split(',').map(Number):null;
      if(before && (d.hits===0 || [d.front,d.rear,d.left,d.right].some((v,i)=>v<before[i]-1e-4)))this.reset();
      shown=key;
      shape(d);
      return true;
    },
    reset() {
      for(const panel of panels){
        panel.position.array.set(panel.rest);
        panel.normal.array.set(panel.restNormal);
        panel.color.array.fill(1);
        panel.offset.fill(0);
        panel.position.needsUpdate=panel.normal.needsUpdate=panel.color.needsUpdate=true;
        panel.geometry.computeBoundingSphere();
      }
      for(const pane of panes){
        pane.level=0;
        pane.context.fillStyle='#000';
        pane.context.fillRect(0,0,256,256);
        pane.texture.needsUpdate=true;
      }
      this.attachSpoiler();
      shown='';
    },
    // The loose wing hangs from a pivot at its centre so it can tumble; restarting puts it back.
    detachSpoiler(scene) {
      if(!pivot){
        pivot=new T.Group();
        pivot.add(model.spoiler);
        const [cx,cy,cz]=model.spoilerCenter??[0,.82,2.06];
        model.spoiler.position.set(-cx,-cy,-cz);
        model.spoiler.quaternion.identity();
        scene.add(pivot);
      }
      return pivot;
    },
    attachSpoiler() {
      if(!pivot)return;
      pivot.removeFromParent();
      pivot=null;
      spoilerHome.parent.add(model.spoiler);
      model.spoiler.position.copy(spoilerHome.position);
      model.spoiler.quaternion.copy(spoilerHome.quaternion);
    },
  };
}
