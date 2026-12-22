// Roblux — Discovery District rules and facts (pure JS, no 3D, so Node tests can run them): the fossil dig, the planet
// table, the circuit floor, the animal trails, and the rocket launch that needs all four. Progress is saved in the
// profile's event ledger, so nothing pays twice. After a launch you can start a new mission with fresh puzzles.
// Facts follow the site's content rules: plain measurements, and origins from a biblical point of view.
import { ECONOMY } from "../config.js";
import { rng } from "../crownvale/rules.js";
const pick = (R, n) => Math.floor(R() * n);
function shuffle(a, R) { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = pick(R, i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; }

// ---------- 1. Dig Site: 6 bones under a 6 × 6 grid; a dug square shows how many bones touch it ----------
export const DIG = 6, BONES = 6;
export const CREATURES = [
  { id: "triceratops", name: "Triceratops", fact: "Triceratops grew to about 30 feet long, and its huge head carried three horns and a wide bony frill." },
  { id: "stegosaurus", name: "Stegosaurus", fact: "Stegosaurus had tall bony plates along its back and four long spikes on its tail." },
  { id: "apatosaurus", name: "Apatosaurus", fact: "Apatosaurus was a giant plant eater, more than 70 feet long from nose to tail." },
];
export const FOSSIL_NOTE = "To become a fossil, a creature has to be buried quickly in mud or sand before it can rot. The worldwide Flood in Genesis would have buried a great many animals just that way.";
export function makeDig(seed) { const R = rng(seed + 211), cells = shuffle([...Array(DIG * DIG).keys()], R).slice(0, BONES); return { creature: CREATURES[seed % CREATURES.length].id, bones: cells.sort((a, b) => a - b), dug: [] }; }
export function touching(p, i) { const x = i % DIG, z = Math.floor(i / DIG); return p.bones.filter((b) => b !== i && Math.abs(b % DIG - x) <= 1 && Math.abs(Math.floor(b / DIG) - z) <= 1).length; }
export function digAt(p, i) { if (i < 0 || i >= DIG * DIG || p.dug.includes(i)) return null; p.dug.push(i); return { bone: p.bones.includes(i), near: touching(p, i) }; }
export const bonesFound = (p) => p.bones.filter((b) => p.dug.includes(b)).length;
export const digDone = (p) => bonesFound(p) === BONES;

// ---------- 2. Star Terrace: put the missing planets on their orbits ----------
export const PLANETS = [
  { id: "mercury", name: "Mercury", size: 0.34, color: 0xa79a8e, fact: "Mercury is the smallest planet. Its year is only 88 Earth days long." },
  { id: "venus", name: "Venus", size: 0.5, color: 0xe8c27a, fact: "Venus is the hottest planet. Its thick clouds hold in the heat like a blanket." },
  { id: "earth", name: "Earth", size: 0.52, color: 0x3f8fe0, fact: "Earth has just the right water, air and distance from the Sun for life. God formed it to be lived in (Isaiah 45:18)." },
  { id: "mars", name: "Mars", size: 0.42, color: 0xc9583a, fact: "Mars looks red because its dust is full of rusty iron." },
  { id: "jupiter", name: "Jupiter", size: 1.0, color: 0xd9a87c, fact: "Jupiter is the largest planet. More than 1,300 Earths could fit inside it." },
  { id: "saturn", name: "Saturn", size: 0.86, color: 0xe6cf9a, fact: "Saturn's wide rings are made of countless pieces of ice and rock." },
  { id: "uranus", name: "Uranus", size: 0.68, color: 0x9fe0e4, fact: "Uranus is tipped so far over that it spins on its side." },
  { id: "neptune", name: "Neptune", size: 0.66, color: 0x4a6ae0, fact: "Neptune is the farthest planet from the Sun and has the fastest winds." },
];
export function makeStars(seed) { const R = rng(seed + 307), out = shuffle([...PLANETS.keys()], R).slice(0, 5); return { missing: out, placed: [] }; }
// returns "right", "closer" (belongs nearer the Sun), "farther", or null
export function placePlanet(p, planet, orbit) { if (!p.missing.includes(planet) || p.placed.includes(planet)) return null; if (planet === orbit) { p.placed.push(planet); return "right"; } return planet < orbit ? "closer" : "farther"; }
export const starsDone = (p) => p.missing.every((m) => p.placed.includes(m));

// ---------- 3. Circuit Works: turn floor tiles so power reaches all three lamps ----------
export const WIRE = 5, DIRS = [[0, -1, 1, 4], [1, 0, 2, 8], [0, 1, 4, 1], [-1, 0, 8, 2]]; // dx, dz, my side, neighbour's side (N E S W = 1 2 4 8)
export const turn = (m) => ((m << 1) | (m >> 3)) & 15;
export function powered(p) {
  const on = new Set(), start = p.row * WIRE; if (p.tiles[start] & 8) { const q = [start]; on.add(start); while (q.length) { const i = q.pop(), x = i % WIRE, z = Math.floor(i / WIRE); for (const [dx, dz, a, b] of DIRS) { const nx = x + dx, nz = z + dz, j = nz * WIRE + nx; if (nx < 0 || nz < 0 || nx >= WIRE || nz >= WIRE || on.has(j)) continue; if (p.tiles[i] & a && p.tiles[j] & b) { on.add(j); q.push(j); } } } }
  return { on, lamps: p.lamps.map((r) => { const i = r * WIRE + WIRE - 1; return on.has(i) && !!(p.tiles[i] & 2); }) };
}
export const circuitDone = (p) => powered(p).lamps.every(Boolean);
export function makeCircuit(seed) {
  const R = rng(seed + 401);
  for (let tries = 0; tries < 300; tries++) {
    const row = pick(R, WIRE), lamps = shuffle([0, 1, 2, 3, 4], R).slice(0, 3).sort(), start = row * WIRE, from = { [start]: -1 }, stack = [start];
    while (stack.length) { const i = stack[stack.length - 1], x = i % WIRE, z = Math.floor(i / WIRE), next = shuffle(DIRS, R).map(([dx, dz]) => [x + dx, z + dz]).filter(([a, b]) => a >= 0 && b >= 0 && a < WIRE && b < WIRE && !(b * WIRE + a in from))[0]; if (!next) { stack.pop(); continue; } const j = next[1] * WIRE + next[0]; from[j] = i; stack.push(j); }
    const tiles = Array(WIRE * WIRE).fill(0); tiles[start] |= 8;
    for (const r of lamps) { let i = r * WIRE + WIRE - 1; tiles[i] |= 2; while (from[i] >= 0) { const j = from[i], d = DIRS.find(([dx, dz]) => i % WIRE + dx === j % WIRE && Math.floor(i / WIRE) + dz === Math.floor(j / WIRE)); if (tiles[i] & d[2]) break; tiles[i] |= d[2]; tiles[j] |= d[3]; i = j; } }
    const used = tiles.filter(Boolean).length; if (used < 11 || used > 21) continue;
    const solution = tiles.map((m) => m || [5, 3][pick(R, 2)]), p = { row, lamps, tiles: solution.slice() };
    p.tiles = p.tiles.map((m) => { for (let k = pick(R, 4); k > 0; k--) m = turn(m); return m; }); if (powered(p).lamps.some(Boolean)) continue;
    return Object.assign(p, { solution });
  }
  throw new Error("no circuit for seed " + seed);
}
export function turnTile(p, i) { p.tiles[i] = turn(p.tiles[i]); return circuitDone(p); }

// ---------- 4. Animal Sanctuary: follow the tracks, bring the right food ----------
export const ANIMALS = [
  { id: "tortoise", name: "tortoise", food: "lettuce", clue: "Wide, stumpy prints on both sides of a dragged line. This one is slow and loves leafy greens.", fact: "A tortoise's shell is part of its skeleton. It can feel a touch right through it!" },
  { id: "otter", name: "otter", food: "fish", clue: "Five toes with webbing between them. This one is a swimmer that hunts its supper.", fact: "River otters can close their ears and nostrils to keep water out while they dive." },
  { id: "squirrel", name: "squirrel", food: "acorns", clue: "Tiny prints in little hopping groups. This one stores its snacks for winter.", fact: "Squirrels bury nuts and forget some of them, and those can grow into new trees." },
  { id: "rabbit", name: "rabbit", food: "clover", clue: "Two long back feet land ahead of two small front feet. This one nibbles in the meadow.", fact: "A rabbit can see almost all the way around itself without turning its head." },
  { id: "duck", name: "duck", food: "corn", clue: "Three toes joined by webbing, two feet only. This one waddles and likes grain.", fact: "Ducks spread oil on their feathers, so water rolls right off." },
  { id: "deer", name: "deer", food: "apples", clue: "Split hoofs, like two teardrops side by side. This one loves sweet orchard fruit.", fact: "A fawn's white spots help it hide in patches of sunlight." },
];
export const FOODS = { lettuce: "🥬 Lettuce", fish: "🐟 Fish", acorns: "🌰 Acorns", clover: "🍀 Clover", corn: "🌽 Corn", apples: "🍎 Apples" };
export const animalById = (id) => ANIMALS.find((a) => a.id === id);
export function makeWild(seed) { return { shy: shuffle(ANIMALS.map((a) => a.id), rng(seed + 503)).slice(0, 3), fed: [] }; }
export function offerFood(p, animal, food) { if (!p.shy.includes(animal) || p.fed.includes(animal) || !FOODS[food]) return null; if (animalById(animal).food !== food) return false; p.fed.push(animal); return true; }
export const wildDone = (p) => p.shy.every((a) => p.fed.includes(a));

// ---------- field notes (8 hidden pages) ----------
export const NOTES = [
  { id: "bee", title: "Dancing Bees", text: "A honeybee tells its hive where flowers are by dancing. The dance shows both the direction and the distance." },
  { id: "ice", title: "Floating Ice", text: "Most things shrink and sink when they freeze, but ice floats. That keeps ponds from freezing solid, so fish can live underneath all winter." },
  { id: "moon", title: "How Far Is the Moon?", text: "The Moon is about 239,000 miles away. If you could drive there without stopping at 60 miles an hour, it would take more than five months." },
  { id: "bolt", title: "Hot Lightning", text: "A lightning bolt heats the air around it to about 50,000 degrees Fahrenheit. That is about five times hotter than the surface of the Sun." },
  { id: "octopus", title: "Three Hearts", text: "An octopus has three hearts, blue blood, and no bones at all, so it can squeeze through very small gaps." },
  { id: "clam", title: "Closed Clams", text: "Clams open soon after they die. Many fossil clams are found shut tight, which tells us they were buried quickly while still alive." },
  { id: "stars", title: "The Night Sky", text: "“The heavens declare the glory of God; and the firmament sheweth his handywork.” Psalm 19:1" },
  { id: "gecko", title: "Sticky Feet", text: "A gecko walks up glass without glue. Its toes are covered with hairs so tiny that they cling to almost anything." },
];

// ---------- the mission ----------
export const LABS = { dig: { name: "Dig Site", icon: "🦴", color: 0xffa24a }, star: { name: "Star Terrace", icon: "🪐", color: 0xa78aff }, circuit: { name: "Circuit Works", icon: "💡", color: 0xffe14a }, wild: { name: "Animal Sanctuary", icon: "🐾", color: 0x6fe07a } };
const PROOF = { dig: digDone, star: starsDone, circuit: circuitDone, wild: wildDone };
export function mission(state) {
  const E = ECONOMY.discovery, key = (k) => "discovery:" + k, has = (k) => state.has(key(k)), put = (k, r = {}, label = "Discovery District") => state.grant(key(k), r, label);
  let run = 0; while (has(`m${run}:launch`) && has(`m${run + 1}:start`)) run++; const m = (k) => `m${run}:${k}`;
  return {
    get run() { return run; }, get first() { return run === 0; }, get started() { return has(m("met")); }, get launched() { return has(m("launch")); },
    lab: (id) => has(m("lab:" + id)), get cells() { return Object.keys(LABS).filter((l) => has(m("lab:" + l))).length; },
    noteTaken: (id) => has("note:" + id), get notes() { return NOTES.filter((n) => has("note:" + n.id)).length; },
    start() { return !!put(m("met")); },
    finish(id, proof) { if (!LABS[id] || !proof || !PROOF[id](proof)) return null; const r = put(m("lab:" + id), run ? E.labAgain : E.lab, LABS[id].name); if (r && id === "wild") state.achieve("discovery-friend"); return r; },
    launch() { if (this.cells < 4) return null; const r = put(m("launch"), run ? E.launchAgain : E.launch, "Rocket launch"); if (r) state.achieve("discovery-launch"); return r; },
    takeNote(id) { if (!NOTES.some((n) => n.id === id)) return null; const r = put("note:" + id, E.note, "Field note"); if (r && this.notes === NOTES.length) { put("notes:all", E.allNotes, "Every field note"); state.achieve("discovery-notes"); } return r; },
    again() { if (!this.launched || !put(`m${run + 1}:start`)) return false; run++; return true; },
  };
}
