import {connection,isAttraction} from './park.js';

const labels={linkedPath:'Route to entrance',linkedRide:'Connected to entrance',gapPath:'Not linked to entrance',gapRide:'Needs a boardwalk to the entrance'};
export function routeStatus(cells,network=connection(cells)){
 const codes=cells.map((kind,i)=>kind==='path'||kind==='gate'
  ?network.paths.has(i)?'linkedPath':'gapPath'
  :isAttraction(kind)?network.venues.has(i)?'linkedRide':'gapRide':null);
 return {codes,gaps:codes.filter(code=>code==='gapRide').length};
}
export const routeLabel=code=>labels[code]||'';
