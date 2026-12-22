import { clamp } from './track.mjs';

// Damage follows the brief's preset table: Arcade is mostly cosmetic, Balanced has moderate
// mechanical effects, and Professional has full mechanical effects. Each can be changed on its own.
export const DAMAGE_MODES = Object.freeze(['Cosmetic','Moderate','Mechanical']);
export const PRESET_DAMAGE = Object.freeze({Arcade:'Cosmetic',Balanced:'Moderate',Professional:'Mechanical'});
export const damageName = (mode, preset='Balanced') =>
  DAMAGE_MODES.includes(mode) ? mode : PRESET_DAMAGE[preset] ?? 'Moderate';
const STRENGTH = Object.freeze({Cosmetic:0,Moderate:.5,Mechanical:1});

// Closing speeds are in m/s along the contact normal. Below HARMLESS a contact leaves no mark.
// A closing speed of FULL or more does the most damage one hit can do.
export const HARMLESS = 2.5;
export const FULL = 28;
export const ZONES = Object.freeze(['front','rear','left','right']);
export const INTACT = Object.freeze({pull:0,grip:1,power:1,brake:1});

export const freshDamage = () => ({front:0,rear:0,left:0,right:0,hits:0,worst:0,last:null,mech:INTACT});

export function severity(closing) {
  if(!(closing>=HARMLESS))return 0;
  return .9*clamp((closing-HARMLESS)/(FULL-HARMLESS),0,1)**1.2;
}
export const stageOf = amount => amount<=0 ? 'none' : amount<.12 ? 'scratch' : amount<.4 ? 'dent' : 'heavy';

// Mechanical effects are capped so a damaged car can always finish the course.
export function mechanical(d, mode) {
  const k=STRENGTH[mode] ?? 0;
  if(!k)return INTACT;
  return Object.freeze({
    // A damaged side knocks the steering out of line, pulling the car toward that side.
    pull:clamp((d.right-d.left)*.07*k,-.07,.07),
    // Bent suspension and scrubbed tires cost grip.
    grip:1-.14*k*Math.max(d.left,d.right,d.front*.6),
    // Cooling and exhaust damage cost power.
    power:1-.12*k*clamp(d.rear*.7+d.front*.4,0,1),
    // A crushed nose costs braking.
    brake:1-.12*k*d.front,
  });
}

// shares spreads one hit over the zones it struck, for example {front:.3,left:.7}.
export function damageCar(car, shares, closing, time=0) {
  const amount=severity(closing);
  if(!amount)return 0;
  const d=car.damage;
  for(const [zone,share] of Object.entries(shares))if(share>0)d[zone]=clamp(d[zone]+amount*share,0,1);
  d.hits++;
  d.worst=Math.max(d.worst,amount);
  d.last={time,amount,stage:stageOf(amount),zone:Object.entries(shares).sort((a,b)=>b[1]-a[1])[0][0]};
  d.mech=mechanical(d,car.damageMode);
  return amount;
}

export function setDamageMode(car, mode) {
  car.damageMode=damageName(mode);
  car.damage.mech=mechanical(car.damage,car.damageMode);
}

export const damageLevel = d => Math.max(d.front,d.rear,d.left,d.right);
