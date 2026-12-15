export const visitorGoals=Object.freeze([
 Object.freeze({id:'wheel',name:'Sunwheel',detail:'Finish a full turn above the bay.',symbol:'✺'}),
 Object.freeze({id:'carousel',name:'Cloud Carousel',detail:'Finish a ride under the striped canopy.',symbol:'✧'}),
 Object.freeze({id:'glider',name:'Tide Gliders',detail:'Finish the flight over East Terrace.',symbol:'✦'}),
 Object.freeze({id:'lookout',name:'Harbor Lookout',detail:'Find the lookout sign to the right of the park entrance.',symbol:'◇'})
]);
export function cleanVisitStamps(raw){return visitorGoals.filter(g=>Array.isArray(raw)&&raw.includes(g.id)).map(g=>g.id);}
export function addVisitStamp(profile,id){
 if(!profile?.progress||!visitorGoals.some(g=>g.id===id))return {added:false};
 const stamps=cleanVisitStamps(profile.progress.wonderworks?.stamps);
 if(stamps.includes(id))return {added:false};
 profile.progress.wonderworks={stamps:cleanVisitStamps([...stamps,id])};
 return {added:true,complete:profile.progress.wonderworks.stamps.length===visitorGoals.length};
}
