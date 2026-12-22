import * as T from '../lib/three.module.min.js';
import { seeded } from './geometry.mjs';
import { texture } from './materials.mjs';
import { TIRE_RADIUS } from './ground-contact.mjs';
import { clamp, METROPOLITAN } from './track.mjs';
import { GRIT_ZONES, surfaceAt, tireSlip } from './tire-slip.mjs';
import { weatherSurface } from './weather.mjs';

// Smoke and dust from slipping tires, for every car, drawn as one batch of soft billboards.
// The pool, and how many puffs each slipping tire gives off, scale with the quality preset.
const POOL = 900;
const SMOKE = new T.Color(0xd9dbe0), DUST = new T.Color(0xb39a78), SPRAY=new T.Color(0xaebede), POWDER=new T.Color(0xdfedfc);

export function tireSmoke(scene, models, track=METROPOLITAN) {
  const {course,worldPoint,grit:zones=GRIT_ZONES}=track;
  const random=seeded(8121);
  const puff=texture(128,(ctx,n)=>{
    // A soft, lumpy puff: overlapping blobs inside a round fade.
    const rng=seeded(77);
    ctx.clearRect(0,0,n,n);
    for(let i=0;i<14;i++){
      const a=rng()*Math.PI*2, r=rng()*n*.2, x=n*.5+Math.cos(a)*r, y=n*.5+Math.sin(a)*r, size=n*(.16+rng()*.2);
      const g=ctx.createRadialGradient(x,y,0,x,y,size);
      g.addColorStop(0,'rgba(255,255,255,.55)');g.addColorStop(1,'rgba(255,255,255,0)');
      ctx.fillStyle=g;ctx.fillRect(0,0,n,n);
    }
    ctx.globalCompositeOperation='destination-in';
    const edge=ctx.createRadialGradient(n*.5,n*.5,n*.12,n*.5,n*.5,n*.5);
    edge.addColorStop(0,'#fff');edge.addColorStop(1,'rgba(255,255,255,0)');
    ctx.fillStyle=edge;ctx.fillRect(0,0,n,n);
  });
  puff.wrapS=puff.wrapT=T.ClampToEdgeWrapping;
  const positions=new Float32Array(POOL*3), colors=new Float32Array(POOL*4), sizes=new Float32Array(POOL*2);
  const geometry=new T.BufferGeometry();
  geometry.setAttribute('position',new T.BufferAttribute(positions,3).setUsage(T.DynamicDrawUsage));
  geometry.setAttribute('color',new T.BufferAttribute(colors,4).setUsage(T.DynamicDrawUsage));
  geometry.setAttribute('size',new T.BufferAttribute(sizes,2).setUsage(T.DynamicDrawUsage));
  geometry.setDrawRange(0,0);
  const material=new T.ShaderMaterial({
    transparent:true,depthWrite:false,
    uniforms:{map:{value:puff},scale:{value:600},light:{value:new T.Color(1,1,1)}},
    vertexShader:`
      attribute vec4 color; attribute vec2 size; uniform float scale;
      varying vec4 vColor; varying float vTurn;
      void main(){
        vec4 view=modelViewMatrix*vec4(position,1.);
        // Puffs right in front of the lens fade out so they never fill the screen.
        vColor=vec4(color.rgb,color.a*smoothstep(1.6,5.5,-view.z)); vTurn=size.y;
        gl_Position=projectionMatrix*view;
        gl_PointSize=min(720.,size.x*scale/max(.5,-view.z));
      }`,
    fragmentShader:`
      uniform sampler2D map; uniform vec3 light; varying vec4 vColor; varying float vTurn;
      void main(){
        vec2 p=gl_PointCoord-.5;
        float c=cos(vTurn), s=sin(vTurn);
        vec4 tex=texture2D(map,vec2(c*p.x-s*p.y,s*p.x+c*p.y)+.5);
        gl_FragColor=vec4(vColor.rgb*light,tex.a*vColor.a);
        #include <colorspace_fragment>
      }`,
  });
  const cloud=new T.Points(geometry,material);
  cloud.frustumCulled=false;
  cloud.renderOrder=2;
  scene.add(cloud);

  // Grit on the roadworks shoulders, so the dust has somewhere visible to come from.
  const gritMap=texture(256,(ctx,n)=>{
    const rng=seeded(4409), image=ctx.createImageData(n,n);
    for(let i=0;i<n*n;i++){
      const a=rng()<.45?0:Math.round(60+rng()*120);
      image.data.set([190+rng()*30,165+rng()*25,128+rng()*20,a],i*4);
    }
    ctx.putImageData(image,0,0);
  });
  gritMap.repeat.set(1.5,18);
  for(const zone of zones){
    const steps=Math.ceil((zone.to-zone.from)/2), verts=[], uvs=[], index=[];
    for(let i=0;i<=steps;i++){
      const s=zone.from+(zone.to-zone.from)*i/steps;
      for(const [k,u] of [[0,zone.min],[1,zone.max]]){
        verts.push(...worldPoint(s,clamp(u,-8.1,8.1),.012));
        // Fade the ends and the road-side edge.
        uvs.push(k,i/steps);
      }
      if(i<steps)index.push(i*2,i*2+1,i*2+2,i*2+1,i*2+3,i*2+2);
    }
    const strip=new T.BufferGeometry();
    strip.setAttribute('position',new T.Float32BufferAttribute(verts,3));
    strip.setAttribute('uv',new T.Float32BufferAttribute(uvs,2));
    strip.setIndex(index);
    strip.computeVertexNormals();
    const roadSide=zone.min<0?1:0;
    const grit=new T.Mesh(strip,new T.ShaderMaterial({
      transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2,side:T.DoubleSide,
      uniforms:{map:{value:gritMap},roadSide:{value:roadSide}},
      vertexShader:`varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
      fragmentShader:`uniform sampler2D map; uniform float roadSide; varying vec2 vUv;
        void main(){
          vec4 t=texture2D(map,vUv*vec2(1.5,18.));
          float ends=smoothstep(0.,.08,vUv.y)*smoothstep(1.,.92,vUv.y);
          float edge=smoothstep(0.,.45,abs(vUv.x-roadSide));
          gl_FragColor=vec4(t.rgb,t.a*ends*edge*.8);
          #include <colorspace_fragment>
        }`,
    }));
    grit.renderOrder=1;
    scene.add(grit);
  }

  const bank=Array.from({length:POOL},()=>({life:0,max:1,x:0,y:0,z:0,vx:0,vy:0,vz:0,grow:1,size:.4,turn:0,spin:0,dust:false,strength:1}));
  const carry=models.map(()=>[0,0,0,0]);
  const hub=new T.Vector3();
  let next=0, alive=0, lastRace=null, smokeTotal=0, dustTotal=0, sprayTotal=0, powderTotal=0;

  function emit(model, car, wheel, strength, dust, spray, powder, dir) {
    const p=bank[next];
    next=(next+1)%POOL;
    hub.setFromMatrixPosition(model.wheels[wheel].turn.matrixWorld);
    const side=wheel%2===0?-1:1, heading=car.v*Math.cos(car.yaw);
    p.x=hub.x+(random()-.5)*.25; p.y=hub.y-TIRE_RADIUS*.6+random()*.1; p.z=hub.z+(random()-.5)*.25;
    // Puffs keep some of the car's travel and spread out sideways and upwards.
    const along=heading*(.28+random()*.2), across=(random()-.5)*1.6+side*.5;
    p.vx=dir.x*along+dir.z*across; p.vz=dir.z*along-dir.x*across;
    p.vy=(spray?.23:.35)+random()*(dust?.9:.55);
    p.size=(spray?.26:dust?.55:.45)+random()*.25;
    p.grow=(spray?1.47:dust?2.4:2.9)*(.75+strength*.5);
    p.max=(spray?.57:dust?1.1:1.5)+random()*(spray?.32:.9)*strength;
    p.life=p.max;
    p.turn=random()*6.3; p.spin=(random()-.5)*1.4;
    p.dust=dust;
    p.spray=spray;
    p.powder=powder;
    p.strength=clamp(.35+strength*.75,0,1);
  }

  const dir=new T.Vector3();
  return function update(race, dt, {emitting=true, density=1, camera, pixels=720, sunset=false, weather}={}) {
    if(race!==lastRace){
      lastRace=race;
      for(const p of bank)p.life=0;
      smokeTotal=dustTotal=sprayTotal=powderTotal=0;
    }
    // Puff sizes are in metres; this turns them into pixels at the current field of view.
    if(camera)material.uniforms.scale.value=pixels*.5/Math.tan(T.MathUtils.degToRad(camera.fov*.5));
    material.uniforms.light.value.setHex(sunset?0xf2d6c0:0xffffff);
    let slipping=0;
    if(emitting && dt>0){
      for(let i=0;i<race.cars.length;i++){
        const car=race.cars[i], model=models[i];
        const slip=tireSlip(car), yaw=course(car.s).yaw+car.yaw;
        const surface=weatherSurface(track,car.s,weather), speed=Math.abs(car.v);
        const spray=surface?.spray && !car.air && speed>13;
        const powder=surface?.powder && !car.air && speed>10;
        dir.set(Math.sin(yaw),0,-Math.cos(yaw));
        if(i===0)slipping=Math.max(slip.front,slip.rear);
        for(let w=0;w<4;w++){
          const front=w<2, amount=front?slip.front:slip.rear;
          // Wheels on grit give off dust whenever they roll briskly; everywhere else only slip makes smoke.
          const wheelU=car.u+(w%2===0?-.85:.85), wheelS=car.s+(front?1.3:-1.3);
          const dust=!car.air && !spray && !powder && surfaceAt(wheelS,wheelU,zones)==='grit';
          const strength=dust?clamp(speed/25+amount,0,1):
            spray?clamp(((speed-13)/58+amount*.58)*surface.spray,0,1):
            powder?clamp(((speed-10)/46+amount*.42)*surface.powder,0,1):amount;
          if(strength<.12)continue;
          // Puffs per second rise steeply with slip; the quality preset scales them.
          carry[i][w]+=dt*density*(spray?27:dust?34:52)*strength**1.4;
          while(carry[i][w]>=1){
            carry[i][w]--;
            emit(model,car,w,strength,dust,spray,powder,dir);
            if(dust)dustTotal++;else if(spray)sprayTotal++;else if(powder)powderTotal++;else smokeTotal++;
          }
        }
      }
    }
    alive=0;
    for(const p of bank){
      if(p.life<=0)continue;
      p.life-=dt;
      if(p.life<=0)continue;
      const drag=Math.exp(-dt*1.7);
      p.vx*=drag; p.vz*=drag; p.vy=p.vy*Math.exp(-dt*.9)+(p.dust?-.25:.12)*dt;
      p.x+=p.vx*dt; p.y+=p.vy*dt; p.z+=p.vz*dt;
      p.turn+=p.spin*dt;
      const t=1-p.life/p.max;
      const j=alive;
      positions[j*3]=p.x; positions[j*3+1]=p.y; positions[j*3+2]=p.z;
      const tone=p.spray?SPRAY:p.powder?POWDER:p.dust?DUST:SMOKE;
      colors[j*4]=tone.r; colors[j*4+1]=tone.g; colors[j*4+2]=tone.b;
      // Quick fade in, long fade out.
      colors[j*4+3]=clamp(t/.08,0,1)*(1-t)**1.5*(p.spray?.23:p.dust?.42:.3)*p.strength;
      sizes[j*2]=p.size+p.grow*Math.sqrt(t)*1.6;
      sizes[j*2+1]=p.turn;
      alive++;
    }
    geometry.setDrawRange(0,alive);
    cloud.visible=alive>0;
    if(alive){
      geometry.attributes.position.needsUpdate=geometry.attributes.color.needsUpdate=geometry.attributes.size.needsUpdate=true;
    }
    return {puffs:alive,slip:+slipping.toFixed(3),smokeTotal,dustTotal,sprayTotal,powderTotal};
  };
}
