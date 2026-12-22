import * as T from '../lib/three.module.min.js';

// Reflect the nearby scene from the local tangent plane of an elevated, banked road.
export function wetRoadReflection(renderer,scene,roads,track) {
  const hdr=renderer.getContext().getExtension('EXT_color_buffer_float')!==null;
  const target=new T.WebGLRenderTarget(1,1,{
    type:hdr?T.HalfFloatType:T.UnsignedByteType,minFilter:T.LinearFilter,magFilter:T.LinearFilter,
  });
  const mirror=new T.PerspectiveCamera();
  const plane=new T.Plane(), anchor=new T.Vector3(), normal=new T.Vector3();
  const forward=new T.Vector3(), side=new T.Vector3(), point=new T.Vector3();
  const uniforms={
    roadMirror:{value:target.texture}, roadMirrorVP:{value:new T.Matrix4()},
    roadMirrorPlane:{value:new T.Vector4()}, roadMirrorAnchor:{value:anchor},
    roadMirrorWeight:{value:0},
  };

  function draw(camera,car,quality) {
    const active=quality==='High'||quality==='Ultra';
    uniforms.roadMirrorWeight.value=0;
    if(!active)return false;
    const row=track.course(car.s);
    const rise=(track.height(car.s+.5,0)-track.height(car.s-.5,0))/Math.hypot(1,row.dx);
    forward.set(Math.sin(row.yaw),rise,-Math.cos(row.yaw));
    side.set(Math.cos(row.yaw),-row.bank,Math.sin(row.yaw));
    normal.crossVectors(side,forward).normalize();
    anchor.fromArray(track.worldPoint(car.s,car.u));
    plane.setFromNormalAndCoplanarPoint(normal,anchor);
    if(plane.distanceToPoint(camera.position)<.15)return false;

    camera.getWorldDirection(point).reflect(normal);
    mirror.position.copy(camera.position).addScaledVector(normal,-2*plane.distanceToPoint(camera.position));
    mirror.up.copy(camera.up).reflect(normal);
    mirror.lookAt(point.add(mirror.position));
    mirror.aspect=camera.aspect;
    mirror.fov=camera.fov;
    mirror.near=camera.near;
    mirror.far=580;
    mirror.updateProjectionMatrix();
    mirror.updateMatrixWorld(true);
    uniforms.roadMirrorVP.value.multiplyMatrices(mirror.projectionMatrix,mirror.matrixWorldInverse);
    uniforms.roadMirrorPlane.value.set(normal.x,normal.y,normal.z,plane.constant);

    const canvas=renderer.domElement, scale=quality==='Ultra'?.50:.37;
    const width=Math.max(1,Math.floor(canvas.width*scale)), height=Math.max(1,Math.floor(canvas.height*scale));
    if(width!==target.width||height!==target.height)target.setSize(width,height);
    const savedTarget=renderer.getRenderTarget(), clipping=renderer.clippingPlanes;
    const shadow=renderer.shadowMap, auto=shadow.autoUpdate, needs=shadow.needsUpdate;
    try {
      for(const road of roads)road.visible=false;
      renderer.clippingPlanes=[plane];
      shadow.autoUpdate=false;
      shadow.needsUpdate=false;
      renderer.setRenderTarget(target);
      renderer.render(scene,mirror);
    } finally {
      for(const road of roads)road.visible=true;
      renderer.clippingPlanes=clipping;
      shadow.autoUpdate=auto;
      shadow.needsUpdate=needs;
      renderer.setRenderTarget(savedTarget);
    }
    uniforms.roadMirrorWeight.value=hdr?1.04:.79;
    return true;
  }

  return {uniforms,draw,release:()=>target.dispose()};
}
