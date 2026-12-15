import {adjacent,connection,coords,isAttraction} from './park.js';

export function boardingPath(cells,id,net=connection(cells)){
 const around=adjacent(id).filter(i=>cells[i]==='path'||cells[i]==='gate');
 return around.find(i=>net.paths.has(i))??around[0];
}

export function walkRoute(cells,target,fromX,fromZ){
 if(!isAttraction(cells[target]))return [];
 const network=connection(cells),destination=boardingPath(cells,target,network);
 if(destination==null||!network.venues.has(target))return [];
 let start=null,best=Infinity;
 for(const path of network.paths){
  const [x,z]=coords(path),d=(x-fromX)**2+(z-fromZ)**2;
  if(d<best){best=d;start=path;}
 }
 const q=[start],prior=new Map([[start,null]]);
 for(let j=0;j<q.length;j++){
  const i=q[j];
  if(i===destination){
   const path=[i];
   while(prior.get(path[0])!=null)path.unshift(prior.get(path[0]));
   return path;
  }
  for(const a of adjacent(i))if(network.paths.has(a)&&!prior.has(a)){prior.set(a,i);q.push(a);}
 }
 return [];
}
