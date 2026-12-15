// Practice is session-only, separate from the scored drill's timers, medals, and save ledger.
import { el } from '../ui/ui.js';

export function routePractice() {
 let phase='off';
 return {
  get active(){return phase==='walking';},
  get done(){return phase==='done';},
  start(){phase='walking';},
  stop(){phase='off';},
  reach(inside){if(phase!=='walking'||!inside)return false;phase='done';return true;}
 };
}
export function routeChoices(practice, startTimed, startPractice, endPractice) {
 const multi=(name,detail,act,kind='end')=>el('button',{class:'rescue-mode '+kind,'aria-label':name,'aria-describedby':'rescue-mode-'+kind,onclick:act},
   el('strong',{},name),el('span',{id:'rescue-mode-'+kind},detail));
 if(practice.active)return el('div',{class:'rescue-mode-grid'},multi('End practice','Return to free exploration.',endPractice));
 return el('div',{class:'rescue-mode-grid'},
   multi('Start untimed practice','Walk the route with no countdown or penalties.',startPractice,'practice'),
   multi('Start the drill','Run the timed challenge for the first-clear reward.',startTimed,'timed'));
}
