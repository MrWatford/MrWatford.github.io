const tracks={
  opening:{title:'Ignition',loop:false},
  garage:{title:'Pit Lights',loop:true},
  race:{title:'Redline North',loop:true},
  stunt:{title:'Above the Grid',loop:true},
  results:{title:'After the Line',loop:true},
  victory:{title:'First Across',loop:false},
};
const crossfade=.42;

export function raceMusic(phase,track,fieldSize,place) {
  if(phase==='setup')return 'garage';
  if(phase==='finishing'||phase==='result')return fieldSize>1 && place===1?'victory':'results';
  return track.solo?'stunt':'race';
}

export function createSoundtrack(context,bus) {
  const buffers=new Map();
  let requested={id:null,hold:false}, active=null, resumeAt=0, unavailable=null;

  function load(id) {
    const cached=buffers.get(id);
    if(cached){
      buffers.delete(id);
      buffers.set(id,cached);
      return cached;
    }
    const url=new URL('../assets/music/'+id+'.m4a',import.meta.url);
    const pending=fetch(url).then(response=>{
      if(!response.ok)throw new Error('Soundtrack HTTP '+response.status);
      return response.arrayBuffer();
    }).then(data=>context.decodeAudioData(data)).catch(error=>{
      if(buffers.get(id)===pending)buffers.delete(id);
      throw error;
    });
    buffers.set(id,pending);
    if(buffers.size>3)buffers.delete(buffers.keys().next().value);
    return pending;
  }

  function retire(voice,seconds) {
    if(!voice)return;
    const now=context.currentTime, {source,gain,started}=voice;
    gain.gain.cancelScheduledValues(now);
    gain.gain.setValueAtTime(Math.min(1,(now-started)/crossfade),now);
    gain.gain.linearRampToValueAtTime(0,now+seconds);
    source.stop(now+seconds+.016);
  }

  function play(id,hold=false,offset=0) {
    if(requested.id===id && requested.hold===hold)return;
    const same=requested.id===id;
    const token=requested={id,hold};
    if(!same)resumeAt=0;
    if(!id || hold){
      if(active?.id===id)resumeAt=active.offset+context.currentTime-active.started;
      retire(active,.19);
      active=null;
      return;
    }
    unavailable=null;
    const queuedAt=context.currentTime;
    const startAt=id==='opening'?offset:same?resumeAt:offset;
    load(id).then(buffer=>{
      if(requested!==token)return;
      const now=context.currentTime, {loop}=tracks[id];
      const position=startAt+(id==='opening'?now-queuedAt:0);
      retire(active,crossfade);
      active=null;
      if(!loop && position>=buffer.duration)return;
      const source=context.createBufferSource(), gain=context.createGain();
      source.buffer=buffer;
      source.loop=loop;
      source.connect(gain).connect(bus);
      gain.gain.setValueAtTime(0,now);
      gain.gain.linearRampToValueAtTime(1,now+crossfade);
      const voice=active={id,source,gain,started:now,offset:position%buffer.duration};
      source.onended=()=>{
        source.disconnect();
        gain.disconnect();
        if(active!==voice)return;
        active=null;
        if(requested.id===id)resumeAt=buffer.duration;
      };
      source.start(now,voice.offset);
    }).catch(()=>{
      if(requested!==token)return;
      unavailable=id;
      retire(active,.19);
      active=null;
    });
  }

  return {play,hold:()=>play(requested.id,true),
    status:()=>({cue:requested.id,title:tracks[requested.id]?.title??null,playing:active?.id??null,held:requested.hold,
      unavailable,offset:active?active.offset+context.currentTime-active.started:resumeAt})};
}
