// Campaign registry. Only worlds that are actually authored are listed in WORLDS.
import { WORLD1 } from './world1.js';
import { WORLD2 } from './world2.js';
import { WORLD3 } from './world3.js';
import { WORLD4 } from './world4.js';
import { WORLD5 } from './world5.js';
import { BONUS_LEVELS, SECRET_HOOKS } from './bonus.js';

// The whole game: 100 rooms in five worlds of 20, plus two secret rooms per world.
export const WORLD_PLAN = [
  { name: 'First Steps' }, { name: 'Trust Issues' }, { name: 'Mechanical Mayhem' }, { name: 'Frozen Footing' }, { name: 'Gravity Gone Wrong' },
];
export const WORLDS = [WORLD1, WORLD2, WORLD3, WORLD4, WORLD5];
export const ALL_LEVELS = WORLDS.flatMap(w => w.levels);           // the main campaign, in order
export { BONUS_LEVELS };                                            // tracked separately from campaign clears

// add each optional secret hatch (and its small approach ledges) to its host room
for (const [id, hook] of Object.entries(SECRET_HOOKS)) {
  const L = ALL_LEVELS.find(l => l.id === id); if (!L) continue;
  if (hook.solids) L.solids = [...L.solids, ...hook.solids];
  if (hook.entities) L.entities = [...L.entities, ...hook.entities];
  if (hook.route) L.secretRoute = hook.route;                       // waypoints for the room checker only
  L.secret = hook.entities.find(e => e.type === 'secret').bonus;
}

export const findLevel = id => ALL_LEVELS.find(l => l.id === id) || BONUS_LEVELS.find(l => l.id === id);
export const nextLevel = id => { const i = ALL_LEVELS.findIndex(l => l.id === id); return i >= 0 ? ALL_LEVELS[i + 1] || null : null; };
export const bonusFor = world => BONUS_LEVELS.filter(b => b.world === world);
