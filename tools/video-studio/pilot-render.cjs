const fs=require('node:fs'),path=require('node:path'),os=require('node:os'),assert=require('node:assert/strict'),{spawn,execFileSync}=require('node:child_process'),{once}=require('node:events'),{createCanvas,ImageData}=require('@napi-rs/canvas');global.crypto=require('node:crypto').webcrypto;
const E=require('../../js/academy/video/engine.js'),R=require('../../js/academy/video/render.js'),S=require('../../js/academy/video/storage.js'),catalog=require('../../images/academy/video-stock/catalog.json');
const base=path.join(__dirname,'../..'),outputs=path.join(base,'pilot-output');fs.mkdirSync(outputs,{recursive:true});const tmp=fs.mkdtempSync(path.join(os.tmpdir(),'watford-pilot-'));
const fileOf=a=>path.resolve(base,a.src.replace('../../../',''));
function run(args,opt={}){return execFileSync('ffmpeg',['-v','error','-y',...args],{maxBuffer:240*1024*1024,...opt});}
(async()=>{
 const e=new E.Engine(E.create('Earth from orbit'));const t=e.project.tracks[2].id,over=e.project.tracks[3].id,at=e.project.tracks[0].id;
 const videos=catalog.assets.filter(a=>a.type==='video'),music=catalog.assets.find(a=>a.type==='audio');for(const a of [...videos,music])e.addAsset(a);
 const first=e.insert(t,videos[0].id,0,90),second=e.insert(t,videos[1].id,90,90);e.updateClip(first,{props:{transitionOut:8}});e.updateClip(second,{props:{transitionIn:8}});
 const title=e.insert(over,null,0,90);e.updateClip(title,{text:'EARTH FROM ORBIT',props:{fontSize:.055,y:-.35,transitionIn:10,transitionOut:10,color:'#ffffff'}});
 const title2=e.insert(over,null,90,90);e.updateClip(title2,{text:'The northern lights',props:{fontSize:.055,y:-.35,transitionIn:12,transitionOut:12,color:'#ffffff'}});
 const audio=e.insert(at,music.id,0,180);e.updateClip(audio,{props:{gain:.8,fadeIn:10,fadeOut:20}});
 const decoded=new Map;
 for(const a of videos){const stream=run(['-i',fileOf(a),'-map','0:v:0','-an','-t','3.1','-vf','scale=640:360,fps=30','-pix_fmt','rgba','-f','rawvideo','-']);assert(stream.length>=90*640*360*4);decoded.set(a.id,stream);}
 const pcm=run(['-i',fileOf(music),'-vn','-ac','2','-ar','48000','-t','6.1','-f','f32le','-']);const body=new Float32Array(pcm.buffer.slice(pcm.byteOffset,pcm.byteOffset+pcm.byteLength));const l=new Float32Array(body.length/2),r=new Float32Array(body.length/2);for(let i=0;i<l.length;i++){l[i]=body[i*2];r[i]=body[i*2+1];}
 const mixed=R.renderAudio(e.project,new Map([[music.id,{sampleRate:48000,channels:[l,r]}]]));assert(mixed.peak>.02&&!mixed.clipped);
 const interleaved=new Float32Array(mixed.channels[0].length*2);for(let i=0;i<mixed.channels[0].length;i++){interleaved[2*i]=mixed.channels[0][i];interleaved[2*i+1]=mixed.channels[1][i];}
 const audioFile=path.join(tmp,'mix.f32');fs.writeFileSync(audioFile,Buffer.from(interleaved.buffer));const preview=createCanvas(1280,720),source=createCanvas(640,360);
 const comp=new R.Compositor(preview,async(a,t)=>{const raw=decoded.get(a.id),n=Math.min(Math.floor(raw.length/(640*360*4))-1,Math.max(0,Math.round(t*30))),start=n*640*360*4;source.getContext('2d').putImageData(new ImageData(new Uint8ClampedArray(raw.subarray(start,start+640*360*4)),640,360),0,0);return source;});
 const output=path.join(outputs,'Earth_from_Orbit_Pilot.mp4');const encoder=spawn('ffmpeg',['-v','error','-y','-f','rawvideo','-pix_fmt','rgba','-s','1280x720','-r','30','-i','pipe:0','-f','f32le','-ar','48000','-ac','2','-i',audioFile,'-map','0:v:0','-map','1:a:0','-c:v','libx264','-preset','veryfast','-crf','24','-threads','2','-pix_fmt','yuv420p','-c:a','aac','-b:a','128k','-movflags','+faststart','-shortest',output],{stdio:['pipe','ignore','inherit']});
 const closed=once(encoder,'close');for(let frame=0;frame<180;frame++){await comp.draw(e.project,frame);if([45,120].includes(frame))fs.writeFileSync(path.join(outputs,'frame-'+frame+'.png'),preview.toBuffer('image/png'));const data=preview.getContext('2d').getImageData(0,0,1280,720).data;if(!encoder.stdin.write(Buffer.from(data.buffer,data.byteOffset,data.byteLength)))await once(encoder.stdin,'drain');}encoder.stdin.end();const [exit]=await closed;assert.equal(exit,0);
 const probe=JSON.parse(execFileSync('ffprobe',['-v','error','-show_entries','stream=codec_name,codec_type,width,height:format=duration','-of','json',output]));assert.equal(probe.streams[0].width,1280);assert.equal(probe.streams[0].height,720);assert(probe.streams.some(x=>x.codec_type==='audio'));assert(Math.abs(Number(probe.format.duration)-6)<.1);
 const packed=await S.pack(e.project,async id=>{const a=catalog.assets.find(a=>a.id===id);return new Blob([fs.readFileSync(fileOf(a))],{type:a.type==='video'?'video/mp4':'audio/mpeg'});});
 const unpacked=await S.unpack(packed);assert.equal(unpacked.media.size,3);assert.deepEqual(unpacked.project,e.project);fs.writeFileSync(path.join(outputs,'Earth_from_Orbit_Pilot.watfordvideo'),Buffer.from(await packed.arrayBuffer()));
 console.log('PASS actual 720p H.264/AAC six-second export:',probe,'mixed peak',mixed.peak,'portable archive',packed.size);
 fs.rmSync(tmp,{recursive:true,force:true});
})().catch(e=>{console.error(e);process.exitCode=1});
