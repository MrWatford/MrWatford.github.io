// All 60 challenges. To change one, edit its line here; nothing else needs to change.
// start: [x, height above ground, z, compass heading]. route: [x, height above ground or water, z, ring size (optional)].
// grade: 1 easy, 2 medium, 3 hard. par: gold time in seconds. rivals: when each rival finishes, as a share of the gold time. See README.md for every field.
const race = (env, name, grade, par, start, route, o = {}) => ({ mode: 'race', env, name, grade, par, start, route, ...o });
const fight = (env, name, grade, type, start, waves, o = {}) => ({ mode: 'dogfight', env, name, grade, type, start, waves, ...o });
const stunt = (env, name, grade, start, steps, o = {}) => ({ mode: 'stunt', env, name, grade, start, steps, ...o });
const g = (x, y, z, r, k) => ({ t: 'gate', at: [x, y, z, r], ...(k ? { k } : {}) }), roll = (n = 1) => ({ t: 'roll', n }), loop = { t: 'loop' }, bank = (n = 3) => ({ t: 'bank', n }), low = (h, len) => ({ t: 'low', h, len }), high = h => ({ t: 'high', h }), dive = h => ({ t: 'dive', h }), fast = v => ({ t: 'fast', v });

export const LEVELS = [
  // ---- Sky Race ----
  race('alpine', 'River Run', 1, 39, [1150, 170, 8950, -48], [[700, 120, 8550, 60], [250, 95, 8050, 56], [-450, 120, 7000, 60], [-1100, 130, 5700, 60], [-1300, 120, 4300, 60], [-600, 130, 3000, 60], [300, 140, 1900, 60], [950, 140, 600, 60], [1250, 150, -700, 60]]),
  race('alpine', 'Side Valley', 2, 49, [-700, 200, 3100, 40], [[300, 150, 1900], [1000, 140, 550], [1330, 170, -430], [2150, 150, -600], [3300, 150, -350], [4600, 170, 100], [5600, 150, 900], [6350, 160, 1900], [6900, 220, 2900]]),
  race('alpine', 'Over the Ridge', 2, 62, [1000, 200, 1000, 10], [[1300, 150, -700], [850, 380, -2300, 60], [0, 760, -3450, 64], [-1400, 300, -3850, 64], [-3000, 240, -3950, 60], [-4500, 260, -4250, 60], [-5700, 240, -5050, 60], [-6500, 480, -6000, 64], [-5500, 200, -7050, 60], [-4000, 110, -7900]], { rivals: [1.05] }),
  race('alpine', 'Summit to Lake', 3, 65, [1300, 200, 900, -2], [[1250, 160, -700], [900, 240, -2100], [600, 90, -3300, 42], [0, 70, -4300, 42], [-900, 60, -5300, 42], [-1350, 220, -6500, 42], [-1500, 70, -7600, 42], [-2700, 60, -8000, 42], [-4100, 80, -7900, 42], [-5300, 120, -7000, 42], [-6300, 60, -6200, 42]], { rivals: [.98, 1.12] }),
  race('desert', 'Canyon Opener', 1, 35, [780, 200, 9000, -10], [[600, 130, 8000, 58], [-300, 120, 7000, 58], [-1250, 130, 6100, 58], [-1600, 140, 5000, 58], [-1500, 130, 3900, 58], [-700, 130, 2900, 58], [400, 140, 2300, 58], [1150, 130, 1200, 58]]),
  race('desert', 'Twin Forks', 2, 70, [5650, 240, 7100, 0], [[5650, 140, 6100], [5200, 130, 4700], [4300, 140, 3300], [3500, 130, 2300], [3400, 150, 1100], [3550, 120, 50], [4300, 150, -650], [5050, 130, -1500], [5350, 150, -3000], [5000, 130, -4500], [3900, 140, -5850]]),
  race('desert', 'Mesa Hop', 2, 65, [-6000, 240, 1100, -7], [[-6200, 160, -500], [-5400, 160, -1900], [-3700, 300, -2950, 60], [-2550, 300, -3500, 60], [-2300, 170, -4500], [-2100, 180, -5500], [-900, 160, -7000], [700, 160, -7000], [1500, 420, -6000, 60], [2500, 260, -4800, 60], [4100, 270, -5700, 56]], { rivals: [1.05] }),
  race('desert', 'Sandstone Sprint', 3, 84, [-1500, 200, 4600, 15], [[-1200, 90, 3500, 42], [-200, 80, 2600, 42], [700, 70, 1950, 40], [1400, 80, 900, 40], [1400, 90, -300, 40], [600, 80, -1250, 40], [-700, 80, -2300, 40], [-1800, 90, -3000, 40], [-2350, 100, -4300, 40], [-1900, 90, -5800, 42], [-700, 90, -7050, 42], [900, 80, -8100, 42]], { rivals: [.98, 1.12] }),
  race('tropical', 'Island Loop', 1, 53, [2900, 200, 7200, -16], [[2500, 120, 5800, 60], [2300, 120, 4200, 60], [2200, 120, 2600, 60], [2200, 120, 900, 60], [2000, 120, -800, 60], [1700, 130, -2400, 60], [500, 130, -3900, 60], [-1100, 130, -4300, 60], [-2300, 120, -3300, 60], [-2600, 120, -1700, 60]]),
  race('tropical', 'Reef Skimmer', 2, 49, [-2600, 160, 7000, 13], [[-2300, 34, 5700, 46], [-1900, 34, 4300, 46], [-2200, 32, 2900, 46], [-2500, 32, 1500, 46], [-2700, 32, 100, 46], [-3700, 60, -700, 46], [-5200, 60, -650, 46], [-6400, 110, -1500, 50], [-6700, 130, -3000, 50], [-6900, 60, -4500, 46]]),
  race('tropical', 'Peak and Shore', 3, 73, [2300, 200, 1400, 85], [[3500, 420, 1300, 56], [4900, 320, 900, 56], [6300, 80, 300, 46], [6500, 40, -1200, 44], [5900, 110, -2600, 46], [5000, 420, -4200, 56], [3900, 380, -5250, 56], [2900, 280, -5650, 50], [1950, 90, -5900, 52], [650, 60, -5350, 50], [850, 70, -3850, 44], [1700, 36, -2500, 42], [2300, 40, -1100, 42]], { rivals: [.98, 1.12] }),
  race('arctic', 'Ice Highway', 1, 37, [850, 200, 9100, -3], [[800, 120, 8200, 60], [450, 110, 7000, 60], [-300, 110, 5500, 60], [-1250, 110, 4300, 60], [-1400, 120, 3000, 60], [-900, 110, 1700, 60], [-150, 120, 500, 60], [850, 120, -500, 60]]),
  race('arctic', 'Glacier Gate', 2, 50, [-1600, 200, 3900, -90], [[-2900, 100, 3900], [-4300, 150, 3850], [-5600, 190, 3100], [-6600, 90, 2000], [-7100, 100, 500], [-7150, 90, -1000], [-6600, 100, -2500], [-5600, 90, -4000], [-4500, 100, -5000], [-3200, 90, -5450]], { rivals: [1.05] }),
  race('arctic', 'Whiteout Weave', 3, 52, [1200, 180, -800, 90], [[2600, 60, -800, 42], [3800, 50, -400, 42], [4900, 120, 500, 42], [5650, 50, 1700, 42], [5950, 110, 3000, 42], [5800, 50, 4400, 42], [5100, 120, 5700, 42], [4000, 60, 6850, 42], [2900, 120, 7500, 42], [1600, 60, 7900, 42], [650, 50, 7200, 42]], { rivals: [.98, 1.12] }),
  race('storm', 'Rain Gate', 1, 36, [-1300, 210, 8500, 24], [[-900, 130, 7600, 60], [0, 130, 6300, 60], [1000, 130, 5200, 60], [1800, 130, 4400, 60], [1700, 130, 3100, 60], [1300, 130, 1800, 60], [250, 140, 800, 60], [-900, 130, 200, 60]]),
  race('storm', 'Thunder Turn', 2, 51, [1700, 210, 4600, 90], [[3000, 120, 4600], [4300, 110, 4700], [5500, 120, 4100], [6450, 120, 3200], [6950, 120, 1900], [6900, 110, 600], [6300, 120, -700], [5250, 110, -1750], [4200, 120, -2850], [3200, 110, -3800], [2100, 120, -4650]], { rivals: [1.05] }),
  race('storm', 'Eye of the Storm', 3, 56, [-700, 200, 0, -42], [[-1550, 90, -950, 42], [-2100, 70, -2100, 42], [-1650, 100, -3300, 42], [-800, 70, -4400, 42], [250, 120, -5200, 42], [1300, 80, -5750, 46], [2350, 120, -4750, 44], [3350, 80, -3650, 42], [4400, 140, -2650, 42], [5350, 80, -1650, 42], [6300, 170, -650, 44], [6900, 90, 700, 42]], { rivals: [.98, 1.12] }),
  race('metro', 'River Lights', 1, 36, [-200, 240, 7500, 15], [[150, 160, 6200, 60], [600, 150, 5000, 60], [560, 150, 3500, 60], [450, 150, 2400, 60], [-80, 150, 900, 60], [220, 150, -300, 60], [550, 150, -1400, 60], [900, 160, -3000, 60]]),
  race('metro', 'Bridge Runner', 2, 39, [600, 160, 6000, -1], [[590, 100, 4900], [560, 28, 3900, 26], [500, 90, 2700], [190, 28, 1750, 26], [-60, 90, 850], [230, 100, -100], [560, 90, -1250], [760, 30, -2300, 26], [850, 90, -3500], [330, 36, -4600, 30]]),
  race('metro', 'Skyline Slalom', 3, 53, [200, 230, 1300, -78], [[-1000, 130, 1050, 44], [-2100, 110, 1100, 44], [-3200, 130, 700, 44], [-3500, 330, -700, 56], [-2300, 430, -1700, 56], [-900, 560, -1800, 56], [500, 200, -1500, 46], [1500, 130, -1000, 44], [2600, 120, -900, 44], [3600, 130, -1400, 44], [4500, 120, -1720, 44], [5600, 130, -1400, 44]], { rivals: [.98, 1.12] }),

  // ---- Dogfight ----
  fight('alpine', 'First Contact', 1, 'clear', [-450, 260, 7000, 25], [[['drone', 2]]], { home: [500, 420, 5000], skill: .5 }),
  fight('alpine', 'Valley Patrol', 1, 'clear', [300, 260, 2200, 10], [[['drone', 3], ['scout', 1]]], { home: [900, 420, -1300], skill: .7 }),
  fight('alpine', 'Lake Defense', 2, 'protect', [-1400, 300, -5400, -21], [[['drone', 2]], [['scout', 3]]], { ward: [-2300, 260, -7800, 14, -90], home: [-1100, 420, -10800], wardHp: 240, skill: .8 }),
  fight('alpine', 'Peak Showdown', 3, 'waves', [1300, 320, -500, -17], [[['scout', 3]], [['ace', 2]], [['ace', 2], ['heavy', 1]]], { home: [400, 700, -3400] }),
  fight('desert', 'Dust Devils', 1, 'clear', [780, 260, 9000, -16], [[['drone', 4]]], { home: [500, 420, 8000], skill: .6 }),
  fight('desert', 'Three Mesas', 2, 'zone', [-1400, 300, 5200, 3], [[['drone', 2]], [['scout', 2]], [['scout', 2], ['ace', 1]]], { zones: [[-1300, 420, 3200], [1300, 420, 700], [-1800, 420, -3000]], skill: .8 }),
  fight('desert', 'Convoy Cover', 2, 'protect', [5650, 320, 7150, -2], [[['scout', 2]], [['scout', 2], ['drone', 2]]], { ward: [5600, 260, 5700, 18, 188], home: [5300, 420, 2700], wardHp: 220, skill: .8 }),
  fight('desert', 'High Noon', 3, 'clear', [-900, 320, -6500, -166], [[['ace', 3], ['scout', 2]]], { home: [-1700, 460, -3400], skill: 1.05 }),
  fight('tropical', 'Lagoon Lookout', 1, 'clear', [2900, 240, 7000, -17], [[['drone', 3]]], { home: [1800, 320, 3300], skill: .6 }),
  fight('tropical', 'Island Chain', 2, 'zone', [-2400, 260, 6600, -6], [[['scout', 2]], [['drone', 2], ['scout', 1]], [['ace', 2]]], { zones: [[-2700, 380, 3900], [-2600, 380, -400], [-2500, 380, -4600]], skill: .9 }),
  fight('tropical', 'Paradise Waves', 3, 'waves', [1900, 260, 1800, -4], [[['drone', 4]], [['scout', 4]], [['ace', 3]]], { home: [1700, 380, -1200], skill: 1 }),
  fight('arctic', 'Cold Front', 1, 'waves', [900, 260, 9200, -11], [[['drone', 2]], [['drone', 3]]], { home: [300, 380, 6200], skill: .7 }),
  fight('arctic', 'Weather Station', 2, 'protect', [-600, 300, 1800, 5], [[['scout', 2]], [['scout', 2]], [['ace', 1], ['drone', 2]]], { ward: [-400, 240, -300, 0, 0], home: [700, 400, -3400], wardHp: 280, skill: .85 }),
  fight('arctic', 'Frozen Duel', 3, 'clear', [-6900, 300, 1600, -2], [[['heavy', 2], ['ace', 1]]], { home: [-7000, 420, -1500], skill: 1.1 }),
  fight('storm', 'Thunderheads', 1, 'clear', [-1300, 300, 8600, 26], [[['drone', 3], ['scout', 1]]], { home: [-200, 420, 6300], skill: .7 }),
  fight('storm', 'Lightning Line', 2, 'waves', [1800, 300, 4200, -19], [[['scout', 2]], [['scout', 2], ['drone', 2]], [['ace', 2]]], { home: [900, 460, 1600], skill: .9 }),
  fight('storm', 'Black Cloud', 3, 'zone', [-900, 320, 200, 60], [[['ace', 2]], [['scout', 3]], [['heavy', 1], ['ace', 2]]], { zones: [[700, 520, 1100], [600, 460, -5500], [1700, 460, -8200]], skill: 1.05 }),
  fight('metro', 'Night Watch', 1, 'clear', [-150, 320, 6800, 14], [[['drone', 3]]], { home: [500, 420, 4200], skill: .6 }),
  fight('metro', 'Harbor Escort', 2, 'protect', [500, 340, -2400, 13], [[['drone', 3]], [['scout', 3]]], { ward: [800, 300, -3700, 15, 178], home: [300, 460, -7000], wardHp: 230, skill: .85 }),
  fight('metro', 'Skyline Aces', 3, 'waves', [300, 420, 3300, 0], [[['ace', 2]], [['ace', 2], ['scout', 2]], [['heavy', 2]]], { home: [300, 620, 300], skill: 1.1 }),

  // ---- Stunt Challenge ----
  stunt('alpine', 'First Roll', 1, [-450, 260, 7000, -22], [g(-900, 220, 5900, 60), roll(), g(-1320, 200, 4300, 60), roll()]),
  stunt('alpine', 'Loop the Lake', 1, [-1100, 380, -5600, -15], [g(-1450, 320, -6900, 60), loop, fast(1250)]),
  stunt('alpine', 'Cliff Climber', 2, [1300, 180, 1000, -3], [low(140, 700), g(1200, 120, -900, 50), high(700), dive(500), roll()]),
  stunt('alpine', 'Under the Arch', 3, [1150, 200, 8950, -48], [g(700, 110, 8550, 44), g(250, 90, 8050, 30), low(110, 900), roll(2), loop]),
  stunt('desert', 'Canyon Lean', 1, [680, 240, 8950, -6], [g(560, 160, 7850, 56), bank(2), high(300), bank(3)]),
  stunt('desert', 'Red Rock Roller', 2, [5650, 240, 7150, 0], [g(5650, 150, 6000, 50), roll(), g(5250, 140, 4900, 48), roll(2), g(3900, 150, 2800, 48)]),
  stunt('desert', 'Arch Angel', 2, [1400, 220, 1300, 0], [g(1375, 120, -10, 40), low(160, 700), high(500), loop]),
  stunt('desert', 'Dust Trail', 3, [-6000, 160, 1200, -1], [low(70, 1200), g(-6050, 60, -900, 40), bank(3), fast(1350), high(900), dive(700)]),
  stunt('tropical', 'Wave Skimmer', 1, [2500, 120, 6600, -10], [low(60, 900), g(2300, 60, 4000, 50), low(40, 900), high(300)]),
  stunt('tropical', 'Coconut Corkscrew', 2, [-2500, 260, 6400, 8], [roll(), roll(2), g(-2300, 120, 3000, 50), low(45, 1000), roll(3)]),
  stunt('tropical', 'Island Loops', 3, [2200, 420, 1700, 0], [loop, g(2100, 160, -700, 50, 1.6), loop, dive(400), low(40, 900), high(600)]),
  stunt('arctic', 'Iceberg Alley', 1, [850, 160, 9200, -6], [g(700, 110, 7700, 56), g(200, 100, 6300, 54), low(90, 900), roll()]),
  stunt('arctic', 'Polar Spiral', 2, [-7100, 300, 900, -3], [bank(4), high(600), roll(2), dive(600), bank(3)]),
  stunt('arctic', 'Glacier Dive', 3, [1200, 700, -900, 45], [dive(500), low(60, 900), g(700, 60, -3700, 42, 1.4), high(1000), loop, dive(800)]),
  stunt('storm', 'Cloud Punch', 1, [-1100, 260, 8200, 31], [high(1200), dive(700), roll()]),
  stunt('storm', 'Storm Runner', 2, [1900, 200, 4100, -15], [fast(1300), g(1300, 130, 1800, 50), bank(3), low(120, 800), loop]),
  stunt('storm', 'Lightning Rod', 3, [6700, 240, 2700, 6], [low(100, 800), g(6900, 90, 700, 42), roll(2), high(900), loop, dive(900)]),
  stunt('metro', 'Bridge Beneath', 1, [600, 160, 6100, 0], [g(600, 90, 5000, 50), g(560, 28, 3900, 28), high(300), roll()]),
  stunt('metro', 'Neon Needle', 2, [-300, 200, 1250, -80], [g(-1300, 110, 1080, 44), g(-2700, 120, 900, 44), low(150, 800), roll(2), high(500)]),
  stunt('metro', 'Skyscraper Weave', 3, [560, 260, 4300, 0], [g(500, 100, 2750, 44), g(190, 28, 1750, 28), g(-60, 90, 800, 40), loop, g(480, 90, -1000, 46, 2), fast(1400), roll(3)]),
];
const count = {}; for (const l of LEVELS) { count[l.mode] = (count[l.mode] || 0) + 1; l.n = count[l.mode]; l.id = l.mode + '-' + l.n; }
export const ORDER = ['alpine', 'desert', 'tropical', 'arctic', 'storm', 'metro'];

// Checks the data only; tests/levels.mjs also flies every one of them.
export function validate(envs) { const bad = [], num = v => typeof v === 'number' && isFinite(v); if (LEVELS.length !== 60) bad.push('expected 60, found ' + LEVELS.length); const names = new Set(); for (const l of LEVELS) { const e = m => bad.push(l.id + ': ' + m); if (names.has(l.name)) e('name used twice'); names.add(l.name); if (!envs[l.env]) e('unknown world'); if (l.start?.length !== 4 || !l.start.every(num)) e('bad start'); const R = (envs[l.env]?.radius || 9200) + 300, inside = p => Math.hypot(p[0], p[2]) < R + 3400; if (!inside(l.start)) e('start outside the world'); if (l.mode === 'race' && l.route.some(p => Math.hypot(p[0], p[2]) > R - 350)) e('ring too close to the edge'); if (Math.hypot(l.start[0], l.start[2]) > R) e('start too close to the edge'); if (l.mode === 'race' && (l.route.length < 6 || !l.route.every(p => p.every(num) && inside(p)))) e('bad route'); if (l.mode === 'dogfight' && (!l.waves.length || !['clear', 'waves', 'protect', 'zone'].includes(l.type) || (l.type === 'protect' && !l.ward) || (l.type === 'zone' && l.zones?.length !== l.waves.length))) e('bad mission'); if (l.mode === 'stunt' && !l.steps.length) e('no steps'); } for (const m of ['race', 'dogfight', 'stunt']) if (count[m] !== 20) bad.push(m + ' has ' + count[m]); return bad; }
