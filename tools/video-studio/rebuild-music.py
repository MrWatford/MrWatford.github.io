"""Original instrumental composition generator. Independent musical scores and timbres.
No sampled songs, melodies or third-party recordings."""
import numpy as np, subprocess, json, hashlib, re, math
from pathlib import Path
from concurrent.futures import ThreadPoolExecutor
from collections import Counter
from PIL import Image,ImageDraw
root=Path(__file__).resolve().parents[2];base=root/'images/academy/video-stock';audio=base/'audio';posters=base/'posters';SR=44100
names={
"Cinematic":"""Dawn Over the Valley|A New Discovery|Beyond the Horizon|Golden Passage|The Long Journey|Light Through Clouds|Opening the Doors|Silent Skyline|First Footsteps|Winds of Discovery|Rising Earth|A Moment of Wonder|Into the Unknown|A Brighter Tomorrow|Wide Open Sky|The Final Ascent|Through the Canyon|Field of Light|End of the Chapter|The Way Home""",
"Uplifting":"""Bright Ideas|Ready to Begin|Small Victories|New Horizons|Making Progress|Stronger Together|Morning Sunshine|Good Things Ahead|One More Try|A Little Courage|Turning the Page|Forward Together|Summer Breeze|A Fresh Start|Our Best Day|Celebrate Learning|Open the Window|Happy Trails|Every Step Counts|Clear Blue Morning""",
"Adventure":"""The Hidden Trail|Across the Ridge|Campfire Map|Forest Expedition|The Summit Route|Road Less Traveled|River Crossing|Into the Pines|Explorers Journal|Sunlit Rapids|Trail of Discovery|The Mountain Pass|Compass North|Canyon Journey|Across the Fields""",
"Calm":"""Still Waters|Quiet Study|Early Light|Soft Horizons|Gentle Rain|Peaceful Afternoon|Slow River|Quiet Garden|Moonlit Path|Amber Evening|The Reading Room|Drifting Clouds|Morning Reflection|A Restful Moment""",
"Documentary":"""Science Field Notes|Patterns in Nature|A Closer Look|Research Journal|Beyond the Lens|The Natural World|Observation Station|Discover the Details|A Quiet Explanation|Living Systems""",
"Upbeat":"""Creative Kickoff|Ready Set Create|Bright Side|School Day Groove|The Next Idea|Making It Happen|Color in Motion|A Fun Challenge|Fast Track|Picture This""",
"Light Suspense":"""The First Clue|What Comes Next|Behind the Door|Mystery of the Map|Follow the Signal|Shadows in the Lab|The Quiet Question|Something Unusual|Unexpected Discovery|The Missing Piece"""
}
expected={"Cinematic":20,"Uplifting":20,"Adventure":15,"Calm":14,"Documentary":10,"Upbeat":10,"Light Suspense":10}
style={
"Cinematic":dict(bpm=(72,92),mode="minor",lead="piano",back="pad",bass="round",drums=.28,pan=.24),
"Uplifting":dict(bpm=(92,120),mode="major",lead="plucked",back="piano",bass="round",drums=.20,pan=.30),
"Adventure":dict(bpm=(96,132),mode="mix",lead="mallet",back="pluck",bass="pulse",drums=.46,pan=.40),
"Calm":dict(bpm=(58,76),mode="major",lead="piano",back="pad",bass="round",drums=0,pan=.27),
"Documentary":dict(bpm=(75,103),mode="mix",lead="mallet",back="pad",bass="round",drums=.10,pan=.25),
"Upbeat":dict(bpm=(116,142),mode="major",lead="keys",back="pluck",bass="pulse",drums=.45,pan=.38),
"Light Suspense":dict(bpm=(67,91),mode="minor",lead="bell",back="pad",bass="round",drums=.13,pan=.20),
}
major=[0,2,4,5,7,9,11];minor=[0,2,3,5,7,8,10];mix=[0,2,4,5,7,9,10]
progressions={
"major":[[0,4,5,3],[0,2,3,4],[0,5,3,4],[3,0,1,4],[0,3,2,5],[5,3,0,4],[0,1,5,4],[0,4,3,1],[3,5,1,4],[0,2,4,3]],
"minor":[[0,5,2,6],[0,3,5,6],[0,2,3,0],[0,6,5,3],[5,6,0,3],[0,3,2,6],[0,4,5,6],[2,5,0,6],[0,1,5,4]],
"mix":[[0,6,3,0],[0,3,6,4],[0,1,3,6],[0,4,3,6],[3,0,6,3],[0,2,3,4],[6,3,0,4]]
}
def midi(n):return 440*2**((n-69)/12)
def create(group,name):
 cfg=style[group];seed=int(hashlib.sha256(("original-watford-music-v2:"+name).encode()).hexdigest()[:8],16);rng=np.random.default_rng(seed)
 bpm=int(rng.integers(*cfg["bpm"]));beat=60/bpm;meter=3 if group in ["Calm","Cinematic","Documentary"] and rng.random()<.25 else 4
 bars=12 if bpm>=90 else 8;bars+=2 if group in ["Uplifting","Adventure","Upbeat"] else 0;bars=max(bars,int(math.ceil(24/(meter*beat))))
 duration=bars*meter*beat+2.3;N=math.ceil(duration*SR);mixbuf=np.zeros((N,2),np.float32);mode=cfg["mode"];scale={"major":major,"minor":minor,"mix":mix}[mode]
 rootnote=int(rng.integers(48,60));prog=progressions[mode][int(rng.integers(0,len(progressions[mode])))];prog=prog.copy();last_prog=prog[:]
 motif=np.array(rng.choice([0,1,2,3,4,5,6],size=5,replace=True));motif[0]=rng.choice([0,2,4]);rhythms=[[0,.75,1.5,2.5,3.25],[0,1,1.5,2.75,3.5],[.5,1.25,2,3],[0,.5,1.75,2.5,3],[0,1.2,2,2.7,3.4],[.25,1,1.75,2.25,3.3],[0,1.5,2.25,3.1]][int(rng.integers(0,7))]
 events=[]
 palette=cfg["lead"];back=cfg["back"]
 def add(start,d,n,amp,kind,pan=0):
  if start<0 or start>=duration:return
  i=int(start*SR);L=min(N-i,max(1,int(d*SR)));t=np.arange(L,dtype=np.float32)/SR;f=midi(n);omega=2*np.pi*f*t
  if kind=="pad":
   attack=min(.45,d*.24);rel=min(.65,d*.3);env=np.minimum(t/max(.01,attack),1)*np.minimum(np.maximum(d-t,0)/max(.01,rel),1)
   x=(.58*np.sin(omega)+.19*np.sin(omega*1.003)+.13*np.sin(omega*2+.5)+.07*np.sin(omega*3))*env
  elif kind=="piano":
   env=np.minimum(t/.008,1)*np.exp(-t/(.38+d*.45))*np.minimum(np.maximum(d-t,0)/.09,1)
   x=env*(.65*np.sin(omega)+.22*np.sin(omega*2)*np.exp(-t*2)+.11*np.sin(omega*3.001)*np.exp(-t*4))
  elif kind in ["plucked","pluck","mallet","keys","bell"]:
   sustain={"plucked":.30,"pluck":.23,"mallet":.37,"keys":.65,"bell":.95}[kind];env=np.minimum(t/.006,1)*np.exp(-t/(sustain+d*.13))*np.minimum(np.maximum(d-t,0)/.08,1)
   harmonics={"plucked":[1,2,3],"pluck":[1,2,4],"mallet":[1,2.01,4.03],"keys":[1,2,2.997],"bell":[1,2.4,3.1]}[kind]
   x=env*(.68*np.sin(omega*harmonics[0])+.20*np.sin(omega*harmonics[1])*np.exp(-t*2)+.09*np.sin(omega*harmonics[2])*np.exp(-t*4))
  elif kind in ["round","pulse"]:
   env=np.minimum(t/.025,1)*np.minimum(np.maximum(d-t,0)/.07,1)*np.exp(-t*(.55 if kind=="round" else 1.4));x=env*(.83*np.sin(omega)+.15*np.sin(2*omega)+.04*np.sin(3*omega))
  elif kind=="kick":
   env=np.minimum(t/.004,1)*np.exp(-t*19);x=env*np.sin(2*np.pi*(49*t+20*(1-np.exp(-t*25))/25))
  elif kind in ["hat","snare"]:
   noise=rng.normal(0,1,L).astype(np.float32);noise=np.concatenate(([0],np.diff(noise))).astype(np.float32);env=np.exp(-t*(42 if kind=="hat" else 16))*np.minimum(t/.003,1);x=env*np.clip(noise*.28,-1,1)
   if kind=="snare":x+=.12*env*np.sin(2*np.pi*185*t)
  else:raise ValueError(kind)
  p=max(-.85,min(.85,pan));mixbuf[i:i+L,0]+=x*amp*math.sqrt((1-p)/2);mixbuf[i:i+L,1]+=x*amp*math.sqrt((1+p)/2)
  events.append([round(start,4),round(d,4),int(n),round(amp,4),kind,round(pan,3)])
 def degree(d,octave=0):return rootnote+scale[d%7]+12*(d//7+octave)
 prev=0
 for bar in range(bars):
  start=bar*meter*beat;section=0 if bar<2 else 2 if bar>=bars-2 else 1
  chord=0 if bar==bars-1 else (4 if bar==bars-2 else prog[bar%len(prog)])
  triad=[degree(chord),degree(chord+2),degree(chord+4)]
  if rng.random()<.35 and section==1:triad[1]+=12
  # voice-led sustained chord / ordered arpeggio, different arrangements by mood
  if back=="pad":
   for j,n in enumerate(triad):add(start,meter*beat+min(.14,beat*.15),n,.048 if section==0 else .058,"pad",(-.22+j*.22))
  else:
   ticks=2 if group=="Upbeat" else 1
   for j in range(meter*ticks):add(start+j*beat/ticks,beat*.78/ticks,triad[(j+bar)%3]+12*(j%3==2),.052 if section==1 else .038,back,(-.32+.32*(j%3)))
  # bass patterns, cadence resolves to tonic
  for j in ([0,2] if meter==4 else [0,1.5]):
   add(start+j*beat,beat*(1.5 if cfg["bass"]=="round" else .65),triad[0]-12,.09 if section==1 else .07,cfg["bass"],0)
  if section==1:
   for j,off in enumerate(rhythms):
    if off>=meter-.12:continue
    if (bar+seed+j)%9==0:continue
    # unique motifs guided by the active chord, moderate range, gentle variations.
    deg=(chord+int(motif[(j+bar)%len(motif)])+(1 if (bar%4==3 and j>1) else 0))%7
    if j==0 or j==len(rhythms)-1:deg=(chord+2*(j%3))%7
    note=degree(deg,1)
    if prev and abs(note-prev)>9:note+=12 if note<prev else -12
    note=max(rootnote+7,min(rootnote+24,note));prev=note
    next_off=rhythms[j+1] if j+1<len(rhythms) else meter
    d=max(.09,min(1.4*beat,(next_off-off)*beat*.90))
    add(start+off*beat,d,note,.070+float(rng.uniform(0,.022)),palette,float(rng.uniform(-cfg["pan"],cfg["pan"])))
  elif bar==0 or bar==bars-1:
   add(start+beat*.5,beat*1.5,degree(chord+4,1),.052,palette,.12)
  if cfg["drums"] and section==1:
   for j in range(meter):
    if j==0 or (j==2 and meter==4):add(start+j*beat,.27,35,.17*cfg["drums"],"kick",0)
    if j%2==1:add(start+j*beat,.20,40,.11*cfg["drums"],"snare",.1)
    if group in ["Adventure","Upbeat","Uplifting"]:add(start+(j+.5)*beat,.085,50,.08*cfg["drums"],"hat",-.24)
 # gentle stereo room diffusion + clean ending; no clipping
 for lag,g in [(int(.055*SR),.07),(int(.095*SR),.04),(int(.16*SR),.027)]:
  mixbuf[lag:]+=mixbuf[:-lag,::-1]*g
 t=np.arange(N,dtype=np.float32)/SR;envelope=np.minimum(t/.23,1)*np.minimum(np.maximum(duration-t,0)/1.7,1);mixbuf*=envelope[:,None];mixbuf-=mixbuf.mean(axis=0);peak=float(np.max(np.abs(mixbuf)));assert peak>.01;mixbuf*=.61/peak
 slug="music-"+re.sub(r"[^a-z0-9]+","-",name.lower()).strip("-")
 f=audio/(slug+".mp3");subprocess.run(["ffmpeg","-v","error","-y","-f","f32le","-ar",str(SR),"-ac","2","-i","-","-c:a","libmp3lame","-b:a","128k",str(f)],input=mixbuf.astype('<f4').tobytes(),check=True,timeout=100)
 raw=subprocess.check_output(["ffmpeg","-v","error","-i",str(f),"-f","f32le","-ac","2","-ar",str(SR),"-"],timeout=60);decoded=np.frombuffer(raw,dtype='<f4');pk=float(np.max(np.abs(decoded)));rms=float(np.sqrt(np.mean(decoded*decoded)));assert 20<len(decoded)/2/SR<120 and .03<rms<.4 and pk<.98,(name,rms,pk)
 art=Image.new("RGB",(320,180),"#142b3e");dr=ImageDraw.Draw(art);palette_color={"Cinematic":"#f2ce7b","Uplifting":"#8edac5","Adventure":"#9bccf0","Calm":"#a0d9d2","Documentary":"#e1d3a5","Upbeat":"#f4a75e","Light Suspense":"#bba7ef"}[group]
 mono=decoded.reshape(-1,2).mean(axis=1)
 for j,seg in enumerate(np.array_split(mono,270)):
  pk2=float(np.max(np.abs(seg)));dr.line((25+j,85-int(pk2*92),25+j,85+int(pk2*92)),fill=palette_color)
 dr.text((16,142),group.upper()+" / ORIGINAL INSTRUMENTAL",fill="#e8f0f4");poster=posters/(slug+".jpg");art.save(poster,quality=84)
 return dict(id="stock-"+slug,name=name,type="audio",category="Music",subcategory=group,tags=[group,name,"original instrumental"],duration=len(decoded)/2/SR,creator="Original instrumental composition for Mr. Watford Video Editing Studio",license="Original composed and synthesized instrumental, no sampled songs or third-party recording.",sourceUrl="../../../images/academy/video-stock/original-music-manifest.json",src="../../../images/academy/video-stock/audio/"+f.name,poster="../../../images/academy/video-stock/posters/"+poster.name,hash=hashlib.sha256(f.read_bytes()).hexdigest(),hasAudio=True,original=True,size=f.stat().st_size,mime="audio/mpeg",peak=pk,rms=rms,score={"seed":seed,"bpm":bpm,"meter":meter,"mode":mode,"root":rootnote,"progression":prog,"motif":motif.tolist(),"events":events,"instrumentation":[palette,back,cfg["bass"]],"eventSignature":hashlib.sha256(json.dumps(events).encode()).hexdigest()},review="Independent decoded stereo audio: non-silent, non-clipping, original score with distinct event signature.")
jobs=[]
for k,v in names.items():
 a=v.split("|");assert len(a)==expected[k],(k,len(a));jobs.extend((k,n) for n in a)
rows=[]
with ThreadPoolExecutor(max_workers=4) as ex:
 for r in ex.map(lambda x:create(*x),jobs):
  rows.append(r);print(len(rows),r["name"],round(r["duration"],1),flush=True)
  if len(rows)%10==0:(base/"music-recovery-progress.json").write_text(json.dumps({"assets":rows},indent=2))
assert len(rows)==99 and len({x["hash"] for x in rows})==99 and len({x["score"]["eventSignature"] for x in rows})==99 and Counter(x["subcategory"] for x in rows)==expected
(base/"original-music-manifest.json").write_text(json.dumps({"count":99,"description":"Original instrumental cues with distinct scores and source rights; Orbit Study is the 100th and belongs to Calm.","assets":rows},indent=2))
print("PASS all 99 original instrumental cues, distinct scores and decoded audio, exact categories with pilot")
