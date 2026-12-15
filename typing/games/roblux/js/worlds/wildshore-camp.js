import {el} from '../ui/ui.js';
import {wood,stones,sightings} from './wildshore-progress.js';

export function campPlan(e){
 return [
  {id:'shelter',name:'Trail shelter',done:e.camp,eligible:!e.camp&&e.wood===wood.length&&e.stones===stones.length,
   action:'Build shelter', forWhat:'A canvas roof and wooden platform. Opens fishing at the tidal dock.',
   requirements:[['Wood bundles',e.wood,wood.length],['Stones',e.stones,stones.length]], tokens:25},
  {id:'upgrade',name:'Ranger camp',done:e.upgraded,eligible:e.camp&&!e.upgraded&&e.fish&&e.sightings===sightings.length,
   action:'Upgrade camp',forWhat:'Add a field desk, new lanterns and a survey banner after exploring the coast.',
   requirements:[['Shelter built',Number(e.camp),1],['Fish recorded',Number(e.fish),1],['Wildlife notes',e.sightings,sightings.length]],tokens:30}
 ];
}
function planDrawing(isUpgrade){
 const svg='http://www.w3.org/2000/svg';
 const node=(name,attrs)=>{const n=document.createElementNS(svg,name);for(const [k,v] of Object.entries(attrs))n.setAttribute(k,String(v));return n;};
 const pic=node('svg',{viewBox:'0 0 250 104','aria-hidden':'true'});
 pic.append(node('rect',{width:250,height:104,rx:12,fill:isUpgrade?'#e3eee4':'#e5ebed'}));
 pic.append(node('path',{d:'M12 84H238 M39 84L106 24L172 84Z M106 24L166 17L224 78L172 84 M106 24V84 M166 17L129 78 M33 88H176L229 82',fill:'none',stroke:'#3c665e','stroke-width':2.4,'stroke-linejoin':'round','stroke-linecap':'round'}));
 if(isUpgrade)pic.append(node('path',{d:'M58 75V54H84V75 M71 49V40 M48 75H84 M178 80V50H209V80 M179 57H207 M157 65V36L178 45L157 51',fill:'none',stroke:'#a07032','stroke-width':3,'stroke-linejoin':'round','stroke-linecap':'round'}));
 return pic;
}
export function campPlanBody(e,onCommit,onClose){
 const cards=campPlan(e).map(p=>{
  const status=p.done?'Built':p.eligible?'Ready to build':'Not ready';
  const card=el('article',{class:'ws-plan'},planDrawing(p.id==='upgrade'),
   el('p',{class:'ws-plan-status','data-ready':String(p.eligible)},status+' · '+p.tokens+' Lux Tokens'),
   el('h3',{},p.name),el('p',{},p.forWhat),
   el('ul',{},...p.requirements.map(([label,current,total])=>el('li',{},
     el('b',{},current===total?'✓':'○'),el('span',{},label),el('strong',{},current+' / '+total)))));
  if(!p.done)card.append(el('button',{class:'btn '+(p.eligible?'primary':'ghost'),type:'button',disabled:!p.eligible,onclick:()=>onCommit(p.id)},p.action));
  return card;
 });
 return el('div',{class:'ws-camp'},el('p',{class:'ws-journal-kicker'},'WILDSHORE · BUILD PLANS'),
  el('p',{},'Use what you find on the trail. Both builds stay with this player profile.'),
  el('div',{class:'ws-plans'},...cards),
  el('div',{class:'row end'},el('button',{class:'btn ghost',type:'button',onclick:onClose},'Back to the trail')));
}
