import {planTraffic} from './traffic.js';

// Only animate attendance earned by the current park. Empty/closed venues get no guest replay.
export function boardwalkVisitors(park,limit=14){
 const rows=park.report?.rows??[];
 const attendance=Object.fromEntries(rows.filter(r=>r.state==='open'&&r.guests>0&&park.cells[r.id]===r.type).map(r=>[r.id,r.guests]));
 const total=Object.values(attendance).reduce((a,b)=>a+b,0);
 return planTraffic(park.cells,Math.min(limit,total),attendance);
}
