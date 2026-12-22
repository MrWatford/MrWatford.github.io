import { clamp, openRoute } from './track.mjs';

const ease=(s,a,b)=>{
  const t=clamp((s-a)/(b-a),0,1);
  return t*t*t*(10+t*(-15+6*t));
};

const x=s=>-59*ease(s,95,308)+90*ease(s,372,566)-98*ease(s,612,811)
  +128*ease(s,877,1110)-68*ease(s,1224,1454)+101*ease(s,1530,1777)-156*ease(s,1898,2180)
  +68*ease(s,2283,2515);
const y=s=>5.6+7.1*ease(s,48,322)-3.9*ease(s,470,816)+5.8*ease(s,852,1120)
  -13.5*ease(s,1140,1470)+11.8*ease(s,1570,1870)-3.7*ease(s,2015,2430)+.18*Math.sin(s/64);

export const TOKYO_TUNNEL=Object.freeze([1356,1571]);
export const TOKYO= openRoute({
  id:'tokyo-after-dark',name:'Tokyo After Dark',title:['Tokyo','After Dark'],
  subtitle:'Night sprint',description:'Race above the canal, brake through the elevated S-bends, and take the lit underpass to East Gate.',
  width:16.6,finish:2590,enclosure:TOKYO_TUNNEL,
  sectors:[[0,'Neon Quay'],[340,'Kosen Viaduct'],[844,'Canal Crossing'],[1304,'Midori Underpass'],
    [1608,'East Exchange'],[2212,'East Gate']],
  gates:[340,844,1304,1608,2212],
  surface:Object.freeze({grip:.91,slip:1.13,brake:.91,spray:true}),
  reverseDescription:'Leave East Gate, enter Midori Underpass and race the lit viaduct back to Neon Quay.',
  props:[['cone',392,7.03],['barrier',407,7.40],['cone',424,7.23],
    ['cone',1783,-7.4],['barrier',1796,-7.38],['cone',1809,-7.45]],
  grit:[],
  reflectionSites:[{at:91,radius:173},{at:474,radius:248},{at:1000,radius:343},
    {at:1455,radius:155},{at:1744,radius:212},{at:2241,radius:430}],
},x,y);
