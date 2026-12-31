const check=(x,m)=>{if(!x)throw Error(m);};
const fs=require("node:fs"),path=require("node:path"),vm=require("node:vm"); const E=require("../../js/academy/video/engine.js"),L=require("../../js/academy/video/lessons.js"),A=require("../../js/academy/video/assignments.js"),C=require("../../images/academy/video-stock/catalog.json").assets;require("../../js/academy/video/classroom-data.js");const print=console.log;
const rows=WatfordClassroomLessons;check(rows.length===25,"25 lessons");check(rows.filter(x=>x.stage==="Learn").length===5,"5 Learn");check(rows.filter(x=>x.stage==="Create").length===15,"15 Create");check(rows.filter(x=>x.stage==="Repair").length===5,"5 Repair");
const events={events:{played:true}};
for(const r of rows){
 const a=r.stage==="Create"?A.assignments.find(x=>x.id===r.source):L.lessons.find(x=>x.id===r.source);check(a,r.id+" missing source");check(r.demos.every(id=>L.lessons.find(x=>x.id===id)),r.id+" no demo");
 const p=r.stage==="Create"?A.starter(r.source,C):L.createStarter(r.source,C);E.validate(p);if(r.stage==="Create"){check(p.assets.length===a.media.length,"Missing pack "+r.id);check(r.how.length===a.requirements.length,"Missing how instructions "+r.id);check(!A.check(r.source,p).complete,"Starter passes unexpectedly "+r.id);}
 if(r.stage==="Repair"){
   const before=L.check(r.source,p,events);check(before.met<before.total,"Broken starter already passes "+r.id);
   const e=new E.Engine(p),id=Number(r.source.slice(1));
   if([21,25].includes(id)){e.edit("restore shot order",p=>{const t=p.tracks[2],ids=[L.A.forest,L.A.fern,L.A.water];t.clips.forEach(c=>c.start=ids.indexOf(c.assetId)*120);});}
   if([22,25].includes(id)){e.edit("unmute",p=>p.tracks[0].muted=false);e.updateClip(e.project.tracks[0].clips[0].id,{props:{gain:.35,fadeIn:15,fadeOut:15}});}
   if([23,25].includes(id)){e.updateClip(e.project.tracks[3].clips[0].id,{text:"A walk in the forest",duration:120,props:{x:0,y:0,opacity:1,fontSize:.08}});}
   if(id===24){e.edit("format",p=>p.format="9:16");for(const c of e.project.tracks[2].clips)e.updateClip(c.id,{props:{x:0,y:0,scale:1,rotation:0,fit:"contain"}});}
   E.validate(e.project);const after=L.check(r.source,e.project,events);check(after.complete,r.id+": "+JSON.stringify(after.results));check(!L.check(r.source,e.project,{events:{}}).complete,"play must be observed "+r.id);
   print("PASS "+r.id+" "+r.name+" flawed "+before.met+"/"+before.total+" corrected "+after.met+"/"+after.total);
 }else print("PASS "+r.id+" "+r.name+" starter & demos");
}
for(const file of ["js/academy/video/classroom-page.js","js/academy/video/editor.js","js/academy/video/storage.js","js/academy/video/lesson-gallery.js","js/academy/departments.js"]) {new vm.Script(fs.readFileSync(path.resolve(__dirname,"../..",file),"utf8"));print("SYNTAX PASS "+file);}
print("PASS 25 distinct classroom lessons, 5/15/5, all sources, all repair starters and actual corrections.");
