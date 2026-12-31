/* Same-origin and local-only media preview, audio transport and real browser export. */
(function(root){
"use strict";
const E=root.WatfordVideoEngine,R=root.WatfordVideoRender,S=root.WatfordVideoStorage;
const $=id=>document.getElementById(id);
const assert=(x,m)=>{if(!x)throw new Error(m);};
const delay=ms=>new Promise(r=>setTimeout(r,ms));
function waitEvent(target,type,timeout=12000){return new Promise((resolve,reject)=>{const timer=setTimeout(()=>{clean();reject(new Error("Media did not respond in time."));},timeout);const ok=()=>{clean();resolve(target);},bad=()=>{clean();reject(new Error("This browser could not decode the media."));},clean=()=>{clearTimeout(timer);target.removeEventListener(type,ok);target.removeEventListener("error",bad);};target.addEventListener(type,ok,{once:true});target.addEventListener("error",bad,{once:true});});}
function typeOf(file){const mime=file.type.toLowerCase();if(mime.startsWith("video/"))return "video";if(mime.startsWith("audio/"))return "audio";if(["image/jpeg","image/png","image/webp"].includes(mime))return "image";throw new Error("Choose a supported video, audio, JPG, PNG or WebP file.");}
const STOCK_ROOT="/images/academy/video-stock/", STOCK_ARCHIVE="https://raw.githubusercontent.com/MrWatford/MrWatford.github.io/d59840d9386b457b4c97f542e9aff41dcdd78c90/";
let retiredStock=null;
async function retiredBlob(asset,url){
 if(!retiredStock)retiredStock=fetch(new URL(STOCK_ROOT+"retired-stock.json",location.origin),{credentials:"same-origin"}).then(r=>{if(!r.ok)throw Error("Retired media list unavailable.");return r.json();}).catch(e=>{retiredStock=null;throw e;});
 const records=await retiredStock, item=Object.hasOwn(records,asset.id)?records[asset.id]:null;
 assert(item&&url.pathname==="/"+item.path&&item.hash===asset.hash&&/^images\/academy\/video-stock\/(photos|videos|audio)\/[A-Za-z0-9_.-]+$/.test(item.path),"Unable to load "+asset.name+". Import the original file or open a portable project backup.");
 const r=await fetch(STOCK_ARCHIVE+item.path,{credentials:"omit",referrerPolicy:"no-referrer"});
 assert(r.ok,"Archived stock media is temporarily unavailable. Your project is still saved on this device.");
 const raw=await r.blob();return new Blob([raw],{type:item.mime});
}
class MediaBin{
 constructor(){this.blobs=new Map();this.urls=new Map();this.elements=new Map();this.decoded=new Map();}
 async probe(file){
  const type=typeOf(file);assert(file.size>0&&file.size<=150*1024*1024,"Individual media files must be 150 MB or smaller.");
  assert(await S.signature(file,file.type),"File content does not match its media type.");
  const hash=await S.hash(file);const url=URL.createObjectURL(file);
  try{
   if(type==="image"){const img=new Image();const done=waitEvent(img,"load");img.src=url;await done;return{name:file.name.slice(0,200),type,width:img.naturalWidth,height:img.naturalHeight,hash,mime:file.type,hasAudio:false};}
   const media=document.createElement(type==="video"?"video":"audio");media.preload="metadata";media.muted=true;const done=waitEvent(media,"loadedmetadata");media.src=url;await done;let duration=media.duration;if(!Number.isFinite(duration)){try{const seek=waitEvent(media,"seeked",4000);media.currentTime=1e6;await seek;duration=Number.isFinite(media.duration)?media.duration:media.currentTime;media.currentTime=0;}catch{}}assert(Number.isFinite(duration)&&duration>0&&duration<=86400,"Media duration is unsupported.");return{name:file.name.slice(0,200),type,duration,hash,mime:file.type,width:media.videoWidth||0,height:media.videoHeight||0,hasAudio:type==="audio"?true:null};
  }finally{URL.revokeObjectURL(url);}
 }
 set(id,blob){assert(blob instanceof Blob,"Missing media binary");if(this.urls.has(id))URL.revokeObjectURL(this.urls.get(id));for(const [k,v] of this.elements)if(k.startsWith(id+"|")){v.pause?.();v.removeAttribute("src");this.elements.delete(k);}this.urls.delete(id);this.decoded.delete(id);this.blobs.set(id,blob);}
 async get(asset){if(this.blobs.has(asset.id))return this.blobs.get(asset.id);if(!asset.src)throw new Error("Local media is missing: "+asset.name);const url=new URL(asset.src,location.href);assert(url.origin===location.origin&&url.pathname.includes("/images/academy/video-stock/"),"Only built-in same-origin stock sources are supported.");const result=await fetch(url,{credentials:"same-origin"});const blob=result.ok?await result.blob():await retiredBlob(asset,url);assert(await S.hash(blob)===asset.hash,"Stock media integrity check failed.");this.set(asset.id,blob);return blob;}
 async url(asset){if(!this.urls.has(asset.id))this.urls.set(asset.id,URL.createObjectURL(await this.get(asset)));return this.urls.get(asset.id);}
 async element(asset,clip){const k=asset.id+"|"+clip.id;if(this.elements.has(k))return this.elements.get(k);const url=await this.url(asset);const element=asset.type==="image"?new Image():document.createElement("video");if(asset.type==="image"){const done=waitEvent(element,"load");element.src=url;await done;}else{element.muted=true;element.playsInline=true;element.preload="auto";const done=waitEvent(element,"loadeddata");element.src=url;await done;}this.elements.set(k,element);return element;}
 async frame(asset,seconds,clip,playing=false){
  const element=await this.element(asset,clip);if(asset.type==="image")return element;const target=Math.max(0,Math.min(element.duration-.005,seconds));
  if(playing&&!clip.freeze){if(Math.abs(element.currentTime-target)>.20){const seek=waitEvent(element,"seeked");element.currentTime=target;await seek;}if(element.paused){element.playbackRate=clip.speed;await element.play().catch(()=>{});}}
  else{element.pause();if(Math.abs(element.currentTime-target)>.007){const seek=waitEvent(element,"seeked");element.currentTime=target;await seek;}}
  return element;
 }
 pauseAll(){for(const e of this.elements.values())e.pause?.();}
 pauseInactive(ids){for(const [key,e] of this.elements)if(!ids.has(key))e.pause?.();}
 async decode(asset,ctx){if(asset.type==="image"||asset.hasAudio===false)return null;if(this.decoded.has(asset.id))return this.decoded.get(asset.id);try{const b=await this.get(asset);const decoded=await ctx.decodeAudioData(await b.arrayBuffer());this.decoded.set(asset.id,decoded);return decoded;}catch(e){throw new Error("Cannot verify audio in "+asset.name+". If this clip is silent, set its volume to zero or mute its track; otherwise use a source with supported audio.");}}
 async preload(project){for(const asset of project.assets)await this.get(asset);for(const t of project.tracks)for(const c of t.clips)if(c.type==="video"||c.type==="image")await this.element(E.assetBy(project,c.assetId),c);}
 close(){this.pauseAll();for(const e of this.elements.values())e.removeAttribute("src");for(const url of this.urls.values())URL.revokeObjectURL(url);this.urls.clear();this.elements.clear();this.blobs.clear();this.decoded.clear();}
}
class AudioClock{
 constructor(bin){this.bin=bin;this.context=null;this.nodes=[];this.output=null;}
 async init(){if(!this.context){const C=window.AudioContext||window.webkitAudioContext;assert(C,"Web Audio is unavailable.");this.context=new C();}await this.context.resume();return this.context;}
 async prepare(project){const ctx=await this.init();const solo=project.tracks.some(t=>t.solo),ids=new Set();for(const t of project.tracks){if(t.muted||(solo&&!t.solo))continue;for(const c of t.clips)if((c.type==="audio"||c.type==="video")&&!c.freeze&&c.props.gain>0)ids.add(c.assetId);}for(const id of ids)await this.bin.decode(E.assetBy(project,id),ctx);}
 start(project,frame,{monitor=true,destination=null,delay=.08}={}){
  this.stop();const ctx=this.context,when=ctx.currentTime+delay;const master=ctx.createGain();master.gain.value=project.masterGain;this.output=master;if(monitor)master.connect(ctx.destination);if(destination)master.connect(destination);const solo=project.tracks.some(t=>t.solo);
  for(const t of project.tracks){if(t.muted||(solo&&!t.solo))continue;for(const c of t.clips){
   if(!["video","audio"].includes(c.type)||c.freeze||c.props.gain===0||c.start+c.duration<=frame)continue;
   const buffer=this.bin.decoded.get(c.assetId);if(!buffer)continue;
   const local=Math.max(0,frame-c.start),start=when+Math.max(0,c.start-frame)/E.FPS,remaining=(c.duration-local)/E.FPS;
   const offset=c.sourceIn+local/E.FPS*c.speed;if(offset>=buffer.duration)continue;
   const source=ctx.createBufferSource(),gain=ctx.createGain();source.buffer=buffer;source.playbackRate.value=c.speed;source.connect(gain);gain.connect(master);
   const count=Math.max(2,Math.ceil(remaining*E.FPS)+1),curve=new Float32Array(count);
   for(let i=0;i<count;i++){const at=Math.min(c.start+c.duration-1e-6,c.start+local+i*(c.duration-local)/(count-1));curve[i]=E.gainAt(c,at);}
   gain.gain.setValueCurveAtTime(curve,start,remaining);
   source.start(start,offset,Math.min(buffer.duration-offset,remaining*c.speed));this.nodes.push({source,gain});
  }}return when;
 }
 stop(){for(const {source,gain} of this.nodes){try{source.stop();}catch{}source.disconnect();gain.disconnect();}this.nodes=[];this.output?.disconnect();this.output=null;}
 async close(){this.stop();await this.context?.close();this.context=null;}
}
function formats(){if(typeof MediaRecorder==="undefined")return [];return [{label:"MP4 (H.264/AAC)",mime:"video/mp4;codecs=avc1.42E01E,mp4a.40.2",ext:"mp4"},{label:"MP4",mime:"video/mp4",ext:"mp4"},{label:"WebM (VP9/Opus)",mime:"video/webm;codecs=vp9,opus",ext:"webm"},{label:"WebM (VP8/Opus)",mime:"video/webm;codecs=vp8,opus",ext:"webm"},{label:"WebM",mime:"video/webm",ext:"webm"}].filter(x=>MediaRecorder.isTypeSupported(x.mime)).filter((x,i,a)=>a.findIndex(y=>y.ext===x.ext)===i);}
async function validateRecording(blob,kind,expected,w,h){assert(blob.size>500,"The export did not contain a playable video.");assert(await S.signature(blob,kind==="mp4"?"video/mp4":"video/webm"),"The resulting file does not match its selected container.");const v=document.createElement("video");v.muted=true;v.preload="metadata";const url=URL.createObjectURL(blob);
 try{const ready=waitEvent(v,"loadedmetadata");v.src=url;await ready;assert(v.videoWidth===w&&v.videoHeight===h,"The encoded video dimensions were incorrect.");if(!Number.isFinite(v.duration)){try{const seek=waitEvent(v,"seeked",4000);v.currentTime=1e6;await seek;}catch{}}assert(Number.isFinite(v.duration),"The browser could not verify the resulting video duration.");assert(Math.abs(v.duration-expected)<=Math.max(.35,expected*.04),"The recording duration was not close enough to the project duration.");return {width:v.videoWidth,height:v.videoHeight,duration:v.duration};}finally{URL.revokeObjectURL(url);}
}
async function exportProject(project,bin,opts){
 const total=E.extent(project);assert(total>0,"Add clips before exporting.");assert(total<=E.LIMIT,"Project exceeds 15 minutes.");const list=formats(),format=list.find(x=>x.ext===opts.format);assert(format,"Selected recording format is not supported.");
 const canvas=document.createElement("canvas"),size=R.canvasSize(project,opts.resolution||720);canvas.width=size.width;canvas.height=size.height;
 const audio=new AudioClock(bin);let recorder=null,stream=null,cancelled=false;const chunks=[];
 const compositor=new R.Compositor(canvas,(a,t,c)=>bin.frame(a,t,c,true));
 try{
  await bin.preload(project);await audio.prepare(project);
  const ctx=audio.context,output=ctx.createMediaStreamDestination();
  const exportFps=[15,24,30].includes(opts.fps)?opts.fps:30;const cvstream=canvas.captureStream(exportFps),vtrack=cvstream.getVideoTracks()[0];assert(vtrack,"Canvas video capture unavailable.");
  stream=new MediaStream([...cvstream.getVideoTracks(),...output.stream.getAudioTracks()]);
  const bitrate=opts.quality==="high"?8000000:opts.quality==="fast"?2200000:4200000;
  recorder=new MediaRecorder(stream,{mimeType:format.mime,videoBitsPerSecond:bitrate,audioBitsPerSecond:128000});
  const stopped=new Promise((resolve,reject)=>{recorder.ondataavailable=e=>{if(e.data.size)chunks.push(e.data);};recorder.onstop=resolve;recorder.onerror=e=>reject(e.error||new Error("Recording failed."));});
  await compositor.draw(project,0,{resolution:opts.resolution||720});const begin=audio.start(project,0,{monitor:false,destination:output,delay:.15});while(ctx.currentTime<begin)await delay(5);
  recorder.start(500);const duration=total/E.FPS,expected=Math.ceil(duration*exportFps),start=performance.now();let last=-1,rendered=0;
  while((performance.now()-start)/1000<duration){
   if(opts.signal?.aborted){cancelled=true;break;}
   const outputFrame=Math.min(expected-1,Math.floor((performance.now()-start)/1000*exportFps)),frame=Math.min(total-1,Math.floor(outputFrame*E.FPS/exportFps));
   if(outputFrame<=last){await delay(4);continue;}
   await compositor.draw(project,frame,{resolution:opts.resolution||720});vtrack.requestFrame?.();last=outputFrame;rendered++;opts.progress?.(Math.min(1,(outputFrame+1)/expected));await delay(1);
  }
  recorder.stop();await stopped;audio.stop();bin.pauseAll();
  if(cancelled)throw new Error("Export cancelled; your project is unchanged.");
  const blob=new Blob(chunks,{type:recorder.mimeType.split(";")[0]});
  const meta=await validateRecording(blob,format.ext,duration,size.width,size.height);
  if(project.masterGain>0&&project.tracks.some(t=>!t.muted&&(!project.tracks.some(x=>x.solo)||t.solo)&&t.clips.some(c=>{if(c.freeze||c.props.gain<=0)return false;const buffer=bin.decoded.get(c.assetId);if(!buffer)return false;const data=buffer.getChannelData(0),from=Math.floor(c.sourceIn*buffer.sampleRate),to=Math.min(data.length,Math.ceil((c.sourceIn+c.duration/E.FPS*c.speed)*buffer.sampleRate));for(let i=from;i<to;i+=100)if(Math.abs(data[i])>.005)return true;return false;}))){let recorded;try{recorded=await ctx.decodeAudioData(await blob.arrayBuffer());}catch{throw new Error("This browser cannot independently decode the exported soundtrack. Try another supported format or save your editable project.");}let peak=0;const data=recorded.getChannelData(0);for(let i=0;i<data.length;i+=25)peak=Math.max(peak,Math.abs(data[i]));assert(peak>.0001,"The exported soundtrack was silent. Your project has not been lost.");}
  if(rendered/expected<.8)throw new Error("This device rendered "+rendered+" of "+expected+" expected frames at "+exportFps+" fps. Select a lower frame rate/resolution or simplify the film to avoid a choppy export.");
  return {blob,format,meta,rendered,total:expected,fps:exportFps};
 }finally{if(recorder&&recorder.state!=="inactive")recorder.stop();stream?.getTracks().forEach(t=>t.stop());bin.pauseAll();await audio.close();}
}
root.WatfordBrowserMedia={MediaBin,AudioClock,formats,exportProject,waitEvent,typeOf};
})(globalThis);
