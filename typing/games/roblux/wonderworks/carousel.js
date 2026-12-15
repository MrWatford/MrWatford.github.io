export const CAROUSEL_LAP=19;
export const CAROUSEL_LOAD=Math.PI/5;
export function carouselPose(elapsed){
 const p=Math.max(0,Math.min(1,elapsed/CAROUSEL_LAP));
 const travel=p-Math.sin(2*Math.PI*p)/(2*Math.PI);
 return {angle:CAROUSEL_LOAD+4*Math.PI*travel,bob:.072*(1-Math.cos(8*Math.PI*travel))};
}
