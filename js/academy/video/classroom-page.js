(function(){"use strict";
const $=id=>document.getElementById(id),rows=window.WatfordClassroomLessons,L=window.WatfordVideoLessons,A=window.WatfordVideoAssignments;
const make=(tag,cls,txt)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(txt!==undefined)n.textContent=txt;return n;};
const link=(label,url,cls)=>{const n=make("a",cls,label);n.href=url;return n;};
const stageData={Learn:["01 / LEARN THE BASICS","Five guided activities. Start here if you are new to editing."],Create:["02 / CREATE SOMETHING","Make 15 original short films, one project at a time."],Repair:["03 / FIX THE FILM","Open five broken projects and use your skills to make them work."]};
const base="../../../images/academy/video-stock/";
const lesson=id=>L.lessons.find(x=>x.id===id),assignment=id=>A.assignments.find(x=>x.id===id);
function video(src,label,poster){const v=make("video");v.src=src;if(poster)v.poster=poster;v.controls=true;v.playsInline=true;v.preload="none";v.setAttribute("aria-label",label);return v;}
function how(hint,id,target){const out=make("details","vc-how"),s=make("summary","","See this step");out.append(s,make("p","",hint),stepMap(hint,target,id));const demo=lesson(id);if(demo){const v=video(demo.demo,"Related skill demonstration: "+demo.name,window.WatfordClassroomDemoPosters[demo.id]);out.append(make("p","vc-caption","Watch the related skill demonstration: "+demo.name),v);out.addEventListener("toggle",()=>{if(!out.open)v.pause();});}return out;}
function list(){const p=$("vc-course");p.replaceChildren();p.append(make("p","vc-course-note","Your class lessons: watch the example, follow each step, open the editor, export your work, and email Mr. Watford. Start with Lesson 1."));for(const [stage,[title,desc]] of Object.entries(stageData)){const s=make("section","vc-section"),h=make("div","vc-section-head");h.append(make("h2","",title));s.append(h,make("p","",desc));const grid=make("div","vc-list");for(const r of rows.filter(x=>x.stage===stage)){const a=link("","classroom.html?lesson="+r.id,"vc-card"),body=make("div");body.append(make("strong","",r.name),make("small","",r.summary));a.append(make("span","vc-number",r.id),body,make("span","vc-arrow","→"));grid.append(a);}s.append(grid);p.append(s);}p.append(link("Optional skill library →","lessons.html","vc-secondary"),document.createTextNode("  "),link("Optional project library →","projects.html","vc-secondary"));}
const repairs={
 L21:{before:["Waterfall","GAP","Forest","Fern"],after:["Forest","Fern","Waterfall"],caption:"12 seconds. Three 4-second shots, no blank gaps."},
 L22:{before:["Music muted","100%","No fades"],after:["Music on","35%","Gentle fades"],caption:"Music should be audible but calm, 20–50% volume, with smooth fades."},
 L23:{before:["Tiny title","Off screen","1 second"],after:["Readable text","Centered","3+ seconds"],caption:"Title stays visible, centered and clear."},
 L24:{before:["Wide frame","Zoomed","Tilted"],after:["Vertical","Centered","Contain"],caption:"9:16 vertical film with all three images visible."},
 L25:{before:["Gaps","Music muted","Title off screen"],after:["Clean cuts","Balanced sound","Readable title"],caption:"A polished 12-second film with all three problems fixed."}
};

const repairPosters=[
 base+"posters/redwood-canopy-pan.jpg",
 base+"posters/redwood-fern-canyon-part-2-1.jpg",
 base+"posters/redwood-waterfalls-1.jpg"
];
function thumb(src,alt){const im=make("img");im.src=src;im.alt=alt;im.loading="lazy";return im;}
function miniStudio(r,correct=false){
 const isRepair=r.stage==="Repair",n=Number(r.id),frame=make("div","vc-mini"),chrome=make("div","vc-mini-chrome");
 chrome.append(make("span","vc-mini-logo","VIDEO STUDIO"),make("span","vc-mini-name",correct?"Corrected example":r.name+" · Starter"));frame.append(chrome);
 const work=make("div","vc-mini-work"),bin=make("div","vc-mini-bin"),screen=make("div","vc-mini-screen"),props=make("div","vc-mini-properties");
 bin.append(make("b","","MEDIA"));const pics=isRepair?repairPosters:[r.poster].filter(Boolean);pics.forEach((src,i)=>bin.append(thumb(src,"Available practice source "+(i+1))));
 const img=isRepair?repairPosters[(n===21||n===25)&&!correct?2:0]:r.poster;
 const portrait=n===24&&correct;
 const view=make("div","vc-mini-view"+(portrait?" portrait":""));
 if(r.stage==="Create"&&!correct)view.append(make("span","vc-mini-placeholder","Your film begins here"));
 else if(img){const shot=thumb(img,"Illustration using the actual lesson source");if(n===24&&!correct)shot.className="zoomed";view.append(shot);}
 if(isRepair&&(n===23||n===25)){const title=make("span",correct?"vc-mini-title":"vc-mini-title broken",correct?"A WALK IN THE FOREST":"TITLE");view.append(title);}
 screen.append(view,make("div","vc-mini-transport","|◀     ▶     ▶|"));
 props.append(make("b","","INSPECTOR"));
 const property=(a,b)=>{const row=make("span","vc-mini-property");row.append(make("span","",a),make("strong","",b));return row;};
 if(isRepair&&[22,25].includes(n))props.append(property("Volume",correct?"35%":"100%"),property("Fade",correct?"0.5 s":"0 s"),property("Music",correct?"On":"Muted"));
 else if(isRepair&&n===23)props.append(property("Text size",correct?"8%":"2%"),property("Position",correct?"Center":"Off frame"),property("Length",correct?"4 s":"1 s"));
 else if(isRepair&&n===24)props.append(property("Format",correct?"9:16":"16:9"),property("Scale",correct?"100%":"190%"),property("Fit",correct?"Contain":"Cover"));
 else props.append(property("Start","0 s"),property("Length","4 s"),property("Speed","100%"));
 work.append(bin,screen,props);frame.append(work);
 const timeline=make("div","vc-mini-timeline"),ruler=make("div","vc-mini-ruler","TIMELINE     0:00     0:04     0:08     0:12");
 timeline.append(ruler);
 const lane=(name,values,kind)=>{const line=make("div","vc-mini-lane"),items=make("div","vc-mini-items");line.append(make("span","vc-mini-lane-label",name));values.forEach(({text,blank}={})=>items.append(make("span",kind+(blank?" gap":""),text||"")));line.append(items);return line;};
 let shotNames=[];
 if(isRepair)shotNames=(n===21||n===25)&&!correct?[{text:"Waterfall"},{text:"GAP",blank:true},{text:"Forest"},{text:"Fern"}]:[{text:"Forest"},{text:"Fern"},{text:"Waterfall"}];
 else if(r.stage==="Learn")shotNames=[{text:"Practice clip"}];
 timeline.append(lane("Titles",isRepair&&(n===23||n===25)?[{text:correct?"Opening title":"TITLE"}]:[],"vc-mini-text"),lane("Main video",shotNames,"vc-mini-shot"),lane("Music",isRepair&&[22,25].includes(n)?[{text:correct?"♫ Quiet music":"♫ MUTED"}]:[],"vc-mini-audio"));
 frame.append(timeline);return frame;
}
const zoneNames={media:"Media",timeline:"Timeline",inspector:"Inspector",preview:"Preview",export:"Export"};
function zoneFor(hint,target,demo){
 if(target){if(/media|import|title/.test(target))return "media";if(/timeline|split|undo|zoom|scrubber/.test(target))return "timeline";if(/inspector|format/.test(target))return "inspector";if(/play/.test(target))return "preview";if(/save|export|project-name/.test(target))return "export";}
 if(/export|download|save file/i.test(hint))return "export";
 if(/volume|fade|scale|rotation|fit|speed|length|position|trim|size|framing/i.test(hint))return "inspector";
 if(/arrange|order|timeline|move the playhead/i.test(hint))return "timeline";
 if(/play|preview|listen/i.test(hint))return "preview";
 return "media";
}
function stepMap(hint,target,demo){
 const w=make("div","vc-where"),label=make("div","vc-where-label","FIND IT IN YOUR EDITOR"),z=zoneFor(hint,target,demo),map=make("div","vc-where-map");
 const pieces=[["media","Media / Import"],["preview","Preview / Play"],["inspector","Inspector / Settings"],["timeline","Timeline / Clips"],["export","Save file / Export video"]];
 pieces.forEach(([id,label])=>{const box=make("span","vc-where-zone"+(id===z?" is-target":""),label);if(id===z)box.append(make("b","","← Look here"));map.append(box);});
 w.append(label,map,make("small","","Instructional diagram · actual editor labels shown"));return w;
}
function localChecks(root,r,total){
 const key="watford-video-classroom-checks-v1";let state={};try{state=JSON.parse(localStorage.getItem(key)||"{}");if(!state||typeof state!=="object"||Array.isArray(state))state={};}catch{}
 const saved=Array.isArray(state[r.id])?state[r.id].filter(i=>Number.isInteger(i)&&i>=0&&i<total):[];
 const done=new Set(saved),bar=make("div","vc-step-progress"),label=make("strong"),meter=make("progress"),reset=make("button","vc-reset","Reset");
 meter.max=total;meter.setAttribute("aria-label","Steps checked");reset.type="button";
 function sync(){label.textContent=done.size+" of "+total+" steps checked";meter.value=done.size;}
 function store(){try{state[r.id]=[...done];localStorage.setItem(key,JSON.stringify(state));}catch{}sync();}
 const nodes=[...root.querySelectorAll("input[data-vc-step]")];nodes.forEach((input,i)=>{input.checked=done.has(i);input.addEventListener("change",()=>{if(input.checked)done.add(i);else done.delete(i);store();});});
 reset.addEventListener("click",()=>{done.clear();nodes.forEach(input=>input.checked=false);store();});sync();bar.append(label,meter,reset);root.prepend(bar);
}

function boxes(values,bad){const d=make("div","vc-timeline");values.forEach(x=>d.append(make("span",bad?"bad":"",x)));return d;}
function detail(r){
 const root=$("vc-detail"),isCreate=r.stage==="Create",isRepair=r.stage==="Repair",a=isCreate?assignment(r.source):lesson(r.source);
 if(!a){root.append(make("p","","Lesson could not be loaded."));return;}root.hidden=false;$("vc-course").hidden=true;
 const top=make("div","vc-actions");top.append(link("← All 25 lessons","classroom.html","vc-secondary"));root.append(top,make("span","vc-badge","LESSON "+Number(r.id)+" OF 25 • "+r.stage.toUpperCase()),make("h2","vc-detail-title",r.name),make("p","vc-overview",r.summary));
 const go=()=>link(isRepair?"Open broken project →":isCreate?"Open assignment starter →":"Start guided practice →","editor.html?"+(isCreate?"assignment":"lesson")+"="+r.source+"&classroom="+r.id,"vc-primary");
 const actions=make("div","vc-actions");actions.append(go());if(r.source==="L02"){const photo=link("Download practice photo",base+"photos/usgs-yosemite-valley-and-merced-river.jpg","vc-secondary");photo.download="Yosemite-practice.jpg";actions.append(photo);}actions.append(link("Already started? Open saved projects","editor.html","vc-secondary"));root.append(actions);
 const goal=make("section","vc-panel"),ba=make("div","vc-before-after"),before=make("figure","vc-example"),after=make("figure","vc-example"),bf=make("div","vc-before");
 goal.append(make("h2","","1. What should my film look like?"));
 const tag=(kind,text)=>{const caption=make("figcaption");caption.append(make("span","vc-ba-tag "+kind,kind.toUpperCase()),make("span","",text));return caption;};before.append(tag("before","Your starting point"));after.append(tag("after","What we are looking for"));
 if(isRepair){const b=repairs[r.source];bf.append(miniStudio(r,false),make("p","vc-caption","These issues are already in the broken project."),boxes(b.before,true));const t=make("div","vc-target");t.append(miniStudio(r,true),make("p","vc-caption",b.caption),boxes(b.after,false));after.append(t,make("p","vc-caption","Illustrated before and after using the lesson’s real footage. Open the actual project and repair it yourself."));}
 else{bf.append(miniStudio(r,false),make("p","vc-caption",isCreate?"Your starting project contains a media pack and a blank timeline.":"Your starter is ready for guided practice. The diagram shows where you’ll work."));after.append(video(isCreate?base+"assignment-references/"+r.source+".mp4":a.demo,"Finished example for lesson "+Number(r.id),r.poster),make("p","vc-caption",isCreate?"Use this finished example as a guide; make your own version.":"Watch the guided skill demonstration, then practice in the real editor."));if(isCreate)after.append(link("Full assignment and example media credits","projects.html?assignment="+r.source,"vc-secondary"));}
 before.append(bf);ba.append(before,after);goal.append(ba);if(isCreate)goal.append(make("p","vc-detail-note","Target length: "+a.length.join("–")+" seconds • Video format: "+a.ratio));root.append(goal);
 const steps=make("section","vc-panel");steps.append(make("h2","","2. Follow the steps"));
 const stepRows=isCreate?a.requirements.map((text,i)=>({text,hint:r.how[i]||text,demo:r.demos[Math.min(i,r.demos.length-1)]})):a.steps.map((s,i)=>({text:s.text,hint:s.hint,demo:r.demos[Math.min(i,r.demos.length-1)],target:s.target}));
 stepRows.forEach((s,i)=>{const x=make("article","vc-step");const head=make("div","vc-step-head"),num=make("span","vc-step-number",String(i+1)),h=make("h3","",s.text),label=make("label","vc-check"),input=make("input");input.type="checkbox";input.setAttribute("data-vc-step",String(i));input.setAttribute("aria-label","Mark step "+(i+1)+" reviewed");label.append(input,make("span","","Done"));head.append(num,h,label);x.append(head,how(s.hint,s.demo,s.target));steps.append(x);});
 if(r.id==="04")steps.append(make("p","vc-detail-note","Extra practice: select an incoming shot, open Transitions, and choose Cross dissolve to connect two adjacent shots."),how("Use the transition skill after adding your titles.","L07"));
 if(r.id==="05")steps.append(how("When your music sounds right, click Export video, choose MP4 if available (WebM works too), then Render & download.","L19"));
 const other=make("details","vc-how");other.append(make("summary","","More help for this lesson"));r.demos.forEach(id=>{const d=lesson(id);if(d)other.append(make("p","",d.name),video(d.demo,d.name,window.WatfordClassroomDemoPosters[d.id]));});other.addEventListener("toggle",()=>{if(!other.open)other.querySelectorAll("video").forEach(v=>v.pause());});steps.append(other);
 const act=make("div","vc-actions");act.append(go());steps.append(act);const checkArea=make("div");while(steps.children.length>1)checkArea.append(steps.children[1]);steps.append(checkArea);localChecks(checkArea,r,stepRows.length);root.append(steps);
 const submit=make("section","vc-panel vc-submit");submit.append(make("h2","","3. Grade and email your work"));const ol=make("ol");[
 "In the editor, click Play and watch the entire film. Use "+(isCreate?"Check project":"Check work")+" for feedback. These checks are not your grade.",
 "Change Project title to Lesson "+r.id+" - Your Name (use your own name).",
 "Click Export video → MP4 if available, otherwise WebM. Use 480p / Fast / 24 fps for a smaller classroom file, then Render & download. Keep the tab open until it finishes. Check the video file plays.",
 "Click Check & grade my video below. Select this lesson and choose the exported file. Review the score and download the score report.",
 "Open your school email. Attach your finished video and score report to a new message to Mr. Watford (he will give you the address in class). Subject: Video Lesson "+r.id+" - Your Name.",
 "Keep a backup with Save file. Only attach the editable .watfordvideo project or media credits file if your teacher requests it; include any required source credits."
 ].forEach(x=>ol.append(make("li","",x)));submit.append(ol,link("Check & grade my video →","grade.html?lesson="+r.id,"vc-primary"),make("p","vc-detail-note","If the video is too large to attach, try 480p at export or ask your teacher for another turn-in method. Nothing is sent until you send the email yourself. Check marks only stay in this browser and are for your own reference."));root.append(submit);
 const nav=make("nav","vc-nav");nav.setAttribute("aria-label","Lesson navigation");const i=rows.indexOf(r);if(i>0)nav.append(link("← Lesson "+Number(rows[i-1].id),"classroom.html?lesson="+rows[i-1].id,"vc-secondary"));if(i<rows.length-1)nav.append(link("Lesson "+Number(rows[i+1].id)+" →","classroom.html?lesson="+rows[i+1].id,"vc-secondary"));root.append(nav);
}
list();const q=new URLSearchParams(location.search).get("lesson");const r=rows.find(x=>x.id===q);if(r)detail(r);
})();
