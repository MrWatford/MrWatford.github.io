import { METROPOLITAN, mix, smooth } from './track.mjs';
import { VANTA_GT } from './car-recipes.mjs';

// The Vanta GT's measurements; every function below also takes another car's recipe size.
export const TIRE_RADIUS = VANTA_GT.size.tireRadius;
export const HALF_TRACK = VANTA_GT.size.halfTrack;
export const AXLE_Z = VANTA_GT.size.axleZ;
export const WHEELBASE = AXLE_Z[1] - AXLE_Z[0];
const DEFAULT_SIZE = VANTA_GT.size;

export function roadHeightAt(x, z, near, {course}=METROPOLITAN) {
  // Project along the centerline tangent to find the road cross-section under this tire.
  let at = near;
  let row = course(at);
  for (let i = 0; i < 3; i++) {
    const along = Math.sin(row.yaw)*(x-row.x) - Math.cos(row.yaw)*(z-row.z);
    if (Math.abs(along) < .0002) break;
    at += along / Math.hypot(1,row.dx);
    row = course(at);
  }
  const offset = Math.cos(row.yaw)*(x-row.x) + Math.sin(row.yaw)*(z-row.z);
  return row.y - row.bank*offset - Math.abs(offset)*.008;
}

export function contactFrame(s, u, steerYaw, altitude, frame, size = DEFAULT_SIZE, track=METROPOLITAN) {
  const {axleZ, halfTrack} = size;
  const row = track.course(s);
  const [x,centerHeight,z] = track.worldPoint(s,u);
  const yaw = -row.yaw - steerYaw;
  const cos = Math.cos(yaw), sin = Math.sin(yaw);
  let i = 0;
  for (const axle of axleZ) {
    for (const side of [-1,1]) {
      const lateral = halfTrack*side;
      const wx = x + cos*lateral + sin*axle;
      const wz = z - sin*lateral + cos*axle;
      frame.grounds[i++] = roadHeightAt(wx,wz,s,track);
    }
  }
  const [fl,fr,rl,rr] = frame.grounds;
  frame.pitch = Math.atan2((fl+fr-rl-rr)*.5,axleZ[1]-axleZ[0]);
  frame.roll = Math.atan2((fr+rr-fl-rl)*.5,halfTrack*2);
  frame.centerX = x;
  frame.centerY = centerHeight;
  frame.centerZ = z;
  frame.yaw = yaw;
  frame.altitude = altitude;
  frame.airBlend = smooth((altitude-.018)/.51);
  return frame;
}

export function contactState(previous, current, alpha, frame, size = DEFAULT_SIZE, track=METROPOLITAN) {
  const {height}=track;
  const s = mix(previous.s,current.s,alpha), u = mix(previous.u,current.u,alpha);
  const startClearance = previous.air ? Math.max(0,previous.y-height(previous.s,previous.u)) : 0;
  const endClearance = current.air ? Math.max(0,current.y-height(current.s,current.u)) : 0;
  const altitude = mix(startClearance,endClearance,alpha);
  contactFrame(s,u,mix(previous.yaw,current.yaw,alpha),altitude,frame,size,track);
  frame.verticalOffset=altitude;
  frame.offDeck=!!track.gaps && previous.air && current.air;
  if(track.gaps && (previous.air || current.air)){
    frame.verticalOffset=mix(previous.y,current.y,alpha)-frame.centerY;
    frame.airBlend=previous.air && current.air?1:current.air?alpha:1-alpha;
  }
  frame.bodyY = mix(0,(frame.grounds[0]+frame.grounds[1]+frame.grounds[2]+frame.grounds[3])*.25-frame.centerY,1-frame.airBlend)
    + mix(previous.suspension,current.suspension,alpha);
  frame.bodyPitch = frame.pitch*(1-frame.airBlend) + mix(previous.pitch,current.pitch,alpha);
  frame.bodyRoll = frame.roll*(1-frame.airBlend) + mix(previous.roll,current.roll,alpha);
  return frame;
}

export function wheelHubHeight(surface, bodyHub, frame, radius = TIRE_RADIUS) {
  if(frame.offDeck)return bodyHub-.069;
  const planted = surface-frame.centerY-frame.altitude+radius;
  return Math.max(planted,mix(planted,bodyHub-.069,frame.airBlend));
}
