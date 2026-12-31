const assert=require("node:assert/strict"),{Capture,supported}=require("../../js/academy/video/recording");
class FakeRecorder{
 static isTypeSupported(m){return m.includes("webm");}
 constructor(stream,opts){this.stream=stream;this.mimeType=opts.mimeType;this.state="inactive";}
 start(){this.state="recording";}
 stop(){this.state="inactive";this.ondataavailable?.({data:new Blob(["data"],{type:"audio/webm"})});this.onstop?.();}
}
(async()=>{let requests=0,stops=0,now=0;const track={stop(){stops++}},stream={getTracks:()=>[track]},devices={async getUserMedia(constraints){requests++;assert.equal(constraints.video,false);assert.equal(constraints.audio,true);return stream;}};
 const c=new Capture({mediaDevices:devices,Recorder:FakeRecorder,now:()=>now});assert.equal(requests,0);await c.start("microphone");assert.equal(requests,1);assert.equal(c.state,"recording");now=1350;const r=await c.stop();assert(r.blob.size>0&&r.blob.type==="audio/webm"&&r.duration===1.35);assert.equal(stops,1);assert.equal(c.state,"idle");
 const camera=new Capture({mediaDevices:{async getUserMedia(constraints){assert.equal(constraints.audio,false);return stream;}},Recorder:FakeRecorder,now:()=>now});await camera.start("camera");camera.cancel();assert.equal(camera.state,"idle");assert.equal(await camera.done,null);
 let allow;const waiting=new Capture({mediaDevices:{getUserMedia:()=>new Promise(resolve=>allow=resolve)},Recorder:FakeRecorder});const start=waiting.start("microphone");waiting.cancel();allow(stream);await assert.rejects(start,/cancelled/);
 const denied=new Capture({mediaDevices:{async getUserMedia(){throw Error("Permission denied");}},Recorder:FakeRecorder});await assert.rejects(denied.start("microphone"),/Permission denied/);assert.equal(denied.state,"idle");
 assert(supported("camera",FakeRecorder).length);console.log("PASS local capture state machine, explicit permission, camera no audio, stop/discard, denied and pending permission cancellation (mock device; no actual recording).");
})().catch(e=>{console.error(e);process.exit(1)});
