import { readInventory } from './equipment.js';

const tiers = [[0, 'Starter'], [1, 'Common'], [260, 'Uncommon'], [950, 'Rare'], [3000, 'Epic'], [11000, 'Legendary']];

function collection(category, entries) {
  return entries.map(([id, name, price, level, head, garment, primary, secondary, trim, accent, description]) =>
    Object.freeze({ id, name, price, level, head, garment, primary, secondary, trim, accent, category, description,
      rarity: tiers.findLast(([minimum]) => price >= minimum)[1],
    }));
}

export const OUTFITS = Object.freeze([
  ...collection('Flight', [
    ['classic-daredevil', 'Classic Daredevil', 0, 1, 'classic', 'classic', 0xeb6325, 0x263746, 0x922e19, 0x35bff4, 'Jett’s original orange flight jacket, dark trousers, and blue goggles.'],
    ['black-ops-pilot', 'Black Ops Pilot', 390, 6, 'visor', 'armor', 0x24303a, 0x343f4c, 0x181e29, 0xff754a, 'Slate armor and an orange slit visor for low-light flights.'],
    ['nexus-test-pilot', 'NEXUS Test Pilot', 210, 6, 'flight', 'flight', 0x326c9b, 0x253e59, 0xc9e7f1, 0x4cdfff, 'The blue and ivory flight uniform issued to NEXUS test pilots.'],
    ['racing-driver', 'Racing Driver', 320, 1, 'racing', 'track', 0xb92d46, 0x223655, 0xf6e2cd, 0x82dfff, 'A red track suit with ivory racing stripes and a curved safety visor.'],
    ['futuristic-aviator', 'Futuristic Aviator', 820, 6, 'flight', 'armor', 0x576ba6, 0x293558, 0xa7c5f3, 0x87dfff, 'An indigo flight shell with tapered shoulders and illuminated seams.'],
    ['space-commander', 'Space Commander', 2450, 16, 'command', 'rank', 0x393e75, 0x273354, 0xe5bb74, 0xf8cf86, 'An orbital command uniform with gold braid and a raised collar.'],
    ['gold-flight-suit', 'Gold Flight Suit', 11500, 31, 'visor', 'flight', 0xc7913f, 0x5f432c, 0xeac775, 0xffda76, 'Bright brass flight panels over a deep brown pressure suit.'],
    ['neon-pilot', 'Neon Pilot', 2840, 16, 'neon', 'circuit', 0x33214e, 0x24213c, 0x8543a7, 0xff7fe8, 'Magenta light strips run down the sleeves and across the goggles.'],
    ['legendary-daredevil', 'Legendary Daredevil', 17600, 41, 'legend', 'rank', 0x382749, 0x22243a, 0xffc76f, 0xffa85b, 'A black-plum flight jacket with the gold insignia awarded to veteran pilots.'],
  ]),
  ...collection('Facility', [
    ['scientist', 'Scientist', 90, 1, 'glasses', 'lab-coat', 0xd8e9e6, 0x314b58, 0x559391, 0x91e8ee, 'A white lab coat, rolled cuffs, and square safety frames.'],
    ['mechanic', 'Mechanic', 65, 1, 'cap', 'overalls', 0x38786c, 0x233e4c, 0xcc9755, 0xf8c97d, 'Teal shop overalls, a brass tool pouch, and a short-billed cap.'],
    ['secret-agent', 'Secret Agent', 185, 1, 'shades', 'suit', 0x30425c, 0x263246, 0xf0f1e9, 0xeb635c, 'Dark tailoring, a red tie, and dark rectangular glasses.'],
    ['firefighter', 'Firefighter', 280, 1, 'fire', 'rescue', 0xb88548, 0x4c4140, 0xe3c570, 0xffec95, 'Ochre turnout gear with bright reflective bands and a brimmed helmet.'],
    ['mechanical-engineer', 'Mechanical Engineer', 415, 1, 'hardhat', 'overalls', 0x8f602f, 0x35475b, 0xe5b771, 0xffca66, 'An amber hard hat and utility overalls with riveted pockets.'],
    ['hazmat-specialist', 'Hazmat Specialist', 990, 11, 'hazmat', 'rescue', 0xd7ac3d, 0x6e622b, 0x302e35, 0xb9e88b, 'A sealed yellow hood with twin filter cartridges and reinforced cuffs.'],
    ['cyber-operative', 'Cyber Operative', 3450, 21, 'neon', 'circuit', 0x273c49, 0x27333f, 0x6e9b8a, 0x5bffc6, 'Green circuit traces and a dark wraparound visor.'],
    ['mr-watford', 'Mr. Watford', 480, 16, 'glasses', 'cardigan', 0x306589, 0x27384d, 0xe4d8be, 0xa6dded, 'An original Arcade faculty outfit with a navy cardigan, glasses, and a pencil badge.'],
  ]),
  ...collection('Expedition', [
    ['astronaut', 'Astronaut', 1240, 11, 'astronaut', 'pressure', 0xe0e5e4, 0xa4b0b8, 0xa34740, 0xffb76b, 'A silver-white pressure suit with ribbed joints and a gold face shield.'],
    ['arctic-explorer', 'Arctic Explorer', 245, 1, 'hood', 'parka', 0x597d9d, 0x2d4558, 0xdbedf3, 0x9fdcff, 'Ice-blue insulated layers with a fleece-ring hood.'],
    ['desert-explorer', 'Desert Explorer', 235, 1, 'desert', 'field', 0xb68d57, 0x746c46, 0xe1c898, 0xe9aa61, 'A sand-colored field kit with cargo pouches and a sun cap.'],
    ['steampunk-aviator', 'Steampunk Aviator', 1840, 11, 'steampunk', 'flight', 0x7b4b37, 0x483944, 0xcfa366, 0x8fd4c9, 'A russet aviator jacket with brass goggles and copper fittings.'],
  ]),
  ...collection('Costumes', [
    ['superhero', 'Superhero', 980, 11, 'domino', 'hero', 0x364fa4, 0x2b3e85, 0xd75152, 0xffcc76, 'A cobalt suit with a red mask, bright gloves, and a star emblem.'],
    ['medieval-knight', 'Medieval Knight', 1550, 11, 'knight', 'armor', 0x8493aa, 0x455062, 0xb4c8da, 0x80b9e7, 'Brushed plate armor, a barred visor, and engraved shoulder guards.'],
    ['pirate', 'Pirate', 575, 6, 'pirate', 'pirate', 0x773a48, 0x34323e, 0xe1b477, 0xffc480, 'A burgundy deck coat with gold cuffs, a sash, and a tricorn.'],
    ['ninja', 'Ninja', 670, 6, 'mask', 'wrap', 0x302c45, 0x252535, 0x745b8a, 0xd39dfc, 'Indigo cloth layers, wrapped shins, and a raised face mask.'],
    ['robot', 'Robot', 2320, 16, 'robot', 'robot', 0x648585, 0x35555c, 0xb5d5c5, 0xb7ffbc, 'A boxy maintenance robot disguise with a glowing green eye strip.'],
    ['dinosaur-costume', 'Dinosaur Costume', 1100, 11, 'dinosaur', 'dinosaur', 0x5b8c45, 0x365839, 0xb6b95e, 0xffda81, 'A green dinosaur hood with teeth, a soft belly panel, and a short tail.'],
  ]),
  ...collection('Seasonal', [
    ['christmas-pilot', 'Christmas Pilot', 460, 1, 'festive', 'parka', 0xb63c4c, 0x314d45, 0xf3e5d3, 0xffcd85, 'A red fleece-trim flight coat and pom-pom cap.'],
    ['winter-explorer', 'Winter Explorer', 595, 6, 'hood', 'parka', 0x506287, 0x354960, 0xb6c5dc, 0xd6eaff, 'A quilted lavender parka with blue-gray gloves and close-fitting goggles.'],
    ['independence-day-aviator', 'Independence Day Aviator', 735, 6, 'racing', 'hero', 0x304c9b, 0x343b6b, 0xf2eee1, 0xe75b63, 'A blue aviator suit with white stars and red sleeve stripes.'],
  ]),
]);

export const CLASSIC_DAREDEVIL = OUTFITS[0];
const byId = new Map(OUTFITS.map(outfit => [outfit.id, outfit]));
export const findOutfit = id => byId.get(id);
export const readOutfits = source => readInventory(source, OUTFITS);
