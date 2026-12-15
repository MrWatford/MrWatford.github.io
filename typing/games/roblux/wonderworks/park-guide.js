import {BASE_SIZE,catalog,connection,coords,forecastVenue,isAttraction} from './park.js';
export const playerRides=Object.freeze(['wheel','carousel','glider']);
export const venueStatus=f=>!f.connected?'Needs a boardwalk':f.open?'Open':'Closed for maintenance';

export function parkGuide(park){
 const network=connection(park.cells);
 return park.cells.flatMap((type,i)=>{
  if(!isAttraction(type))return [];
  const [x,z]=coords(i), status=venueStatus(forecastVenue(park,i,network.venues));
  return [{id:i,name:catalog[type].name,meantToRide:playerRides.includes(type),status,section:i<BASE_SIZE?'Sunset Boardwalk':'East Terrace',plot:String.fromCharCode(65+x)+(z+1)}];
 }).sort((a,b)=>Number(b.meantToRide)-Number(a.meantToRide)||a.id-b.id);
}
