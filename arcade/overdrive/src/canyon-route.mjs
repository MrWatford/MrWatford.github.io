import { clamp, openRoute } from './track.mjs';

function ease(value) {
  const t=clamp(value,0,1);
  return t*t*t*(t*(t*6-15)+10);
}
const rise=(s,from,to)=>ease((s-from)/(to-from));

// The opening basin climbs into two linked bends, then crosses an eroded wash and follows the rim.
const center=s=>-73*rise(s,95,384)+147*rise(s,399,733)-99*rise(s,747,976)
  +126*rise(s,1070,1390)-196*rise(s,1425,1796)+86*rise(s,1870,2100);
const elevation=s=>1.2+14*rise(s,75,420)+18*rise(s,436,778)-11*rise(s,802,1100)
  +6.5*rise(s,1100,1410)+17*rise(s,1430,1770)-5*rise(s,1850,2100)+.38*Math.sin(s/63);

export const CANYON = openRoute({
  id:'canyon-run', name:'Canyon Run', title:['Canyon','Run'], subtitle:'Red rock sprint',
  description:'Climb the sandstone cut, cross Dry Wash, and chase the rim road to the finish.',
  reverseDescription:'Descend from Mesa Rim, cross Dry Wash and wind through Sandstone Cut to Red Basin.',
  width:16, finish:2180,
  sectors:[[0,'Red Basin'],[375,'Sandstone Cut'],[916,'Dry Wash'],[1380,'Mesa Rim']],
  gates:[375,916,1380],
  props:[
    ['cone',455,6.9],['cone',461,7.15],['barrier',471,7.05],['cone',480,7.16],
    ['cone',1514,-7.15],['cone',1522,-6.9],['barrier',1536,-7.04],['cone',1546,-7.14],
  ],
  grit:[
    {from:105,to:295,min:6.6,max:8},
    {from:415,to:522,min:6.57,max:8},
    {from:1290,to:1460,min:6.7,max:8},
    {from:1500,to:1596,min:-8,max:-6.6},
    {from:1890,to:2050,min:-8,max:-6.7},
  ],
  reflectionSites:[{at:93,radius:145},{at:590,radius:340},{at:1062,radius:180},{at:1630,radius:475}],
},center,elevation);
