// How hard each axle's tires are slipping, from the simulation alone, so smoke and dust follow
// what the car is really doing: sliding sideways, spinning the rear tires on a hard launch, or locking
// the fronts under heavy braking. Nothing here changes the driving.
import { clamp } from './track.mjs';
import { ASSIST_LEVELS } from './driving.mjs';

// Roadworks shoulders are covered in construction grit, so tires there throw dust instead of smoke.
export const GRIT_ZONES = Object.freeze([
  Object.freeze({from:106,to:182,min:-8.6,max:-5.9}),
  Object.freeze({from:244,to:351,min:5.9,max:8.6}),
]);
export const surfaceAt = (s, u, zones=GRIT_ZONES) => zones.some(z=>s>=z.from && s<=z.to && u>=z.min && u<=z.max) ? 'grit' : 'asphalt';

// Each part is 0 to 1.
export function tireSlip(car) {
  if(car.air || car.finished!==null && car.v<1) return {front:0,rear:0,slide:0,spin:0,lock:0};
  // The traction assist level (Off to High) as 0 to 1.
  const speed=Math.abs(car.v), traction=Math.max(0,ASSIST_LEVELS.indexOf(car.airAssist))/3;
  // Sideways sliding: how far the car's sideways speed strays from where its nose points.
  const stray=Math.abs(car.side-car.v*Math.sin(car.yaw));
  const slide=clamp(Math.max(car.drift*1.15,(stray-1.2)/5.5),0,1)*clamp(speed/9,0,1);
  // Wheelspin: full throttle from low speed, in the low gears; the traction assist tames it.
  const gearing=car.gear==='R'||car.gear===1?1:car.gear===2?.55:.2;
  const spin=clamp((car.throttle??0)*clamp(1-speed/17,0,1)*gearing*(1-.72*traction)*1.3,0,1)*(speed>.4||car.throttle>.9?1:0);
  // Locked fronts: a hard stop from speed. The assist acts like anti-lock brakes.
  const lock=clamp((car.brake-.75)*4,0,1)*clamp((speed-10)/22,0,1)*(1-.8*traction)*.75;
  // A launch is a short burst, so wheelspin counts for less smoke than a full slide.
  return {front:clamp(lock+slide*.35,0,1),rear:clamp(Math.max(slide,spin*.7),0,1),slide,spin,lock};
}
