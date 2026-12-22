import * as T from '../lib/three.module.min.js';
import { contactState, wheelHubHeight } from './ground-contact.mjs';
import { hasDeck } from './stunt-hazards.mjs';
import { mix } from './track.mjs';

export function createCarPose() {
  const groundFrame={grounds:new Float64Array(4)};
  const hub=new T.Vector3(), mounting=new T.Vector3(), tip=new T.Vector3(), linkDirection=new T.Vector3();
  const up=new T.Vector3(0,1,0), groundAngles=new T.Euler(0,0,0,'YXZ');
  const layFlat=new T.Quaternion().setFromAxisAngle(new T.Vector3(1,0,0),-Math.PI*.5);
  return function poseCar(car,shadow,c,alpha,track,broken,reduced) {
    const prev=c.previous??c, size=car.recipe.size;
    const frame=contactState(prev,c,alpha,groundFrame,size,track);
    car.root.position.set(frame.centerX,frame.centerY+frame.verticalOffset,frame.centerZ);
    car.root.rotation.set(0,frame.yaw,0);
    car.body.position.y=frame.bodyY;
    car.body.rotation.set(frame.bodyPitch,0,frame.bodyRoll,'YXZ');
    car.body.updateMatrix();
    for(let j=0;j<car.wheels.length;j++){
      const wheel=car.wheels[j], {turn}=wheel;
      hub.set(turn.position.x,size.tireRadius,turn.position.z).applyMatrix4(car.body.matrix);
      turn.position.y=wheelHubHeight(frame.grounds[j],hub.y,frame,size.tireRadius);
      const axle=j-j%2;
      const camber=Math.atan2(frame.grounds[axle+1]-frame.grounds[axle],2*size.halfTrack)*(1-frame.airBlend)
        +frame.bodyRoll*frame.airBlend;
      turn.rotation.set(0,wheel.front?-mix(prev.turned,c.turned,alpha)*1.54:0,camber,'YXZ');
      turn.updateMatrix();
      wheel.roll.rotation.x=-mix(prev.spin,c.spin,alpha);
      for(const {arm,inner,outer} of wheel.links){
        mounting.copy(inner).applyMatrix4(car.body.matrix);
        tip.copy(outer).applyMatrix4(turn.matrix);
        arm.position.copy(mounting).lerp(tip,.5);
        linkDirection.subVectors(tip,mounting);
        arm.scale.y=linkDirection.length();
        arm.quaternion.setFromUnitVectors(up,linkDirection.normalize());
      }
    }
    car.red.emissiveIntensity=c.brake?4.5:1.65;
    shadow.visible=hasDeck(track,mix(prev.s,c.s,alpha),mix(prev.u,c.u,alpha),broken) && frame.verticalOffset>=-.025;
    shadow.position.set(frame.centerX,frame.centerY+.034,frame.centerZ);
    shadow.quaternion.setFromEuler(groundAngles.set(frame.pitch,frame.yaw,frame.roll)).multiply(layFlat);
    shadow.material.opacity=.8/(1+frame.altitude*.77);
    shadow.scale.setScalar(1+frame.altitude*.19);
    car.steeringWheel.rotation.z=-mix(prev.turned,c.turned,alpha)*1.54*5.2;
    car.root.visible=!(c.ghost>0 && !reduced && Math.floor(c.ghost*10)%2===1);
    car.root.updateMatrixWorld(true);
    return frame;
  };
}
