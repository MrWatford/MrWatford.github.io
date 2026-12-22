import { clamp, mix, openRoute, smooth } from './track.mjs';

// Integrate a smooth change in heading so the switchbacks have continuous curvature.
function heading(s,from,to) {
  const t=clamp((s-from)/(to-from),0,1);
  return (to-from)*t**3*(1-.5*t)+Math.max(0,s-to);
}

const x=s=>1.54*heading(s,198,340)-3.01*heading(s,403,563)+1.47*heading(s,625,782)
  +1.30*heading(s,1270,1428)-2.57*heading(s,1539,1683)+1.27*heading(s,1768,1929)
  -.51*heading(s,2165,2309)+.51*heading(s,2358,2480);
const y=s=>10+41*smooth((s-88)/702)+11*smooth((s-815)/364)+39*smooth((s-1210)/737)
  -13*smooth((s-1980)/322)+23*smooth((s-2440)/389)+.28*Math.sin(s*.022);

export const BORE_TUNNEL=Object.freeze([900,1143]);
export const GLACIER_VIADUCT=Object.freeze([1952,2120]);
export const ICE_ZONES=Object.freeze([
  Object.freeze({from:518,to:643}),
  Object.freeze({from:1644,to:1749}),
  Object.freeze({from:1985,to:2075}),
]);
export const ICE_FADE=12;
const ICE_STEPS=Array.from({length:17},(_,i)=>Object.freeze({
  grip:mix(1,.72,i/16),brake:mix(1,.68,i/16),slip:mix(1,1.31,i/16),ice:i>0,
}));

export function alpineSurface(s) {
  for(const {from,to} of ICE_ZONES) {
    if(s>from && s<to) {
      const strength=smooth(Math.min(s-from,to-s)/ICE_FADE);
      return ICE_STEPS[Math.round(strength*16)];
    }
  }
  return null;
}

export const ALPINE=openRoute({
  id:'alpine-summit',name:'Alpine Summit',title:['Alpine','Summit'],subtitle:'Mountain sprint',
  description:'Climb through Snowglass Hairpin, Bore Tunnel and Glacier Viaduct. Brake before marked ice.',
  reverseDescription:'Descend from Summit Reach over Glacier Viaduct and through Bore Tunnel. Brake before marked ice.',
  width:17.4,finish:2890,enclosure:BORE_TUNNEL,surfaceAt:alpineSurface,curvePace:480,
  sectors:[[0,'Larch Valley'],[385,'Snowglass Hairpin'],[895,'Bore Tunnel'],[1325,'Glacier Shelf'],[1925,'Glacier Viaduct'],[2227,'Summit Reach']],
  gates:[385,895,1325,1925,2227],grit:[],
  props:[['cone',194,7.48],['cone',202,7.55],['barrier',210,7.61],['cone',2582,-7.58],['cone',2594,-7.62]],
  reflectionSites:[{at:66,radius:237},{at:464,radius:260},{at:1024,radius:165},
    {at:1524,radius:328},{at:2075,radius:269},{at:2690,radius:286}],
},x,y);
