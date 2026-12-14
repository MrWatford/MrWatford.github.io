import { createLaboratory } from './laboratory.js';
import { createRobotics } from './robotics.js';
import { createGreenhouse } from './greenhouse.js';
import { createCryogenicLab } from './cryogenic-lab.js';
import { createReactorCore } from './reactor-core.js';
import { createMaximumSecurity } from './maximum-security.js';
import { createAerospaceHangar } from './aerospace-hangar.js';
import { createTransitNetwork } from './transit-network.js';
import { createDefenseDivision } from './defense-division.js';
import { createClassifiedTechnology } from './classified-technology.js';
import { buildDiscoveryRoom } from './discovery-rooms.js';
import { AEROSPACE_HANGAR, BIOLOGICAL_RESEARCH, CLASSIFIED_TECHNOLOGY, CRYOGENIC_LAB, DEFENSE_DIVISION, MAXIMUM_SECURITY, PROTOTYPE_LAB,
  REACTOR_CORE, ROBOTICS, TRANSIT_NETWORK, ROOM_SIZE, roomCell } from './sectors.js';

const ROOM_SLOTS = 6;

export function createFacility(kit, scene, palette, mistTexture) {
  const transit = createTransitNetwork(kit, scene, mistTexture);
  const builders = new Map([
    [PROTOTYPE_LAB, createLaboratory(kit, scene, palette)],
    [ROBOTICS, createRobotics(kit, scene)],
    [BIOLOGICAL_RESEARCH, createGreenhouse(kit, scene)],
    [CRYOGENIC_LAB, createCryogenicLab(kit, scene, mistTexture)],
    [REACTOR_CORE, createReactorCore(kit, scene, mistTexture)],
    [MAXIMUM_SECURITY, createMaximumSecurity(kit, scene, mistTexture)],
    [AEROSPACE_HANGAR, createAerospaceHangar(kit, scene, mistTexture)],
    [TRANSIT_NETWORK, transit.buildRoom],
    [DEFENSE_DIVISION, createDefenseDivision(kit, scene, mistTexture)],
    [CLASSIFIED_TECHNOLOGY, createClassifiedTechnology(kit, scene, mistTexture)],
  ]);
  const rooms = new Map([...builders.keys()].map(sector => [sector, []]));
  const slots = Array(ROOM_SLOTS).fill(null);
  const visible = new Set();
  const secretRooms = new Map();

  return {
    update(x, time, reducedMotion, low, route, encounter) {
      const center = roomCell(x);
      for (let index = 0; index < ROOM_SLOTS; index++) {
        const cell = center - 2 + index;
        const position = cell * ROOM_SIZE;
        if (Math.abs(position - x) >= 44) {
          slots[index] = null;
          continue;
        }
        let room;
        if (encounter && cell === roomCell(encounter.center)) {
          const { discovery } = encounter;
          if (!secretRooms.has(discovery.id)) secretRooms.set(discovery.id, buildDiscoveryRoom(kit, discovery));
          room = secretRooms.get(discovery.id);
        } else {
          const sector = route.sectorForCell(cell);
          const layout = route.roomLayoutAt(cell);
          const pool = rooms.get(sector);
          room = pool[layout] ??= builders.get(sector)(layout);
        }
        slots[index] = room;
        room.root.position.x = position;
        room.animate(time, reducedMotion, low);
      }
      for (const room of visible) {
        if (slots.includes(room)) continue;
        room.root.removeFromParent();
        visible.delete(room);
      }
      for (const room of slots) {
        if (!room || visible.has(room)) continue;
        scene.add(room.root);
        visible.add(room);
      }
      transit.updateTraffic(x, time, reducedMotion, low, route);
    },
  };
}
