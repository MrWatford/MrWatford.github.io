const fs=require('node:fs'),path=require('node:path'),os=require('node:os'),assert=require('node:assert/strict'),{spawn,execFileSync}=require('node:child_process'),{once}=require('node:events'),{createCanvas,ImageData,loadImage}=require('@napi-rs/canvas');
const E=require('../../js/academy/video/engine'),R=require('../../js/academy/video/render'),L=require('../../js/academy/video/lessons'),F=require('./lesson-fixtures.cjs');
const base=path.resolve(__dirname,'../..'),out=path.join(base,'images/academy/video-stock/lesson-demos');fs.mkdirSync(out,{recursive:true});const W=960,H=540,FPS=24,sourceW=480,sourceH=270,SFPS=15;
const all=[...F.cat,F.extra],sources=new Map(),audio=new Map(),buffers=new Map();
const sourceFile=a=>path.resolve(base,(a.src||all.find(x=>x.id===a.demoSource)?.src||"").replace("../../../",""));
const run=(args,opt={})=>execFileSync('ffmpeg',['-v','error','-y',...args],{maxBuffer:130*1024*1024,...opt});
async function prep(a){
 if(a.type==='image'){if(!sources.has(a.id))sources.set(a.id,await loadImage(sourceFile(a)));return;}
 if(a.type==='video'){if(!sources.has(a.id)){const bytes=run(['-i',sourceFile(a),'-map','0:v:0','-an','-vf','scale='+sourceW+':'+sourceH+':force_original_aspect_ratio=decrease,pad='+sourceW+':'+sourceH+':(ow-iw)/2:(oh-ih)/2,fps='+SFPS,'-pix_fmt','rgba','-f','rawvideo','-']);sources.set(a.id,bytes);buffers.set(a.id,createCanvas(sourceW,sourceH));}return;}
 if(!audio.has(a.id)){const raw=run(['-i',sourceFile(a),'-vn','-ac','2','-ar','48000','-f','f32le','-']),f=new Float32Array(raw.buffer.slice(raw.byteOffset,raw.byteOffset+raw.byteLength)),l=new Float32Array(f.length/2),r=new Float32Array(f.length/2);for(let i=0;i<l.length;i++){l[i]=f[i*2];r[i]=f[i*2+1];}audio.set(a.id,{sampleRate:48000,channels:[l,r]});}
}
async function resolve(a,t,c){await prep(a);const x=sources.get(a.id);if(a.type==='image')return x;const canvas=buffers.get(a.id),frame=Math.min(Math.floor(x.length/(sourceW*sourceH*4))-1,Math.max(0,Math.floor(t*SFPS))),at=frame*sourceW*sourceH*4;canvas.getContext('2d').putImageData(new ImageData(new Uint8ClampedArray(x.subarray(at,at+sourceW*sourceH*4)),sourceW,sourceH),0,0);return canvas;}
function wrapped(g,text,x,y,w,size,color,max=4){g.fillStyle=color;g.font='600 '+size+'px sans-serif';let row='',lines=[];for(const word of text.split(/\s+/)){const next=row?row+' '+word:word;if(row&&g.measureText(next).width>w){lines.push(row);row=word;}else row=next;}if(row)lines.push(row);lines.slice(0,max).forEach((line,i)=>g.fillText(line,x,y+i*(size+5)));return lines.length;}
const facts=[
 ['Play, seek and rename a film.','A project name and an editable save preserve the timeline.'],
 ['Bring in a local photo.','Place it beside a built-in source and rename your opening clip.'],
 ['Media is available but not arranged.','Three distinct shots form an ordered story.'],
 ['A longer source range is on the timeline.','Trim the start, split the second clip and move the tail.'],
 ['Start with an empty main track.','Four images with varied durations and contain/cover make a montage.'],
 ['Only the visual source is present.','Opening title, caption and credits occupy their own editable track.'],
 ['Clips meet at hard cuts.','Two different adjoining transitions have real overlaps.'],
 ['The visual film is silent.','Trim original music, reduce gain, and fade in and out.'],
 ['The source video has no added effects.','Three timed sound effects and quieter background music.'],
 ['A silent visual needs explanation.','Place and review the optional spoken sample or your recorded narration.'],
 ['Full-sized image fills the viewer.','Crop and rotate; add a smaller overlapping visual layer.'],
 ['Original color values.','Brightness, contrast and saturation are changed on the same source.'],
 ['Original full-color photographs.','Grayscale and a dark-edge vignette change the tone.'],
 ['All three clips play normally.','Slow, fast and frozen motion can be edited separately.'],
 ['A normal four-track workspace.','Add and reorder layers; mute or lock a track.'],
 ['A still photograph holds its position.','Two keyframes interpolate scale and position.'],
 ['Plan cards are not yet linked.','Four ordered storyboard shots become an editable timeline.'],
 ['Wide framing and oversized text.','A portrait format fits media and readable title placement.'],
 ['The same editing project before saving.','Editable project, reopened timeline and verified finished video are distinct.'],
 ['Start with a plan, not a finished film.','Six visual shots, original sound, titles and source credits form a story.']
];
function timeFor(id,p,phase,seconds){
 const end=E.extent(p);if(!end)return 0;
 if(id==="L07"&&phase===1){const t=p.tracks.find(x=>x.name==="Main video").clips[1];return Math.min(end-1,Math.round(t.start-t.props.transitionIn+seconds*30));}
 if(id==="L04"&&phase===1)return Math.min(end-1,Math.round(seconds*105));
 if(["L13","L14","L17","L20"].includes(id)&&phase===1)return Math.min(end-1,Math.round(seconds/4*end));
 return Math.min(end-1,Math.round(seconds*30));
}
function drawTimeline(g,p,frame){
 const left=136,x0=left+13,top=402,width=817,rowH=p.tracks.length>4?12:15,total=Math.max(150,E.extent(p));
 g.fillStyle="#1b3041";g.fillRect(14,top-9,932,127);g.fillStyle="#e2b967";g.font="bold 12px sans-serif";g.fillText("ACTUAL PROJECT TIMELINE",24,top+6);
 g.fillStyle="#a4bbc2";g.font="11px sans-serif";g.fillText((frame/30).toFixed(1)+" s / "+(total/30).toFixed(1)+" s",784,top+6);
 const sorted=p.tracks.slice().reverse();
 for(let i=0;i<sorted.length;i++){const t=sorted[i],y=top+18+i*(rowH+3);g.fillStyle="#203f52";g.fillRect(x0,y,width,rowH);g.fillStyle="#d1e4e7";g.font="10px sans-serif";g.fillText(t.name.slice(0,21),24,y+rowH-3);for(const c of t.clips){let x=x0+c.start/total*width,z=Math.max(2,c.duration/total*width);g.fillStyle=c.type==="audio"?"#bb974a":c.type==="text"?"#806fbd":c.type==="image"?"#3c8e78":"#3b80aa";g.fillRect(x,y,z-1,rowH);if(c.props.transitionIn>0&&c.type!=="audio"){g.fillStyle="#e8c56d";g.fillRect(x,y,Math.max(2,Math.min(z-1,c.props.transitionIn/total*width)),3);}}}
 g.strokeStyle="#ffdc87";g.lineWidth=2;const px=x0+Math.min(1,frame/total)*width;g.beginPath();g.moveTo(px,top+17);g.lineTo(px,top+18+sorted.length*(rowH+3)-3);g.stroke();
}
(async()=>{let done=0;const wanted=process.argv.slice(2);for(const l of L.lessons.filter(x=>!wanted.length||wanted.includes(x.id))){const final=path.join(out,l.id+".mp4");if(fs.existsSync(final)){try{const test=JSON.parse(execFileSync('ffprobe',['-v','error','-show_entries','format=duration:stream=codec_type,width,height','-of','json',final]));if(Math.abs(+test.format.duration-7)<.12&&test.streams.some(x=>x.codec_type==='video'&&x.width===W&&x.height===H)){console.log('REUSE existing validated duration',l.id);continue;}}catch{}}
 const idx=Number(l.id.slice(1))-1,{before,after,state}=F.solution(l.id);for(const a of [...before.assets,...after.assets])await prep(a);const p=after;const beforeMix=R.renderAudio(before,audio),afterMix=R.renderAudio(after,audio),canvas=createCanvas(W,H),g=canvas.getContext("2d"),preview=createCanvas(1,1),comp=new R.Compositor(preview,resolve),frames=7*FPS,temp=fs.mkdtempSync(path.join(os.tmpdir(),"lesson-demo-")),pcm=new Float32Array(7*48000*2);const pcmfile=path.join(temp,"lesson.f32");
 // Keep sound aligned to actual lesson preview; no external music. Silent lessons stay silent.
 for(let i=0;i<7*48000;i++){let phase=i<3*48000?0:1;let sec=i/48000-(phase?3:0),t=timeFor(l.id,phase?after:before,phase,sec)/30;let mix=phase?afterMix:beforeMix,pos=Math.min(mix.channels[0].length-1,Math.max(0,Math.floor(t*48000+(i%1600))));let v=pos>=0?1:0;for(let k=0;k<2;k++)pcm[2*i+k]=v*mix.channels[k][pos]||0;}fs.writeFileSync(pcmfile,Buffer.from(pcm.buffer));
 const dest=path.join(temp,"encoded.mp4");const enc=spawn("ffmpeg",["-v","error","-y","-f","rawvideo","-pix_fmt","rgba","-s",W+"x"+H,"-r",String(FPS),"-i","pipe:0","-f","f32le","-ar","48000","-ac","2","-i",pcmfile,"-map","0:v:0","-map","1:a:0","-c:v","libx264","-preset","veryfast","-crf","23","-threads","2","-pix_fmt","yuv420p","-c:a","aac","-b:a","96k","-movflags","+faststart","-shortest",dest],{stdio:["pipe","ignore","inherit"]});const closed=once(enc,"close");
 for(let f=0;f<frames;f++){const seconds=f/FPS,phase=seconds<3?0:1,project=phase?after:before,frame=timeFor(l.id,project,phase,seconds-(phase?3:0));g.fillStyle="#132735";g.fillRect(0,0,W,H);g.fillStyle="#24493e";g.fillRect(0,0,W,64);g.fillStyle="#f5ce7c";g.font="bold 16px sans-serif";g.fillText("EDITING ACADEMY  /  "+l.id,19,23);g.fillStyle="#fff8e7";g.font="bold 24px sans-serif";g.fillText(l.name,18,49);g.fillStyle=phase?"#bee8bc":"#f2ce80";g.font="bold 15px sans-serif";g.fillText(phase?"AFTER · EDITED EXAMPLE":"BEFORE · STARTER",720,38);
 // This is a genuine shared-compositor frame, not a faked editor screenshot.
 g.fillStyle="#0c1725";g.fillRect(19,78,555,312);if(E.extent(project)){await comp.draw(project,frame,{resolution:480});const im=await loadImage(preview.toBuffer("image/png"));const scale=Math.min(555/im.width,312/im.height);g.drawImage(im,19+(555-im.width*scale)/2,78+(312-im.height*scale)/2,im.width*scale,im.height*scale);}else{g.fillStyle="#bfccd3";g.font="bold 20px sans-serif";g.textAlign="center";g.fillText("Empty timeline",296,232);g.font="14px sans-serif";g.fillText("Add media to create your own film.",296,257);g.textAlign="left";}
 g.fillStyle="#e3c476";g.font="bold 13px sans-serif";g.fillText("WHAT CHANGES",597,96);wrapped(g,facts[idx][phase],597,126,337,22,"#f2f7f5",4);g.fillStyle="#9bb9bb";g.font="bold 12px sans-serif";g.fillText("PRACTICE FOCUS",597,245);wrapped(g,l.steps[Math.min(l.steps.length-1,phase?Math.min(l.steps.length-1,Math.floor((seconds-3)/1.6)+1):0)].text,597,270,337,15,"#d0e3e2",5);g.fillStyle="#f1d18a";g.font="12px sans-serif";g.fillText("Student work stays on this device.",597,376);drawTimeline(g,project,frame);
 const raw=g.getImageData(0,0,W,H).data;if(!enc.stdin.write(Buffer.from(raw.buffer,raw.byteOffset,raw.byteLength)))await once(enc.stdin,"drain");}
 enc.stdin.end();const [exit]=await closed;assert.equal(exit,0);const probe=JSON.parse(execFileSync('ffprobe',['-v','error','-show_entries','format=duration:stream=codec_type,width,height','-of','json',dest]));assert(Math.abs(+probe.format.duration-7)<.12&&probe.streams.some(x=>x.codec_type==='video'&&x.width===W&&x.height===H));run(["-xerror","-i",dest,"-f","null","-"]);fs.copyFileSync(dest,final);fs.rmSync(temp,{recursive:true,force:true});console.log("PASS",l.id,l.name,"actual before/after demo",fs.statSync(final).size);done++;}
 console.log("DONE",done);
})().catch(e=>{console.error(e);process.exit(1)});
