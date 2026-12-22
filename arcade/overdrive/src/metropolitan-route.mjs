import { center, course as dockCourse, METROPOLITAN, metropolitanGrade, openRoute, reverseRoute, smooth } from './track.mjs';
import { PROP_LAYOUT } from './props.mjs';
import { GRIT_ZONES } from './tire-slip.mjs';

export const CITY_JOIN=1385;
export const MARKET_TUNNEL=[1849,2170];
const finish=3100;
const rise=(s,a,b)=>smooth((s-a)/(b-a));
const cityCenter=s=>center(s)+63*rise(s,1400,1650)-109*rise(s,1670,1948)
  +30*rise(s,1980,2170)+120*rise(s,2200,2449)-162*rise(s,2475,2740)+65*rise(s,2775,3030);
const cityGrade=s=>metropolitanGrade(s)-6.3*rise(s,1580,1925)+10.4*rise(s,2119,2420)
  +4.5*rise(s,2495,2690)-2.1*rise(s,2750,3030);
const forwardHeight=s=>s<CITY_JOIN?dockCourse(s).y:cityGrade(s);
// Vehicles approaching the crest from North Span get a broad apron instead of a jump lip.
const reverseHeight=s=>cityGrade(s)+1.42*rise(s,375,416)*(1-rise(s,416,456));

const sectors=[[0,'Freight District'],[492,'North Approach'],[1170,'Waterfront Exchange'],[1760,'Market Tunnel'],
  [2210,'Civic Spine'],[2720,'Central Terminal']];
const gates=sectors.slice(1).map(([s])=>s);
const reflections=[{at:64,radius:76},{at:188,radius:96},{at:909,radius:345},{at:1498,radius:326},
  {at:2015,radius:206},{at:2515,radius:470}];
const grit=[...GRIT_ZONES,{from:1562,to:1614,min:6.30,max:8.6},{from:2426,to:2478,min:-8.6,max:-6.4}];
const props=[...PROP_LAYOUT,['cone',1566,7.45],['barrier',1584,7.48],['cone',1602,7.64],
  ['cone',2430,-7.4],['barrier',2450,-7.62],['cone',2464,-7.62]];
const definition={...METROPOLITAN,finish,sectors,gates,reflectionSites:reflections,grit,props,enclosure:MARKET_TUNNEL};

export const METRO_FORWARD=openRoute({...definition,direction:'forward',subtitle:'City sprint',
  description:'Cross North Span, dive beneath Market Square, and race the downtown viaduct to Central Terminal.'},
cityCenter,forwardHeight);

// The reverse apron defines both the collision surface and the visible road. The race coordinate
// still increases from the grid, even as world Z increases and road-left reverses.
export const METRO_REVERSE_DECK=openRoute({...definition,ramp:null},cityCenter,reverseHeight);
export const METRO_REVERSE=reverseRoute({...METRO_REVERSE_DECK,subtitle:'City sprint'},
  'Start at Central Terminal, thread the market tunnel, and descend into the freight district.');
