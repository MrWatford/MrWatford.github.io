/* Explicitly student-initiated, local capture. No media permissions until Start. */
(function(root,factory){const a=factory();if(typeof module==="object"&&module.exports)module.exports=a;else root.WatfordVideoRecording=a;})(globalThis,function(){
"use strict";
const cap=145*1024*1024;
function supported(kind,Recorder=globalThis.MediaRecorder){if(!Recorder)return [];return (kind==="camera"?["video/webm;codecs=vp8","video/webm","video/mp4"]:["audio/webm;codecs=opus","audio/mp4","audio/ogg;codecs=opus","audio/webm"]).filter(m=>Recorder.isTypeSupported(m));}
function stopTracks(stream){for(const t of stream?.getTracks?.()||[])try{t.stop();}catch{}}
class Capture{
 constructor({mediaDevices=globalThis.navigator?.mediaDevices,Recorder=globalThis.MediaRecorder,now=()=>performance.now(),onLimit=()=>{},maxBytes=cap}={}){this.devices=mediaDevices;this.Recorder=Recorder;this.now=now;this.onLimit=onLimit;this.maxBytes=maxBytes;this.state="idle";this.token=0;this.chunks=[];this.stream=null;this.recorder=null;this.total=0;this.started=0;}
 async start(kind,preview){if(this.state!=="idle")throw Error("A capture is already open.");if(!["camera","microphone"].includes(kind))throw Error("Choose a valid capture type.");const types=supported(kind,this.Recorder);if(!types.length||!this.devices?.getUserMedia)throw Error("Local recording is not supported in this browser. Import a file or use the practice sample.");this.state="requesting";const token=++this.token;this.kind=kind;
  let stream;try{stream=await this.devices.getUserMedia(kind==="camera"?{video:{width:{ideal:960},height:{ideal:540}},audio:false}:{audio:true,video:false});if(token!==this.token){stopTracks(stream);throw Error("Recording cancelled.");}this.stream=stream;this.chunks=[];this.total=0;if(preview)preview.srcObject=stream;
   const recorder=new this.Recorder(stream,{mimeType:types[0],...(kind==="camera"?{videoBitsPerSecond:1500000}:{audioBitsPerSecond:96000})});this.recorder=recorder;this.done=new Promise((resolve,reject)=>{
    recorder.ondataavailable=e=>{if(e.data?.size){this.total+=e.data.size;if(this.total>this.maxBytes){this.oversized=true;if(recorder.state!=="inactive")recorder.stop();return;}this.chunks.push(e.data);}};
    recorder.onerror=e=>{stopTracks(stream);this.state="idle";reject(e.error||Error("Recording failed."));};
    recorder.onstop=()=>{stopTracks(stream);clearTimeout(this.timer);this.state="idle";const mime=(recorder.mimeType||types[0]).split(";")[0];if(this.oversized||this.cancelled||!this.total){resolve(null);return;}resolve({blob:new Blob(this.chunks,{type:mime}),kind,duration:Math.max(0,(this.now()-this.started)/1000)});};
   });this.done.catch(()=>{});this.cancelled=false;this.oversized=false;this.started=this.now();recorder.start(500);this.state="recording";this.timer=setTimeout(()=>{if(recorder.state!=="inactive"){recorder.stop();this.onLimit();}},180000);return stream;
  }catch(e){stopTracks(stream);if(token===this.token)this.state="idle";throw e;}}
 async stop(){if(this.state!=="recording"&&this.recorder?.state==="inactive"&&this.done)return this.done;if(this.state!=="recording")throw Error("Start recording first.");if(this.recorder.state!=="inactive")this.recorder.stop();return this.done;}
 cancel(){++this.token;this.cancelled=true;clearTimeout(this.timer);if(this.recorder&&this.recorder.state!=="inactive")try{this.recorder.stop();}catch{}stopTracks(this.stream);this.stream=null;this.state="idle";}
}
return{Capture,supported};
});
