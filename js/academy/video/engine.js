/* Mr. Watford Video Editing Studio: deterministic, non-destructive project model.
   All timeline times are integer frames, source time is measured in seconds. */
(function (root, factory) {
  const api = factory(); if (typeof module === "object" && module.exports) module.exports = api;
  else root.WatfordVideoEngine = api;
})(typeof globalThis !== "undefined" ? globalThis : this, function () {
  "use strict";
  const FPS = 30, LIMIT = 15 * 60 * FPS, VERSION = 1;
  const TRANSITIONS=Object.freeze(["fade","cross-dissolve","fade-white","slide-left","slide-right","slide-up","slide-down","push-left","push-right","wipe-left","wipe-right","wipe-down","wipe-up","diagonal","clock","iris","zoom-in","zoom-out","blur-dissolve","dip"]);
  const FORMATS = Object.freeze({"16:9":[1280,720],"9:16":[720,1280],"1:1":[720,720]});
  const clone = value => JSON.parse(JSON.stringify(value));
  const id = prefix => prefix + "-" + (globalThis.crypto?.randomUUID?.() || Date.now().toString(36) + Math.random().toString(36).slice(2));
  const finite = (v, min, max, name) => {
    if (typeof v !== "number" || !Number.isFinite(v) || v < min || v > max) throw new Error("Invalid " + name);
    return v;
  };
  const integer = (v,min,max,name) => {finite(v,min,max,name); if (!Number.isInteger(v)) throw new Error("Invalid "+name); return v;};
  const checkId = v => typeof v==="string" && /^[A-Za-z0-9_-]{1,120}$/.test(v);
  const assert=(x,msg)=>{if(!x)throw new Error(msg);};
  const title=(text,max=140)=>{assert(typeof text==="string"&&text.length<=max,"Invalid text");return text;};
  function track(name,kind){return {id:id("track"),name,kind,visible:true,muted:false,locked:false,solo:false,clips:[]};}
  function create(name="Untitled video",format="16:9"){
    assert(FORMATS[format],"Invalid project format");
    return {version:VERSION,id:id("project"),name:title(name),format,fps:FPS,mode:"essential",background:"#101927",masterGain:1,assets:[],tracks:[track("Music","audio"),track("Narration & effects","audio"),track("Main video","visual"),track("Titles & overlays","visual")],markers:[],planner:{storyboard:[],script:"",shots:[]}};
  }
  const defaults=()=>({x:0,y:0,scale:1,rotation:0,opacity:1,fit:"contain",crop:{left:0,top:0,right:0,bottom:0},flipX:false,flipY:false,brightness:1,contrast:1,saturation:1,gain:1,fadeIn:0,fadeOut:0,transitionIn:0,transitionOut:0,transitionStyle:"fade",keyframes:[]});
  function extent(p){return Math.max(0,...p.tracks.flatMap(t=>t.clips.map(c=>c.start+c.duration)));}
  const clipBy=(p,cid)=>{for(const t of p.tracks){const c=t.clips.find(x=>x.id===cid);if(c)return {track:t,clip:c};}throw new Error("Unknown clip");};
  const assetBy=(p,aid)=>{const a=p.assets.find(x=>x.id===aid);assert(a,"Unknown media asset");return a;};
  const trackBy=(p,tid)=>{const t=p.tracks.find(x=>x.id===tid);assert(t,"Unknown track");return t;};
  function compatible(t,c){return t.kind==="audio"?c.type==="audio":c.type==="video"||c.type==="image"||c.type==="text";}
  function validate(p){
    assert(p&&p.version===VERSION&&checkId(p.id),"Unsupported project version or ID");
    title(p.name); assert(FORMATS[p.format]&&p.fps===FPS,"Invalid format or frame rate");
    assert(p.mode==="essential"||p.mode==="advanced","Invalid mode");
    assert(Array.isArray(p.tracks)&&p.tracks.length>=1&&p.tracks.length<=(p.mode==="essential"?4:12),"Track limit exceeded");
    assert(/^#[0-9a-f]{6}$/i.test(p.background),"Invalid background");
    finite(p.masterGain,0,2,"master gain");
    assert(Array.isArray(p.assets)&&p.assets.length<=2000,"Invalid asset collection");
    const assets=new Map(), all=new Set([p.id]);
    for(const a of p.assets){
      assert(checkId(a.id)&&!all.has(a.id),"Duplicate or invalid asset ID");all.add(a.id);assets.set(a.id,a);
      title(a.name,200);assert(["video","image","audio"].includes(a.type),"Invalid media type");
      if(a.type!=="image")finite(a.duration,1/FPS,24*3600,"source duration");
      if(a.hash!=null)assert(/^[0-9a-f]{64}$/i.test(a.hash),"Invalid SHA-256");
    }
    let count=0;
    for(const t of p.tracks){
      assert(checkId(t.id)&&!all.has(t.id),"Invalid track ID");all.add(t.id);title(t.name,80);
      assert(["visual","audio"].includes(t.kind)&&Array.isArray(t.clips),"Invalid track");
      for(const b of ["visible","muted","locked","solo"])assert(typeof t[b]==="boolean","Invalid track flag");
      const sorted=t.clips.slice().sort((a,b)=>a.start-b.start);
      let end=0,previous=null,previous2=null;
      for(const c of sorted){
        assert(++count<=4000&&checkId(c.id)&&!all.has(c.id),"Clip or ID limit exceeded");all.add(c.id);
        assert(compatible(t,c),"Media is incompatible with this track");
        integer(c.start,0,LIMIT-1,"clip start");integer(c.duration,1,LIMIT,"clip duration");assert(c.start+c.duration<=LIMIT,"Project exceeds 15 minutes");
        if(c.start<end){
          const overlap=end-c.start;
          assert(t.kind==="visual"&&previous&&previous.start<c.start&&c.start+c.duration>previous.start+previous.duration&&c.props?.transitionIn===overlap&&overlap<previous.duration&&overlap<c.duration&&(!previous2||previous2.start+previous2.duration<=c.start),"Clip overlap: apply a valid transition or move to another track");
        }
        end=c.start+c.duration;previous2=previous;previous=c;
        finite(c.speed,.1,8,"playback rate");finite(c.sourceIn,0,24*3600,"source trim");
        if(c.type==="text"){title(c.text,3000);assert(c.assetId===null,"Text must not reference media");}
        else{
          const a=assets.get(c.assetId);assert(a&&a.type===c.type,"Missing or incompatible source media");
          if(a.type!=="image"&&!c.freeze)assert(c.sourceIn+c.duration/FPS*c.speed<=a.duration+1e-7,"Source trim exceeds media");
          if(c.freeze)assert(c.type==="video"&&c.sourceIn<a.duration,"Freeze outside source");
        }
        const v=c.props;assert(v&&v.crop&&Array.isArray(v.keyframes),"Invalid clip controls");
        for(const [k,lo,hi] of [["x",-3,3],["y",-3,3],["scale",.05,10],["rotation",-360,360],["opacity",0,1],["brightness",0,3],["contrast",0,3],["saturation",0,3],["gain",0,2]])finite(v[k],lo,hi,k);
        if(v.vignette!==undefined)finite(v.vignette,0,1,"vignette");
        if(v.effect!==undefined)assert(["none","grayscale","sepia","warm","cool","cinematic"].includes(v.effect),"Invalid color effect");
        if(v.blur!==undefined)finite(v.blur,0,25,"blur");
        if(v.chroma!==undefined){assert(v.chroma&&typeof v.chroma.enabled==="boolean"&&/^#[0-9a-f]{6}$/i.test(v.chroma.color),"Invalid chroma key");finite(v.chroma.tolerance,0,.7,"chroma tolerance");finite(v.chroma.feather,0,.5,"chroma feather");}

        if(v.volumeKeys!==undefined){assert(Array.isArray(v.volumeKeys)&&v.volumeKeys.length<=500,"Invalid volume automation");let previous=-1;for(const k of v.volumeKeys){integer(k.frame,0,c.duration-1,"volume keyframe");assert(k.frame>previous,"Duplicate volume keyframe");finite(k.gain,0,1,"volume multiplier");previous=k.frame;}}

        for(const k of ["fadeIn","fadeOut","transitionIn","transitionOut"])integer(v[k],0,c.duration,k);
        assert(["contain","cover"].includes(v.fit),"Invalid fit");
        assert(TRANSITIONS.includes(v.transitionStyle),"Invalid transition");
        for(const k of ["left","top","right","bottom"])finite(v.crop[k],0,.95,"crop");
        assert(v.crop.left+v.crop.right<1&&v.crop.top+v.crop.bottom<1,"Crop removes entire image");
        if(v.titleStyle!==undefined)assert(typeof v.titleStyle==="string"&&/^[a-z0-9-]{1,40}$/.test(v.titleStyle),"Invalid title style");
        if(v.titleMotion!==undefined)assert(["fade","rise","slide","scale","wide","type","roll"].includes(v.titleMotion),"Invalid title motion");
        if(v.subtitle!==undefined)title(v.subtitle,500);
        if(v.fontSize!==undefined)finite(v.fontSize,.015,.3,"title size");
        for(const color of ["color","titleAccent","titleBg","dipColor"])if(v[color]!==undefined)assert(/^#[0-9a-f]{6}$/i.test(v[color]),"Invalid color");
        assert(v.keyframes.length<=500,"Too many keyframes");
        let prev=-1;for(const k of v.keyframes){integer(k.frame,0,c.duration-1,"keyframe");assert(k.frame>prev,"Duplicate keyframe");prev=k.frame;for(const [prop,lo,hi] of [["x",-3,3],["y",-3,3],["scale",.05,10],["rotation",-360,360],["opacity",0,1]])if(prop in k)finite(k[prop],lo,hi,prop);}
      }
    }
    assert(Array.isArray(p.markers)&&p.markers.length<=500,"Invalid markers");for(const m of p.markers){integer(m.frame,0,LIMIT,"marker time");title(m.label,100);}
    assert(p.planner&&Array.isArray(p.planner.storyboard)&&Array.isArray(p.planner.shots)&&typeof p.planner.script==="string"&&p.planner.script.length<=100000,"Invalid planner");
    assert(p.planner.storyboard.length<=200&&p.planner.shots.length<=300,"Planner row limit exceeded");
    const plannerIds=new Set();
    for(const row of p.planner.storyboard){assert(row&&checkId(row.id)&&!plannerIds.has(row.id),"Invalid storyboard row");plannerIds.add(row.id);
      for(const k of ["title","shotType","description","dialogue","audio","transition"])title(row[k],k==="dialogue"||k==="description"?2000:160);
      finite(row.seconds,.5,900,"planned shot duration");assert(row.assetId===null||assets.has(row.assetId),"Missing storyboard source");
    }
    for(const row of p.planner.shots){assert(row&&checkId(row.id)&&!plannerIds.has(row.id),"Invalid shot list row");plannerIds.add(row.id);
      for(const k of ["scene","shotId","framing","media","status","notes"])title(row[k],k==="notes"?2000:160);
      finite(row.seconds,.5,900,"shot duration");assert(["To film","Ready","Captured","Edited"].includes(row.status),"Invalid shot status");
    }
    return p;
  }
  function buildClip(p,a,at,duration){
    const type=a?.type||"text";
    const natural=type==="video"||type==="audio"?Math.floor(a.duration*FPS):5*FPS;
    return {id:id("clip"),assetId:a?.id||null,type,name:a?.name||"Text",text:type==="text"?"Your title here":"",start:at,duration:duration??natural,sourceIn:0,speed:1,freeze:false,props:defaults()};
  }
  function sourceAt(c,f){return c.sourceIn+(c.freeze?0:(f-c.start)/FPS*c.speed);}
  function keysAt(c,local){
    const v={...c.props};
    for(const k of ["x","y","scale","rotation","opacity"]){
      const list=[{frame:0,[k]:v[k]},...v.keyframes.filter(q=>k in q)];
      let left=list[0],right=null;
      for(const q of list){if(q.frame<=local)left=q;else{right=q;break;}}
      v[k]=right?left[k]+(right[k]-left[k])*(local-left.frame)/(right.frame-left.frame):left[k];
    }return v;
  }
  function volumeAt(c,local){const list=[{frame:0,gain:1},...(c.props.volumeKeys||[])];let left=list[0],right=null;for(const k of list){if(k.frame<=local)left=k;else{right=k;break;}}return right?left.gain+(right.gain-left.gain)*(local-left.frame)/(right.frame-left.frame):left.gain;}
  function gainAt(c,frame){const local=frame-c.start;if(local<0||local>=c.duration)return 0;return c.props.gain*volumeAt(c,local)*Math.min(1,c.props.fadeIn?local/c.props.fadeIn:1,c.props.fadeOut?(c.duration-local)/c.props.fadeOut:1);}
  function sliceVolume(c,left,right){const keys=c.props.volumeKeys;if(!keys?.length)return;const start=volumeAt(c,left),end=volumeAt(c,right-1);const next=keys.filter(k=>k.frame>=left&&k.frame<right).map(k=>({...k,frame:k.frame-left}));if(!next.some(k=>k.frame===0)&&start!==1)next.unshift({frame:0,gain:start});if(keys.some(k=>k.frame>=right)&&right-left>1&&!next.some(k=>k.frame===right-left-1))next.push({frame:right-left-1,gain:end});c.props.volumeKeys=next;}

  function active(p,frame){const solo=p.tracks.some(t=>t.solo);return p.tracks.flatMap(t=>t.visible&&(!solo||t.solo)?t.clips.filter(c=>c.start<=frame&&frame<c.start+c.duration).sort((a,b)=>a.start-b.start).map(c=>({track:t,clip:c,sourceTime:sourceAt(c,frame),localFrame:frame-c.start,props:keysAt(c,frame-c.start),gain:t.muted?0:p.masterGain*gainAt(c,frame)})):[]);}
  function sliceMotion(c,left,right){
    const keys=c.props.keyframes;if(!keys.length)return;
    const names=["x","y","scale","rotation","opacity"],start=keysAt(c,left),finish=keysAt(c,right-1);
    const next=keys.filter(k=>k.frame>=left&&k.frame<right).map(k=>({...k,frame:k.frame-left}));
    if(keys.some(k=>k.frame>=right)&&right-left>1&&!next.some(k=>k.frame===right-left-1))next.push({frame:right-left-1,...Object.fromEntries(names.map(k=>[k,finish[k]]))});
    for(const k of names)c.props[k]=start[k];c.props.keyframes=next;
  }
  function boundedProps(c){for(const k of ["fadeIn","fadeOut","transitionIn","transitionOut"])c.props[k]=Math.min(c.props[k],c.duration);c.props.keyframes=c.props.keyframes.filter(k=>k.frame<c.duration);if(c.props.volumeKeys)c.props.volumeKeys=c.props.volumeKeys.filter(k=>k.frame<c.duration);}
  class Engine{
    constructor(project=create()){this.project=validate(clone(project));this.undoStack=[];this.redoStack=[];this.clipboard=null;}
    edit(label,fn){const before=clone(this.project),next=clone(before);const result=fn(next);validate(next);this.undoStack.push({label,project:before});if(this.undoStack.length>100)this.undoStack.shift();this.project=next;this.redoStack=[];return result;}
    undo(){const step=this.undoStack.pop();if(!step)return false;this.redoStack.push({label:step.label,project:clone(this.project)});this.project=step.project;return true;}
    redo(){const step=this.redoStack.pop();if(!step)return false;this.undoStack.push({label:step.label,project:clone(this.project)});this.project=step.project;return true;}
    addAsset(asset){return this.edit("Import media",p=>{const a={...clone(asset),id:asset.id||id("asset")};p.assets.push(a);return a.id;});}
    insert(tid,aid,start,duration){return this.edit("Add clip",p=>{const t=trackBy(p,tid);assert(!t.locked,"Track locked");const c=buildClip(p,aid===null?null:assetBy(p,aid),start,duration);t.clips.push(c);return c.id;});}
    move(cid,tid,start){return this.edit("Move clip",p=>{const {track:t,clip:c}=clipBy(p,cid),dest=trackBy(p,tid);assert(!t.locked&&!dest.locked,"Track locked");t.clips=t.clips.filter(x=>x!==c);c.start=start;dest.clips.push(c);});}
    trim(cid,left,right){return this.edit("Trim clip",p=>{const {clip:c,track:t}=clipBy(p,cid);assert(!t.locked,"Track locked");integer(left,0,c.duration-1,"trim in");integer(right,left+1,c.duration,"trim out");sliceVolume(c,left,right);sliceMotion(c,left,right);c.start+=left;if(!c.freeze&&["video","audio"].includes(c.type))c.sourceIn+=left/FPS*c.speed;c.duration=right-left;boundedProps(c);});}
    split(cid,at){return this.edit("Split clip",p=>{const {clip:c,track:t}=clipBy(p,cid);assert(!t.locked,"Track locked");const local=at-c.start;integer(local,1,c.duration-1,"split point");const tail=clone(c);tail.id=id("clip");tail.start=at;tail.duration=c.duration-local;if(!tail.freeze&&["video","audio"].includes(tail.type))tail.sourceIn+=local/FPS*tail.speed;sliceVolume(tail,local,c.duration);sliceVolume(c,0,local);sliceMotion(tail,local,c.duration);sliceMotion(c,0,local);c.duration=local;boundedProps(c);boundedProps(tail);t.clips.push(tail);return tail.id;});}
    remove(cid,ripple=false){return this.edit(ripple?"Ripple delete":"Delete clip",p=>{const {clip:c,track:t}=clipBy(p,cid);assert(!t.locked,"Track locked");t.clips=t.clips.filter(x=>x!==c);if(ripple)for(const x of t.clips)if(x.start>=c.start+c.duration)x.start-=c.duration;});}
    copy(cid){this.clipboard=clone(clipBy(this.project,cid).clip);return true;}
    paste(tid,start){assert(this.clipboard,"Clipboard empty");return this.edit("Paste clip",p=>{const t=trackBy(p,tid);assert(!t.locked,"Track locked");const c=clone(this.clipboard);c.id=id("clip");c.start=start;t.clips.push(c);return c.id;});}
    updateClip(cid,changes){return this.edit("Adjust clip",p=>{const {clip:c,track:t}=clipBy(p,cid);assert(!t.locked,"Track locked");const allowable=["name","text","duration","sourceIn","speed","freeze"];for(const k of allowable)if(k in changes)c[k]=clone(changes[k]);if(changes.props)c.props={...c.props,...clone(changes.props)};boundedProps(c);});}
    detachAudio(cid,asset,tid,offset=0){return this.edit("Detach source audio",p=>{
      const {clip:c,track:t}=clipBy(p,cid);assert(!t.locked&&c.type==="video"&&!c.freeze&&c.props.gain>0,"Choose an unlocked video with enabled audio");
      const dest=trackBy(p,tid);assert(dest.kind==="audio"&&!dest.locked,"Choose an unlocked audio track");
      assert(!dest.clips.some(x=>x.start<c.start+c.duration&&x.start+x.duration>c.start),"Audio track already has a clip there");
      assert(asset.type==="audio","An actual decoded audio asset is required");const a={...clone(asset),id:asset.id||id("asset")};p.assets.push(a);
      const audio=buildClip(p,a,c.start,c.duration);audio.sourceIn=offset;audio.speed=c.speed;audio.props.gain=t.muted?0:c.props.gain;audio.props.fadeIn=c.props.fadeIn;audio.props.fadeOut=c.props.fadeOut;if(c.props.volumeKeys)audio.props.volumeKeys=clone(c.props.volumeKeys);dest.clips.push(audio);c.props.gain=0;return {assetId:a.id,clipId:audio.id};
    });}
    replaceClipMedia(cid,asset){return this.edit("Replace clip media",p=>{
      const {clip:c,track:t}=clipBy(p,cid);assert(!t.locked&&c.type!=="text","Choose an unlocked media clip");
      const a=p.assets.find(x=>x.id===asset.id)||clone(asset);assert(checkId(a.id),"Invalid source ID");
      assert(t.kind==="audio"?a.type==="audio":["image","video"].includes(a.type),"Replacement must match the track type");
      assert(a.type==="image"||a.duration+1e-7>=c.duration/FPS*c.speed,"Replacement is too short. Trim the clip or choose longer media.");
      if(!p.assets.some(x=>x.id===a.id))p.assets.push(a);
      c.assetId=a.id;c.type=a.type;c.sourceIn=0;c.freeze=false;
      if(a.type==="image")c.speed=1;
      if(a.type==="video"&&a.hasAudio===false)c.props.gain=0;
    });}
    addTrack(name,kind){return this.edit("Add track",p=>{const t=track(name,kind);p.tracks.push(t);return t.id;});}
    removeTrack(tid){return this.edit("Remove empty track",p=>{const t=trackBy(p,tid);assert(!t.locked&&t.clips.length===0,"Only unlocked empty tracks can be removed");p.tracks=p.tracks.filter(x=>x!==t);});}
    updateTrack(tid,changes){return this.edit("Adjust track",p=>{const t=trackBy(p,tid);for(const k of ["name","visible","muted","locked","solo"])if(k in changes)t[k]=changes[k];});}
    reorderTrack(tid,index){return this.edit("Reorder track",p=>{integer(index,0,p.tracks.length-1,"track index");const t=trackBy(p,tid);p.tracks=p.tracks.filter(x=>x!==t);p.tracks.splice(index,0,t);});}
    projectSettings(settings){return this.edit("Project settings",p=>{for(const k of ["background","masterGain"])if(k in settings)p[k]=settings[k];});}
    mode(mode){return this.edit("Switch mode",p=>{p.mode=mode;});}
    format(format){return this.edit("Change format",p=>{p.format=format;});}
    applyTransition(cid,style,duration){return this.edit("Apply adjacent transition",p=>{
      const {clip:c,track:t}=clipBy(p,cid);assert(!t.locked&&t.kind==="visual","Choose an unlocked visual track");
      assert(TRANSITIONS.includes(style),"Unknown transition");integer(duration,0,300,"transition duration");
      const ordered=t.clips.slice().sort((a,b)=>a.start-b.start),i=ordered.findIndex(x=>x.id===cid);
      assert(i>0,"Choose the incoming clip after another visual clip.");
      const prev=ordered[i-1],prevEnd=prev.start+prev.duration,oldOverlap=prevEnd-c.start;
      assert(oldOverlap>=0&&oldOverlap<Math.min(prev.duration,c.duration),"Clips must touch or already have a valid transition.");
      assert(duration<Math.min(prev.duration,c.duration),"Transition must be shorter than both clips.");
      const delta=oldOverlap-duration;for(let j=i;j<ordered.length;j++)ordered[j].start+=delta;
      c.props.transitionIn=duration;c.props.transitionStyle=style;prev.props.transitionOut=0;if(prev.type==="video")prev.props.fadeOut=duration;if(c.type==="video")c.props.fadeIn=duration;
    });}
    marker(frame,label){return this.edit("Add marker",p=>{p.markers.push({frame,label});});}
    snap(frame,threshold=4){const points=[0,...this.project.markers.map(m=>m.frame),...this.project.tracks.flatMap(t=>t.clips.flatMap(c=>[c.start,c.start+c.duration]))];const nearest=points.sort((a,b)=>Math.abs(a-frame)-Math.abs(b-frame))[0];return Math.abs(nearest-frame)<=threshold?nearest:frame;}
  }
  function wavSegment(channels,sampleRate,from,to,maxBytes=120*1024*1024){
    assert(Array.isArray(channels)&&channels.length>=1&&channels.length<=2,"Mono or stereo audio required");integer(sampleRate,8000,192000,"Audio sample rate");
    const length=Math.min(...channels.map(c=>c.length));integer(from,0,length-1,"Audio start");integer(to,from+1,length,"Audio end");
    const count=to-from,bytes=count*channels.length*2;assert(bytes+44<=maxBytes,"Audio slice exceeds the local size limit. Trim the video shorter first.");
    const buffer=new ArrayBuffer(bytes+44),view=new DataView(buffer),str=(at,s)=>{for(let i=0;i<s.length;i++)view.setUint8(at+i,s.charCodeAt(i));};
    str(0,"RIFF");view.setUint32(4,bytes+36,true);str(8,"WAVE");str(12,"fmt ");view.setUint32(16,16,true);view.setUint16(20,1,true);view.setUint16(22,channels.length,true);view.setUint32(24,sampleRate,true);view.setUint32(28,sampleRate*channels.length*2,true);view.setUint16(32,channels.length*2,true);view.setUint16(34,16,true);str(36,"data");view.setUint32(40,bytes,true);
    for(let i=0;i<count;i++)for(let c=0;c<channels.length;c++){const sample=Math.max(-1,Math.min(1,Number.isFinite(channels[c][from+i])?channels[c][from+i]:0));view.setInt16(44+(i*channels.length+c)*2,Math.round(sample*(sample<0?32768:32767)),true);}return buffer;
  }
  function waveform(channels,sampleRate,startSeconds,durationSeconds,bins=48){
    assert(Array.isArray(channels)&&channels.length>0&&channels.length<=32,"Audio channels required");
    finite(sampleRate,1,384000,"Sample rate");finite(startSeconds,0,86400,"Waveform start");finite(durationSeconds,0,86400,"Waveform duration");integer(bins,4,240,"Waveform bars");
    const length=Math.min(...channels.map(c=>c.length)),start=Math.min(length,Math.floor(startSeconds*sampleRate)),end=Math.min(length,Math.ceil((startSeconds+durationSeconds)*sampleRate)),span=end-start;
    return Array.from({length:bins},(_,i)=>{const lo=start+Math.floor(i*span/bins),hi=start+Math.floor((i+1)*span/bins);let peak=0;const stride=Math.max(1,Math.floor((hi-lo)/4096));for(let j=lo;j<hi;j+=stride)for(const c of channels){const v=Math.abs(c[j]||0);if(Number.isFinite(v))peak=Math.max(peak,v);}return Math.min(1,peak);});
  }
  return {FPS,LIMIT,VERSION,FORMATS,TRANSITIONS,waveform,wavSegment,Engine,newClip:buildClip,create,validate,extent,sourceAt,keysAt,gainAt,volumeAt,active,clipBy,assetBy,trackBy,clone};
});
