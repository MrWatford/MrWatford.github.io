// Small first expedition; persistent milestones use Roblux's existing save event ledger.
export const wood=['west-grove','driftwood','pine-rise','trail-bend'];
export const stones=['split-rock','pebble-bank','lookout'];
export const sightings=['shorebird','hare'];
const key=id=>'wildshore:'+id;
export function expedition(state){
 const has=id=>state.has(key(id)), put=(id,reward={})=>!!state.grant(key(id),reward,'Wildshore expedition');
 return {
  get wood(){return wood.filter(x=>has('wood:'+x)).length;},
  get stones(){return stones.filter(x=>has('stone:'+x)).length;},
  get sightings(){return sightings.filter(x=>has('seen:'+x)).length;},
  get camp(){return has('camp');}, get fish(){return has('fish');}, get upgraded(){return has('upgrade');},
  taken:(type,id)=>has(type+':'+id),
  gather(type,id){return (type==='wood'?wood:type==='stone'?stones:[]).includes(id)&&put(type+':'+id);},
  observe(id){return sightings.includes(id)&&put('seen:'+id);},
  build(){return this.wood===wood.length&&this.stones===stones.length&&put('camp',{tokens:25,xp:35});},
  catchFish(){return this.camp&&put('fish',{tokens:5,xp:10});},
  upgrade(){return this.camp&&this.fish&&this.sightings===sightings.length&&put('upgrade',{tokens:30,xp:40});},
 };
}
