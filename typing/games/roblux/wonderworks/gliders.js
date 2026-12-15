// Three revolutions, with a gentle launch, descent and no jump at either end.
export const GLIDER_LAP=23;
export const GLIDER_LOAD=Math.PI*.5;
export function gliderPose(elapsed,reduced=false){
 const p=Math.max(0,Math.min(1,elapsed/GLIDER_LAP));
 const progress=p-Math.sin(2*Math.PI*p)/(2*Math.PI);
 const lift=(1-Math.cos(2*Math.PI*p))/2;
 return {angle:GLIDER_LOAD+6*Math.PI*progress,bank:(reduced?.125:.31)*lift,climb:(reduced?.08:.29)*lift};
}
