/* Project-local production planning: all state stored in the editor's versioned project model. */
(function(root,factory){const E=typeof module==="object"&&module.exports?require("./engine.js"):root.WatfordVideoEngine;const api=factory(E);if(typeof module==="object"&&module.exports)module.exports=api;else root.WatfordVideoPlanner=api;})(globalThis,function(E){
"use strict";
const id=()=>globalThis.crypto?.randomUUID?.()||Date.now().toString(36)+Math.random().toString(36).slice(2);
const kinds=["Wide shot","Medium shot","Close-up","Extreme close-up","Over-the-shoulder","Point of view","Cutaway","Establishing shot","Title card"];
const statuses=["To film","Ready","Captured","Edited"];
const assert=(x,m)=>{if(!x)throw new Error(m);};
function defaults(kind){return kind==="storyboard"?{id:id(),title:"New shot",shotType:"Wide shot",seconds:5,description:"",dialogue:"",audio:"",transition:"Cut",assetId:null}:{id:id(),scene:"Scene 1",shotId:"Shot",framing:"Wide shot",media:"",seconds:5,status:"To film",notes:""};}
function get(p,kind){assert(["storyboard","shots"].includes(kind),"Unknown plan type");return p.planner[kind];}
function add(e,kind){return e.edit("Add planning row",p=>{const row=defaults(kind);get(p,kind).push(row);return row.id;});}
function update(e,kind,rid,changes){return e.edit("Edit planning row",p=>{const rows=get(p,kind),row=rows.find(r=>r.id===rid);assert(row,"Planning row missing");for(const key of Object.keys(row))if(key!=="id"&&key in changes)row[key]=changes[key];});}
function remove(e,kind,rid){return e.edit("Remove planning row",p=>{p.planner[kind]=get(p,kind).filter(r=>r.id!==rid);});}
function duplicate(e,kind,rid){return e.edit("Duplicate planning row",p=>{const rows=get(p,kind),index=rows.findIndex(r=>r.id===rid);assert(index>=0,"Planning row missing");const row={...rows[index],id:id()};rows.splice(index+1,0,row);return row.id;});}
function move(e,kind,rid,delta){return e.edit("Reorder planning row",p=>{const rows=get(p,kind),i=rows.findIndex(r=>r.id===rid);assert(i>=0,"Planning row missing");const dest=Math.max(0,Math.min(rows.length-1,i+delta));const [r]=rows.splice(i,1);rows.splice(dest,0,r);});}
function script(e,text){return e.edit("Edit production script",p=>{p.planner.script=text;});}
function stats(p){const words=p.planner.script.trim().split(/\s+/).filter(Boolean).length;return{words,spokenSeconds:Math.round(words/130*60),storySeconds:p.planner.storyboard.reduce((n,s)=>n+s.seconds,0),shotSeconds:p.planner.shots.reduce((n,s)=>n+s.seconds,0)};}
function quote(v){let x=String(v??"");if(/^[\s]*[=+@-]/.test(x))x="'"+x;return '"'+x.replaceAll('"','""')+'"';}
function csv(p,kind="shots"){const fields=kind==="shots"?["scene","shotId","framing","media","seconds","status","notes"]:["title","shotType","seconds","description","dialogue","audio","transition","assetId"];return [fields.map(quote).join(","),...get(p,kind).map(r=>fields.map(f=>quote(r[f])).join(","))].join("\r\n");}
function toTimeline(e,tid,start){return e.edit("Add planned shots to timeline",p=>{
 const t=E.trackBy(p,tid);assert(t.kind==="visual"&&!t.locked,"Choose an unlocked visual track.");let cursor=start,added=0;
 for(const row of p.planner.storyboard){if(!row.assetId)continue;const a=E.assetBy(p,row.assetId);assert(a.type==="image"||a.type==="video","Storyboard needs a visual asset");const duration=Math.round(row.seconds*E.FPS);if(a.type==="video")assert(duration<=Math.floor(a.duration*E.FPS),"Planned shot exceeds source: "+row.title);const clip=E.newClip(p,a,cursor,duration);clip.name=row.title||a.name;t.clips.push(clip);cursor+=duration;added++;}
 assert(added>0,"Link at least one visual source in the storyboard.");return{added,start,end:cursor};
 });}
return{kinds,statuses,defaults,add,update,remove,duplicate,move,script,stats,csv,toTimeline};
});
