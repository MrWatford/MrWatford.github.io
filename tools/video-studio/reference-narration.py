"""Original spoken reference narration, generated locally with Flite; not part of the 1,000 stock assets."""
from pathlib import Path
import subprocess, tempfile, wave, json, hashlib
base=Path(__file__).resolve().parents[2]/'images/academy/video-stock/lesson-extras'
scripts={
'A03':[(9,'A habitat includes both living and nonliving things. Let us observe some animals in their surroundings.'),(5,'These Roosevelt elk gather in a coastal meadow.'),(5,'Watch the herd and compare how individual elk move.'),(5,'A banana slug is a soft-bodied land mollusk.'),(5,'Notice its slow motion across the moss.'),(13,'The eastern swallowtail is a butterfly. Its wings and body help us identify it. Observe this photograph carefully.'),(13,'This is a Gulf fritillary. Compare its color and wing markings with the swallowtail. Different animals have different observable features.'),(12,'This checkerspot butterfly has its own pattern. Good scientific observations describe what we can actually see.'),(12,'Wildflowers are another part of a habitat. Plants provide shelter, food, and other resources for many organisms.'),(12,'A woodland landscape includes plants, water, soil, air, and animals. Together, these parts shape the environment.'),(8,'The photographs and footage are credited to the United States Geological Survey and National Park Service.')],
'A04':[(7,'Welcome to Studio News. This is a fictional classroom practice broadcast.'),(7,'Our first sample headline is a creative project day.'),(8,'Students can plan a design with paper and colored pencils.'),(8,'The school desk reminds us that reading helps us learn new skills.'),(7,'Our second headline is science observation.'),(8,'A laboratory instrument helps researchers test water samples.'),(7,'From orbit, astronauts can photograph cloud patterns and continents.'),(8,'This thundercloud is an example of weather imagery, not a live forecast.'),(7,'Thanks for watching our fictional classroom bulletin. See the source credits for the photographs and footage.')],
'A06':[(7,'Welcome to our science expedition, where we explore what observation can teach us.'),(7,'From orbit, astronauts can observe continents and cloud patterns.'),(7,'An aurora is light in the upper atmosphere, associated with particles and magnetic fields.'),(9,'The Moon is Earth’s natural satellite. This photograph reveals surface details that can be studied.'),(9,'Saturn has a large ring system containing many particles of ice, as well as rock and dust.'),(9,'Mars is a rocky planet. Rover photographs show features of the terrain.'),(5,'This real observation shows Comet Lovejoy from orbit.'),(8,'On Earth, instruments such as seismometers help scientists collect evidence.'),(6,'What did you observe? Record evidence rather than guessing.'),(6,'Media credits are provided from NASA, JPL, and the United States Geological Survey.')]
}
rows={}
for id,segments in scripts.items():
 with tempfile.TemporaryDirectory() as tmp:
  pcm=bytearray()
  for n,(duration,words) in enumerate(segments):
   p=Path(tmp)/'spoken.wav';escaped=words.replace('’',"'").replace("'","\\'")
   subprocess.run(['ffmpeg','-v','error','-y','-f','lavfi','-i',f"flite=text='{escaped}':voice=slt",'-ar','44100','-ac','1','-c:a','pcm_s16le',str(p)],check=True)
   with wave.open(str(p),'rb') as w:data=w.readframes(w.getnframes());sec=w.getnframes()/44100
   target=duration-.45
   if sec>target:
    p2=Path(tmp)/'fit.wav';factor=sec/target;assert factor<2.2,(id,words,sec,duration)
    af='atempo='+str(min(2,factor))+((',atempo='+str(factor/2)) if factor>2 else '')
    subprocess.run(['ffmpeg','-v','error','-y','-i',str(p),'-af',af,'-ar','44100','-ac','1','-c:a','pcm_s16le',str(p2)],check=True)
    with wave.open(str(p2),'rb') as w:data=w.readframes(w.getnframes())
   sample_count=round(duration*44100);head=int(.18*44100)*2
   audio=(b'\x00'*head+data)[:sample_count*2];pcm.extend(audio.ljust(sample_count*2,b'\x00'))
  out=base/f'reference-narration-{id}.mp3';subprocess.run(['ffmpeg','-v','error','-y','-f','s16le','-ar','44100','-ac','1','-i','pipe:0','-af','volume=0.8','-c:a','libmp3lame','-b:a','96k',str(out)],input=bytes(pcm),check=True)
  dur=float(subprocess.check_output(['ffprobe','-v','error','-show_entries','format=duration','-of','csv=p=0',str(out)]))
  rows[id]={'id':'reference-narration-'+id,'name':'Original spoken reference narration '+id,'type':'audio','category':'Reference narration','duration':dur,'mime':'audio/mpeg','hash':hashlib.sha256(out.read_bytes()).hexdigest(),'size':out.stat().st_size,'hasAudio':True,'creator':'Mr. Watford Video Editing Studio original educational script; synthesized voice using Flite','license':'Original instructional narration for classroom editing and playback.','src':'../../../images/academy/video-stock/lesson-extras/'+out.name,'description':'Original spoken example; no student voice or third-party recording.','transcript':' '.join(x[1] for x in segments)}
  print(id,dur,out.stat().st_size)
(base/'reference-narrations.json').write_text(json.dumps(rows,indent=2,ensure_ascii=False)+'\n')
