// Player preferences: versioned, validated, and stored apart from any future save data.
import { ASSIST_LEVELS, DEFAULT_HANDLING, handlingName, PRESET_ASSISTS } from './driving.mjs';
import { DAMAGE_MODES, PRESET_DAMAGE } from './damage.mjs';
import { CAMERA_VIEWS, cleanCameras } from './cameras.mjs';
import { PRESET_REWIND, REWIND_MODES } from './rewind.mjs';
import { CAR_RECIPES, DEFAULT_CAR } from './car-recipes.mjs';
import { DEFAULT_RIVAL_DIFFICULTY, rivalDifficultyName } from './rival-profiles.mjs';

export const STORAGE_KEY = 'overdrive.settings.v2';
const LEGACY_KEY = 'overdrive.prototype.v1';
export const QUALITIES = ['Low','Medium','High','Ultra'];
export const AUDIO_VOLUMES = Object.freeze({masterVolume:1,musicVolume:.48,sfxVolume:1,engineVolume:1});

// Escape always pauses and is never offered for remapping.
export const RESERVED = new Set(['Escape','Tab','Enter','MetaLeft','MetaRight','ContextMenu','F5','F11','F12']);

export const ACTIONS = Object.freeze([
  {id:'throttle', label:'Accelerate', keys:['KeyW','ArrowUp']},
  {id:'brake', label:'Brake and reverse', keys:['KeyS','ArrowDown']},
  {id:'left', label:'Steer left', keys:['KeyA','ArrowLeft']},
  {id:'right', label:'Steer right', keys:['KeyD','ArrowRight']},
  {id:'drift', label:'Handbrake and drift', keys:['ShiftLeft','ShiftRight']},
  {id:'nitro', label:'Nitro', keys:['Space',null]},
  {id:'shiftUp', label:'Shift up (manual)', keys:['KeyE',null]},
  {id:'shiftDown', label:'Shift down (manual)', keys:['KeyQ',null]},
  {id:'camera', label:'Switch camera', keys:['KeyC',null]},
  {id:'lookBack', label:'Look back', keys:['KeyB',null]},
  {id:'recover', label:'Recover car', keys:['KeyR',null]},
  {id:'rewind', label:'Rewind (hold)', keys:['KeyV',null]},
]);
const ACTION_IDS = ACTIONS.map(action=>action.id);

export function defaultBindings() {
  return Object.fromEntries(ACTIONS.map(action=>[action.id,action.keys.slice()]));
}

export function defaultSettings(handling=DEFAULT_HANDLING) {
  const name=handlingName(handling);
  return {
    version:2, quality:'High', reduced:null, sound:true, firstLaunchIntro:true, introSeen:false,
    ...AUDIO_VOLUMES,
    rivalDifficulty:DEFAULT_RIVAL_DIFFICULTY,
    handling:name, steeringAssist:PRESET_ASSISTS[name].steering, tractionAssist:PRESET_ASSISTS[name].traction,
    transmission:'auto', damage:PRESET_DAMAGE[name], rewind:PRESET_REWIND[name], units:'kmh', hudScale:1,
    minimap:true, speedEffects:true, hudContrast:false,
    camera:'chase', cameras:cleanCameras(),
    // The car chosen in the garage and its paint (0 to 3).
    car:DEFAULT_CAR, paint:0,
    keyboardSteering:'instant', steerSensitivity:1, deadzone:.12, vibration:true,
    touchSteering:'buttons', tiltSensitivity:1, touchSize:1,
    bindings:defaultBindings(),
  };
}

const pick = (value, options, fallback) => options.includes(value) ? value : fallback;
const number = (value, min, max, fallback) => Number.isFinite(value) ? Math.min(max, Math.max(min, value)) : fallback;
const validCode = code => typeof code==='string' && /^[A-Za-z0-9]{1,24}$/.test(code) && !RESERVED.has(code);

function cleanBindings(raw) {
  const result=defaultBindings();
  if(!raw || typeof raw!=='object')return result;
  const used=new Set();
  for(const id of ACTION_IDS) {
    if(!Array.isArray(raw[id]))continue;
    result[id]=[0,1].map(slot=>{
      const code=raw[id][slot];
      if(!validCode(code) || used.has(code))return null;
      used.add(code);
      return code;
    });
  }
  // A default key that the saved layout left unused stays free; duplicates are never restored.
  return result;
}

export function sanitize(raw) {
  const source=raw && typeof raw==='object' ? raw : {};
  const handling=handlingName(source.handling);
  const base=defaultSettings(handling);
  return {
    ...base,
    quality:pick(source.quality,QUALITIES,base.quality),
    reduced:typeof source.reduced==='boolean'?source.reduced:null,
    sound:typeof source.sound==='boolean'?source.sound:true,
    ...Object.fromEntries(Object.entries(AUDIO_VOLUMES).map(([channel,gain])=>[channel,number(source[channel],0,1,gain)])),
    firstLaunchIntro:source.firstLaunchIntro!==false,
    introSeen:source.introSeen===true,
    rivalDifficulty:rivalDifficultyName(source.rivalDifficulty),
    steeringAssist:pick(source.steeringAssist,ASSIST_LEVELS,base.steeringAssist),
    tractionAssist:pick(source.tractionAssist,ASSIST_LEVELS,base.tractionAssist),
    transmission:pick(source.transmission,['auto','manual'],'auto'),
    damage:pick(source.damage,DAMAGE_MODES,base.damage),
    rewind:pick(source.rewind,REWIND_MODES,base.rewind),
    camera:pick(source.camera,CAMERA_VIEWS,'chase'),
    car:Object.hasOwn(CAR_RECIPES,source.car)?source.car:DEFAULT_CAR,
    paint:Number.isInteger(source.paint)&&source.paint>=0&&source.paint<4?source.paint:0,
    cameras:cleanCameras(source.cameras),
    units:pick(source.units,['kmh','mph'],'kmh'),
    hudScale:number(source.hudScale,.8,1.3,1),
    minimap:source.minimap!==false,
    speedEffects:source.speedEffects!==false,
    hudContrast:source.hudContrast===true,
    keyboardSteering:pick(source.keyboardSteering,['instant','smooth'],'instant'),
    steerSensitivity:number(source.steerSensitivity,.5,1.5,1),
    deadzone:number(source.deadzone,.04,.35,.12),
    vibration:typeof source.vibration==='boolean'?source.vibration:true,
    touchSteering:pick(source.touchSteering,['buttons','tilt'],'buttons'),
    tiltSensitivity:number(source.tiltSensitivity,.5,1.5,1),
    touchSize:number(source.touchSize,.85,1.4,1),
    bindings:cleanBindings(source.bindings),
  };
}

export function loadSettings(storage) {
  try {
    const saved=storage?.getItem(STORAGE_KEY);
    if(saved)return sanitize(JSON.parse(saved));
    // Carry over the Phase 1 preferences on the first visit after the update.
    const legacy=storage?.getItem(LEGACY_KEY);
    return sanitize(legacy?JSON.parse(legacy):{});
  } catch {
    return sanitize({});
  }
}

export function saveSettings(storage, settings) {
  try { storage?.setItem(STORAGE_KEY, JSON.stringify(sanitize(settings))); return true; }
  catch { return false; }
}

// Choosing a handling preset restores that preset's assist and damage levels; each can then be changed on its own.
export function withHandling(settings, handling) {
  const name=handlingName(handling);
  return {...settings, handling:name, steeringAssist:PRESET_ASSISTS[name].steering, tractionAssist:PRESET_ASSISTS[name].traction,
    damage:PRESET_DAMAGE[name], rewind:PRESET_REWIND[name]};
}

export function actionFor(bindings, code) {
  if(code==='Escape')return 'pause';
  for(const id of ACTION_IDS)if(bindings[id]?.includes(code))return id;
  return null;
}

// Assign a key to one slot. A key already used elsewhere swaps places so no key does two jobs.
export function assignKey(bindings, action, slot, code) {
  if(!ACTION_IDS.includes(action) || (slot!==0 && slot!==1))return {bindings, error:'Unknown control.'};
  if(code===null){
    const next=structuredClone(bindings);
    next[action][slot]=null;
    return {bindings:next, conflict:null, error:null};
  }
  if(!validCode(code))return {bindings, error:keyLabel(code)+' is reserved and cannot be assigned.'};
  const next=structuredClone(bindings), previous=next[action][slot];
  let conflict=null;
  for(const id of ACTION_IDS)for(const other of [0,1]) {
    if((id!==action || other!==slot) && next[id][other]===code) {
      next[id][other]=previous;
      conflict={action:id, slot:other, replacement:previous};
    }
  }
  next[action][slot]=code;
  return {bindings:next, conflict, error:null};
}

export function unboundActions(bindings) {
  return ACTION_IDS.filter(id=>!bindings[id]?.some(Boolean));
}

const NAMED = {
  ArrowUp:'↑', ArrowDown:'↓', ArrowLeft:'←', ArrowRight:'→', Space:'Space', ShiftLeft:'Left Shift', ShiftRight:'Right Shift',
  ControlLeft:'Left Ctrl', ControlRight:'Right Ctrl', AltLeft:'Left Alt', AltRight:'Right Alt', Backspace:'Backspace',
  Semicolon:';', Quote:"'", Comma:',', Period:'.', Slash:'/', Backslash:'\\', BracketLeft:'[', BracketRight:']',
  Minus:'-', Equal:'=', Backquote:'`', CapsLock:'Caps Lock', Escape:'Esc', Enter:'Enter', Tab:'Tab',
};
export function keyLabel(code) {
  if(!code)return '—';
  if(NAMED[code])return NAMED[code];
  if(/^Key[A-Z]$/.test(code))return code.slice(3);
  if(/^Digit\d$/.test(code))return code.slice(5);
  if(/^Numpad/.test(code))return 'Num '+code.slice(6);
  return code;
}
export const actionLabel = id => ACTIONS.find(action=>action.id===id)?.label ?? id;

export const SPEED = {kmh:{factor:3.6,label:'KM/H'}, mph:{factor:2.2369363,label:'MPH'}};
