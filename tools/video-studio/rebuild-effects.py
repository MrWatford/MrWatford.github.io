"""Original Foley design: distinct synthesized sound effects, never sampled recordings."""
import numpy as np, scipy.signal as sig, subprocess, json, hashlib, re, math
from pathlib import Path
from concurrent.futures import ThreadPoolExecutor
from collections import Counter
root=Path(__file__).resolve().parents[2];base=root/'images/academy/video-stock';stage=base/'audio';stage.mkdir(exist_ok=True);(base/'posters').mkdir(exist_ok=True)
SR=44100
# Individual effects are scored by event pattern, resonant material, movement, rhythm and spatial shape.
groups={
"Nature & Weather":'''
Gentle breeze|wind|5|380|1|0.45
Strong gust through open field|wind|5|780|3|0.8
Wind through leafy branches|rustle|5|1700|9|0.7
Whistling wind|wind|4|1100|2|0.65
Light drizzle|rain|5|4200|35|0.4
Steady rain|rain|6|3600|70|0.65
Heavy downpour|rain|5|2800|125|0.8
Rain on window|rain|5|1900|22|0.45
Rain on metal roof|rain|5|5800|55|0.7
Single water droplet|drops|1.1|850|1|0.6
Three water droplets|drops|2.1|720|3|0.6
Dripping cave|drops|5|440|5|0.7
Small stream|stream|5|1650|12|0.55
Fast creek|stream|5|2300|22|0.85
Babbling brook|stream|5|1100|16|0.5
Rolling ocean surf|wave|6|1300|2|0.65
Gentle lake ripples|wave|5|2000|4|0.35
Large breaking wave|wave|4|900|1|0.95
Foamy shore retreat|wave|5|3600|3|0.45
Pebble into pond|splash|1.4|700|1|0.4
Small water splash|splash|1.2|1700|2|0.6
Large water splash|splash|2.2|900|4|0.9
Distant thunder roll|thunder|5|80|2|0.65
Sharp thunder crack|thunder|3.2|120|1|0.9
Multiple thunder rumbles|thunder|6|52|4|0.7
Light hail on pavement|rain|4|7200|26|0.7
Crunching dry snow|crunch|2.7|3200|4|0.7
Crunching dry leaves|crunch|3.1|1900|5|0.65
Dry twig snap|impact|0.8|2300|2|0.65
Leaves brushed together|rustle|3|2600|5|0.5
Falling leaves rustle|rustle|4|1500|8|0.35
Bird-like morning chirps|bird|4|2800|8|0.5
Bird-like short call|bird|1.6|2400|2|0.7
Bird-like ascending calls|bird|3.5|1950|5|0.7
Bird-like trill|bird|2.6|3500|12|0.5
Owl-like soft hoot|hoot|3|270|3|0.65
Frog-like pond calls|hoot|3.3|420|5|0.8
Cricket-like night pulse|insect|5|4500|18|0.4
Cicada-like buzz|insect|5|3600|5|0.75
Bee-like fly-by|engine|2.4|180|1|0.55
Woodpecker-like taps|impact|2.3|1500|12|0.60
Tree branch creak|creak|3|190|3|0.65
Rolling gravel|crunch|3|2500|9|0.5
Bubbling water|bubble|4|850|15|0.6
Slow air bubbles|bubble|3|430|6|0.55
''',
"Tech & UI":'''
Soft interface click|impact|0.22|1450|1|0.4
Solid button press|impact|0.3|480|1|0.6
Mouse double-click|impact|0.45|2100|2|0.4
Toggle on|beep|0.4|620|2|0.6
Toggle off|beep|0.4|400|2|0.5
Success notification|chime|0.8|740|3|0.5
Gentle message alert|chime|1.1|530|2|0.6
New email alert|beep|0.8|820|2|0.6
Warning beep|beep|0.9|460|3|0.9
Error notification|buzz|0.75|150|2|0.7
Confirmation ping|chime|0.45|1120|1|0.45
Digital sparkle|chime|1.6|1600|7|0.45
Menu open sweep|sweep|0.45|440|1|0.6
Menu close sweep|sweep|0.42|920|1|-0.5
Tab change blip|beep|0.23|950|1|0.35
Slider adjustment ticks|impact|1.25|1800|8|0.4
Keyboard typing slow|clicks|2.6|1400|9|0.55
Keyboard typing fast|clicks|2.8|1900|22|0.65
Mechanical keyboard burst|clicks|1.8|570|13|0.8
Laptop key taps|clicks|2.1|2200|10|0.4
Spacebar press|impact|0.35|385|2|0.65
Printer feed|motor|3|180|5|0.6
Printer finish|motor|1.6|240|2|0.75
Computer fan steady|motor|5|130|1|0.36
Computer fan spin up|engine|3|100|1|0.7
Disk access-like chatter|clicks|2.2|2600|21|0.5
Static burst|static|0.75|4500|4|0.8
Signal interference|static|2.2|2500|8|0.65
Digital scan|sweep|1.6|1050|4|0.6
Data transfer pulse|beep|2.2|720|12|0.5
Connection established|chime|0.95|440|4|0.55
Connection lost|buzz|0.8|270|3|-0.5
Access granted|chime|1.1|590|3|0.8
Timer countdown beeps|beep|3.1|820|4|0.65
Timer finished|chime|1.3|980|4|0.75
''',
"Transport":'''
Car engine idling|motor|5|52|1|0.65
Car starting|engine|2.1|48|2|0.8
Car accelerating|engine|4|62|2|0.9
Car passing left to right|pass|4|82|1|0.9
Car receding into distance|pass|3.6|65|1|-0.5
Soft car brake|rustle|1.2|2500|2|0.55
Tire on gravel|crunch|3|1700|11|0.8
Tire on wet road|stream|3.2|1700|20|0.55
Car door closing|impact|0.8|190|2|0.7
Car door opening|creak|1.1|240|2|0.45
Car horn short|hoot|0.7|380|1|0.9
Car horn double|hoot|1.3|450|2|0.75
Bicycle bell|chime|1.2|1350|2|0.6
Bicycle freewheel|clicks|3|3200|30|0.5
Pedal mechanism|clicks|3.3|730|12|0.5
Bicycle chain motion|motor|2.7|180|15|0.5
Bus engine idle|motor|5|37|1|0.7
Bus air brake hiss|rustle|1.7|4100|1|0.85
Bus doors opening|motor|2.4|150|2|0.5
Truck passing|pass|4.5|39|1|0.9
Truck reverse alert|beep|3|650|4|0.75
Train wheels in rhythm|impact|4|135|12|0.8
Train accelerating|engine|5|45|4|0.9
Distant train horn|hoot|2.8|210|2|0.7
Rail crossing warning bell|chime|3|850|8|0.6
Subway arriving|pass|4|52|2|0.85
Subway doors sliding|motor|1.9|230|2|0.5
Boat motor idle|motor|4|70|1|0.75
Boat wake passing|wave|4|1200|3|0.8
Ferry horn|hoot|2.4|115|1|0.85
Small airplane propeller|motor|4|97|3|0.85
Airplane distant fly-by|pass|5|125|1|0.6
Helicopter distant rotor|motor|4|32|9|0.8
Suitcase wheels rolling|crunch|3|2020|15|0.5
Elevator doors closing|motor|2.2|200|2|0.55
''',
"Everyday & School":'''
One page turning|rustle|0.8|3000|2|0.5
Several pages turning|rustle|2.2|2600|6|0.6
Closing a hardcover book|impact|0.7|220|2|0.8
Notebook placed on desk|impact|0.7|460|1|0.6
Paper crumpling|crunch|1.7|4300|7|0.8
Paper unfolding|rustle|2.1|2300|5|0.45
Pencil writing strokes|rustle|3|6200|14|0.35
Ballpoint pen clicks|clicks|1.1|2100|3|0.5
Pencil tapping desk|impact|1.6|1300|5|0.55
Pencil sharpener pencil grind|motor|2.5|160|5|0.65
Scissors snipping paper|clicks|2|3100|5|0.65
Tape peeling from roll|rustle|1.4|4300|3|0.8
Tape tearing|impact|0.55|4300|2|0.85
Zipping backpack|creak|1.3|820|8|0.65
Unzipping backpack|creak|1.5|460|6|-0.5
Backpack set down|impact|0.85|260|2|0.65
Locker closing|impact|0.8|600|3|0.72
Wooden classroom door latch|impact|0.7|400|3|0.6
Door hinge movement|creak|1.8|220|3|0.7
Door knock three times|impact|1.6|330|3|0.75
Footsteps on classroom floor|crunch|2.8|600|5|0.5
Footsteps on wooden floor|impact|2.8|270|5|0.7
Footsteps on tile|impact|2.5|1200|5|0.5
Footsteps on carpet|crunch|3|290|5|0.35
Chair sliding|creak|1.4|260|2|0.65
Chair being set down|impact|0.65|195|2|0.6
Single hand clap|impact|0.75|2000|1|0.9
Two hand claps|impact|1.2|1800|2|0.8
Ceramic cup set down|impact|0.65|2100|2|0.65
Glass clink|chime|0.8|2600|1|0.55
Pouring water into cup|stream|3|2900|10|0.55
Opening a bottle cap|impact|0.65|1700|3|0.65
Kitchen whisk movement|rustle|2|2100|11|0.45
Mixing bowl stirring|crunch|2.5|830|7|0.35
Kitchen timer ding|chime|1.1|1350|2|0.7
''',
"Sports & Crowd":'''
Basketball bounce single|bounce|0.8|125|1|0.8
Basketball steady dribble|bounce|3|140|6|0.85
Basketball rapid dribble|bounce|2.4|160|10|0.75
Basketball rim impact|impact|1|980|2|0.85
Basketball net swish|rustle|0.75|3300|2|0.55
Tennis racket strike|impact|0.75|410|1|0.8
Tennis rally bounces|bounce|3|420|7|0.65
Table tennis paddle ticks|impact|2.4|1300|10|0.65
Soccer ball kick|impact|0.65|175|1|0.87
Soccer ball rolling|rustle|2.3|650|7|0.45
Soccer ball against net|impact|0.85|245|4|0.65
Baseball bat crack|impact|0.65|680|2|0.9
Baseball glove catch|impact|0.6|330|1|0.65
Volleyball bump|impact|0.65|250|1|0.65
Volleyball rally|impact|2.7|320|5|0.72
Golf club swing whoosh|sweep|0.85|1100|1|0.8
Golf ball strike|impact|0.6|1700|2|0.8
Athlete running on track|crunch|3|700|9|0.7
Sneaker squeak on court|creak|1.5|780|3|0.65
Pool dive splash|splash|2.1|1200|4|0.9
Swimming stroke splashes|splash|3.1|2200|5|0.55
Referee whistle|whistle|0.9|2900|1|0.7
Double whistle signal|whistle|1.8|2400|2|0.68
Crowd-like cheer swell|crowd|5|520|5|0.65
Crowd-like applause rhythm|crowd|4.5|950|12|0.78
''',
"Cinematic & Transitions":'''
Soft cinematic whoosh|sweep|1.2|550|1|0.55
Fast bright whoosh|sweep|0.55|2500|1|0.85
Deep bass movement|sweep|1.7|120|1|0.65
Reverse airy sweep|sweep|1.4|1400|1|-0.6
Long scene transition|sweep|2.4|870|1|0.65
Three quick movement accents|sweep|1.5|1800|3|0.75
Metallic transition shimmer|chime|1.7|1850|5|0.6
Glass sparkle accent|chime|1.2|2300|6|0.4
Soft documentary accent|chime|1.6|580|2|0.55
Cinematic low impact|thunder|2.2|48|1|0.9
Rounded bass impact|impact|1.3|95|1|0.85
Short orchestral-style accent|impact|1.1|240|3|0.85
Air pressure swell|wind|3|180|1|0.65
Ascending tension riser|sweep|3.4|380|3|0.7
Descending transition sweep|sweep|2.2|1800|2|-0.75
Glitch shutter burst|static|0.85|3300|7|0.8
Digital glitch transition|static|1.5|2200|12|0.65
Soft pulse stinger|beep|1.6|220|4|0.5
Suspense pulse|buzz|3|100|6|0.5
Clock tick transition|impact|2|2600|4|0.5
Film-like shutter clicks|clicks|1.15|1900|4|0.7
Reversed chime swell|sweep|1.8|750|4|-0.55
Small reveal ping|chime|0.7|1250|2|0.6
Bright completion accent|chime|1.7|620|5|0.75
Gentle outro air|wind|3.4|580|1|0.35
'''
}
counts={"Nature & Weather":45,"Tech & UI":35,"Transport":35,"Everyday & School":35,"Sports & Crowd":25,"Cinematic & Transitions":25}
specs=[]
for k,text in groups.items():
 rows=[line.split('|') for line in text.strip().splitlines()];assert len(rows)==counts[k],(k,len(rows))
 specs.extend((k,name,typ,float(d),float(f),int(n),float(c)) for name,typ,d,f,n,c in rows)
def filt(rng,n,low,high):
 low=max(25,min(low,SR*.44));high=max(low+10,min(high,SR*.48))
 return sig.sosfilt(sig.butter(2,[low,high],btype='bandpass',fs=SR,output='sos'),rng.normal(0,1,n))
def tone(t,f): return np.sin(2*np.pi*f*t)
def pulse(t,center,decay,attack=.005):
 u=t-center;return np.where(u>=0,np.minimum(np.maximum(u,0)/attack,1)*np.exp(-np.maximum(u,0)/decay),0)
def design(spec):
 cat,name,typ,d,f,density,color=spec;k=abs(color);seed=int(hashlib.sha256(name.encode()).hexdigest()[:8],16);rng=np.random.default_rng(seed);N=int(d*SR);t=np.arange(N)/SR;x=np.zeros(N);n1=filt(rng,N,max(25,f/5),min(16000,f*3+300));n2=filt(rng,N,max(30,f*.65),min(19000,f*5+350));lo=filt(rng,N,25,max(55,min(1200,f*.5+120)))
 # Seeded, individually scored timing variation.
 starts=np.linspace(.05,max(.06,d*.84),max(1,density));starts=np.clip(starts+rng.uniform(-.025,.025,len(starts)),0,d*.90)
 if typ in ['wind','wave','stream','rain','rustle','crowd','static']:
  if typ=='wind':env=.18+.5*(.5+.5*np.sin(2*np.pi*(density/max(1,d))*t+rng.uniform(0,6)))**2;x=env*(.65*n1+.35*lo)+.09*k*tone(t,max(90,f*.6))*env
  elif typ=='wave':
   env=(.5+.5*np.sin(2*np.pi*density/d*t-1.4))**1.8;x=env*(.75*n1+.5*lo+.15*n2)
  elif typ=='stream':
   x=.42*n1+.15*n2+.15*lo
   for s in starts:x+=.20*pulse(t,s,.09,.01)*tone(t,f*rng.uniform(.18,.8))
  elif typ=='rain':
   x=.42*n1*(.35+.65*k)+.15*n2
   for s in rng.uniform(0,d,max(4,int(density*d))):x+=.08*k*pulse(t,s,rng.uniform(.005,.025),.001)*tone(t,f*rng.uniform(.6,1.4))
  elif typ=='rustle':
   for s in starts:x+=pulse(t,s,d/max(3,density)*.28,.013)*(.75*n1+.35*n2)
  elif typ=='static':
   for s in starts:x+=pulse(t,s,.025+.06*k,.001)*(.8*n2+.1*tone(t,f))
  else:
   env=.2+.65*np.sin(np.pi*t/d)**1.4;x=env*(.8*n1+.45*lo)
   for s in starts:x+=.09*pulse(t,s,.05,.002)*n2
 elif typ in ['impact','bounce','clicks','crunch','splash','drops','bubble','thunder','chime','beep','hoot','whistle','bird','insect','buzz']:
  if typ=='thunder':
   for j,s in enumerate(starts):x+=pulse(t,s,.65+k*.7,.008 if j==0 else .06)*(.7*lo+.2*n1+.12*tone(t,f*(1-.12*j/max(1,len(starts)))))
  elif typ in ['impact','bounce','clicks','crunch','splash']:
   if typ=='bounce' and density>1: starts=np.array([.07+(d*.83)*i/(density-1) for i in range(density)])
   for j,s in enumerate(starts):
    u=np.maximum(0,t-s);freq=f*rng.uniform(.86,1.17);dec=.04+.15*k
    if typ=='impact':x+=pulse(t,s,dec,.001)*(.57*tone(u,freq)*np.exp(-u*8)+.32*n1+.15*n2)
    if typ=='bounce':x+=pulse(t,s,.11+.07*k,.002)*(.72*np.sin(2*np.pi*(freq*u-10*u*u))+.1*n2)
    if typ=='clicks':x+=pulse(t,s,.018+.035*k,.001)*(.65*n2+.35*tone(u,freq*.6))
    if typ=='crunch':x+=pulse(t,s,.10+.15*k,.006)*(.83*n1+.18*lo)
    if typ=='splash':x+=pulse(t,s,.18+.3*k,.005)*(.6*n1+.25*n2+.15*lo)
  elif typ in ['drops','bubble']:
   for s in starts:
    u=np.maximum(0,t-s);ff=f*rng.uniform(.65,1.25);x+=pulse(t,s,.11+.08*k,.002)*(.72*np.sin(2*np.pi*(ff*u+(170 if typ=='bubble' else -120)*u*u))+.15*n1)
  else:
   for j,s in enumerate(starts):
    u=np.maximum(0,t-s);freq=f*(1+(.15*j/max(1,len(starts)))*(1 if color>0 else -1));dur=max(.035,min(d/max(1,density)*.68,.8))
    envelope=pulse(t,s,dur*(.5 if typ=='chime' else .28),.007)
    if typ=='chime':x+=envelope*(.74*tone(u,freq)+.20*tone(u,freq*2.71)+.10*tone(u,freq*1.51))
    elif typ=='beep':x+=envelope*(.85*tone(u,freq)+.13*tone(u,freq*2))
    elif typ=='buzz':x+=envelope*(.4*tone(u,freq)+.25*tone(u,freq*3)+.3*n1)
    elif typ=='bird':x+=envelope*(.8*np.sin(2*np.pi*(freq*u+freq*.38*np.sin(14*u)/14))+.09*n2)
    elif typ=='hoot':x+=envelope*(.64*tone(u,freq)+.26*tone(u,freq*2)+.12*n1)
    elif typ=='whistle':x+=envelope*(.8*np.sin(2*np.pi*(freq*u+25*np.sin(u*23)))+.06*n2)
    elif typ=='insect':x+=envelope*(.5*tone(u,freq)+.4*n2)*(.5+.5*tone(u,60))**2
 elif typ in ['engine','motor','pass','creak','sweep']:
  if typ=='engine':
   phase=2*np.pi*(f*t+(f*(.75 if color>0 else -.3)/d)*t*t);env=(.3+.7*np.sin(np.pi*t/d)**.4);x=env*(.46*np.sin(phase)+.23*np.sin(phase*2)+.10*np.sin(phase*3)+.24*n1)
  elif typ=='motor':x=(.2+.8*np.sin(np.pi*t/d)**.35)*(.45*tone(t,f)+.23*tone(t,2*f)+.10*tone(t,4*f)+.28*n1)*(.75+.25*np.sin(2*np.pi*max(1,density)*t/d))
  elif typ=='pass':
   phase=2*np.pi*(f*1.35*t-(f*.34/d)*t*t);x=np.sin(np.pi*t/d)**2*(.52*np.sin(phase)+.17*np.sin(phase*2)+.35*n1)
  elif typ=='creak':
   phase=2*np.pi*(f*t+.11*f*np.sin(t*12));env=(.5+.5*np.sin(2*np.pi*max(1,density)/d*t))**2;x=env*(.42*np.sin(phase)+.18*np.sin(phase*2.7)+.42*n1)
  else:
   for s in starts:
    u=np.maximum(0,t-s);length=max(.15,d/max(1,density));env=np.where((u>0)&(u<length),np.sin(np.pi*np.minimum(u,length)/length)**1.4,0);phase=2*np.pi*((f if color>0 else f*2)*u+(f*.8 if color>0 else -f*.6)*u*u/length);x+=env*(.32*np.sin(phase)+.65*n1+.18*n2)
 edge=np.minimum(t/.008,1)*np.minimum(np.maximum((d-t)/.035,0),1);x*=edge;x-=np.mean(x);peak=np.max(np.abs(x));assert peak>.0001
 x=x/peak*(.42+.16*k);pan=np.tanh(np.sin(t/max(.1,d)*np.pi*2+rng.uniform(0,3))*.38)
 if typ=='pass':pan=np.linspace(-.65,.65,N) if color>0 else np.linspace(.55,-.55,N)
 y=np.column_stack([x*np.sqrt((1-pan)/2),np.roll(x,13+seed%23)*np.sqrt((1+pan)/2)]).astype('<f4');y[:8]=0;y[-8:]=0;assert np.max(np.abs(y))<.9
 slug='sfx-'+re.sub(r'[^a-z0-9]+','-',name.lower()).strip('-');out=stage/(slug+'.mp3')
 subprocess.run(['ffmpeg','-v','error','-y','-f','f32le','-ar',str(SR),'-ac','2','-i','-','-c:a','libmp3lame','-b:a','112k',str(out)],input=y.tobytes(),check=True,timeout=40)
 # Independently decode emitted bytes and measure actual peak/RMS rather than trusting the synthesis buffer.
 raw=subprocess.check_output(['ffmpeg','-v','error','-i',str(out),'-f','f32le','-ac','2','-ar',str(SR),'-']);z=np.frombuffer(raw,dtype='<f4');assert len(z)>SR*.1 and np.max(np.abs(z))<.95 and np.sqrt(np.mean(z*z))>.006
 from PIL import Image,ImageDraw
 image=Image.new('RGB',(320,180),'#142b3e');dr=ImageDraw.Draw(image);mid=87;mono=z.reshape(-1,2).mean(axis=1)
 for i,index in enumerate(np.array_split(mono,270)):
  pk=max(float(np.max(np.abs(index))),.005);dr.line((25+i,mid-int(pk*115),25+i,mid+int(pk*115)),fill='#82cecd')
 dr.text((17,145),'ORIGINAL FOLEY / '+typ.upper(),fill='#e1eadf');poster=base/'posters'/(slug+'.jpg');image.save(poster,quality=86)
 return dict(id='stock-'+slug,name=name,type='audio',category='Sound Effects',subcategory=cat,tags=[cat,name,'original modeled sound',typ],duration=len(z)/2/SR,creator='Original procedural sound design for Watford Video Studio',license='Original synthesized Foley created for educational editing; no recorded or third-party audio.',sourceUrl='../../../images/academy/video-stock/original-effects-manifest.json',src='../../../images/academy/video-stock/audio/'+out.name,poster='../../../images/academy/video-stock/posters/'+poster.name,hash=hashlib.sha256(out.read_bytes()).hexdigest(),hasAudio=True,original=True,size=out.stat().st_size,mime='audio/mpeg',peak=float(np.max(np.abs(z))),rms=float(np.sqrt(np.mean(z*z))),design=dict(family=typ,frequency=f,density=density,color=color,seed=seed,seconds=d),review='Independent audio decode, non-silence and no clipping verified. Procedural illustration, not field recording.')
with ThreadPoolExecutor(max_workers=6) as ex:
 rows=[]
 for r in ex.map(design,specs):rows.append(r);print(len(rows),r['name'],flush=True)
assert len(rows)==200 and len(set(a['hash'] for a in rows))==200 and Counter(a['subcategory'] for a in rows)==counts
(base/'original-effects-manifest.json').write_text(json.dumps({"count":200,"description":"All effects are original synthesized or modeled sounds, not actual source recordings.", "assets":rows},indent=2))
print('PASS 200 distinct decoded original effects; exact category allocations')
