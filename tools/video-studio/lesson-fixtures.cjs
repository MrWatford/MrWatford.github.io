const E=require('../../js/academy/video/engine'),L=require('../../js/academy/video/lessons'),P=require('../../js/academy/video/presets'),Plan=require('../../js/academy/video/planner');
const cat=require('../../images/academy/video-stock/catalog.json').assets,extra=require('../../images/academy/video-stock/lesson-extras/manifest.json'),A=L.A,all=[...cat,extra];
function solution(id){
 const before=L.createStarter(id,cat,[extra]),e=new E.Engine(before),events={},s={events};const get=id=>all.find(x=>x.id===id),add=a=>{if(!e.project.assets.some(x=>x.id===a.id))e.addAsset(a);return a.id;},main=()=>e.project.tracks.find(t=>t.name==="Main video"),v=()=>main().clips.slice().sort((a,b)=>a.start-b.start),overlay=()=>e.project.tracks.find(t=>t.name==="Titles & overlays"),music=()=>e.project.tracks.find(t=>t.name==="Music"),aux=()=>e.project.tracks.find(t=>t.kind==="audio"&&t.name!=="Music"),insert=(track,a,start,duration,changes={})=>{const aid=typeof a==="string"?add(get(a)):add(a),cid=e.insert(track.id,aid,start,duration);e.updateClip(cid,changes);return cid;},text=(start,duration,style,words,sub)=>{let c=e.insert(overlay().id,null,start,duration);const p=P.titles.find(x=>x.id==="title-"+style);e.updateClip(c,{text:words,props:{...p.props,subtitle:sub}});return c;},timelineEnd=()=>Math.max(0,...v().map(c=>c.start+c.duration));
 const move=(c,t,start)=>{e.move(c.id,t.id,start);events.moved=true;};
 const undoRedo=()=>{e.undo();e.redo();events.undone=true;events.redone=true;};
 const addMusic=(duration,gain=.35)=>insert(music(),A.music,0,duration,{props:{gain,fadeIn:15,fadeOut:30}});
 switch(id){
 case "L01":events.selected=events.played=events.seeked=events.saved=true;e.edit("Name film",p=>p.name="First Earth Film");break;
 case "L02":{const a={...get(A.yosemite),id:"demo-import-local-photo",name:"Yosemite-practice.jpg"};delete a.src;delete a.poster;a.demoSource=A.yosemite;events.imported=true;insert(main(),a,0,120,{name:"Opening Yosemite landscape"});insert(main(),A.flower,120,120);events.played=true;break;}
 case "L03":for(const aid of [A.forest,A.fern,A.water])insert(main(),aid,timelineEnd(),120);events.zoomed=events.played=true;break;
 case "L04":{const [first,second]=v();e.trim(first.id,30,first.duration);const tail=e.split(second.id,second.start+90);move(E.clipBy(e.project,tail).clip,main(),375);undoRedo();break;}
 case "L05":for(const [i,aid] of [A.yosemite,A.flower,A.lake,A.stream].entries())insert(main(),aid,timelineEnd(),i===1?90:150,{props:{fit:i%2?"cover":"contain"}});text(0,90,"clean-title","NATURE IN FOUR VIEWS","Photo montage");break;
 case "L06":text(0,100,"cinematic-title","EARTH FROM ABOVE","An original film");text(120,100,"simple-subtitle","Auroras glow above the atmosphere.","");text(240,100,"sources-card","VIDEO SOURCES","NASA / Johnson Space Center");break;
 case "L07":e.applyTransition(v()[1].id,"cross-dissolve",20);e.applyTransition(v()[2].id,"wipe-left",22);events.played=true;break;
 case "L08":addMusic(timelineEnd(),.35);break;
 case "L09":{addMusic(timelineEnd(),.25);const ss=cat.filter(a=>a.category==="Sound Effects").slice(0,3);ss.forEach((a,i)=>insert(aux(),a,i*60,Math.min(40,Math.floor(a.duration*30)),{props:{gain:.55-i*.1}}));break;}
 case "L10":insert(aux(),A.narration,0,Math.min(timelineEnd(),Math.floor(extra.duration*30)),{props:{gain:.75}});events.played=true;break;
 case "L11":{e.mode("advanced");e.updateClip(v()[0].id,{props:{crop:{left:.07,right:.08,top:.03,bottom:.03},rotation:4}});let t=e.addTrack("Picture in picture","visual");insert(E.trackBy(e.project,t),A.flower,15,90,{props:{scale:.48,x:.18,y:-.17}});break;}
 case "L12":e.updateClip(v()[0].id,{props:{brightness:1.16,contrast:1.24,saturation:.78}});undoRedo();break;
 case "L13":e.mode("advanced");e.updateClip(v()[0].id,{props:{saturation:0}});e.updateClip(v()[1].id,{props:{vignette:.7}});undoRedo();events.played=true;break;
 case "L14":e.mode("advanced");e.updateClip(v()[0].id,{speed:.5});e.updateClip(v()[1].id,{speed:1.8});e.updateClip(v()[2].id,{freeze:true,sourceIn:1});events.played=true;break;
 case "L15":{e.mode("advanced");const t=e.addTrack("Inset","visual");insert(E.trackBy(e.project,t),A.moon,15,90,{props:{scale:.5}});e.reorderTrack(t,3);events.trackReordered=true;e.updateTrack(music().id,{muted:true});break;}
 case "L16":{e.mode("advanced");const c=v()[0];e.updateClip(c.id,{props:{keyframes:[{frame:0,scale:1,x:0,y:0,opacity:1},{frame:c.duration-1,scale:1.3,x:.1,y:-.08,opacity:.9}]}});events.played=true;break;}
 case "L17":{for(const [i,aid] of [A.earth,A.moon,A.saturn,A.mars].entries()){const row=Plan.add(e,"storyboard");Plan.update(e,"storyboard",row,{title:["Earth","Moon","Saturn","Mars"][i],description:"Introduce and observe the actual image",seconds:4,assetId:aid});const shot=Plan.add(e,"shots");Plan.update(e,"shots",shot,{scene:"Scene "+(i+1),media:aid,notes:"Confirm source credit",seconds:4});}Plan.script(e,"Our journey starts with Earth. We observe the Moon, look at Saturn and visit the surface of Mars. Each photograph helps us learn something new about space.");Plan.toTimeline(e,main().id,0);break;}
 case "L18":{e.format("9:16");e.updateClip(v()[0].id,{props:{fit:"contain"}});e.updateClip(overlay().clips[0].id,{props:{fontSize:.065,y:-.25}});events.played=true;break;}
 case "L19":events.saved=events.reopened=events.exported=events.played=true;break;
 case "L20":{const sources=[A.earth,A.moon,A.saturn,A.mars,A.forest,A.water];for(const [i,aid] of sources.entries()){const c=Plan.add(e,"storyboard");Plan.update(e,"storyboard",c,{title:"Scene "+(i+1),description:"Explore and compare the subject in this scene",seconds:5,assetId:aid});insert(main(),aid,timelineEnd(),150);}text(0,120,"clean-title","A WORLD TO EXPLORE","An original student example");text(timelineEnd()-120,120,"sources-card","SOURCE CREDITS","NASA / NPS · use the full credit file");let c=insert(music(),A.music,0,Math.min(timelineEnd(),Math.floor(get(A.music).duration*30)),{props:{gain:.35,fadeIn:15,fadeOut:30}});events.played=events.saved=true;break;}
 default:throw Error("Unknown lesson");
 }
 return {before,after:e.project,state:s};
}
module.exports={solution,cat,extra};
