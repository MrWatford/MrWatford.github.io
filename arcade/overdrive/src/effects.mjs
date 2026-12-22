import * as T from '../lib/three.module.min.js';
import { seeded } from './geometry.mjs';
import { stages } from './driving.mjs';
import { clamp } from './track.mjs';
import { texture } from './materials.mjs';
import { nitroTrails } from './nitro-trail.mjs';
import { TIRE_RADIUS } from './ground-contact.mjs';
import { groundFeedback } from './ground-feedback.mjs';

export function createEffects(scene, cars) {
  const rng=seeded(351), source=new T.Vector3(), white=new T.Color(0xfff0ff);
  const glowMap=texture(128,(ctx,n)=>{
    const g=ctx.createRadialGradient(n*.5,n*.5,0,n*.5,n*.5,n*.49);
    g.addColorStop(0,'#ffffff');g.addColorStop(.1,'#ffffffde');g.addColorStop(.29,'#ffffff80');
    g.addColorStop(.55,'#ffffff24');g.addColorStop(1,'#ffffff00');
    ctx.fillStyle=g;ctx.fillRect(0,0,n,n);
  });
  const flameGeo=new T.CylinderGeometry(.006,.067,1,13,12,true);
  flameGeo.translate(0,.5,0);
  flameGeo.rotateX(Math.PI*.5);
  // Exhaust flames ride on each car's body; rebind() moves them when a car is swapped in the garage.
  const makeJets=car=>car.exhausts.map(at=>{
    const jet=new T.Mesh(flameGeo,new T.ShaderMaterial({
      depthWrite:false,transparent:true,side:T.DoubleSide,blending:T.AdditiveBlending,
      uniforms:{tint:{value:new T.Color()},tick:{value:0},gain:{value:1}},
      vertexShader:`varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
      fragmentShader:`
        uniform vec3 tint; uniform float tick,gain; varying vec2 vUv;
        void main(){
          float core=pow(max(0.,1.-vUv.y),2.4);
          float rivet=.82+.18*sin(vUv.y*29.-tick*70.+sin(vUv.x*31.));
          gl_FragColor=vec4(mix(tint,vec3(1.,.91,1.),core*.54)*(1.3+core*.83),core*rivet*gain);
          #include <colorspace_fragment>
        }`,
    }));
    jet.position.copy(at);
    const glow=new T.Sprite(new T.SpriteMaterial({map:glowMap,blending:T.AdditiveBlending,depthWrite:false}));
    glow.position.copy(at);
    glow.position.z+=.15;
    car.body.add(jet,glow);
    return {jet,glow};
  });
  const jets=cars.map(makeJets);
  // The player's car is read through this view so trails and sparks follow whichever car is in slot 0.
  const player={get exhausts(){return cars[0].exhausts;},get body(){return cars[0].body;},get root(){return cars[0].root;},
    get wheels(){return cars[0].wheels;}};
  const vapor=Array.from({length:37},()=> {
    const sprite=new T.Sprite(new T.SpriteMaterial({map:glowMap,color:0xb6b7bd,depthWrite:false,transparent:true}));
    scene.add(sprite);sprite.visible=false;
    return {sprite,age:0,max:0,dx:0,dz:0};
  });
  const streaks=Array.from({length:64},()=>({x:(rng()-.5)*30,y:rng()*2.8-1.8,z:-8-rng()*91,
    len:1.7+rng()*6.9,rate:.75+rng()*.65}));
  const lineGeometry=new T.BufferGeometry(), positions=new Float32Array(streaks.length*6), colors=new Float32Array(streaks.length*6);
  lineGeometry.setAttribute('position',new T.BufferAttribute(positions,3).setUsage(T.DynamicDrawUsage));
  lineGeometry.setAttribute('color',new T.BufferAttribute(colors,3).setUsage(T.DynamicDrawUsage));
  const lines=new T.LineSegments(lineGeometry,new T.LineBasicMaterial({vertexColors:true,transparent:true,opacity:.48,depthWrite:false,blending:T.AdditiveBlending}));
  lines.frustumCulled=false;
  const ring=new T.Mesh(new T.TorusGeometry(1,.018,7,72),new T.MeshBasicMaterial({
    color:0xff5ee9,transparent:true,blending:T.AdditiveBlending,depthWrite:false,
  }));
  ring.visible=false;
  scene.add(ring);
  const outerRing = new T.Mesh(new T.TorusGeometry(1,.051,7,72), new T.MeshBasicMaterial({
    color:0xbd64ff,transparent:true,blending:T.AdditiveBlending,depthWrite:false,
  }));
  outerRing.visible=false;
  scene.add(outerRing);
  const drawTrails=nitroTrails(scene,player);
  const pavementFeedback=groundFeedback(scene,player);
  const flare=new T.PointLight(0xff6bfa,0,10,2);
  scene.add(flare);
  const tone=new T.Color(), lineColor=new T.Color();
  const ringCenter=new T.Vector3(), flareCenter=new T.Vector3();
  let ringAge=10,lastStage=0,vaporIdx=0,vaporCooldown=0;
  function update(race,dt,now,enabled,perfScale,camera,speedEffects=enabled) {
    for(let i=0;i<race.cars.length;i++) {
      const c=race.cars[i];
      tone.setHex(stages[c.stage].color);
      for(const {jet,glow} of jets[i]){
        jet.visible=glow.visible=!!c.stage;
        if(!c.stage)continue;
        const grow=1+Math.sin(now*71+i)*.125;
        jet.material.uniforms.tint.value.copy(tone);
        jet.material.uniforms.tick.value=now;
        jet.material.uniforms.gain.value=c.stage===4?1:.76;
        jet.scale.setScalar(grow);
        jet.scale.z*=[0,1.35,1.75,2.14,2.9][c.stage];
        glow.material.color.copy(tone).lerp(white,.45);
        glow.material.opacity=c.stage===4?.92:.66;
        glow.scale.setScalar((.34+c.stage*.13)*grow);
      }
    }
    const c=race.cars[0], car=cars[0].root;
    lines.visible=speedEffects && (c.v>41 || c.stage>=3);
    if(lines.visible) {
      const intensity=clamp(c.v/88,0,1);
      lineColor.setHex(c.stage===4?0xda42ff:c.stage?stages[c.stage].color:0xd8e1fc);
      lineGeometry.setDrawRange(0,Math.floor(perfScale*(c.stage===4?64:32))*2);
      for(let i=0;i<streaks.length;i++){
        const s=streaks[i],j=i*6;
        s.z+=dt*(29+c.v)*s.rate;
        if(s.z>-1.8) s.z=-95-rng()*11;
        const x=Math.sign(s.x)*Math.max(c.stage===4?4.1:7.8,Math.abs(s.x)), end=s.z+s.len*(.3+intensity);
        positions.set([x,s.y,s.z,x*1.04,s.y*1.03,end],j);
        colors.set([lineColor.r*.055,lineColor.g*.055,lineColor.b*.055,lineColor.r,lineColor.g,lineColor.b],j);
      }
      lineGeometry.attributes.position.needsUpdate=lineGeometry.attributes.color.needsUpdate=true;
      lines.material.opacity=c.stage===4?.62:.11+intensity*.14;
    }
    vaporCooldown-=dt;
    // Tire smoke now comes from tire-smoke.mjs; these puffs are only for hits and landings.
    if(vaporCooldown<=0 && (c.impact>.24 || c.landing>.31)) {
      vaporCooldown=.029 / perfScale;
      const p=vapor[vaporIdx++%vapor.length];
      const rear=cars[0].wheels[rng()>.51?2:3].turn;
      source.set(0,-TIRE_RADIUS*.58,.10).applyMatrix4(rear.matrixWorld);
      p.sprite.position.copy(source);
      p.sprite.visible=true;
      p.age=0;p.max=.38+rng()*.24;p.dx=(rng()-.5)*3;p.dz=1.1+rng()*2.2;
      p.sprite.material.color.setHex(c.impact>.38?0xb98a63:0xb2b3b9);
    }
    for(const p of vapor) {
      if(!p.sprite.visible)continue;
      p.age+=dt;
      if(p.age>=p.max){p.sprite.visible=false;continue;}
      p.sprite.position.x+=p.dx*dt;p.sprite.position.y+=dt*.58;p.sprite.position.z+=p.dz*dt;
      p.sprite.scale.setScalar(.34+p.age*2.9);
      p.sprite.material.opacity=.27*(1-p.age/p.max);
    }
    if(c.stage===4 && lastStage!==4)ringAge=0;
    lastStage=c.stage;
    ringAge+=dt;
    ring.visible=outerRing.visible=speedEffects && ringAge<.46;
    if(ring.visible) {
      ringCenter.set(0,.65,1.08 - ringAge*2.08).applyMatrix4(car.matrixWorld);
      ring.position.copy(ringCenter);
      ring.rotation.y=car.rotation.y;
      ring.scale.set(1.14+ringAge*10,.54+ringAge*5.7,1);
      ring.material.opacity=.57*(1-ringAge/.46);
      outerRing.position.copy(ring.position);
      outerRing.rotation.copy(ring.rotation);
      outerRing.scale.copy(ring.scale).multiplyScalar(.92);
      outerRing.material.opacity=.22*(1-ringAge/.46);
    }
    drawTrails(c.stage===4 && speedEffects,dt,now,camera);
    flare.intensity=c.stage===4 && speedEffects ? 9.5+2.5*Math.sin(now*73) : 0;
    flare.position.copy(flareCenter.set(0,.33,2.55).applyMatrix4(car.matrixWorld));
    return pavementFeedback(race,dt,enabled,perfScale);
  }
  // Called before a swapped-out car is disposed: the shared flame geometry and glow map must not go with it.
  function rebind(i,car){
    for(const {jet,glow} of jets[i]){jet.removeFromParent();glow.removeFromParent();jet.material.dispose();glow.material.dispose();}
    jets[i]=makeJets(car);
  }
  return {lines,update,rebind};
}
