import { center, FINISH, smooth } from './track.mjs';

export function bayRidgeHeight(x,z) {
  const distance=-z;
  const shoreDepth=distance-(1118+55*Math.cos(x*.0073)+25*Math.sin(x*.025));
  const rise=smooth(shoreDepth/223), inland=1-smooth((distance-1980)/170);
  const gap=1-.61*Math.exp(-(((x-95)/173)**2));
  const profile=50+18*Math.cos(x*.013+Math.sin(z*.009))+13*Math.sin(z*.014+x*.005)
    +12*Math.sin(x*.020-z*.011)+4*Math.cos(x*.12+z*.066)+3*Math.sin(x*.27-z*.21);
  // Keep the viaduct, both shores of its navigation channel and its runout above open water.
  const fromCourse=Math.abs(x-center(distance));
  const channelEdge=smooth((fromCourse-45)/128);
  const beyondRunout=smooth((distance-FINISH-118)/177);
  return -7.4+Math.max(3,profile)*rise*inland*gap*Math.max(channelEdge,beyondRunout);
}
