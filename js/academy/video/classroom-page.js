(function(){"use strict";
const $=id=>document.getElementById(id),rows=window.WatfordClassroomLessons,L=window.WatfordVideoLessons,A=window.WatfordVideoAssignments;
const make=(tag,cls,txt)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(txt!==undefined)n.textContent=txt;return n;};
const link=(label,url,cls)=>{const n=make("a",cls,label);n.href=url;return n;};
const stageData={Learn:["01 / LEARN THE BASICS","Five guided activities. Start here if you are new to editing."],Create:["02 / CREATE SOMETHING","Make 15 original short films, one project at a time."],Repair:["03 / FIX THE FILM","Open five broken projects and use your skills to make them work."]};
const base="../../../images/academy/video-stock/";
const lesson=id=>L.lessons.find(x=>x.id===id),assignment=id=>A.assignments.find(x=>x.id===id);
function video(src,label,poster){const v=make("video");v.src=src;if(poster)v.poster=poster;v.controls=true;v.playsInline=true;v.preload="none";v.setAttribute("aria-label",label);return v;}
function how(hint,id){const out=make("details","vc-how"),s=make("summary","","See how");out.append(s,make("p","",hint));const demo=lesson(id);if(demo){const v=video(demo.demo,"Related skill demonstration: "+demo.name,window.WatfordClassroomDemoPosters[demo.id]);out.append(make("p","vc-caption","Watch the related skill demonstration: "+demo.name),v);out.addEventListener("toggle",()=>{if(!out.open)v.pause();});}return out;}
function list(){const p=$("vc-course");p.replaceChildren();p.append(make("p","vc-course-note","Your class lessons: watch the example, follow each step, open the editor, export your work, and email Mr. Watford. Start with Lesson 1."));for(const [stage,[title,desc]] of Object.entries(stageData)){const s=make("section","vc-section"),h=make("div","vc-section-head");h.append(make("h2","",title));s.append(h,make("p","",desc));const grid=make("div","vc-list");for(const r of rows.filter(x=>x.stage===stage)){const a=link("","classroom.html?lesson="+r.id,"vc-card"),body=make("div");body.append(make("strong","",r.name),make("small","",r.summary));a.append(make("span","vc-number",r.id),body,make("span","vc-arrow","→"));grid.append(a);}s.append(grid);p.append(s);}p.append(link("Optional skill library →","lessons.html","vc-secondary"),document.createTextNode("  "),link("Optional project library →","projects.html","vc-secondary"));}
const repairs={
 L21:{before:["Waterfall","GAP","Forest","Fern"],after:["Forest","Fern","Waterfall"],caption:"12 seconds. Three 4-second shots, no blank gaps."},
 L22:{before:["Music muted","100%","No fades"],after:["Music on","35%","Gentle fades"],caption:"Music should be audible but calm, 20–50% volume, with smooth fades."},
 L23:{before:["Tiny title","Off screen","1 second"],after:["Readable text","Centered","3+ seconds"],caption:"Title stays visible, centered and clear."},
 L24:{before:["Wide frame","Zoomed","Tilted"],after:["Vertical","Centered","Contain"],caption:"9:16 vertical film with all three images visible."},
 L25:{before:["Gaps","Music muted","Title off screen"],after:["Clean cuts","Balanced sound","Readable title"],caption:"A polished 12-second film with all three problems fixed."}
};
function boxes(values,bad){const d=make("div","vc-timeline");values.forEach(x=>d.append(make("span",bad?"bad":"",x)));return d;}
function detail(r){
 const root=$("vc-detail"),isCreate=r.stage==="Create",isRepair=r.stage==="Repair",a=isCreate?assignment(r.source):lesson(r.source);
 if(!a){root.append(make("p","","Lesson could not be loaded."));return;}root.hidden=false;$("vc-course").hidden=true;
 const top=make("div","vc-actions");top.append(link("← All 25 lessons","classroom.html","vc-secondary"));root.append(top,make("span","vc-badge","LESSON "+Number(r.id)+" OF 25 • "+r.stage.toUpperCase()),make("h2","vc-detail-title",r.name),make("p","vc-overview",r.summary));
 const go=()=>link(isRepair?"Open broken project →":isCreate?"Open assignment starter →":"Start guided practice →","editor.html?"+(isCreate?"assignment":"lesson")+"="+r.source+"&classroom="+r.id,"vc-primary");
 const actions=make("div","vc-actions");actions.append(go());if(r.source==="L02")actions.append(link("Download practice photo",base+"photos/usgs-yosemite-valley-and-merced-river.jpg","vc-secondary"));root.append(actions);
 const goal=make("section","vc-panel"),ba=make("div","vc-before-after"),before=make("figure","vc-example"),after=make("figure","vc-example"),bf=make("div","vc-before");
 goal.append(make("h2","","1. What should my film look like?"));
 before.append(make("figcaption","","BEFORE • Your starting point"));after.append(make("figcaption","","AFTER • What we are looking for"));
 if(isRepair){const b=repairs[r.source];bf.append(make("strong","","These issues are already in your project."),boxes(b.before,true));const t=make("div","vc-target");t.append(make("p","",b.caption),boxes(b.after,false));after.append(t,make("p","vc-caption","Open the broken project to see the actual problem. Use the See how demonstrations below to fix it."));}
 else{bf.append(make("strong","",isCreate?"Blank timeline, ready-to-use media":"Practice film or supplied media"),make("div","vc-empty","Source media → Timeline → Finished film"));after.append(video(isCreate?base+"assignment-references/"+r.source+".mp4":a.demo,"Finished example for lesson "+Number(r.id),r.poster),make("p","vc-caption",isCreate?"Use this finished example as a guide; make your own version.":"Watch the guided skill demonstration, then practice in the real editor."));if(isCreate)after.append(link("Full assignment and example media credits","projects.html?assignment="+r.source,"vc-secondary"));}
 before.append(bf);ba.append(before,after);goal.append(ba);if(isCreate)goal.append(make("p","vc-detail-note","Target length: "+a.length.join("–")+" seconds • Video format: "+a.ratio));root.append(goal);
 const steps=make("section","vc-panel");steps.append(make("h2","","2. Follow the steps"));
 const stepRows=isCreate?a.requirements.map((text,i)=>({text,hint:r.how[i]||text,demo:r.demos[Math.min(i,r.demos.length-1)]})):a.steps.map((s,i)=>({text:s.text,hint:s.hint,demo:r.demos[Math.min(i,r.demos.length-1)]}));
 stepRows.forEach((s,i)=>{const x=make("article","vc-step");x.append(make("h3","","Step "+(i+1)+": "+s.text),how(s.hint,s.demo));steps.append(x);});
 if(r.id==="04")steps.append(make("p","vc-detail-note","Extra practice: select an incoming shot, open Transitions, and choose Cross dissolve to connect two adjacent shots."),how("Use the transition skill after adding your titles.","L07"));
 if(r.id==="05")steps.append(how("When your music sounds right, click Export video, choose MP4 if available (WebM works too), then Render & download.","L19"));
 const other=make("details","vc-how");other.append(make("summary","","More help for this lesson"));r.demos.forEach(id=>{const d=lesson(id);if(d)other.append(make("p","",d.name),video(d.demo,d.name,window.WatfordClassroomDemoPosters[d.id]));});other.addEventListener("toggle",()=>{if(!other.open)other.querySelectorAll("video").forEach(v=>v.pause());});steps.append(other);
 const act=make("div","vc-actions");act.append(go());steps.append(act);root.append(steps);
 const submit=make("section","vc-panel vc-submit");submit.append(make("h2","","3. Check and email your work"));const ol=make("ol");[
 "In the editor, click Play and watch the entire film. Use "+(isCreate?"Check project":"Check work")+" for feedback. These checks are not your grade.",
 "Change Project title to Lesson "+r.id+" - Your Name (use your own name).",
 "Click Export video → MP4 if available, otherwise WebM → Render & download. Keep the tab open until it finishes. Check the video file plays.",
 "Open your school email. Attach your finished video to a new message to Mr. Watford (he will give you the address in class). Subject: Video Lesson "+r.id+" - Your Name.",
 "Keep a backup with Save file. Only attach the editable .watfordvideo project or media credits file if your teacher requests it; include any required source credits."
 ].forEach(x=>ol.append(make("li","",x)));submit.append(ol,make("p","vc-detail-note","If the video is too large to attach, try 480p at export or ask your teacher for another turn-in method. Nothing is sent until you send the email yourself."));root.append(submit);
 const nav=make("nav","vc-nav");nav.setAttribute("aria-label","Lesson navigation");const i=rows.indexOf(r);if(i>0)nav.append(link("← Lesson "+Number(rows[i-1].id),"classroom.html?lesson="+rows[i-1].id,"vc-secondary"));if(i<rows.length-1)nav.append(link("Lesson "+Number(rows[i+1].id)+" →","classroom.html?lesson="+rows[i+1].id,"vc-secondary"));root.append(nav);
}
list();const q=new URLSearchParams(location.search).get("lesson");const r=rows.find(x=>x.id===q);if(r)detail(r);
})();
