import {newPark,indexFor,edit,openDay,serviceVenue,expandEast,forecastVenue} from './park.js';
import {exportBackup} from './backup.js';

// Built with the same rules as a player, not by adjusting save counters.
export function harborShowcase(){
 const park=newPark();
 const at=(x,z)=>indexFor(x,z);
 const must=result=>{if(!result.ok)throw new Error(result.text);};
 const build=(x,z,kind)=>must(edit(park,at(x,z),kind));
 const venues=[[3,3],[2,4],[4,4],[5,4],[8,4]];
 function day(){
  for(const [x,z] of venues){
   const i=at(x,z),f=forecastVenue(park,i);
   if(f&&f.op.condition<66)must(serviceVenue(park,i));
  }
  must(openDay(park));
 }
 build(3,3,'wheel');build(2,4,'snack');build(4,4,'carousel');
 for(let i=0;i<4;i++)day();
 build(4,5,'path');build(5,5,'path');build(5,4,'beacon');
 for(let i=0;i<3;i++)day();
 must(expandEast(park));
 for(let x=6;x<=9;x++)build(x,5,'path');
 for(let i=0;i<4;i++)day();
 build(8,4,'glider');build(9,4,'overlook');build(7,6,'lantern');build(9,6,'planter');
 day(); return park;
}
export const showcaseCode=()=>exportBackup(harborShowcase());
