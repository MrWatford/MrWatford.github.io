import { seededRandom } from './random.js';

export const ROOM_SIZE = 15;
export const ROOM_LAYOUT_COUNT = 8;
export const PROTOTYPE_LAB = Object.freeze({ id: '01', name: 'Prototype Laboratory', tint: 0x49b8ff, fill: 126, key: 62 });
export const ROBOTICS = Object.freeze({ id: '02', name: 'Robotics Division', tint: 0xffb471, fill: 89, key: 88 });
export const BIOLOGICAL_RESEARCH = Object.freeze({ id: '03', name: 'Biological Research', tint: 0x71ffd0, fill: 117, key: 47 });
export const CRYOGENIC_LAB = Object.freeze({ id: '04', name: 'Cryogenic Laboratory', tint: 0xa3e6ff, fill: 136, key: 21 });
export const REACTOR_CORE = Object.freeze({ id: '05', name: 'Reactor Core', tint: 0x9669ff, fill: 142, key: 31 });
export const MAXIMUM_SECURITY = Object.freeze({ id: '06', name: 'Maximum Security', tint: 0xff544f, fill: 132, key: 41 });
export const AEROSPACE_HANGAR = Object.freeze({ id: '07', name: 'Aerospace Hangar', tint: 0x7dc7f6, fill: 142, key: 76 });
export const TRANSIT_NETWORK = Object.freeze({ id: '08', name: 'Underground Transit Network', tint: 0x6ddacd, fill: 128, key: 91 });
export const DEFENSE_DIVISION = Object.freeze({ id: '09', name: 'Experimental Defense Division', tint: 0x608dff, fill: 132, key: 81 });
export const CLASSIFIED_TECHNOLOGY = Object.freeze({ id: '10', name: 'Classified Technology', tint: 0xa785ff, fill: 141, key: 56 });
export const SECTORS = [PROTOTYPE_LAB, ROBOTICS, BIOLOGICAL_RESEARCH, CRYOGENIC_LAB, REACTOR_CORE, MAXIMUM_SECURITY,
  AEROSPACE_HANGAR, TRANSIT_NETWORK, DEFENSE_DIVISION, CLASSIFIED_TECHNOLOGY];

const INTRO_ROOMS = 5;
const ROOMS_PER_SECTOR = 10;
const LIGHT_BLEND_WIDTH = 3;
export const FIRST_SECTOR_ENTRIES = SECTORS.map((_, index) => index === 0 ? 0
  : (INTRO_ROOMS + (index - 1) * ROOMS_PER_SECTOR - 0.5) * ROOM_SIZE);
export const FIRST_LAP_END = (INTRO_ROOMS + (SECTORS.length - 1) * ROOMS_PER_SECTOR - 0.5) * ROOM_SIZE;

export function roomCell(x) {
  return Math.floor(x / ROOM_SIZE + 0.5);
}

export function createSectorRoute(seed) {
  let cachedLap;
  let lapOrder;
  let cachedSegment;
  let layoutStart = 0;
  let layoutStep = 1;
  const segmentAt = cell => Math.max(0, 1 + Math.floor((cell - INTRO_ROOMS) / ROOMS_PER_SECTOR));

  function sectorForCell(cell) {
    const segment = segmentAt(cell);
    const offset = segment % SECTORS.length;
    if (segment < SECTORS.length || offset === 0) return SECTORS[offset];
    const lap = Math.floor(segment / SECTORS.length);
    if (cachedLap !== lap) {
      const random = seededRandom(seed ^ Math.imul(lap, 0x9e3779b9));
      lapOrder = SECTORS.slice(1);
      for (let index = lapOrder.length - 1; index > 0; index--) {
        const swap = Math.floor(random() * (index + 1));
        [lapOrder[index], lapOrder[swap]] = [lapOrder[swap], lapOrder[index]];
      }
      cachedLap = lap;
    }
    return lapOrder[offset - 1];
  }

  function roomLayoutAt(cell) {
    const segment = segmentAt(cell);
    if (segment === 0) return ((cell % ROOM_LAYOUT_COUNT) + ROOM_LAYOUT_COUNT) % ROOM_LAYOUT_COUNT;
    if (cachedSegment !== segment) {
      const random = seededRandom(seed ^ Math.imul(segment, 0x85ebca6b));
      layoutStart = Math.floor(random() * ROOM_LAYOUT_COUNT);
      // An odd stride visits all eight layouts and keeps repeats outside the six-room window.
      layoutStep = 1 + 2 * Math.floor(random() * (ROOM_LAYOUT_COUNT / 2));
      cachedSegment = segment;
    }
    const room = (cell - INTRO_ROOMS) % ROOMS_PER_SECTOR;
    return (layoutStart + room * layoutStep) % ROOM_LAYOUT_COUNT;
  }

  return {
    sectorForCell,
    sectorAt: x => sectorForCell(roomCell(x)),
    roomLayoutAt,
    lightingAt(x) {
      const cell = roomCell(x);
      const current = sectorForCell(cell);
      const offset = x - cell * ROOM_SIZE;
      const distanceToEdge = ROOM_SIZE / 2 - Math.abs(offset);
      if (distanceToEdge >= LIGHT_BLEND_WIDTH) return { current, neighboring: current, mix: 0 };
      const neighboring = sectorForCell(cell + Math.sign(offset));
      const mix = current === neighboring ? 0 : (1 - distanceToEdge / LIGHT_BLEND_WIDTH) * 0.5;
      return { current, neighboring, mix };
    },
  };
}

export const INTRO_ROUTE = createSectorRoute(0);
