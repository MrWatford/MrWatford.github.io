import { engineFrame, presentationFor } from './vehicle-presentation.mjs';
import { createSoundtrack } from './soundtrack.mjs';
import { AUDIO_VOLUMES } from './settings.mjs';

const BOOST_CUE = [
  null,
  {from:175,to:317,seconds:.13,noise:740,level:.36},
  {from:310,to:580,seconds:.17,noise:1230,level:.44},
  {from:146,to:275,seconds:.22,noise:920,level:.61},
  {from:122,to:420,seconds:.30,noise:1670,level:.78},
];

function noiseBuffer(context) {
  const buffer=context.createBuffer(1,context.sampleRate,context.sampleRate);
  const samples=buffer.getChannelData(0);
  let low=0;
  for(let i=0;i<samples.length;i++){
    const source=Math.random()*2-1;
    low=(low+source*.19)/1.21;
    samples[i]=source*.52+low*.48;
  }
  return buffer;
}

export function engineAudio() {
  let context, master, motorFilter, motorGain, exhaust, overtone, overtoneGain;
  let action, engineBus, effectsBus, musicBus, score;
  let siren, sirenLevel=0;
  let mix={sound:true,...AUDIO_VOLUMES}, musicTarget=0;
  let intake, intakeGain, raspGain, windFilter, windGain, tireFilter, tireGain, noise;
  let areaLow, areaAir, rainBed, areaTone, areaToneGain, lastThunder=-1, ambienceName=null, ambienceLevel=0;
  let lastStage=0,lastImpact=null,lastLanding=null,lastCountdown=null;
  let lastEngine, engineHz=0, audible=false, lastRaceEngine;
  const waves=new Map(), report={boosts:0,impacts:0,landings:0,signals:0,thunder:0,introCues:0};

  function unlock() {
    if(!context) {
      const Audio=window.AudioContext || window.webkitAudioContext;
      if(!Audio)return;
      context=new Audio();
      master=context.createGain();
      master.gain.value=0;
      const limiter=context.createDynamicsCompressor();
      limiter.threshold.value=-19;
      limiter.ratio.value=4;
      limiter.attack.value=.009;
      limiter.release.value=.155;
      master.connect(limiter).connect(context.destination);

      action=context.createGain();
      action.gain.value=0;
      action.connect(master);
      engineBus=context.createGain();
      effectsBus=context.createGain();
      musicBus=context.createGain();
      engineBus.connect(action);
      effectsBus.connect(action);
      musicBus.connect(master);
      musicBus.gain.value=0;
      score=createSoundtrack(context,musicBus);
      applyMix();

      motorFilter=context.createBiquadFilter();
      motorFilter.type='lowpass';
      motorFilter.frequency.value=330;
      motorFilter.Q.value=.33;
      motorGain=context.createGain();
      motorGain.gain.value=0;
      motorFilter.connect(motorGain).connect(engineBus);
      exhaust=context.createOscillator();
      exhaust.frequency.value=43;
      exhaust.connect(motorFilter);
      exhaust.start();
      overtone=context.createOscillator();
      overtone.type='triangle';
      overtone.frequency.value=87;
      overtoneGain=context.createGain();
      overtoneGain.gain.value=0;
      overtone.connect(overtoneGain).connect(motorFilter);
      overtone.start();
      intake=context.createOscillator();
      intake.frequency.value=390;
      intakeGain=context.createGain();
      intakeGain.gain.value=0;
      intake.connect(intakeGain).connect(motorFilter);
      intake.start();

      noise=noiseBuffer(context);
      const loop=context.createBufferSource();
      loop.buffer=noise;
      loop.loop=true;
      windFilter=context.createBiquadFilter();
      windFilter.type='lowpass';
      windFilter.frequency.value=600;
      windGain=context.createGain();
      windGain.gain.value=0;
      tireFilter=context.createBiquadFilter();
      tireFilter.type='bandpass';
      tireFilter.frequency.value=740;
      tireFilter.Q.value=.94;
      tireGain=context.createGain();
      tireGain.gain.value=0;
      const raspFilter=context.createBiquadFilter();
      raspFilter.type='bandpass';
      raspFilter.frequency.value=510;
      raspFilter.Q.value=.7;
      raspGain=context.createGain();
      raspGain.gain.value=0;
      loop.connect(windFilter).connect(windGain).connect(effectsBus);
      loop.connect(tireFilter).connect(tireGain).connect(effectsBus);
      loop.connect(raspFilter).connect(raspGain).connect(motorFilter);
      const layer=(type,hz,q)=>{
        const filter=context.createBiquadFilter(), gain=context.createGain();
        filter.type=type;
        filter.frequency.value=hz;
        filter.Q.value=q;
        gain.gain.value=0;
        loop.connect(filter).connect(gain).connect(effectsBus);
        return {filter,gain};
      };
      areaLow=layer('bandpass',160,.74);
      areaAir=layer('bandpass',1050,.5);
      rainBed=layer('highpass',2190,.42);
      areaTone=context.createOscillator();
      areaToneGain=context.createGain();
      areaToneGain.gain.value=0;
      areaTone.connect(areaToneGain).connect(effectsBus);
      areaTone.start();
      loop.start();
    }
    if(context.state==='suspended')context.resume().catch(()=>{});
  }

  function applyMix() {
    if(!context)return;
    const t=context.currentTime;
    master.gain.setTargetAtTime(mix.sound ? .119*mix.masterVolume : 0,t,.032);
    effectsBus.gain.setTargetAtTime(mix.sfxVolume,t,.04);
    engineBus.gain.setTargetAtTime(mix.engineVolume,t,.04);
  }

  function configure(prefs) {
    mix={sound:prefs.sound};
    for(const channel of Object.keys(AUDIO_VOLUMES))mix[channel]=prefs[channel];
    applyMix();
  }

  function music(cue,{hold=false,offset=0,duck=1}={}) {
    if(!score)return;
    const silent=!mix.sound||mix.masterVolume===0||mix.musicVolume===0;
    const target=mix.musicVolume*duck;
    if(target!==musicTarget){
      musicTarget=target;
      musicBus.gain.setTargetAtTime(target,context.currentTime,.15);
    }
    score.play(cue,hold||silent,offset);
  }

  function pulse({from,to,seconds,level,noise:profile,pan=0,wave='triangle',delay=0,bus=effectsBus}) {
    const begin=context.currentTime+delay, end=begin+seconds;
    const gain=context.createGain();
    gain.gain.setValueAtTime(.0001,begin);
    gain.gain.exponentialRampToValueAtTime(Math.max(level,.0002),begin+Math.min(seconds*.14,.026));
    gain.gain.exponentialRampToValueAtTime(.0001,end);
    const panner=typeof context.createStereoPanner==='function'?context.createStereoPanner():null;
    if(panner){
      panner.pan.value=pan;
      gain.connect(panner).connect(bus);
    }else gain.connect(bus);

    const voice=context.createOscillator();
    voice.type=wave;
    voice.frequency.setValueAtTime(from,begin);
    voice.frequency.exponentialRampToValueAtTime(to,end);
    voice.connect(gain);
    if(profile) {
      const brush=context.createBufferSource(), filter=context.createBiquadFilter();
      filter.type='bandpass';
      filter.Q.value=.67;
      filter.frequency.setValueAtTime(profile,begin);
      filter.frequency.exponentialRampToValueAtTime(profile*.41,end);
      brush.buffer=noise;
      brush.connect(filter).connect(gain);
      brush.start(begin,Math.random()*.38,seconds);
    }
    voice.onended=()=>{
      gain.disconnect();
      panner?.disconnect();
    };
    voice.start(begin);
    voice.stop(end);
  }

  function syncSiren(cue){
    const level=cue?.gain??0;
    sirenLevel=mix.sound&&context.state==='running'?level*mix.sfxVolume*mix.masterVolume:0;
    if(!siren&&level===0)return;
    if(!siren){
      const voice=context.createOscillator(), gain=context.createGain();
      const pan=typeof context.createStereoPanner==='function'?context.createStereoPanner():null;
      voice.type='triangle';
      gain.gain.value=0;
      voice.connect(gain);
      if(pan)gain.connect(pan).connect(effectsBus);
      else gain.connect(effectsBus);
      voice.start();
      siren={voice,gain,pan};
    }
    const t=context.currentTime;
    siren.gain.gain.setTargetAtTime(level,t,.055);
    if(cue){
      const rate=.56+cue.heat*.12;
      const frequency=680+cue.heat*23+Math.sin(t*Math.PI*2*rate)*205;
      siren.voice.frequency.setTargetAtTime(frequency,t,.036);
      siren.pan?.pan.setTargetAtTime(cue.pan,t,.09);
    }
  }

  function sync(car, active, pedal, countdown, cabin, ambience, sirenCue) {
    if(!context)return;
    const t=context.currentTime, v=Math.abs(car.v);
    const {engine}=presentationFor(car.model);
    if(engine!==lastEngine) {
      if(!waves.has(engine.voice)) {
        waves.set(engine.voice,context.createPeriodicWave(
          new Float32Array(engine.harmonics.length+1),new Float32Array([0,...engine.harmonics]),
        ));
      }
      exhaust.setPeriodicWave(waves.get(engine.voice));
      lastEngine=engine;
    }
    const frame=engineFrame(engine,car,pedal,t,cabin);
    engineHz=frame.base;
    audible=active&&mix.sound&&mix.masterVolume>0&&(mix.engineVolume>0||mix.sfxVolume>0);
    exhaust.frequency.setTargetAtTime(frame.base,t,.043);
    overtone.frequency.setTargetAtTime(frame.upper,t,.046);
    overtoneGain.gain.setTargetAtTime(frame.layer,t,.064);
    motorFilter.frequency.setTargetAtTime(frame.cutoff,t,.083);
    motorGain.gain.setTargetAtTime(frame.volume,t,.068);
    intake.frequency.setTargetAtTime(frame.airPitch,t,.11);
    intakeGain.gain.setTargetAtTime(frame.air,t,.14);
    raspGain.gain.setTargetAtTime(frame.texture,t,.087);
    windFilter.frequency.setTargetAtTime(230+v*18+car.stage*94,t,.10);
    windGain.gain.setTargetAtTime(v*.0068+car.stage*.077,t,.104);
    tireFilter.frequency.setTargetAtTime(535+v*10+car.drift*117,t,.071);
    tireGain.gain.setTargetAtTime(car.drift*.83+car.brake*Math.min(v/71,.20),t,.064);
    ambienceName=ambience?.name??null;
    ambienceLevel=active&&mix.sound&&ambience?(ambience.body+ambience.breeze+ambience.rain+ambience.tone)*mix.sfxVolume*mix.masterVolume:0;
    if(ambience){
      areaLow.filter.frequency.setTargetAtTime(ambience.low,t,.18);
      areaAir.filter.frequency.setTargetAtTime(ambience.air,t,.20);
      areaTone.frequency.setTargetAtTime(ambience.hum,t,.25);
    }
    areaLow.gain.gain.setTargetAtTime(active?(ambience?.body??0):0,t,.17);
    areaAir.gain.gain.setTargetAtTime(active?(ambience?.breeze??0):0,t,.17);
    rainBed.gain.gain.setTargetAtTime(active?(ambience?.rain??0):0,t,.17);
    areaToneGain.gain.setTargetAtTime(active?(ambience?.tone??0):0,t,.17);
    const thunder=ambience?.thunder??-1;
    if(active&&thunder>=0&&thunder!==lastThunder){
      pulse({from:48,to:26,seconds:1.42,level:ambience.thunderLevel,noise:185,pan:-.24,wave:'sine'});
      report.thunder++;
    }
    lastThunder=thunder;

    if(countdown===null && !active)lastRaceEngine=null;
    if(active && countdown>0 && engine!==lastRaceEngine) {
      lastRaceEngine=engine;
      if(engine.voice!=='electric')pulse({from:frame.base*.72,to:frame.base,seconds:.29,
        level:.29,noise:frame.cutoff,bus:engineBus});
    }
    if(active && countdown!==null && countdown!==lastCountdown){
      const start=countdown===0;
      pulse({from:start?619:432,to:start?931:417,seconds:start?.30:.13,level:.74,wave:'sine'});
      report.signals++;
    }
    if(active && car.stage && car.stage!==lastStage){
      pulse(BOOST_CUE[car.stage]);
      report.boosts++;
    }
    if(active && car.impactCue && car.impactCue!==lastImpact){
      const {strength,side,kind}=car.impactCue;
      pulse({from:86+strength*60,to:45,seconds:.11+strength*.14,noise:kind==='rail'?1340:kind==='prop'?260:610,
        level:.42+strength*.98,pan:side*.43});
      report.impacts++;
    }
    if(active && car.landingCue && car.landingCue!==lastLanding){
      const {strength,grade}=car.landingCue;
      const hard=grade==='crash'?1:grade==='rough'?.45:0;
      pulse({from:74+strength*37,to:37,seconds:.12+strength*.11+hard*.16,noise:493+hard*300,level:.34+strength*.53+hard*.3});
      // A perfect landing adds a short rising tone.
      if(grade==='perfect')pulse({from:420,to:690,seconds:.16,noise:1500,level:.22});
      report.landings++;
    }
    lastCountdown=countdown;
    lastStage=car.stage;
    lastImpact=car.impactCue;
    lastLanding=car.landingCue;
    syncSiren(active?sirenCue:null);
    action.gain.setTargetAtTime(active?1:0,t,.079);
  }

  function silence(hold=false){
    if(!context)return;
    syncSiren(null);
    action.gain.setTargetAtTime(0,context.currentTime,.04);
    if(hold)score.hold();
    else score.play(null);
  }
  function introCue(cue){
    if(context?.state!=='running')return;
    if(cue==='ignition'){
      pulse({from:34,to:71,seconds:.51,level:.54,noise:430,wave:'sawtooth',bus:engineBus});
      pulse({from:84,to:47,seconds:.67,level:.28,noise:185,delay:.23,bus:engineBus});
    }else{
      const notes=[98,146.83,196,293.66];
      for(const [i,hz] of notes.entries())pulse({from:hz,to:hz,seconds:.88,level:.25,delay:i*.13,wave:'sine'});
    }
    report.introCues++;
  }
  return {unlock,sync,configure,music,silence,introCue,status:()=>({state:context?.state??'locked',voice:lastEngine?.voice??null,
    engineHz:Math.round(engineHz),audible:audible&&context?.state==='running',ambience:ambienceName,ambienceLevel:+ambienceLevel.toFixed(3),
    mix:{...mix},music:score?.status()??null,sirenLevel:+sirenLevel.toFixed(4),...report})};
}
