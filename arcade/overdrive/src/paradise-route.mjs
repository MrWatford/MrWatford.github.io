import { clamp, openRoute } from './track.mjs';

const ease=(s,a,b)=>{
  const t=clamp((s-a)/(b-a),0,1);
  return t*t*t*(10+t*(-15+6*t));
};

// The long, straight channel crossing sits between a low shore road and two elevated headlands.
const x=s=>36*ease(s,85,395)-111*ease(s,428,708)+103*ease(s,1180,1485)
  -80*ease(s,1555,1815)+152*ease(s,1885,2255)-143*ease(s,2322,2674)+42*ease(s,2740,2995);
const y=s=>2.10+12.65*ease(s,438,762)+4.3*ease(s,932,1172)
  +10.2*ease(s,1224,1535)-3.7*ease(s,1620,1820)-19.9*ease(s,1840,2225)
  +5.9*ease(s,2350,2595)-2.9*ease(s,2745,3040)+.22*Math.sin(s/78);

export const PARADISE_SPAN=Object.freeze([704,1172]);
export const PARADISE_SHOALS=Object.freeze([641,1255]);
export const PARADISE=openRoute({
  id:'paradise-coast',name:'Paradise Coast',title:['Paradise','Coast'],subtitle:'Island sprint',
  description:'Hug Coral Beach, run flat out over Tern Span, and follow the waterfall cliffs to Leeward Point.',
  reverseDescription:'Leave Leeward Point through the resorts and waterfall cliffs. Cross Tern Span for the run to Coral Beach.',
  width:17,finish:3260,
  sectors:[[0,'Coral Beach'],[442,'Tern Causeway'],[1200,'Cascade Bluffs'],[1995,'Palm Terrace'],[2648,'Leeward Point']],
  gates:[442,1200,1995,2648],
  props:[['cone',396,7.55],['cone',414,7.5],['barrier',425,7.45],
    ['cone',2284,-7.52],['barrier',2297,-7.59],['cone',2306,-7.53]],
  grit:[{from:45,to:226,min:-8.5,max:-7.09},{from:355,to:438,min:7.08,max:8.5},
    {from:2030,to:2368,min:-8.5,max:-7.04},{from:2952,to:3104,min:-8.5,max:-7.15}],
  reflectionSites:[{at:58,radius:176},{at:378,radius:242},{at:864,radius:398},
    {at:1524,radius:366},{at:2244,radius:294},{at:2982,radius:415}],
},x,y);
