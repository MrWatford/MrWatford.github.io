// Daredevil — reward registry: 50 skins, 25 effects, 60 achievements, and the rules that unlock them.
// Everything here is data plus pure functions over the save. Unlocks are computed from real progress;
// nothing is random and nothing is bought. Cosmetics never change the hitbox or gameplay.

// ------------------------------------------------------------------ skins (50)
// body/visor colours, optional pattern (pat + patc), body shape, face, and a small top accent.
// 'classic' follows the current world palette; every other skin keeps its own colours.
const S = (id, name, group, body, visor, more = {}, req = { free: true }) => ({ id, name, group, body, visor, ...more, req });
export const SKINS = [
  // colour collection (16)
  S('classic', 'Classic', 'Colours', null, null),
  S('slate', 'Slate', 'Colours', '#3a4a5e', '#f2c14e'),
  S('ocean', 'Ocean', 'Colours', '#1f5f8b', '#ffd27a'),
  S('brick', 'Brick', 'Colours', '#8c3b2e', '#ffe3b0'),
  S('midnight', 'Midnight', 'Colours', '#1b2340', '#7fe3d4', {}, { clears: 3 }),
  S('plum', 'Plum', 'Colours', '#5b2b5e', '#ffc36b', {}, { clears: 6 }),
  S('forest', 'Forest', 'Colours', '#1f4d36', '#f6e27a', {}, { clears: 9 }),
  S('cocoa', 'Cocoa', 'Colours', '#4a3326', '#f5b97a', {}, { clears: 12 }),
  S('teal', 'Teal', 'Colours', '#146b66', '#ffe9a8', {}, { clears: 15 }),
  S('rose', 'Rose', 'Colours', '#b0475f', '#fff0d6', {}, { clears: 18 }),
  S('sunflower', 'Sunflower', 'Colours', '#f2b632', '#2a2a2a', {}, { clears: 21 }),
  S('mint', 'Mint', 'Colours', '#7fd1b0', '#1d3b33', {}, { clears: 24 }),
  S('lilac', 'Lilac', 'Colours', '#9a86c9', '#fff6c2', {}, { clears: 27 }),
  S('sky', 'Sky', 'Colours', '#5aa7d6', '#10283a', {}, { clears: 30 }),
  S('charcoal', 'Charcoal', 'Colours', '#2a2b2e', '#ff8a3d', {}, { clears: 33 }),
  S('crimson', 'Crimson', 'Colours', '#a3202f', '#ffd9a0', {}, { clears: 36 }),
  // patterns (10)
  S('stripes', 'Stripes', 'Patterns', '#2f4f6f', '#ffd166', { pat: 'stripes', patc: '#4f7ca4' }, { clears: 39 }),
  S('pinstripe', 'Pinstripe', 'Patterns', '#262a33', '#e8e2d0', { pat: 'pin', patc: '#5b6372' }, { clears: 42 }),
  S('polka', 'Polka', 'Patterns', '#c4473a', '#fff4dc', { pat: 'dots', patc: '#f3c1a8' }, { clears: 45 }),
  S('checker', 'Checker', 'Patterns', '#2b2f3a', '#ffcc4d', { pat: 'check', patc: '#5d6577' }, { clears: 48 }),
  S('half', 'Half and Half', 'Patterns', '#244a7a', '#ffe08a', { pat: 'half', patc: '#e06c3c' }, { clears: 51 }),
  S('chevron', 'Chevron', 'Patterns', '#3c2f5e', '#ffd27a', { pat: 'chev', patc: '#7a63b8' }, { clears: 54 }),
  S('band', 'Racing Band', 'Patterns', '#e9e4d8', '#1d1f24', { pat: 'band', patc: '#d8432f' }, { clears: 57 }),
  S('speckle', 'Speckle', 'Patterns', '#365c4a', '#fbe7a1', { pat: 'speck', patc: '#7fae96' }, { clears: 60 }),
  S('steps', 'Step Fade', 'Patterns', '#1e3a5c', '#ffd8a8', { pat: 'steps', patc: '#3f6c9e' }, { ach: 'world-1' }),
  S('plaid', 'Plaid', 'Patterns', '#5a2a2a', '#f7e3b5', { pat: 'plaid', patc: '#8f4a3a' }, { ach: 'world-2' }),
  // geometry variants (8): drawn inside the same 18 x 24 footprint
  S('boxy', 'Boxy', 'Shapes', '#2d4057', '#ffb347', { shape: 'box' }, { ach: 'first-try' }),
  S('round', 'Round', 'Shapes', '#4b3a6b', '#9ef0d8', { shape: 'round' }, { ach: 'return-visit' }),
  S('peak', 'Peak', 'Shapes', '#25524f', '#ffcf70', { shape: 'peak' }, { ach: 'quick-feet' }),
  S('notch', 'Notch', 'Shapes', '#3d3d48', '#ff9f6b', { shape: 'notch' }, { ach: 'safe-and-sound' }),
  S('antenna', 'Antenna', 'Shapes', '#22435e', '#b9f2ff', { top: 'antenna' }, { ach: 'hands-on' }),
  S('fin', 'Fin', 'Shapes', '#1f5a73', '#ffe0a3', { top: 'fin' }, { ach: 'not-that-one' }),
  S('ears', 'Ears', 'Shapes', '#6b4a3a', '#fff1cf', { top: 'ears' }, { ach: 'good-things' }),
  S('crest', 'Crest', 'Shapes', '#33373d', '#f0a020', { top: 'crest' }, { ach: 'world-3' }),
  // expressions (8): the visor becomes a face
  S('eyes', 'Bright Eyes', 'Faces', '#24303f', '#ffffff', { face: 'eyes' }, { ach: 'first-of-many' }),
  S('wink', 'Wink', 'Faces', '#3b2f4f', '#ffe9a8', { face: 'wink' }, { ach: 'taking-notes' }),
  S('happy', 'Happy', 'Faces', '#2f5d50', '#fff3c4', { face: 'happy' }, { ach: 'never-giving-up' }),
  S('wide', 'Wide Visor', 'Faces', '#2b2d42', '#8ecae6', { face: 'wide' }, { ach: 'field-research' }),
  S('sleepy', 'Sleepy', 'Faces', '#4a4e69', '#f2e9e4', { face: 'sleepy' }, { ach: 'practice-run' }),
  S('shades', 'Shades', 'Faces', '#b5523b', '#14161a', { face: 'shades' }, { ach: 'brisk' }),
  S('surprised', 'Surprised', 'Faces', '#3d5a80', '#fefae0', { face: 'oo' }, { ach: 'now-you-know' }),
  S('determined', 'Determined', 'Faces', '#283618', '#fefae0', { face: 'brow' }, { ach: 'steady' }),
  // flat material treatments (8)
  S('paper', 'Paper', 'Materials', '#efe6d2', '#3a3a3a', { mat: 'paper' }, { ach: 'secret-found' }),
  S('metal', 'Metal', 'Materials', '#7d8790', '#1d232a', { mat: 'metal' }, { ach: 'jammed-it' }),
  S('wood', 'Wood', 'Materials', '#8a5a36', '#fbe3b8', { mat: 'wood' }, { ach: 'explorer' }),
  S('stone', 'Stone', 'Materials', '#6e6a66', '#ffd38a', { mat: 'stone' }, { ach: 'off-the-map' }),
  S('chalk', 'Chalk', 'Materials', '#25302b', '#f4f1e8', { mat: 'chalk' }, { ach: 'clean-escape' }),
  S('clay', 'Clay', 'Materials', '#b8683f', '#fff0dc', { mat: 'clay' }, { ach: 'both-ways' }),
  S('marble', 'Marble', 'Materials', '#e6e2dc', '#2d3a4a', { mat: 'marble' }, { ach: 'cartographer' }),
  S('gold', 'Gold', 'Materials', '#d9a52b', '#3a2a0a', { mat: 'gold' }, { ach: 'untouchable' }),
];

// ------------------------------------------------------------------ effects (25)
// slot: trail (8) · respawn (7) · land (5) · victory (5). 'none' is always available and not counted.
const E = (id, slot, name, req) => ({ id, slot, name, req });
export const EFFECTS = [
  E('dots', 'trail', 'Dot Trail', { ach: 'warmed-up' }), E('ribbon', 'trail', 'Ribbon', { ach: 'quarter' }),
  E('squares', 'trail', 'Square Trail', { ach: 'forty' }), E('sparks', 'trail', 'Spark Trail', { ach: 'sixty' }),
  E('dashes', 'trail', 'Dash Line', { ach: 'pace-setter' }), E('rings', 'trail', 'Ring Trail', { ach: 'unshaken' }),
  E('diamonds', 'trail', 'Diamond Trail', { ach: 'hidden-talent' }), E('confetti', 'trail', 'Confetti Trail', { ach: 'unfinished-business' }),
  E('r-ring', 'respawn', 'Ring Pop', { ach: 'first-finish' }), E('r-pop', 'respawn', 'Square Pop', { ach: 'new-look' }),
  E('r-diamond', 'respawn', 'Diamond Pop', { ach: 'flair' }), E('r-spiral', 'respawn', 'Spiral In', { ach: 'wardrobe' }),
  E('r-confetti', 'respawn', 'Confetti Pop', { ach: 'collector' }), E('r-lines', 'respawn', 'Speed Lines', { ach: 'world-1' }),
  E('r-stack', 'respawn', 'Block Stack', { ach: 'world-2' }),
  E('l-wave', 'land', 'Shock Ring', { clears: 20 }), E('l-puff', 'land', 'Big Puff', { clears: 35 }),
  E('l-sparks', 'land', 'Landing Sparks', { ach: 'jammed-it' }), E('l-chevrons', 'land', 'Chevrons', { ach: 'clean-escape' }),
  E('l-stars', 'land', 'Little Stars', { ach: 'cartographer' }),
  E('v-band', 'victory', 'Gate Burst', { free: true }), E('v-confetti', 'victory', 'Confetti', { ach: 'first-finish' }),
  E('v-rings', 'victory', 'Ring Fireworks', { ach: 'world-1' }), E('v-streamers', 'victory', 'Streamers', { ach: 'world-2' }),
  E('v-star', 'victory', 'Starburst', { ach: 'world-3' }),
];
export const EFFECT_SLOTS = [['trail', 'Trail'], ['respawn', 'Respawn'], ['land', 'Landing'], ['victory', 'Victory']];

// ------------------------------------------------------------------ achievements (60)
// needs: what must exist in this build for the achievement to be earnable ({ world: n } or { mode: 'daily' } ...).
// Achievements whose needs are not met are listed honestly as "arrives with ...", never as earnable.
const A = (id, cat, name, desc, test, extra = {}) => ({ id, cat, name, desc, test, ...extra });
const worldNames = ['First Steps', 'Trust Issues', 'Mechanical Mayhem', 'Frozen Footing', 'Gravity Gone Wrong', 'The Laboratory', 'The Forgotten Ruins', 'System Error', 'Mind Games', 'The Final Dare'];
const worldTitles = ['Steps Taken', 'Trust Earned', 'Clocked Out', 'Thawed Out', 'Feet Back Down', 'Lab Results', 'Ruin Runner', 'Rebooted', 'Clear Head', 'Dare Accepted'];

export const ACHIEVEMENTS = [
  // progression (10)
  A('first-finish', 'Progress', 'First Finish', 'Clear your first room.', s => s.clears >= 1, { prog: s => [s.clears, 1] }),
  A('first-of-many', 'Progress', 'First of Many', 'Fail once. Everyone does.', s => s.deaths >= 1),
  A('warmed-up', 'Progress', 'Warmed Up', 'Clear 10 rooms.', s => s.clears >= 10, { prog: s => [s.clears, 10] }),
  A('quarter', 'Progress', 'Getting Somewhere', 'Clear 25 rooms.', s => s.clears >= 25, { prog: s => [s.clears, 25] }),
  A('forty', 'Progress', 'Forty Rooms Later', 'Clear 40 rooms.', s => s.clears >= 40, { prog: s => [s.clears, 40] }),
  A('sixty', 'Progress', 'Sixty and Counting', 'Clear 60 rooms.', s => s.clears >= 60, { prog: s => [s.clears, 60] }),
  A('century', 'Progress', 'Century', 'Clear 100 rooms.', s => s.clears >= 100, { needs: { world: 5 }, prog: s => [s.clears, 100] }),
  A('one-fifty', 'Progress', 'Long Haul', 'Clear 150 rooms.', s => s.clears >= 150, { needs: { world: 8 }, prog: s => [s.clears, 150] }),
  A('the-daredevil', 'Progress', 'The Daredevil', 'Clear all 200 main rooms without assistance or skips.', s => s.normalClears >= 200, { needs: { world: 10 }, prog: s => [s.normalClears, 200] }),
  A('unfinished-business', 'Progress', 'Unfinished Business', 'Go back and clear a room you skipped.', s => s.t.unskipped >= 1),
  // worlds and finales (10)
  ...worldNames.map((n, i) => A('world-' + (i + 1), 'Worlds', worldTitles[i], `Clear every room in World ${i + 1}, ${n}.`, s => s.worldDone[i + 1] >= 20,
    { needs: { world: i + 1 }, prog: s => [s.worldDone[i + 1] || 0, 20] })),
  // persistence and discovery (10)
  A('never-giving-up', 'Discovery', 'Never Giving Up', 'Clear a room after failing it 10 times in a row.', s => s.t.comeback >= 1),
  A('taking-notes', 'Discovery', 'Taking Notes', 'Clear a room after reading its hint.', s => s.t.hintClears >= 1),
  A('field-research', 'Discovery', 'Field Research', 'Get caught by 6 different kinds of hazard.', s => s.causes >= 6, { prog: s => [s.causes, 6] }),
  A('not-that-one', 'Discovery', 'Not That One', 'Find a gate that is only cardboard.', s => s.t.decoys >= 1),
  A('safe-and-sound', 'Discovery', 'Safe and Sound', 'Reach a checkpoint flag.', s => s.t.checkpoints >= 1),
  A('good-things', 'Discovery', 'Good Things Come', 'Clear a room that rewards standing still.', s => s.t.standClears >= 1),
  A('return-visit', 'Discovery', 'Return Visit', 'Clear a room you have already cleared.', s => s.t.repeatClears >= 1),
  A('practice-run', 'Discovery', 'Practice Run', 'Clear a room in practice mode.', s => s.t.practiceClears >= 1),
  A('hands-on', 'Discovery', 'Hands On', 'Flip 10 levers.', s => s.t.levers >= 10, { prog: s => [s.t.levers || 0, 10] }),
  A('now-you-know', 'Discovery', 'Well, Now You Know', 'Fail in 20 different rooms, then keep going.', s => s.failedRooms >= 20, { prog: s => [s.failedRooms, 20] }),
  // mastery and speed (10)
  A('first-try', 'Mastery', 'Natural', 'Clear a room on your very first attempt.', s => s.firstTries >= 1),
  A('steady', 'Mastery', 'Steady Hands', 'Clear 10 rooms on your very first attempt.', s => s.firstTries >= 10, { prog: s => [s.firstTries, 10] }),
  A('unshaken', 'Mastery', 'Unshaken', 'Clear 25 rooms on your very first attempt.', s => s.firstTries >= 25, { prog: s => [s.firstTries, 25] }),
  A('untouchable', 'Mastery', 'Untouchable', 'Have a no-fail clear of every room in one world (replays count).', s => s.bestFlawlessWorld >= 20, { prog: s => [s.bestFlawlessWorld, 20] }),
  A('quick-feet', 'Mastery', 'Quick Feet', 'Clear any room in under 4 seconds.', s => s.fastest < 4),
  A('brisk', 'Mastery', 'Brisk', 'Clear 20 different rooms in under 6 seconds each.', s => s.under6 >= 20, { prog: s => [s.under6, 20] }),
  A('jammed-it', 'Mastery', 'Jammed It', 'Clear The Crusher (3-20) without failing.', s => !!s.flawless['w3-20'], { needs: { world: 3 } }),
  A('clean-escape', 'Mastery', 'Clean Escape', 'Clear the World 1 or World 2 finale without failing.', s => !!(s.flawless['w1-20'] || s.flawless['w2-20'])),
  A('pace-setter', 'Mastery', 'Pace Setter', 'Get your World 1 best times to add up to under 2:30.', s => s.w1Total != null && s.w1Total < 150),
  A('split-second', 'Mastery', 'Split Second', 'Set a personal best in Speedrun mode.', s => (s.t.speedPB || 0) >= 1, { needs: { mode: 'Speedrun' } }),
  // bonus exploration (8)
  A('secret-found', 'Secrets', "Something's Back There", 'Find a secret room.', s => s.found >= 1),
  A('off-the-map', 'Secrets', 'Off the Map', 'Clear a secret room.', s => s.bonusClears >= 1),
  A('both-ways', 'Secrets', 'Both Ways', 'Find both secret rooms in one world.', s => s.bothInWorld),
  A('explorer', 'Secrets', 'Explorer', 'Find 3 secret rooms.', s => s.found >= 3, { prog: s => [s.found, 3] }),
  A('cartographer', 'Secrets', 'Cartographer', 'Find 6 secret rooms.', s => s.found >= 6, { needs: { world: 3 }, prog: s => [s.found, 6] }),
  A('hidden-talent', 'Secrets', 'Hidden Talent', 'Clear a secret room on your first attempt.', s => s.bonusFirstTry >= 1),
  A('deep-cuts', 'Secrets', 'Deep Cuts', 'Find 10 secret rooms.', s => s.found >= 10, { needs: { world: 5 }, prog: s => [s.found, 10] }),
  A('secret-agent', 'Secrets', 'Secret Agent', 'Find all 20 secret rooms.', s => s.found >= 20, { needs: { world: 10 }, prog: s => [s.found, 20] }),
  // daily dare and survival (6)
  A('daily-first', 'Challenges', 'Daily Habit', 'Finish a Daily Dare.', s => (s.t.dailyDone || 0) >= 1, { needs: { mode: 'Daily Dare' } }),
  A('daily-3', 'Challenges', 'Three in a Row', 'Finish the Daily Dare three days running.', s => (s.t.dailyStreakBest || 0) >= 3, { needs: { mode: 'Daily Dare' }, prog: s => [s.t.dailyStreakBest || 0, 3] }),
  A('daily-archive', 'Challenges', 'Back Issues', 'Practise an old Daily Dare from the archive.', s => (s.t.dailyArchive || 0) >= 1, { needs: { mode: 'Daily Dare' } }),
  A('survive-run', 'Challenges', 'Survivor', 'Reach the end of a Survival Challenge.', s => (s.t.survivalFinish || 0) >= 1, { needs: { mode: 'Survival Challenge' } }),
  A('survive-5', 'Challenges', 'Five Alive', 'Clear five Survival rooms in a row without losing a life.', s => (s.t.survivalStreakBest || 0) >= 5, { needs: { mode: 'Survival Challenge' } }),
  A('survive-best', 'Challenges', 'Personal Best', 'Beat your own earlier Survival high score.', s => (s.t.survivalBeat || 0) >= 1, { needs: { mode: 'Survival Challenge' } }),
  // creator and cosmetics (6)
  A('new-look', 'Style', 'New Look', 'Equip a different skin.', s => s.t.skinChanges >= 1),
  A('flair', 'Style', 'Flair', 'Equip an effect.', s => s.t.effectEquips >= 1),
  A('wardrobe', 'Style', 'Wardrobe', 'Unlock 15 skins.', s => s.skinsOwned >= 15, { prog: s => [s.skinsOwned, 15] }),
  A('collector', 'Style', 'Collector', 'Unlock 50 cosmetics (skins and effects together).', s => s.cosmeticsOwned >= 50, { prog: s => [s.cosmeticsOwned, 50] }),
  A('first-draft', 'Style', 'First Draft', 'Save a room in the Level Creator.', s => (s.t.drafts || 0) >= 1, { needs: { mode: 'Level Creator' } }),
  A('master-creator', 'Style', 'Master Creator', 'Verify a custom room by clearing it yourself.', s => (s.t.verified || 0) >= 1, { needs: { mode: 'Level Creator' } }),
];

// ------------------------------------------------------------------ evaluation
// built: { worlds: number of authored worlds, modes: Set of built mode names }
export function available(a, built) {
  if (!a.needs) return true;
  if (a.needs.world) return a.needs.world <= built.worlds;
  if (a.needs.mode) return built.modes.has(a.needs.mode);
  return true;
}
export function needsText(a) {
  if (a.needs?.world) return `Arrives with World ${a.needs.world}`;
  if (a.needs?.mode) return `Arrives with ${a.needs.mode}`;
  return '';
}

// Snapshot of everything the rules read. levels: the main campaign level list; bonus: bonus level list.
export function summarize(save, levels, bonus) {
  const L = save.levels, t = save.tally || {};
  const s = { t, deaths: save.stats.deaths, clears: 0, normalClears: 0, worldDone: {}, firstTries: 0, flawless: {}, fastest: Infinity, under6: 0,
    causes: Object.keys(t.causes || {}).length, failedRooms: 0, w1Total: null, found: 0, bonusClears: 0, bonusFirstTry: 0, bothInWorld: false, bestFlawlessWorld: 0 };
  const flawPerWorld = {}; let w1 = 0, w1n = 0;
  for (const lv of levels) {
    const r = L[lv.id]; if (!r) continue;
    if (r.deaths > 0) s.failedRooms++;
    if (r.clear === 'normal' || r.clear === 'assisted') { s.clears++; s.worldDone[lv.world] = (s.worldDone[lv.world] || 0) + 1; }
    if (r.clear === 'normal') s.normalClears++;
    if (r.firstTry) s.firstTries++;
    if (r.flawless) { s.flawless[lv.id] = true; flawPerWorld[lv.world] = (flawPerWorld[lv.world] || 0) + 1; }
    if (r.best != null && r.clear === 'normal') { s.fastest = Math.min(s.fastest, r.best); if (r.best < 6) s.under6++; if (lv.world === 1) { w1 += r.best; w1n++; } }
  }
  s.bestFlawlessWorld = Math.max(0, ...Object.values(flawPerWorld));
  if (w1n === levels.filter(l => l.world === 1).length && w1n > 0) s.w1Total = w1;
  const found = save.found || {}; const perWorld = {};
  for (const b of bonus) {
    if (found[b.id]) { s.found++; perWorld[b.world] = (perWorld[b.world] || 0) + 1; if (perWorld[b.world] >= 2) s.bothInWorld = true; }
    const r = L[b.id]; if (r && (r.clear === 'normal' || r.clear === 'assisted')) s.bonusClears++; if (r?.firstTry) s.bonusFirstTry++;
  }
  return s;
}

export function reqMet(req, s, save) {
  if (!req || req.free) return true;
  if (req.clears != null) return s.clears >= req.clears;
  if (req.ach) return !!save.ach?.[req.ach];
  return false;
}
export function reqText(req) {
  if (!req || req.free) return 'Unlocked from the start';
  if (req.clears != null) return `Clear ${req.clears} room${req.clears === 1 ? '' : 's'}`;
  if (req.ach) { const a = ACHIEVEMENTS.find(x => x.id === req.ach); return a ? `Achievement: ${a.name}` : 'Achievement'; }
  return '';
}

// Re-evaluate all achievements; returns the list newly earned (stamped with the time in the save).
export function evaluate(save, levels, bonus, built) {
  save.ach ||= {};
  const fresh = [];
  for (let pass = 0; pass < 3; pass++) { // a few passes: style achievements depend on cosmetics unlocked by other achievements
    const s = summarize(save, levels, bonus);
    s.skinsOwned = SKINS.filter(k => reqMet(k.req, s, save)).length;
    s.cosmeticsOwned = s.skinsOwned + EFFECTS.filter(e => reqMet(e.req, s, save)).length;
    let changed = false;
    for (const a of ACHIEVEMENTS) {
      if (save.ach[a.id] || !available(a, built)) continue;
      let ok = false; try { ok = !!a.test(s); } catch (_) { ok = false; }
      if (ok) { save.ach[a.id] = new Date().toISOString(); fresh.push(a); changed = true; }
    }
    if (!changed) break;
  }
  return fresh;
}

export const skinById = id => SKINS.find(k => k.id === id) || SKINS[0];
export const effectById = id => EFFECTS.find(e => e.id === id) || null;
