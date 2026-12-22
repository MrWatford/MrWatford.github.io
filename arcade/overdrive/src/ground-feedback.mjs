import * as T from '../lib/three.module.min.js';
import { roadHeightAt } from './ground-contact.mjs';
import { clamp } from './track.mjs';
import { seeded } from './geometry.mjs';
import { texture } from './materials.mjs';

function buildSkidMarks(scene) {
  const capacity=720, vertices=8;
  const positions=new Float32Array(capacity*vertices*3), colors=new Float32Array(capacity*vertices*4);
  const uv=new Float32Array(capacity*vertices*2);
  const indices=new Uint16Array(capacity*18);
  for(let i=0;i<capacity;i++){
    const offset=i*vertices;
    for(let j=0;j<3;j++){
      const at=i*18+j*6, a=offset+j;
      indices.set([a,a+4,a+1,a+1,a+4,a+5],at);
    }
  }
  const geometry=new T.BufferGeometry();
  geometry.setIndex(new T.BufferAttribute(indices,1));
  geometry.setAttribute('position',new T.BufferAttribute(positions,3).setUsage(T.DynamicDrawUsage));
  geometry.setAttribute('color',new T.BufferAttribute(colors,4).setUsage(T.DynamicDrawUsage));
  geometry.setAttribute('uv',new T.BufferAttribute(uv,2).setUsage(T.DynamicDrawUsage));
  geometry.setDrawRange(0,0);
  const rubberGrain=texture(128,(canvas,size)=>{
    const rng=seeded(5021), image=canvas.createImageData(size,size);
    for(let y=0;y<size;y++){
      for(let x=0;x<size;x++){
        const i=(y*size+x)*4, u=x/(size-1);
        const fibers=.57+.26*Math.cos(u*59.+.85*Math.sin(y*.101))+.13*Math.cos(u*134.);
        const edge=Math.sin(Math.PI*u)**.75;
        const grain=clamp(255*(fibers+(.42*rng()-.16))*edge,0,255);
        image.data.set([grain,grain,grain,255],i);
      }
    }
    canvas.putImageData(image,0,0);
  },true);
  const material=new T.ShaderMaterial({
    uniforms:{grain:{value:rubberGrain}},
    vertexShader:`
      attribute vec4 color;
      varying vec2 markUV;
      varying float markStrength;
      void main(){
        markUV=uv;
        markStrength=color.a;
        gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
      }
    `,
    fragmentShader:`
      uniform sampler2D grain;
      varying vec2 markUV;
      varying float markStrength;
      void main(){
        float deposit=texture2D(grain,markUV).g;
        float opacity=markStrength*(.23+.39*deposit);
        gl_FragColor=vec4(vec3(.040,.034,.030),opacity);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }
    `,
    transparent:true,depthWrite:false,side:T.DoubleSide,forceSinglePass:true,
    polygonOffset:true,polygonOffsetFactor:-1,
  });
  const marks=new T.Mesh(geometry,material);
  marks.frustumCulled=false;
  scene.add(marks);
  const previous=[new T.Vector3(),new T.Vector3()];
  const current=[new T.Vector3(),new T.Vector3()];
  const across=new T.Vector3();
  const rowWidths=[-.12,-.063,.063,.12];
  let chosen=-1, count=0, hasPrevious=false, age=0;

  function stamp(start, end, routeS, strength) {
    chosen=(chosen+1)%capacity;
    count=Math.min(capacity,count+1);
    for(let row=0;row<2;row++){
      const p=row===0?start:end;
      for(let i=0;i<4;i++){
        const j=chosen*vertices+row*4+i;
        const x=p.x+across.x*rowWidths[i], z=p.z+across.z*rowWidths[i];
        positions.set([x,roadHeightAt(x,z,routeS)+.016,z],j*3);
        colors.set([.91,.84,.80,(i===0||i===3)?0:strength],j*4);
        uv.set([i/3,z*.87],j*2);
      }
    }
  }

  function reset(){
    chosen=-1;
    count=0;
    hasPrevious=false;
    age=0;
    geometry.setDrawRange(0,0);
  }

  function update(car, model, dt, scale){
    if(car.air || car.drift<.21 || Math.abs(car.u)>7.1 || car.v<12){
      hasPrevious=false;
      age=0;
      return count;
    }
    age+=dt;
    if(hasPrevious && age<.026/scale)return count;
    age=0;
    for(let i=0;i<2;i++)current[i].setFromMatrixPosition(model.wheels[i+2].turn.matrixWorld);
    across.subVectors(current[1],current[0]).setY(0).normalize();
    const distance=current[0].distanceToSquared(previous[0]);
    if(hasPrevious && distance>.003 && distance<26){
      const strength=clamp(.25+car.drift*.33,.26,.54);
      for(let i=0;i<2;i++)stamp(previous[i],current[i],car.s,strength);
      geometry.setDrawRange(0,count*18);
      geometry.attributes.position.needsUpdate=true;
      geometry.attributes.color.needsUpdate=true;
      geometry.attributes.uv.needsUpdate=true;
    }
    for(let i=0;i<2;i++)previous[i].copy(current[i]);
    hasPrevious=true;
    return count;
  }
  return {reset,update};
}

function buildContactSparks(scene) {
  const random=seeded(1305);
  const count=56;
  const bank=Array.from({length:count},()=>({
    point:new T.Vector3(),velocity:new T.Vector3(),life:0,duration:0,
  }));
  const geometry=new T.BufferGeometry();
  const positions=new Float32Array(count*6), colors=new Float32Array(count*6);
  geometry.setAttribute('position',new T.BufferAttribute(positions,3).setUsage(T.DynamicDrawUsage));
  geometry.setAttribute('color',new T.BufferAttribute(colors,3).setUsage(T.DynamicDrawUsage));
  const beam=new T.LineSegments(geometry,new T.LineBasicMaterial({
    vertexColors:true,transparent:true,depthWrite:false,opacity:.83,blending:T.AdditiveBlending,
  }));
  beam.visible=false;
  beam.frustumCulled=false;
  scene.add(beam);
  let cursor=0;
  const origin=new T.Vector3(), tail=new T.Vector3();
  const gold=new T.Color(0xff9c37), clipped=new T.Color(0xffeabd), tint=new T.Color();

  function burst(car, model, cue, scale) {
    const amount=Math.ceil((8+cue.strength*23)*scale*(cue.kind==='rail'?1:.62));
    const side=cue.side;
    origin.set(side*.98,.255,cue.end*2.12+side*.17).applyMatrix4(model.root.matrixWorld);
    for(let i=0;i<amount;i++){
      const p=bank[cursor++%count];
      p.point.copy(origin);
      p.point.y+=random()*.20;
      p.velocity.set(
        (random()-.5)*4+side*(.55+random()*2.7),
        .8+random()*5.0,
        (random()-.26)*(3.1+car.v*.31)+3.8,
      ).applyQuaternion(model.root.quaternion);
      p.duration=.15+random()*.29;
      p.life=p.duration;
    }
  }

  function update(dt) {
    let visible=0;
    for(const p of bank){
      p.life-=dt;
      if(p.life<=0)continue;
      p.velocity.y-=11*dt;
      p.point.addScaledVector(p.velocity,dt);
      const intensity=clamp(p.life/p.duration,0,1);
      p.point.toArray(positions,visible*6);
      tail.copy(p.point).addScaledVector(p.velocity,-(.011+intensity*.024)).toArray(positions,visible*6+3);
      tint.copy(gold).lerp(clipped,intensity).multiplyScalar(intensity*(1.18+random()*.40));
      tint.toArray(colors,visible*6);
      tint.multiplyScalar(.14).toArray(colors,visible*6+3);
      visible++;
    }
    beam.visible=visible>0;
    if(visible){
      geometry.setDrawRange(0,visible*2);
      geometry.attributes.position.needsUpdate=geometry.attributes.color.needsUpdate=true;
    }
    return visible;
  }

  function reset(){
    for(const p of bank)p.life=0;
    beam.visible=false;
  }
  return {update,burst,reset};
}

export function groundFeedback(scene, playerModel) {
  const skid=buildSkidMarks(scene), sparks=buildContactSparks(scene);
  let lastRace,lastImpact;
  const stats={skidSegments:0,sparks:0};
  return (race,dt,enabled,scale)=>{
    if(lastRace!==race){
      lastRace=race;
      lastImpact=null;
      skid.reset();
      sparks.reset();
    }
    const car=race.cars[0];
    // Plastic cones and barriers thud without sparks.
    if(enabled && car.impactCue && car.impactCue!==lastImpact && car.impactCue.kind!=='prop')
      sparks.burst(car,playerModel,car.impactCue,scale);
    if(!enabled)sparks.reset();
    lastImpact=car.impactCue;
    stats.sparks=sparks.update(dt);
    stats.skidSegments=skid.update(car,playerModel,dt,scale);
    return stats;
  };
}
