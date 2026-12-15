import {BASE_SIZE,EAST_SIZE,GATE,catalog,isAttraction,postcardGoals,restore} from './park.js';
const FORMAT='wonderworks-park',VERSION=1,MAX_LENGTH=24000;
const whole=(n,max)=>Number.isSafeInteger(n)&&n>=0&&n<=max;
const object=o=>!!o&&typeof o==='object'&&!Array.isArray(o);
export function exportBackup(p){
 return JSON.stringify({format:FORMAT,version:VERSION,park:restore(p)});
}
export function importBackup(text){
 const fail=(error='This code is incomplete or damaged. Your current park has not changed.')=>({ok:false,error});
 if(typeof text!=='string'||text.length>MAX_LENGTH)return fail('That backup is too large or unreadable.');
 let code;try{code=JSON.parse(text.trim());}catch{return fail();}
 if(!object(code)||code.format!==FORMAT)return fail('Paste a Wonderworks Park backup code, not a Roblux explorer save.');
 if(code.version!==VERSION)return fail('This Wonderworks backup is from a different version.');
 const p=code.park;
 if(!object(p)||typeof p.east!=='boolean'||!Array.isArray(p.cells)
   ||p.cells.length!==BASE_SIZE+(p.east?EAST_SIZE:0)||p.cells[GATE]!=='gate'
   ||p.cells.some((k,i)=>i!==GATE&&k!==null&&(typeof k!=='string'||!Object.hasOwn(catalog,k)))
   ||!['coins','day','guests'].every(k=>whole(p[k],99_999_999))
   ||!object(p.ops)||!Array.isArray(p.stamps)||new Set(p.stamps).size!==p.stamps.length
   ||p.stamps.some(id=>!postcardGoals.some(g=>g.id===id)))return fail();
 for(const [id,op] of Object.entries(p.ops)){
  const i=Number(id);
  if(String(i)!==id||!whole(i,p.cells.length-1)||!isAttraction(p.cells[i])||!object(op)
     ||!whole(op.price,9)||op.price<1||!whole(op.condition,100))return fail();
 }
 const clean=restore(p);
 if((Object.hasOwn(p,'report')&&!clean.report)
   ||clean.stamps.length!==p.stamps.length)return fail();
 return {ok:true,park:clean};
}
