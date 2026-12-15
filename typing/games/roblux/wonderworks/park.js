export const W=8,H=7,GATE=6*W+3,BASE_SIZE=W*H,EAST_COLUMNS=2,EAST_SIZE=EAST_COLUMNS*H,EAST_PRICE=280;
export const postcardGoals=Object.freeze([
 {id:'first',mark:'✦',name:'First Day',hint:'Open the park and welcome your first guests.'},
 {id:'mix',mark:'✺',name:'Something for Everyone',hint:'Run three different kinds of attractions on the same day.'},
 {id:'busy',mark:'✧',name:'Busy Boardwalk',hint:'Welcome 50 guests in a single day.'},
 {id:'east',mark:'❖',name:'East Terrace',hint:'Open the new waterfront district.'},
 {id:'voyage',mark:'✶',name:'Across the Boardwalk',hint:'Welcome at least one guest to an attraction in East Terrace.'}
].map(Object.freeze));
export function syncPostcards(park,previous=park.stamps){
 const valid=new Set(postcardGoals.map(g=>g.id));
 const won=new Set(Array.isArray(previous)?previous.filter(s=>valid.has(s)):[]);
 const ran=(park.report?.rows??[]).filter(r=>r.state==='open'&&r.guests>0);
 if(park.day>0&&park.guests>0)won.add('first');
 if(new Set(ran.map(r=>r.type)).size>=3)won.add('mix');
 if(park.day>0&&park.guests>=50)won.add('busy');
 if(park.east)won.add('east');
 if(park.east&&ran.some(r=>r.id>=BASE_SIZE))won.add('voyage');
 return park.stamps=postcardGoals.map(g=>g.id).filter(id=>won.has(id));
}
export const catalog={
 path:{name:'Boardwalk',cost:15,icon:'▦',detail:'Connects the gate to rides.'},
 wheel:{name:'Sunwheel',cost:240,icon:'✺',detail:'A tall Ferris wheel.',price:4,upkeep:14,guests:16,wear:13,service:10},
 carousel:{name:'Cloud Carousel',cost:165,icon:'✧',detail:'A family carousel.',price:4,upkeep:9,guests:11,wear:9,service:8},
 snack:{name:'Citrus Stand',cost:95,icon:'◒',detail:'A lemonade and snack kiosk.',price:5,upkeep:4,guests:5,wear:5,service:4},
 glider:{name:'Tide Gliders',cost:295,icon:'✦',detail:'An ocean breeze thrill ride.',price:5,upkeep:20,guests:19,wear:16,service:13},
 beacon:{name:'Beacon Lookout',cost:185,icon:'◈',detail:'A lighthouse viewing deck.',price:3,upkeep:10,guests:12,wear:7,service:8},
 planter:{name:'Bloom Garden',cost:25,icon:'✿',detail:'Coral flowers and low hedges.',scenery:true},
 lantern:{name:'Harbor Lanterns',cost:35,icon:'✦',detail:'Twin brass lanterns on a stone base.',scenery:true},
 overlook:{name:'Bay Overlook',cost:45,icon:'◇',detail:'A lookout deck with benches.',scenery:true},
};
export const isDecoration=k=>Object.hasOwn(catalog,k)&&catalog[k].scenery===true;
export const isAttraction=k=>Object.hasOwn(catalog,k)&&k!=='path'&&!isDecoration(k);
export const valid=i=>Number.isInteger(i)&&i>=0&&i<BASE_SIZE+EAST_SIZE;
export const coords=i=>i<BASE_SIZE?[i%W,Math.floor(i/W)]:[W+(i-BASE_SIZE)%EAST_COLUMNS,Math.floor((i-BASE_SIZE)/EAST_COLUMNS)];
export function indexFor(x,z){
 if(!Number.isInteger(x)||!Number.isInteger(z)||x<0||x>=W+EAST_COLUMNS||z<0||z>=H)return -1;
 return x<W?z*W+x:BASE_SIZE+z*EAST_COLUMNS+x-W;
}
export const adjacent=i=>{
 if(!valid(i))return [];
 const [x,z]=coords(i);
 return [indexFor(x-1,z),indexFor(x+1,z),indexFor(x,z-1),indexFor(x,z+1)].filter(valid);
};
export function newPark(){const cells=Array(BASE_SIZE).fill(null);cells[GATE]='gate';cells[GATE-W]='path';cells[GATE-2*W]='path';return {cells,coins:620,day:0,guests:0,ops:{},east:false,stamps:[]};}
export function expandEast(park){
 if(park.east)return {ok:false,text:'East Terrace is already included in your park.'};
 if(park.coins<EAST_PRICE)return {ok:false,text:`Save ${EAST_PRICE-park.coins} more park coins to open East Terrace.`};
 park.coins-=EAST_PRICE;
 park.cells.push(...Array(EAST_SIZE).fill(null));park.east=true;syncPostcards(park);
 return {ok:true,text:'East Terrace is open! Connect the 14 new plots to the entrance with a boardwalk.'};
}
export function restore(s){
 if(!s||!Array.isArray(s.cells)||![BASE_SIZE,BASE_SIZE+EAST_SIZE].includes(s.cells.length))return newPark();
 const out=newPark();
 out.east=s.east===true&&s.cells.length===BASE_SIZE+EAST_SIZE;
 out.cells=s.cells.slice(0,out.east?BASE_SIZE+EAST_SIZE:BASE_SIZE).map((k,i)=>i===GATE?'gate':Object.hasOwn(catalog,k)?k:null);
 for(const key of ['coins','day','guests'])if(Number.isSafeInteger(s[key])&&s[key]>=0&&s[key]<1e8)out[key]=s[key];
 const report=restoreReport(s.report,out.day,out.guests,out.cells.length);if(report)out.report=report;
 for(let i=0;i<out.cells.length;i++){const op=operation({cells:out.cells,ops:s.ops},i);if(op)out.ops[i]=op;}
 syncPostcards(out,s.stamps);
 return out;
}
export function connection(cells){
 const paths=new Set([GATE]),todo=[GATE];
 while(todo.length) for(const j of adjacent(todo.pop())) if(cells[j]==='path'&&!paths.has(j)){paths.add(j);todo.push(j);}
 const venues=new Set();for(const i of paths)for(const j of adjacent(i))if(isAttraction(cells[j]))venues.add(j);
 return {paths,venues};
}
export const SERVICE_LIMIT=35,WARN_LIMIT=65;
export function operation(p,i){
 if(!valid(i)||!isAttraction(p.cells[i]))return null;
 const d=catalog[p.cells[i]],o=p.ops?.[i];
 return {price:Number.isInteger(o?.price)&&o.price>=1&&o.price<=9?o.price:d.price,
  condition:Number.isInteger(o?.condition)&&o.condition>=0&&o.condition<=100?o.condition:100};
}
export function adjustPrice(p,i,price){
 const op=operation(p,i);
 if(!op||!Number.isInteger(price)||price<1||price>9)return {ok:false,text:'Choose a whole ticket price from 1 to 9 coins.'};
 (p.ops??={})[i]={...op,price};return {ok:true,text:`${catalog[p.cells[i]].name} now costs ${price} ${price===1?'coin':'coins'} per guest.`};
}
export function serviceCost(p,i){
 const o=operation(p,i);return o&&o.condition<100?catalog[p.cells[i]].service+Math.ceil((100-o.condition)/5):0;
}
export function serviceVenue(p,i){
 const o=operation(p,i),cost=serviceCost(p,i);
 if(!cost)return {ok:false,text:'This attraction does not need service.'};
 if(p.coins<cost)return {ok:false,text:`Service costs ${cost} coins. You do not have enough yet.`};
 p.coins-=cost;(p.ops??={})[i]={...o,condition:100};
 return {ok:true,text:`${catalog[p.cells[i]].name} serviced for ${cost} coins. Condition is back to 100%.`};
}
export function forecastVenue(p,i,connected=connection(p.cells).venues){
 const op=operation(p,i);if(!op)return null;
 const d=catalog[p.cells[i]],open=connected.has(i)&&op.condition>=SERVICE_LIMIT, delta=op.price-d.price;
 const demand=delta>=0?Math.max(.16,1-.17*delta):1+Math.min(.38,-.12*delta);
 const reliability=op.condition<WARN_LIMIT?.72+(op.condition-SERVICE_LIMIT)*.008:1;
 const guests=open?Math.max(1,Math.round(d.guests*demand*reliability)):0;
 return {op,guests,open,connected:connected.has(i),gross:guests*op.price,upkeep:open?d.upkeep:0};
}
export function edit(park,i,type){
 if(!valid(i)||i===GATE)return {ok:false,text:'The entrance stays here.'};
 if(i>=park.cells.length)return {ok:false,text:'Open East Terrace first to build here.'};
 const was=park.cells[i];
 if(type==='remove'){
  if(!was)return {ok:false,text:'This plot is already empty.'};
  const refund=Math.floor(catalog[was].cost*.6);
  park.cells[i]=null;delete (park.ops??={})[i];park.coins+=refund;
  return {ok:true,text:catalog[was].name+' removed. Refunded '+refund+' coins.'};
 }
 if(was)return {ok:false,text:'Pick an empty plot or use Remove first.'};
 if(!Object.hasOwn(catalog,type))return {ok:false,text:'Choose something to build first.'};
 if(catalog[type].cost>park.coins)return {ok:false,text:'Not enough park coins for '+catalog[type].name+'.'};
 park.coins-=catalog[type].cost;park.cells[i]=type;
 if(isAttraction(type))(park.ops??={})[i]={price:catalog[type].price,condition:100};
 const online=connection(park.cells);
 return {ok:true,text:catalog[type].name+' built. '+(isAttraction(type)&&!online.venues.has(i)?'Connect it to the gate with a boardwalk.':'')};
}
const reportInteger=(x,min,max)=>Number.isInteger(x)&&x>=min&&x<=max;
function restoreReport(raw,day,total,length){
 if(!raw||raw.day!==day||day<1||!Array.isArray(raw.rows)||raw.rows.length>length)return null;
 const seen=new Set(),rows=[];
 for(const r of raw.rows){
  if(!r||!valid(r.id)||r.id>=length||seen.has(r.id)||!isAttraction(r.type))return null;
  const {id,type,guests,price,condition,state}=r,d=catalog[type];
  if(!reportInteger(guests,0,40)||!reportInteger(price,1,9)||!reportInteger(condition,0,100)
    ||!['open','disconnected','service'].includes(state)||(state==='open')!==(guests>0))return null;
  seen.add(id);rows.push({id,type,guests,price,condition,state,gross:guests*price,upkeep:guests?d.upkeep:0});
 }
 if(rows.reduce((n,r)=>n+r.guests,0)!==total)return null;
 return {day,rows};
}
export function nextDayTip(park){
 const {venues}=connection(park.cells);
 const ops=park.cells.flatMap((type,id)=>{const op=operation(park,id);return op?[{id,type,op}]:[];});
 const title=r=>catalog[r.type].name+' at '+plotLabel(r.id);
 const closed=ops.find(r=>venues.has(r.id)&&r.op.condition<SERVICE_LIMIT);
 if(closed)return 'Service '+title(closed)+' before it can reopen.';
 const disconnected=ops.find(r=>!venues.has(r.id));
 if(disconnected)return 'Connect '+title(disconnected)+' to the entrance with a boardwalk.';
 const worn=ops.find(r=>r.op.condition<WARN_LIMIT);
 if(worn)return 'Check the condition of '+title(worn)+' before the next day.';
 return '';
}
export function plotLabel(id){const [x,y]=coords(id);return String.fromCharCode(65+x)+(y+1);}
export function openDay(park){
 const {venues}=connection(park.cells);
 if(!venues.size)return {ok:false,text:'Connect at least one ride or stand to the entrance before opening.'};
 let gross=0,upkeep=0,guests=0;
 const attendance={},serviceClosures=[],rows=[];
 for(let id=0;id<park.cells.length;id++){
  const f=forecastVenue(park,id,venues);if(!f)continue;
  const type=park.cells[id],d=catalog[type],condition=f.open?Math.max(0,f.op.condition-d.wear):f.op.condition;
  rows.push({id,type,guests:f.guests,price:f.op.price,condition,state:f.open?'open':f.connected?'service':'disconnected',gross:f.gross,upkeep:f.upkeep});
  if(!f.open)continue;
  attendance[id]=f.guests;guests+=f.guests;gross+=f.gross;upkeep+=f.upkeep;
  (park.ops??={})[id]={...f.op,condition};
  if(condition<SERVICE_LIMIT)serviceClosures.push(d.name);
 }
 if(!guests)return {ok:false,text:'Your connected attractions need service before they can open.'};
 park.day++;const net=gross-upkeep;park.coins+=net;park.guests=guests;park.report={day:park.day,rows};syncPostcards(park);
 const text=`Day ${park.day}: ${guests} guests · ${net>=0?'+':'−'}${Math.abs(net)} coins after upkeep.`;
 return {ok:true,day:park.day,gross,upkeep,guests,profit:net,attendance,serviceClosures,text:text+(serviceClosures.length?' Check service before the next opening.':'')};
}
