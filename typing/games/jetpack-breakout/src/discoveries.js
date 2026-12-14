import { seededRandom } from './random.js';

export const DISCOVERIES = [
  { id: 'golden-vault', name: 'The Golden Vault', color: 0xffc65e, shape: 'vault', file: 'Reserve ledger',
    description: 'A private NEXUS reserve crammed with gold. Gilded coins pay two extra coins apiece.',
    excerpt: 'The first batch was minted for flight crews. Someone kept the press running after the program ended.' },
  { id: 'project-x', name: 'Project X', color: 0x69efd7, shape: 'craft', file: 'Unknown flight log',
    description: 'An unidentified spacecraft hovers over a sealed test platform. Its flight log predates the chamber.',
    excerpt: 'The craft recorded a landing at these coordinates eleven years before excavation began.' },
  { id: 'jurassic-containment', name: 'Jurassic Containment', color: 0xb2ec76, shape: 'dinosaur', file: 'Containment log',
    description: 'A giant specimen still patrols an underground enclosure built around a simulated prehistoric habitat.',
    excerpt: 'The specimen follows the maintenance trolley at feeding time. The crew now paints every other trolley blue.' },
  { id: 'rift', name: 'The Rift', color: 0xe487ff, shape: 'rift', file: 'Dimensional survey',
    description: 'A portal opens into a neon arcade corridor. Its prism coins pay one extra coin apiece.',
    excerpt: 'The probe returned with prism coins and a high score under the initials of its operator.' },
  { id: 'titan-zero', name: 'Titan Zero', color: 0xff875e, shape: 'titan', file: 'Titan commissioning report',
    description: 'The original Titan frame wakes in its hangar. Its actuators still run a commissioning cycle.',
    excerpt: 'The full-size frame stalled the freight lift. The team drew the smaller Titan Mech on the back of the repair ticket.' },
  { id: 'holiday-laboratory', name: 'Holiday Laboratory', color: 0x71ffbd, shape: 'holiday', file: 'Workshop postcard',
    description: 'The maintenance crew fitted an unused wing with lights, stars and a collection of mystery gifts.',
    excerpt: 'To the night shift. The gifts by the trees are yours. Please leave one lamp on for the next crew.' },
  { id: 'sector-00', name: 'Sector 00', color: 0x82d9ff, shape: 'archive', file: 'NEXUS founding memo',
    description: 'The original NEXUS lab still houses an old Blockhaven voxel display, an Apex Racing model and a Roblux token.',
    excerpt: 'NEXUS opened here with a single test bench. The first team used arcade prototypes to study how pilots learned unfamiliar controls.' },
  { id: 'ultimate-prototype', name: 'The Ultimate Prototype', color: 0x9bf8ff, shape: 'prototype', file: 'Propulsion blueprint',
    description: 'Recover its blueprint to activate five seconds of experimental exhaust and a gentler jetpack descent.',
    excerpt: 'The test cell sustains a five-second burn. At cutoff, its control unit hands flight back to the equipped pack.' },
];

export const PROTOTYPE_DURATION = 5;
export const FIRST_DISCOVERY_COINS = 25;
export const FIRST_FILE_COINS = 15;
const valid = value => Number.isSafeInteger(value) && value >= 0;
const timestamp = value => valid(value) && value <= 8640000000000000 ? value : 0;

export function encounterFor(seed, ordinal, x) {
  if (ordinal < 8) return undefined;
  const block = Math.floor((ordinal - 8) / 14);
  const random = seededRandom((seed ^ 0x5846494c ^ Math.imul(block + 1, 0x6ca137d1)) >>> 0);
  const chosen = 8 + block * 14 + Math.floor(random() * 8);
  if (ordinal !== chosen || (random() >= 0.55 && block % 3 !== 2)) return undefined;
  const roll = random();
  const discovery = ordinal >= 52 && roll < 0.065 ? DISCOVERIES[7] : DISCOVERIES[Math.floor(random() * 7)];
  return { discovery, start: x - 12, center: x - 4 };
}

export function readDiscoveries(source) {
  const saved = {};
  for (const { id } of DISCOVERIES) {
    const record = source?.[id];
    const first = timestamp(record?.first);
    if (first) saved[id] = { first, encounters: valid(record.encounters) ? Math.max(1, record.encounters) : 1, file: timestamp(record.file) };
  }
  return saved;
}

export function recordDiscoveries(saved, run, now) {
  const reports = [];
  let coins = Number.isSafeInteger(run.discoveryCoins) && run.discoveryCoins >= 0 ? run.discoveryCoins : 0;
  let xp = 0;
  for (const discovery of DISCOVERIES) {
    const { id } = discovery;
    const encounter = run.discoveries?.[id];
    if (!Number.isSafeInteger(encounter?.count) || encounter.count <= 0) continue;
    const first = !saved[id];
    const record = saved[id] ??= { first: now, encounters: 0, file: 0 };
    const recovered = encounter.file && !record.file;
    record.encounters = Math.min(Number.MAX_SAFE_INTEGER, record.encounters + encounter.count);
    if (recovered) record.file = now;
    if (first) { coins += FIRST_DISCOVERY_COINS; xp += 65; }
    if (recovered) { coins += FIRST_FILE_COINS; xp += 45; }
    reports.push({ discovery, first, recovered });
  }
  return { reports, coins, xp };
}
