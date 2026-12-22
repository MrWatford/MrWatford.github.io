import * as T from '../lib/three.module.min.js';
import { seeded } from './geometry.mjs';

const capacity=5700;
const particleVertex=`
  attribute vec3 seed;
  attribute float tip;
  uniform float clock, strength, flakes, pixelScale;
  uniform vec3 focus;
  varying float opacity;
  void main(){
    vec3 span=vec3(96.,26.,106.);
    vec3 drift=flakes>.5?vec3(3.9+seed.x*2.8,-2.4-seed.y*3.4,1.4):vec3(6.7,-32.-seed.y*14.,-1.9);
    vec3 positionInBox=mod(seed*span+clock*drift-focus,span)-span*.5;
    if(flakes>.5)positionInBox.x+=sin(clock*1.7+seed.z*84.)*.72;
    vec3 trail=normalize(drift)*tip*(.47+seed.x*.79);
    vec4 view=modelViewMatrix*vec4(focus+positionInBox-trail,1.);
    gl_Position=projectionMatrix*view;
    float depth=-view.z;
    float fade=smoothstep(1.3,5.1,depth)*(1.-smoothstep(35.,78.,depth));
    float edge=1.-smoothstep(.34,.49,abs(positionInBox.y)/span.y);
    opacity=fade*edge*strength*(flakes>.5?.59:(.23+.23*tip));
    gl_PointSize=clamp(pixelScale*(.040+.064*seed.y)/max(1.,depth),.9,11.);
  }`;
const particleFragment=`
  uniform vec3 tone;
  uniform float flakes;
  varying float opacity;
  void main(){
    float alpha=opacity;
    if(flakes>.5){
      vec2 p=gl_PointCoord-.5;
      alpha*=1.-smoothstep(.20,.50,length(p*vec2(1.10,1.)));
    }
    gl_FragColor=vec4(tone,alpha);
    #include <colorspace_fragment>
  }`;

export function makePrecipitation(scene){
  const random=seeded(94115), particles=[];
  for(const snow of [false,true]){
    const vertices=snow?1:2, count=capacity*vertices;
    const seeds=new Float32Array(count*3), tips=new Float32Array(count);
    for(let i=0;i<capacity;i++){
      const seed=[random(),random(),random()];
      for(let j=0;j<vertices;j++){
        seeds.set(seed,(i*vertices+j)*3);
        tips[i*vertices+j]=j;
      }
    }
    const geometry=new T.BufferGeometry();
    geometry.setAttribute('position',new T.BufferAttribute(new Float32Array(count*3),3));
    geometry.setAttribute('seed',new T.BufferAttribute(seeds,3));
    geometry.setAttribute('tip',new T.BufferAttribute(tips,1));
    const uniforms={clock:{value:0},strength:{value:0},flakes:{value:Number(snow)},pixelScale:{value:640},
      focus:{value:new T.Vector3()},tone:{value:new T.Color()}};
    const material=new T.ShaderMaterial({uniforms,transparent:true,depthWrite:false,
      vertexShader:particleVertex,fragmentShader:particleFragment});
    const mesh=snow?new T.Points(geometry,material):new T.LineSegments(geometry,material);
    mesh.frustumCulled=false;
    mesh.visible=false;
    mesh.layers.set(1);
    mesh.renderOrder=4;
    scene.add(mesh);
    particles.push({mesh,geometry,uniforms,snow,vertices});
  }
  return function update(camera,target,time,frame,cover,quality,reduced,height,dark) {
    let visible=0;
    const density={Low:.27,Medium:.53,High:.81,Ultra:1}[quality];
    for(const {mesh,geometry,uniforms,snow,vertices} of particles){
      const strength=(snow?frame.snow:frame.rain)*(1-cover)*(reduced?.44:1);
      mesh.visible=strength>.035;
      if(!mesh.visible)continue;
      const count=Math.ceil(capacity*density*strength*(snow?.67:1));
      geometry.setDrawRange(0,count*vertices);
      uniforms.clock.value=time;
      uniforms.strength.value=strength;
      uniforms.focus.value.copy(target);
      uniforms.focus.value.y+=7;
      uniforms.pixelScale.value=height*.5/Math.tan(T.MathUtils.degToRad(camera.fov*.5));
      uniforms.tone.value.setHex(snow?(dark?0xb9d2ee:0xf0f6ff):(dark?0x8caecc:0xbccddd));
      visible+=count;
    }
    return visible;
  };
}
