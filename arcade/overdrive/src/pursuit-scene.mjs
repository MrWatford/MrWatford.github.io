import * as T from '../lib/three.module.min.js';
import { routeBoard } from './materials.mjs';
import { ROADBLOCKS } from './pursuit-setpieces.mjs';

export function buildPursuitScene(scene,track){
  const steel=new T.MeshStandardMaterial({color:0x27333e,metalness:.56,roughness:.42});
  const paint=new T.MeshPhysicalMaterial({color:0x253c54,metalness:.38,roughness:.42,clearcoat:.65});
  const trim=new T.MeshStandardMaterial({color:0xf4e5c2,metalness:.2,roughness:.34});
  const glass=new T.MeshPhysicalMaterial({color:0x193245,metalness:.26,roughness:.15,clearcoat:1});
  const amber=new T.MeshStandardMaterial({color:0xffbf67,emissive:0xff9638,emissiveIntensity:1.2});
  const box=(group,material,x,y,z,w,h,d)=>{
    const mesh=new T.Mesh(new T.BoxGeometry(w,h,d),material);
    mesh.position.set(x,y,z);
    group.add(mesh);
    return mesh;
  };
  const signs=ROADBLOCKS.map(block=>{
    const group=new T.Group();
    scene.add(group);
    const map=routeBoard('ROADBLOCK',block.open===1?'KEEP RIGHT':'KEEP LEFT',block.open===1?'→':'←',true);
    const material=new T.MeshStandardMaterial({map,roughness:.73,emissive:0x67401d,emissiveIntensity:.24});
    for(const distance of [151,57]){
      const s=block.s-distance, board=new T.Group();
      board.position.fromArray(track.worldPoint(s,-block.open*10.12));
      board.rotation.y=-track.course(s).yaw;
      for(const side of [-1,1]){
        box(board,steel,side*2.02,1.74,0,.14,3.48,.22);
        box(board,amber,side*2.43,3.48,.13,.16,.17,.18);
      }
      box(board,steel,0,2.82,0,5.12,1.53,.18);
      const face=new T.Mesh(new T.PlaneGeometry(5,1.41),material);
      face.position.set(0,2.82,.102);
      board.add(face);
      group.add(board);
    }
    return {block,group};
  });

  const craft=new T.Group();
  scene.add(craft);
  const oval=(material,x,y,z,sx,sy,sz)=>{
    const mesh=new T.Mesh(new T.SphereGeometry(1,24,16),material);
    mesh.position.set(x,y,z);
    mesh.scale.set(sx,sy,sz);
    craft.add(mesh);
  };
  oval(paint,0,0,0,1.19,1.03,2.45);
  oval(glass,0,.29,-1.22,1.055,.73,1.42);
  oval(steel,0,.87,.15,.65,.41,1.07);
  box(craft,trim,0,-.42,.28,2.09,.13,2.91);
  const boom=new T.Mesh(new T.CylinderGeometry(.18,.46,3.5,12),paint);
  boom.rotation.x=Math.PI*.5;
  boom.position.set(0,.19,3.50);
  craft.add(boom);
  box(craft,paint,0,.69,5.05,.17,1.12,.76).rotation.x=-.26;
  box(craft,trim,0,.44,4.62,1.89,.09,.62);
  for(const side of [-1,1]){
    box(craft,steel,side*.97,-1.19,.02,.105,.115,3.22);
    for(const z of [-.72,.90])box(craft,steel,side*.71,-.92,z,.096,.59,.083).rotation.z=side*.61;
    box(craft,amber,side*.9,.04,1.57,.13,.105,.19);
  }
  const head=new T.Group(), tail=new T.Group();
  head.position.y=1.33;
  tail.position.set(.14,.55,5.04);
  craft.add(head,tail);
  box(craft,steel,0,1.21,0,.21,.43,.20);
  for(const rotation of [0,Math.PI*.5]){
    box(head,steel,0,0,0,8.6,.052,.19).rotation.y=rotation;
    box(tail,steel,0,0,0,.065,1.2,.12).rotation.x=rotation;
  }

  const beam=new T.Mesh(new T.ConeGeometry(1,1,32,1,true),new T.ShaderMaterial({
    vertexShader:`varying vec3 normalView,viewRay;
      varying float height;
      void main(){
        vec4 view=modelViewMatrix*vec4(position,1.);
        normalView=normalize(normalMatrix*normal);
        viewRay=-view.xyz;
        height=position.y+.5;
        gl_Position=projectionMatrix*view;
      }`,
    fragmentShader:`varying vec3 normalView,viewRay;
      varying float height;
      void main(){
        float facing=abs(dot(normalize(normalView),normalize(viewRay)));
        float edge=smoothstep(.02,.72,facing);
        float mist=smoothstep(0.,.27,height)*(1.-.48*height);
        gl_FragColor=vec4(.83,.76,.61,.17*edge*mist);
      }`,
    side:T.DoubleSide,transparent:true,depthWrite:false,blending:T.AdditiveBlending,
  }));
  const wash=new T.Mesh(new T.PlaneGeometry(1,1,3,10),new T.ShaderMaterial({
    uniforms:{strength:{value:.23}},
    vertexShader:'varying vec2 uvLocal; void main(){uvLocal=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader:'varying vec2 uvLocal; uniform float strength; void main(){vec2 p=uvLocal*2.-1.;float a=(1.-smoothstep(.1,1.,length(p)))*strength;gl_FragColor=vec4(.90,.70,.34,a);}',
    transparent:true,depthWrite:false,blending:T.AdditiveBlending,
  }));
  wash.frustumCulled=false;
  const washVertices=wash.geometry.attributes.position, washUV=wash.geometry.attributes.uv;
  scene.add(beam,wash);
  const target=new T.Vector3(), lamp=new T.Vector3(), axis=new T.Vector3(), up=new T.Vector3(0,1,0);

  return function draw(pursuit,time,reduced){
    for(const {block,group} of signs)group.visible=pursuit.roadblocks.includes(block.id);
    const air=pursuit.air;
    craft.visible=beam.visible=wash.visible=!!air;
    if(!air)return;
    craft.position.fromArray(track.worldPoint(air.s,air.u,17.8));
    craft.rotation.y=-track.course(air.s).yaw;
    craft.rotation.z=Math.cos(time*.57)*.10;
    head.rotation.y=reduced ? .35 : time*21;
    tail.rotation.x=reduced ? .42 : time*35;
    target.fromArray(track.worldPoint(air.lightS,air.lightU,.09));
    lamp.set(0,-.82,-.7).applyEuler(craft.rotation).add(craft.position);
    axis.subVectors(lamp,target);
    beam.position.lerpVectors(target,lamp,.5);
    beam.scale.set(4.25,axis.length(),4.25);
    beam.quaternion.setFromUnitVectors(up,axis.normalize());
    wash.position.copy(target);
    // Follow the grade and banking instead of projecting a flat quad across the road.
    for(let i=0;i<washVertices.count;i++){
      const s=air.lightS+(washUV.getY(i)-.5)*52, u=air.lightU+(washUV.getX(i)-.5)*8.5;
      const [x,y,z]=track.worldPoint(s,u,.085);
      washVertices.setXYZ(i,x-target.x,y-target.y,z-target.z);
    }
    washVertices.needsUpdate=true;
    wash.material.uniforms.strength.value=air.tracked ? .28 : .19;
  };
}
