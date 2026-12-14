import { readInventory } from './equipment.js';

const sounds = {
  flame: ['triangle', 610], ion: ['sine', 1060], arc: ['square', 1540], vapor: ['sine', 1330],
  vortex: ['triangle', 495], pulse: ['triangle', 790], bubbles: ['sine', 1170], spectrum: ['triangle', 970],
  void: ['sine', 300], sparks: ['sawtooth', 1210],
};

const rarities = [[0, 'Starter'], [1, 'Common'], [300, 'Uncommon'], [1150, 'Rare'], [3600, 'Epic'], [15000, 'Legendary']];

function collection(category, entries) {
  return entries.map(([id, name, shape, effect, price, level, body, trim, color, proportions, pitch, description, trail]) => {
    const [wave, cutoff] = sounds[effect];
    return Object.freeze({ id, name, shape, category, price, level, body, trim, color, proportions,
      effect, wave, cutoff: cutoff + (pitch - 85) * 4, pitch, description, trail,
      rarity: rarities.findLast(([minimum]) => price >= minimum)[1] });
  });
}

export const JETPACKS = Object.freeze([
  ...collection('Standard', [
    ['classic-rocket', 'Classic Rocket', 'classic', 'flame', 0, 1, 0x8299a9, 0xec8042, 0x59d6fc, [1, 1, 1], 85, 'The original Overdrive test rig. Two compact turbines burn a steady blue flame.'],
    ['twin-thruster', 'Twin Thruster', 'twin', 'flame', 75, 1, 0xe5c699, 0xb8573a, 0xffad5a, [1.13, 0.89, 1.04], 109, 'Matched copper chambers leave two bright trails of amber fire.'],
    ['military-prototype', 'Military Prototype', 'armor', 'sparks', 135, 1, 0x727b56, 0xd5bb83, 0xfbbd72, [1.04, 0.93, 1.08], 64, 'Armored test hardware with offset vents and a shower of orange sparks.'],
    ['turbo-engine', 'Turbo Engine', 'turbo', 'pulse', 200, 1, 0xda6040, 0xd7e7ed, 0xff8043, [1.05, 1.05, 1.12], 126, 'A rear turbine spools behind an exposed heat sink and pulses with each burst.'],
    ['jetstream', 'Jetstream', 'foil', 'vapor', 275, 1, 0x6fabca, 0xe8f6ff, 0xbceeff, [1.07, 1.07, 0.86], 117, 'Thin sail fins guide a white contrail out of the tapered nacelle.'],
    ['industrial-booster', 'Industrial Booster', 'boiler', 'sparks', 380, 1, 0x9d703e, 0xcf9f4f, 0xffb439, [1.16, 1.0, 0.99], 55, 'A forklift power unit rebuilt with broad cooling ribs and a low mechanical roar.'],
    ['falcon-drive', 'Falcon Drive', 'wing', 'ion', 520, 6, 0x458da2, 0xc9d9e1, 0x79f9ed, [1.25, 0.77, 0.8], 138, 'Swept feather plates flex around a narrow blue ion plume.'],
    ['overdrive-mk2', 'Overdrive MK-II', 'reactor', 'pulse', 780, 6, 0x4565a1, 0xddb583, 0x61ccff, [0.93, 1.13, 1.12], 96, 'A segmented pressure cage surrounds the second-generation Overdrive core.'],
  ]),
  ...collection('Elemental', [
    ['inferno', 'Inferno', 'twin', 'flame', 320, 1, 0xa62830, 0xf38747, 0xff581f, [0.9, 1.18, 1.16], 92, 'Long red combustion chambers feed a furnace-bright exhaust.'],
    ['frostbite', 'Frostbite', 'crystal', 'vapor', 440, 1, 0x428bd3, 0xb8e9ff, 0x94deff, [0.94, 1.05, 0.84], 147, 'Cryogenic crystals cool the air into a drifting ice plume.'],
    ['thunderbolt', 'Thunderbolt', 'armor', 'arc', 680, 6, 0x7a6d49, 0xffd260, 0xffdc3d, [1.0, 1.15, 0.91], 155, 'Lightning jumps between its insulated plates as the capacitors discharge.'],
    ['tornado', 'Tornado', 'rotor', 'vortex', 1000, 6, 0x6fa48f, 0xc1d8ca, 0x9affbc, [1.09, 1.03, 0.9], 83, 'An open impeller rolls the exhaust into coils of green air.'],
    ['volcano', 'Volcano', 'turbo', 'sparks', 1420, 11, 0x4b333c, 0xea6442, 0xff4424, [1.19, 0.83, 1.23], 45, 'A broad basalt casing throws molten-looking embers from a recessed turbine.'],
    ['tidal-engine', 'Tidal Engine', 'wave', 'bubbles', 1880, 11, 0x277f9a, 0xa1d6e4, 0x50e8ff, [1.15, 1.13, 0.92], 101, 'Curved intake pipes drive a stream of aquamarine bubbles.'],
    ['solar-flare', 'Solar Flare', 'orb', 'flame', 2460, 16, 0xb56b36, 0xf4ca65, 0xffa525, [1.15, 0.87, 1.0], 132, 'A copper halo contains a bright orange core and sheds radiant flame.'],
    ['arctic-blast', 'Arctic Blast', 'foil', 'vapor', 3100, 16, 0xbcd9de, 0x446ea0, 0xd9f9ff, [1.27, 0.85, 0.99], 74, 'Finned polar alloy sheds ice-white vapor through broad side vents.'],
  ]),
  ...collection('Advanced', [
    ['antimatter', 'Antimatter', 'portal', 'void', 890, 6, 0x593e8a, 0xde7be5, 0xe65dff, [0.88, 1.1, 0.94], 58, 'Magenta rails wrap around the dark center of a containment torus.'],
    ['quantum-drive', 'Quantum Drive', 'orb', 'ion', 1250, 11, 0x5160a4, 0xd3b4ff, 0xac86ff, [0.83, 1.16, 0.86], 151, 'Opposing rings spin around a tight violet interference pattern.'],
    ['plasma-core', 'Plasma Core', 'reactor', 'pulse', 1620, 11, 0x6a366f, 0xfe8ad9, 0xff60b9, [1.13, 0.92, 1.15], 105, 'Pink plasma moves behind reinforced hoops and vents in bright pulses.'],
    ['gravity-engine', 'Gravity Engine', 'rotor', 'vortex', 2200, 16, 0x4e4174, 0xa898cf, 0xab81df, [1.14, 0.9, 1.18], 50, 'A heavy flywheel drives lavender coils around a dense center.'],
    ['fusion-reactor', 'Fusion Reactor', 'boiler', 'flame', 2870, 16, 0x704744, 0xffa444, 0xff7240, [0.89, 1.24, 1.13], 68, 'A shielded vertical reactor channels orange fire through a ring of heat baffles.'],
    ['nano-propulsion', 'Nano Propulsion', 'armor', 'ion', 3750, 21, 0x516d72, 0xb4ffc6, 0x57fca3, [0.9, 0.83, 0.82], 172, 'Overlapping ceramic plates expose green emitters in the gaps.'],
    ['photon-accelerator', 'Photon Accelerator', 'crystal', 'pulse', 4830, 21, 0x376b90, 0x91fff5, 0x72f9ff, [0.88, 1.31, 1.04], 186, 'Three asymmetric prisms focus a rapid train of cyan pulses.'],
    ['warp-engine', 'Warp Engine', 'portal', 'vortex', 6400, 26, 0x274763, 0x7a9dfe, 0x688aff, [1.28, 0.83, 1.16], 112, 'A wide distortion ring bends its exhaust into rotating blue arcs.'],
  ]),
  ...collection('Imaginative', [
    ['dragon-wings', 'Dragon Wings', 'wing', 'flame', 740, 6, 0x9c434b, 0xeb9a75, 0xff7244, [1.33, 1.12, 1.02], 47, 'Hinged scarlet wings flare open over hot orange exhaust.'],
    ['bubble-machine', 'Bubble Machine', 'wave', 'bubbles', 560, 6, 0xad68bc, 0x9de6e4, 0xebadff, [0.99, 0.91, 1.11], 124, 'A lilac pressure vessel blows slow, soap-bright bubbles.'],
    ['rainbow-rocket', 'Rainbow Rocket', 'twin', 'spectrum', 1180, 11, 0xd2a6ff, 0x8fffe4, 0xff88e5, [1.02, 1.12, 0.86], 143, 'A pastel shell sends alternating red, gold, mint, blue, and violet trails.'],
    ['cosmic-rift', 'Cosmic Rift', 'portal', 'void', 2580, 16, 0x292b57, 0xee9dc8, 0xb164ff, [1.01, 1.22, 1.18], 81, 'A tall, fractured ring leaks violet motes from a dark aperture.'],
    ['steam-engine', 'Steam Engine', 'boiler', 'vapor', 950, 6, 0x785039, 0xe9b877, 0xffe3ca, [1.07, 1.15, 1.03], 42, 'Riveted brass, an exposed pressure dial, and rolling white steam.'],
    ['candy-blaster', 'Candy Blaster', 'wave', 'spectrum', 1540, 11, 0xff87b0, 0xfdeaa7, 0xff97bd, [1.18, 0.85, 0.92], 153, 'A blunt candy-pink body scatters peach, mint, and raspberry streaks.', [0xff97bd, 0xfd9479, 0x99f5c7]],
    ['phantom-thruster', 'Phantom Thruster', 'foil', 'void', 4100, 21, 0x5261a2, 0xa59cd5, 0x9acaf4, [0.88, 1.3, 0.84], 63, 'Smoke-colored vanes close around a faint blue trail.'],
    ['mechanical-wings', 'Mechanical Wings', 'wing', 'sparks', 5700, 26, 0x827552, 0xd9bf80, 0xffcd7a, [1.42, 0.75, 1.08], 77, 'Interlocking metal feathers flex with every burst of brass-colored sparks.'],
  ]),
  ...collection('Legendary', [
    ['golden-phoenix', 'Golden Phoenix', 'wing', 'spectrum', 15000, 31, 0xd29842, 0xffdf79, 0xffd769, [1.44, 1.14, 0.82], 111, 'Layered gold feathers unfurl around an incandescent engine.', [0xffebad, 0xffca42, 0xff8c4e]],
    ['black-hole', 'Black Hole', 'portal', 'void', 18400, 31, 0x252535, 0xaa7aff, 0x8d5fee, [1.32, 1.21, 1.24], 32, 'A dense black center is circled by purple rails and spiraling embers.'],
    ['ultimate-prototype', 'Ultimate Prototype', 'reactor', 'arc', 22800, 41, 0xb1783c, 0xfff0aa, 0xffc15e, [1.2, 1.17, 1.2], 134, 'Gold shielding braces a large reactor with three exposed discharge paths.'],
    ['diamond-engine', 'Diamond Engine', 'crystal', 'ion', 27500, 50, 0xb1e8ee, 0xf0fbff, 0xc1fcff, [1.2, 1.25, 1.08], 198, 'A polished diamond-shaped core refracts its near-white ion plume.'],
  ]),
  ...collection('Seasonal', [
    ['christmas-rocket', 'Christmas Rocket', 'twin', 'spectrum', 610, 1, 0xb83547, 0xd9ecdc, 0x63ff9a, [1.21, 0.85, 0.94], 119, 'Two festive red pods alternate mint and gold from their white collars.', [0x63ff9a, 0xffd16d]],
    ['firework-launcher', 'Firework Launcher', 'turbo', 'sparks', 1050, 6, 0x494cc4, 0xf4c261, 0xffd36c, [0.87, 1.21, 1.09], 161, 'Gold banding surrounds a flared nozzle that throws bright sparks.'],
    ['snowstorm', 'Snowstorm', 'orb', 'vapor', 1310, 11, 0x72acc1, 0xdfedf2, 0xd7f7ff, [0.97, 1.03, 1.17], 87, 'An ivory rotor carries dense white vapor around a chilled blue shell.'],
    ['pumpkin-propulsion', 'Pumpkin Propulsion', 'gourd', 'flame', 1710, 11, 0xea7627, 0x55764c, 0xffbd45, [1.07, 0.92, 1.06], 59, 'Ribbed pumpkin armor glows around the vents under a green valve stem.'],
  ]),
]);

export const CLASSIC_ROCKET = JETPACKS[0];
const byId = new Map(JETPACKS.map(pack => [pack.id, pack]));
export const findJetpack = id => byId.get(id);

export function readJetpacks(source) {
  return readInventory(source, JETPACKS);
}
