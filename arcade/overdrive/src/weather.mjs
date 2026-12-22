import { clamp, roadSurface, smooth } from './track.mjs';

const profiles={
  clear:{label:'Clear',rain:0,snow:0,fog:0,cloud:0,storm:0},
  rain:{label:'Rain',rain:.68,snow:0,fog:.16,cloud:.64,storm:0},
  storm:{label:'Thunderstorm',rain:1,snow:0,fog:.34,cloud:.91,storm:1},
  fog:{label:'Fog',rain:0,snow:0,fog:1,cloud:.55,storm:0},
  snow:{label:'Snow',rain:0,snow:.88,fog:.35,cloud:.67,storm:0},
};
export const WEATHER_LABELS=Object.freeze({...Object.fromEntries(Object.entries(profiles).map(([id,p])=>[id,p.label])),
  changing:'Changing weather'});

export function weatherOptions(track,benchmark=false){
  if(benchmark||track.solo)return ['clear'];
  if(track.id==='alpine-summit')return ['clear','snow','fog','changing'];
  if(track.id==='canyon-run')return ['clear','rain','fog','changing'];
  return ['clear','rain','storm','fog','changing'];
}

export function weatherChoice(track,value,benchmark=false){
  const allowed=weatherOptions(track,benchmark);
  return allowed.includes(value)?value:track.id==='tokyo-after-dark'?'rain':'clear';
}

export function weatherAt(choice,time,track){
  if(!choice)return null;
  const changing=choice==='changing';
  const type=changing?(track.id==='alpine-summit'?'snow':'rain'):choice;
  const target=profiles[type]??profiles.clear;
  const blend=changing?smooth((time-12)/17):1;
  // A slow, diffuse flash followed by thunder. Each event is tied to the simulation clock.
  const since=time-13;
  const event=target.storm&&since>=0?Math.floor(since/19):-1;
  const age=since-event*19;
  const flash=event>=0?smooth(age/.40)*(1-smooth((age-.42)/.95))*.30:0;
  return {type,blend,rain:target.rain*blend,snow:target.snow*blend,fog:target.fog*blend,
    cloud:target.cloud*blend,storm:target.storm*blend,flash,thunder:event>=0&&age>1.11?event:-1,
    warning:changing&&time>=5&&time<15?type:null};
}

export function shelterAt(track,s){
  if(!track.enclosure)return 0;
  const [from,to]=track.enclosure;
  return smooth((s-from)/13)*smooth((to-s)/13);
}

export function weatherSurface(track,s,frame){
  const base=roadSurface(track,s);
  if(!frame)return base;
  const shelter=shelterAt(track,s);
  const water=frame.rain*(1-.77*shelter), snow=frame.snow*(1-shelter);
  if(water<.01&&snow<.01)return base?.spray?null:base;
  const grip=clamp(1-.134*water-.228*snow,.72,1);
  const brake=clamp(1-.151*water-.261*snow,.68,1);
  return {grip:Math.min(base?.ice?base.grip:1,grip),brake:Math.min(base?.ice?base.brake:1,brake),
    slip:Math.max(base?.ice?base.slip:1,1+.22*water+.27*snow),ice:base?.ice,
    spray:water>.24?water:0,powder:snow>.27?snow:0};
}

export function availableLighting(track,benchmark=false){
  if(track.solo)return ['daylight','sunset'];
  if(track.id==='tokyo-after-dark')return ['night'];
  return benchmark?['daylight','sunset']:['daylight','sunset','night'];
}

export function lightChoice(track,value,benchmark=false){
  const allowed=availableLighting(track,benchmark);
  return allowed.includes(value)?value:track.id==='metropolitan-rush'?'sunset':allowed[0];
}
