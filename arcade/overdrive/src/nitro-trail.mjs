import * as T from '../lib/three.module.min.js';

const length = 22;
const spacing = .021;

function ribbon() {
  const geometry=new T.BufferGeometry();
  const positions=new Float32Array(length*6);
  const uv=new Float32Array(length*4);
  const indices=[];
  for(let i=0;i<length;i++) {
    uv.set([0, i/(length-1), 1, i/(length-1)],i*4);
    const first=i*2;
    if(i<length-1)indices.push(first,first+1,first+2,first+1,first+3,first+2);
  }
  geometry.setAttribute('position',new T.BufferAttribute(positions,3).setUsage(T.DynamicDrawUsage));
  geometry.setAttribute('uv',new T.BufferAttribute(uv,2));
  geometry.setIndex(indices);
  const material=new T.ShaderMaterial({
    depthWrite:false,transparent:true,side:T.DoubleSide,blending:T.AdditiveBlending,
    uniforms:{clock:{value:0}, intensity:{value:0}},
    vertexShader:`varying vec2 trailUV;
      void main() {
        trailUV=uv;
        gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
      }`,
    fragmentShader:`
      varying vec2 trailUV;
      uniform float clock, intensity;
      void main() {
        float center=abs(trailUV.x-.5)*2.;
        float falloff=pow(max(0.,1.-trailUV.y),2.1);
        float halo=exp(-center*center*5.5)*(1.-smoothstep(.71,1.,center));
        float spine=exp(-center*center*102.)*.53;
        float flecks=.72+.20*sin(clock*21.+trailUV.y*70.)+.08*sin(trailUV.x*37.-trailUV.y*22.);
        vec3 color=mix(vec3(.84,.034,1.15),vec3(1.54,.28,.76),1.-trailUV.y);
        color+=vec3(.64,.48,.8)*spine;
        gl_FragColor=vec4(color, (halo*.40+spine*.6)*falloff*flecks*intensity);
        #include <colorspace_fragment>
      }`,
  });
  const mesh=new T.Mesh(geometry,material);
  mesh.frustumCulled=false;
  mesh.visible=false;
  return {mesh,positions,history:Array.from({length},()=>new T.Vector3())};
}

export function nitroTrails(scene, car) {
  // Two ribbons, enough for any car; a car with one exhaust uses the first. car may be swapped between races.
  const trails=[ribbon(),ribbon()];
  for(const trail of trails)scene.add(trail.mesh);
  let head=0, consumed=0, age=0, intensity=0;
  const endpoint=new T.Vector3(), toCamera=new T.Vector3(), tangent=new T.Vector3(), axis=new T.Vector3();
  const edge=new T.Vector3();
  return function sync(active, dt, clock, camera) {
    if(!active && intensity<=.006) {
      for(const trail of trails)trail.mesh.visible=false;
      age=0;
      consumed=0;
      return;
    }
    intensity += ((active ? 1 : 0) - intensity) * (1-Math.exp(-dt*(active?11:6)));
    consumed+=dt;
    const add = consumed>=spacing;
    if(add) {
      consumed%=spacing;
      head=(head+length-1)%length;
      age=Math.min(age+1,length);
    }
    for(let i=0;i<trails.length;i++) {
      const {mesh,positions,history}=trails[i];
      if(i>=car.exhausts.length){mesh.visible=false;continue;}
      endpoint.copy(car.exhausts[i]).applyMatrix4(car.body.matrixWorld);
      if(add)history[head].copy(endpoint);
      mesh.visible=age>=2;
      mesh.material.uniforms.clock.value=clock;
      mesh.material.uniforms.intensity.value=intensity;
      const count=Math.min(length,age+1);
      for(let j=0;j<count;j++) {
        const current=j===0?endpoint:history[(head+j-1)%length];
        const behind=j+1<count?history[(head+j)%length]:current;
        const ahead=j>=2?history[(head+j-2)%length]:endpoint;
        tangent.subVectors(ahead,behind);
        toCamera.subVectors(camera.position,current);
        axis.crossVectors(tangent,toCamera).normalize();
        const progress=j/(length-1);
        const width=.075+progress*.42;
        edge.copy(current).addScaledVector(axis,-width).toArray(positions,j*6);
        edge.copy(current).addScaledVector(axis,width).toArray(positions,j*6+3);
      }
      mesh.geometry.setDrawRange(0, Math.max(0,(count-1)*6));
      mesh.geometry.attributes.position.needsUpdate=true;
    }
  };
}
