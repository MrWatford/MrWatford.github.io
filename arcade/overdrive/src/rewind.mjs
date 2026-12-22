// Rewind: the race is saved 30 times a second on the fixed step, keeping the last eight seconds.
// Holding the rewind control plays the race backwards; letting go carries on from that moment,
// with the race clock wound back too, so a rewind never hides lost time from the result.
import { STEP } from './driving.mjs';

export const REWIND_SECONDS = 8;
export const SNAP_STEPS = 4;
export const SNAP_TIME = SNAP_STEPS * STEP;
export const REWIND_SPEED = 1.5;
export const REWIND_MODES = Object.freeze(['Unlimited','Limited','Off']);
export const REWIND_LIMIT = 3;
export const PRESET_REWIND = Object.freeze({Arcade:'Unlimited',Balanced:'Limited',Professional:'Off'});
const CAPACITY = Math.round(REWIND_SECONDS/SNAP_TIME)+1;

export const rewindName = (mode, preset='Balanced') => REWIND_MODES.includes(mode) ? mode : PRESET_REWIND[preset] ?? 'Limited';
export const rewindsLeft = (mode, used) => mode==='Unlimited' ? Infinity : mode==='Off' ? 0 : Math.max(0, REWIND_LIMIT-used);

// The pose fields the renderer blends between, copied so a rewind frame can sit between two saved moments.
const POSE = ['s','u','y','air','yaw','pitch','roll','spin','suspension','turned'];
const pose = car => Object.fromEntries(POSE.map(key=>[key,car[key]]));

function snapshot(race) {
  return {time:race.time, collapseAt:race.collapseAt, classification:race.classification?{...race.classification}:null,
    cars:structuredClone(race.cars), props:structuredClone(race.props)};
}

// Writes a saved moment back into the race, keeping the same car and prop objects so the renderer's references hold.
function restore(race, saved) {
  race.time=saved.time;
  if(race.track?.breakaway)race.collapseAt=saved.collapseAt;
  if(race.classification)Object.assign(race.classification,saved.classification);
  saved.cars.forEach((car,i)=>Object.assign(race.cars[i],structuredClone(car)));
  race.props.length=saved.props.length;
  saved.props.forEach((prop,i)=>{
    if(race.props[i])Object.assign(race.props[i],structuredClone(prop));
    else race.props[i]=structuredClone(prop);
  });
}

export function createRewind() {
  let frames=[], cursor=-1, at=0, used=0, active=false;
  return {
    // Called after every fixed step while racing; saves on whole multiples of the snapshot interval.
    record(race) {
      if(active)return;
      if(Math.round(race.time/STEP)%SNAP_STEPS!==0)return;
      frames.push(snapshot(race));
      if(frames.length>CAPACITY)frames.shift();
    },
    clear() { frames=[]; cursor=-1; at=0; used=0; active=false; },
    get used() { return used; },
    get active() { return active; },
    // Seconds of race that can still be wound back.
    available(race) { return frames.length ? Math.max(0,(active?at:race.time)-frames[0].time) : 0; },
    // Starts a rewind if one is allowed. Returns false when none are left or nothing is saved yet.
    begin(race, mode) {
      if(active)return true;
      if(rewindsLeft(mode,used)<=0 || !frames.length || race.time-frames[0].time<SNAP_TIME)return false;
      // Save the present so the first rewind frame starts exactly where the car is.
      if(race.time-frames.at(-1).time>1e-9)frames.push(snapshot(race));
      cursor=frames.length-1;
      at=race.time;
      active=true;
      used++;
      return true;
    },
    // Moves back by real time dt. The race holds the older saved moment and each car's previous pose holds
    // the newer one, so the returned blend draws the cars smoothly between them as time runs backwards.
    step(race, dt) {
      if(!active)return 1;
      at=Math.max(frames[0].time,at-dt*REWIND_SPEED);
      while(cursor>0 && frames[cursor].time>at+1e-9)cursor--;
      restore(race,frames[cursor]);
      const newer=frames[cursor+1];
      if(!newer || at-frames[cursor].time<1e-9){
        for(const car of race.cars)car.previous=null;
        return 1;
      }
      newer.cars.forEach((car,i)=>{race.cars[i].previous=pose(car);});
      return 1-(at-frames[cursor].time)/(newer.time-frames[cursor].time);
    },
    // Lets go: the race carries on from the restored moment, and newer saved moments are dropped.
    end(race) {
      if(!active)return;
      restore(race,frames[cursor]);
      for(const car of race.cars)car.previous=null;
      frames.length=cursor+1;
      active=false;
    },
    // Winds straight back by a fixed time, for the touch pause menu.
    jump(race, mode, seconds) {
      if(!this.begin(race,mode))return false;
      this.step(race,seconds/REWIND_SPEED);
      this.end(race);
      return true;
    },
  };
}
