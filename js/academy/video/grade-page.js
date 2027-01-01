/* Read and grade a local video. No network calls. */
(function(){"use strict";
const G=window.WatfordVideoGrade,S=window.WatfordVideoStorage,rows=window.WatfordClassroomLessons,$=id=>document.getElementById(id);
const make=(tag,cls,text)=>{const el=document.createElement(tag);if(cls)el.className=cls;if(text!==undefined)el.textContent=text;return el;};
const select=$("vg-lesson"),fileInput=$("vg-file"),form=$("vg-form"),button=$("vg-check"),status=$("vg-status"),result=$("vg-result"),preview=$("vg-preview");
let generation=0,activeURL=null,current=null,busy=false;
const qp=new URLSearchParams(location.search),requested=qp.get("lesson");
for(const stage of ["Learn","Create","Repair"]){const group=make("optgroup");group.label=stage;for(const r of rows.filter(x=>x.stage===stage)){const o=make("option","","Lesson "+Number(r.id)+" — "+r.name);o.value=r.id;group.append(o);}select.append(group);}
if(rows.some(x=>x.id===requested))select.value=requested;
function updateLesson(){const s=G.spec(select.value);$("vg-goal").textContent=s.r.summary+(s.duration?" • Target "+(s.duration[0]===s.duration[1]?s.duration[0]:s.duration.join("–"))+" seconds.":"")+(s.ratio?" • "+s.ratio+" format.":"");$("vg-back").href="classroom.html?lesson="+s.r.id;$("vg-back").textContent="← Return to Lesson "+Number(s.r.id);$("vg-return").href="classroom.html?lesson="+s.r.id;}
function clear(){generation++;busy=false;button.disabled=false;current=null;result.hidden=true;status.textContent="";preview.pause();preview.removeAttribute("src");preview.load();if(activeURL){URL.revokeObjectURL(activeURL);activeURL=null;}}
select.addEventListener("change",()=>{clear();updateLesson();});fileInput.addEventListener("change",clear);updateLesson();
function oneEvent(el,type,ms=16000){
 return new Promise((res,rej)=>{const done=()=>{clean();res();},bad=()=>{clean();rej(Error("The browser could not decode this video. Export it again from the Studio."));},timer=setTimeout(()=>{clean();rej(Error("The video took too long to load. Try exporting a smaller video and choose it again."));},ms);function clean(){clearTimeout(timer);el.removeEventListener(type,done);el.removeEventListener("error",bad);}el.addEventListener(type,done,{once:true});el.addEventListener("error",bad,{once:true});});
}
async function inspectVideo(file,token){
 if(file.size<=0||file.size>200*1024*1024)throw Error("Choose a non-empty MP4 or WebM video under 200 MB.");
 const mime=({mp4:"video/mp4",webm:"video/webm"})[file.name.toLowerCase().split(".").pop()];
 if(!mime||!(await S.signature(file,mime)))throw Error("Choose the actual exported MP4 or WebM video, not a renamed or editable project file.");
 if(token!==generation)throw Error("File changed.");
 const local=new Blob([file],{type:mime}),url=URL.createObjectURL(local);activeURL=url;
 // Use a temporary local video element, not an upload or remote media service.
 const v=document.createElement("video");v.preload="auto";v.muted=true;v.playsInline=true;
 try{
  let ready=oneEvent(v,"loadedmetadata");v.src=url;await ready;
  let length=v.duration;if(!Number.isFinite(length)){const seek=oneEvent(v,"seeked");v.currentTime=1e6;await seek;length=Number.isFinite(v.duration)?v.duration:v.currentTime;}
  if(!(Number.isFinite(length)&&length>0&&v.videoWidth>0&&v.videoHeight>0))throw Error("The file does not contain a readable video track.");
  const meta={duration:length,width:v.videoWidth,height:v.videoHeight};if(!G.validMeta(meta))throw Error("Choose a supported video up to 15 minutes long.");
  // Read one actual frame, not merely a file extension or a container header.
  const seek=oneEvent(v,"seeked");v.currentTime=Math.min(length*.5,Math.max(.001,length-.005));await seek;
  if(v.readyState<2){await oneEvent(v,"loadeddata");}
  const canvas=document.createElement("canvas");canvas.width=96;canvas.height=54;const ctx=canvas.getContext("2d");ctx.drawImage(v,0,0,96,54);ctx.getImageData(0,0,96,54);
  if(token!==generation)throw Error("File changed.");
  const hash=await S.hash(file);return {meta,hash,url};
 }finally{v.pause();v.removeAttribute("src");v.load();}
}
function render(g,matched,alternate){
 current=g;$("vg-score").textContent=g.earned+" / "+g.checked;$("vg-score-label").textContent=g.full?"technical points":"verified points";$("vg-summary").textContent=g.full?"Technical practice grade: "+g.earned+"%":matched?"Some checks need teacher review":"Some checks need your original Studio export";
 $("vg-pending").textContent=g.full?"Your finished file was matched to your lesson editing checks.":g.pending+" of 100 points are not automatically graded "+(matched?"and need your teacher’s review.":"because the matching lesson export record is unavailable.")+" They are not counted as incorrect."+(alternate?" This file was exported for Lesson "+Number(alternate)+"; choose the matching lesson.":"");
 $("vg-details").textContent="Lesson "+Number(g.id)+" • "+g.title+" • "+G.round(g.meta.duration)+" seconds • "+g.meta.width+" × "+g.meta.height;
 $("vg-checks").replaceChildren(...g.rows.map(x=>{const li=make("li"),head=make("div","vg-row-head");head.append(make("strong","",x.label),make("span","vg-mark "+x.status,x.status==="pending"?"Not checked":x.points+" / "+x.max));li.append(head,make("p","vg-tip",x.status==="pending"?(matched?x.tip:"Export this lesson on this device to verify this check."):x.status==="fix"?x.tip:"Verified."));return li;}));
 $("vg-teacher").textContent=g.teacher;result.hidden=false;result.focus();
}
form.addEventListener("submit",async event=>{
 event.preventDefault();if(busy)return;const file=fileInput.files[0];if(!file)return;
 clear();const token=generation,lessonId=select.value;busy=true;button.disabled=true;status.textContent="Checking your video on this device…";
 try{
  const {meta,hash,url}=await inspectVideo(file,token);if(token!==generation)return;
  let storage;try{storage=window.localStorage;}catch{}const receipt=G.findReceipt(lessonId,hash,meta,storage),other=!receipt?G.alternateLesson(lessonId,hash,storage):null;
  const g=G.grade(lessonId,meta,receipt);preview.src=url;render(g,!!receipt,other);
  status.textContent=g.full?"Video checked. See your score below.":"Video checked. See the verified and pending criteria below.";
 }catch(e){if(token!==generation)return;status.textContent=e.message||"The file could not be checked. Try another export.";if(activeURL){URL.revokeObjectURL(activeURL);activeURL=null;}}
 finally{if(token===generation){busy=false;button.disabled=false;}}
});
$("vg-report").addEventListener("click",()=>{if(!current)return;const g=current,n=["Mr. Watford — Video Editing Classroom","Lesson "+Number(g.id)+": "+g.title,"Technical practice: "+g.earned+" / "+g.checked+" verified points",g.full?"All technical criteria checked.":g.pending+" points pending/unverified; not zero.",G.round(g.meta.duration)+" seconds; "+g.meta.width+"x"+g.meta.height,"",...g.rows.map(x=>x.label+": "+(x.points===null?"Not verified ("+x.max+" possible)":x.points+" / "+x.max)),"",g.teacher];const url=URL.createObjectURL(new Blob([n.join("\n")],{type:"text/plain"})),a=make("a");a.href=url;a.download="Video-Lesson-"+g.id+"-Score.txt";document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);});
window.addEventListener("pagehide",()=>{if(activeURL)URL.revokeObjectURL(activeURL);});
})();