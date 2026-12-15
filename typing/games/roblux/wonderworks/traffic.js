import {GATE,adjacent,coords,connection,catalog} from './park.js';
export function routeTable(cells){
 const parent=new Map([[GATE,null]]),q=[GATE];
 for(let j=0;j<q.length;j++)for(const n of adjacent(q[j]))if(cells[n]==='path'&&!parent.has(n)){parent.set(n,q[j]);q.push(n);}
 const out=new Map();
 for(const id of connection(cells).venues){const f=q.find(n=>adjacent(id).includes(n));if(f===undefined)continue;
  const path=[];for(let n=f;n!==null;n=parent.get(n))path.unshift(n);out.set(id,path);}
 return out;
}
const boarding={wheel:[3.5,3,6.5],carousel:[3,4,6.5],snack:[1.2,1,2.6],glider:[4.4,4,7.2],beacon:[2.8,4,9]};
export function planTraffic(cells,count,attendance=null){
 const routes=routeTable(cells),ids=[...routes.keys()].filter(i=>!attendance||attendance[i]>0),out=[];
 const stats=new Map(ids.map(i=>[i,{remaining:attendance?.[i]??catalog[cells[i]].guests,board:[],epoch:null}]));
 let spawn=0,idx=0;
 for(let j=0;j<Math.min(36,count);j++){
  let id=null;for(let n=0;n<ids.length;n++){const i=ids[idx++%ids.length];if(stats.get(i).remaining>0){id=i;break;}}
  if(id===null)break;
  const d=stats.get(id),path=routes.get(id),type=cells[id], [cycle,capacity,visit]=boarding[type];
  const duration=path.length*1.22+.38,k=d.board.length;
  if(k>=6)spawn=Math.max(spawn,d.board[k-6]-duration+.02);
  const arrive=spawn+duration; d.epoch??=arrive+2.05;
  const floor=Math.max(arrive+.48,(d.board[k-capacity]??-Infinity)+cycle);
  const board=d.epoch+Math.max(0,Math.ceil((floor-d.epoch-1e-7)/cycle))*cycle;
  d.board.push(board);d.remaining--;
  const [fx,fz]=coords(path.at(-1)),[vx,vz]=coords(id),[gx,gz]=coords(GATE), dx=vx-fx,dz=vz-fz;
  const front=[fx+dx*.27,fz+dz*.27],points=[[gx,gz+.68],...path.map(coords),front];
  const depart=board+visit;
  out.push({venue:id,path,start:spawn,arrive,board,depart,end:depart+duration,duration,front,dx,dz,points});
  spawn+=.66;
 }
 return out;
}
function walk(points,time,duration){
 const v=Math.max(0,Math.min(1,time/duration))*(points.length-1),i=Math.min(points.length-2,Math.floor(v)),f=v-i;
 const [ax,az]=points[i],[bx,bz]=points[i+1],dx=bx-ax,dz=bz-az,len=Math.hypot(dx,dz)||1,lane=.09*Math.min(1,f*5,(1-f)*5);
 return {phase:'walking',x:ax+dx*f+dz/len*lane,z:az+dz*f-dx/len*lane,yaw:Math.atan2(dx,dz)};
}
export function trafficFrame(people,t){
 const queues=new Map(),stats={walking:0,queued:0,visiting:0,done:0};
 const guests=people.map(g=>{
  if(t<g.start)return {phase:'unarrived'};
  if(t>=g.end){stats.done++;return {phase:'done'};}
  if(t<g.arrive){stats.walking++;return walk(g.points,t-g.start,g.duration);}
  if(t<g.board){stats.queued++;const k=queues.get(g.venue)||0;queues.set(g.venue,k+1);const depth=(k%3)*.17,side=k<3?-.14:.12;
   return {phase:'queued',x:g.front[0]-g.dx*depth+g.dz*side,z:g.front[1]-g.dz*depth-g.dx*side,yaw:Math.atan2(g.dx,g.dz)};}
  if(t<g.depart){stats.visiting++;return {phase:'visiting'};}
  stats.walking++;return walk(g.points.slice().reverse(),t-g.depart,g.duration);
 });
 return {stats,guests};
}
