import * as T from '../lib/three.module.min.js';
import { seededRandom } from './random.js';
import { batchStatic } from './kit.js';
import { ROOM_SIZE } from './sectors.js';

export function createGreenhouse(kit, scene) {
  const { box, tube, mesh, group } = kit;
  const dark = kit.material(0x162c2c, { metalness: 0.34, roughness: 0.61 });
  const floor = kit.material(0x213c39, { metalness: 0.26, roughness: 0.62 });
  const painted = kit.material(0x315a4d, { metalness: 0.3, roughness: 0.45 });
  const alloy = kit.material(0x648d80, { metalness: 0.45, roughness: 0.48 });
  const glassBack = kit.material(0x235e58, { emissive: 0x14453e, emissiveIntensity: 0.39, roughness: 0.35 });
  const glow = kit.unlit(0x9dfce3);
  const warning = kit.material(0xb7b665, { roughness: 0.65 });
  const bark = kit.material(0x355835, { roughness: 0.84 });
  const soil = kit.material(0x273628, { roughness: 0.97 });
  const pane = kit.unlit(0x6bffd2, { opacity: 0.13, transparent: true, depthWrite: false, side: T.DoubleSide });
  const water = kit.material(0x54cba4, { emissive: 0x235a60, emissiveIntensity: 0.52, roughness: 0.44, metalness: 0.4 });
  const leaves = [0x2c9953, 0x58ad48, 0x8fc951, 0x3bac88].map(color => kit.material(color, {
    roughness: 0.74, metalness: 0.03, side: T.DoubleSide,
  }));
  const blossoms = [0x82ea91, 0xe5e798, 0xb7fba9].map(color => kit.material(color, {
    emissive: color, emissiveIntensity: 0.22, roughness: 0.59,
  }));

  const leafShape = new T.Shape();
  leafShape.moveTo(0, 0);
  leafShape.bezierCurveTo(-0.52, 0.26, -0.40, 0.83, 0, 1.0);
  leafShape.bezierCurveTo(0.40, 0.83, 0.52, 0.26, 0, 0);
  const leaf = kit.own(new T.ShapeGeometry(leafShape, 8));
  const positions = leaf.attributes.position;
  for (let vertex = 0; vertex < positions.count; vertex++) {
    const u = positions.getX(vertex), v = positions.getY(vertex);
    positions.setZ(vertex, 0.29 * v * v - 0.45 * u * u);
  }
  leaf.computeVertexNormals();

  const tankWall = kit.own(new T.CylinderGeometry(1.15, 1.15, 4.07, 36, 1, true));
  const vesselShape = kit.lathe([[0, 0], [0.77, 0], [0.87, 0.2], [1.02, 0.61], [1.06, 0.66], [0.95, 0.71], [0, 0.71]]);
  const trunkShape = kit.own(new T.CylinderGeometry(0.072, 0.12, 1, 10));
  const radiatorShape = kit.bevel(1.29, 0.73, 0.42, 0.11);
  const signShape = kit.own(new T.PlaneGeometry(5.3, 1.19));
  const signTexture = kit.texture(560, 126, context => {
    context.fillStyle = '#142b25';
    context.fillRect(0, 0, 560, 126);
    context.strokeStyle = '#4a8976';
    context.lineWidth = 3;
    context.strokeRect(2, 2, 556, 122);
    context.fillStyle = '#8ce5b4';
    context.fillRect(17, 18, 80, 90);
    context.font = '900 51px system-ui';
    context.fillStyle = '#152e24';
    context.fillText('03', 24, 81);
    context.font = '900 33px system-ui';
    context.fillStyle = '#defeed';
    context.fillText('BIOLOGICAL RESEARCH', 115, 61);
    context.font = '600 19px monospace';
    context.fillStyle = '#91cbb7';
    context.fillText('NEXUS / GROWTH SYSTEMS', 116, 92);
  });
  const sign = kit.unlit(0xffffff, { map: signTexture });
  const vertical = new T.Vector3(0, 1, 0);
  const axis = new T.Vector3();

  function branch(root, material, start, end, thickness) {
    axis.subVectors(end, start);
    const item = mesh(root, trunkShape, material, (end.x + start.x) / 2, (end.y + start.y) / 2, (end.z + start.z) / 2,
      thickness, axis.length(), thickness);
    item.quaternion.setFromUnitVectors(vertical, axis.normalize());
  }

  function buildPlant(parent, x, y, z, size, seed, flowering = false) {
    const root = group(parent, x, y, z);
    const random = seededRandom(seed);
    root.scale.setScalar(size);
    const base = new T.Vector3();
    const tip = new T.Vector3(0.16, 2.1, 0.11);
    branch(root, bark, base, tip, 1.55);
    for (let i = 0; i < 14; i++) {
      const angle = i * 2.399 + random() * 0.58;
      const stemHeight = 0.28 + i * 0.124;
      const power = 1.0 - i / 25;
      const start = new T.Vector3(0.05, stemHeight, 0.02);
      const end = new T.Vector3(Math.cos(angle) * 0.64 * power, stemHeight + 0.20, Math.sin(angle) * 0.70 * power);
      branch(root, bark, start, end, 0.55);
      const blade = mesh(root, leaf, leaves[Math.floor(random() * leaves.length)], end.x, end.y, end.z,
        power * (0.72 + random() * 0.22), power * (1.1 + random() * 0.58), 1);
      blade.rotation.y = -angle;
      blade.rotateX(0.72 + random() * 0.65);
      blade.rotateZ(Math.cos(angle) * (0.54 + random() * 0.61));
    }
    if (flowering) {
      kit.ellipsoid(root, blossoms[0], tip.x, tip.y, tip.z, 0.35, 0.12, 0.35);
      for (let i = 0; i < 5; i++) {
        const angle = Math.PI * 2 * i / 5;
        const bloom = kit.ellipsoid(root, blossoms[1 + (i % 2)], tip.x + Math.cos(angle) * 0.16,
          tip.y + 0.12, tip.z + Math.sin(angle) * 0.16, 0.13, 0.17, 0.13);
        bloom.rotation.z = Math.cos(angle) * 0.48;
      }
    }
    batchStatic(root, kit);
    return root;
  }

  function buildTank(room, plants, x, z, seed, flowering) {
    const tank = group(room, x, 0, z);
    tube(tank, dark, 0, 0.24, 0, 1.42, 0.52);
    tube(tank, alloy, 0, 0.54, 0, 1.28, 0.22);
    tube(tank, glow, 0, 0.67, 0, 1.18, 0.04);
    tube(tank, painted, 0, 1.01, 0, 1.17, 0.22);
    tube(tank, water, 0, 1.15, 0, 1.10, 0.077);
    tube(tank, dark, 0, 4.78, 0, 1.32, 0.26);
    tube(tank, alloy, 0, 4.65, 0, 1.23, 0.10);
    tube(tank, glow, 0, 4.57, 0, 1.13, 0.055);
    mesh(tank, tankWall, pane, 0, 2.66, 0);
    for (const side of [-1, 1]) {
      box(tank, alloy, side * 1.07, 2.63, 0.34, 0.084, 3.91, 0.126);
      box(tank, glow, side * 1.12, 3.12, 0.39, 0.024, 0.61, 0.022);
    }
    plants.push(buildPlant(tank, 0, 1.16, -0.11, 1.28, seed, flowering));
    batchStatic(tank, kit);
  }

  function buildPlanter(room, plants, x, z, size, seed, flowering) {
    const planter = group(room, x, 0, z);
    mesh(planter, vesselShape, dark, 0, 0, 0, size, 0.83, size);
    tube(planter, painted, 0, 0.50, 0, size * 1.028, 0.15);
    tube(planter, soil, 0, 0.59, 0, size * 0.934, 0.066);
    tube(planter, alloy, 0, 0.15, 0, size * 0.91, 0.085);
    plants.push(buildPlant(planter, 0.03, 0.61, 0, size * 1.47, seed, flowering));
  }

  function buildTrellis(room, plants, seed, x = 0, y = 0) {
    const rack = group(room, x, y, -7.60);
    box(rack, dark, 0, 0.67, 0.69, 7.65, 0.9, 1.3);
    box(rack, alloy, 0, 1.09, 0.70, 7.75, 0.18, 1.42);
    box(rack, soil, 0, 1.20, 0.7, 7.4, 0.07, 1.24);
    for (const x of [-3.8, -1.9, 0, 1.9, 3.8]) box(rack, painted, x, 3.28, 0, 0.13, 4.35, 0.13);
    for (const y of [1.58, 2.47, 3.36, 4.25, 5.2]) box(rack, alloy, 0, y, 0.02, 7.68, 0.045, 0.065);
    for (let row = 0; row < 5; row++) {
      plants.push(buildPlant(rack, row * 1.46 - 2.92, 1.24, 0.81, row % 2 ? 1.45 : 1.18, seed + row, row % 2 === 0));
    }
    batchStatic(rack, kit);
  }

  function buildReservoir(room, x = 2.24, z = -6.91) {
    const pump = group(room, x, 0, z);
    tube(pump, dark, 0, 0.26, 0, 1.41, 0.51);
    tube(pump, painted, 0, 1.65, 0, 1.10, 2.28);
    tube(pump, alloy, 0, 2.87, 0, 1.12, 0.19);
    tube(pump, dark, 0, 3, 0, 0.79, 0.15);
    box(pump, dark, 0, 1.65, 1.09, 0.58, 1.48, 0.16);
    box(pump, water, 0, 1.66, 1.19, 0.23, 1.06, 0.06);
    for (const y of [1.20, 1.46, 1.72, 1.98]) box(pump, alloy, 0.22, y, 1.18, 0.11, 0.036, 0.044);
    tube(pump, painted, -1.78, 1.05, 0, 0.25, 1.85).rotation.z = Math.PI / 2;
    batchStatic(pump, kit);
  }

  return function buildRoom(layout) {
    const room = group(scene);
    const plants = [];
    box(room, floor, 0, -0.45, -4.25, ROOM_SIZE + 0.02, 0.90, 16.7).receiveShadow = true;
    box(room, dark, 0, 4.2, -9.8, ROOM_SIZE + 0.01, 9.8, 0.45);
    box(room, dark, 0, 9.38, -5.15, ROOM_SIZE + 0.01, 0.61, 8.9);
    box(room, painted, 0, -0.22, 3.97, ROOM_SIZE, 0.26, 0.35);
    box(room, glow, 0, -0.025, 2.83, ROOM_SIZE - 0.14, 0.024, 0.037);
    box(room, alloy, 0, 0.008, 2.33, ROOM_SIZE, 0.014, 0.047);
    box(room, warning, 0, 0.013, -2.94, ROOM_SIZE, 0.020, 0.059);
    box(room, painted, 0, 1.06, -9.33, ROOM_SIZE, 1.75, 0.45);
    box(room, painted, 0, 8.83, -7.6, ROOM_SIZE, 0.19, 1.57);
    for (const x of [-5, 0, 5]) {
      box(room, dark, x, 4.87, -9.2, 4.72, 5.45, 0.72);
      box(room, glassBack, x, 4.60, -8.80, 4.28, 4.93, 0.20);
      box(room, alloy, x, 4.64, -8.64, 4.48, 0.11, 0.15);
      box(room, alloy, x, 4.62, -8.59, 0.15, 4.93, 0.13);
      box(room, painted, x - 2.39, 4.78, -8.36, 0.29, 8.36, 0.42);
      box(room, dark, x, 8.65, -6.42, 3.78, 0.27, 0.69);
      box(room, glow, x, 8.46, -6.37, 3.38, 0.067, 0.27);
      mesh(room, radiatorShape, dark, x, 1.39, -8.64);
      box(room, glow, x + 0.38, 1.42, -8.39, 0.28, 0.071, 0.05);
    }
    const drain = group(room);
    for (let i = 0; i < 15; i++) {
      const x = i - 7;
      box(room, i % 5 ? dark : painted, x, 0.007, -0.64, i % 5 ? 0.036 : 0.071, 0.014, 4.1);
      for (let slit = 0; slit < 3; slit++) box(drain, dark, x + slit * 0.24, 0.014, 3.37, 0.061, 0.018, 0.42);
    }
    box(room, dark, -6.93, 4.09, -3.65, 0.68, 8.18, 0.58);
    box(room, painted, -6.89, 4.22, -3.3, 0.41, 7.76, 0.15);
    box(room, glow, -6.88, 6.68, -3.21, 0.078, 0.85, 0.058);
    box(room, dark, -6.93, 0.27, -3.27, 1.32, 0.54, 1.24);
    box(room, warning, -6.93, 0.16, -2.646, 1.04, 0.12, 0.045);
    mesh(room, signShape, sign, layout === 2 ? 2.18 : -0.24, 7.55, -8.21);

    if (layout === 0) {
      buildTank(room, plants, -3.46, -6.26, 823 + layout, false);
      buildTank(room, plants, 3.53, -6.24, 854 + layout, true);
      buildPlanter(room, plants, 0.09, -6.61, 1.04, 891 + layout, false);
    } else if (layout === 1) {
      buildTrellis(room, plants, 902 + layout);
      buildPlanter(room, plants, -4.79, -5.5, 0.87, 939, true);
      buildPlanter(room, plants, 4.86, -5.9, 1.03, 950, false);
    } else if (layout === 2) {
      buildPlanter(room, plants, -4.62, -6.35, 1.12, 972, true);
      buildPlanter(room, plants, -1.28, -7.2, 1.37, 981, true);
      buildTank(room, plants, 2.59, -6.76, 993, false);
      buildPlanter(room, plants, 5.37, -6.6, 0.79, 1011, false);
    } else if (layout === 3) {
      buildTank(room, plants, -3.77, -6.46, 1026, true);
      buildReservoir(room);
      buildPlanter(room, plants, 5.42, -6.32, 0.89, 1057, false);
    } else if (layout === 4) {
      for (const x of [-4.56, 0, 4.56]) buildTank(room, plants, x, -6.52, 1164 + x * 10, x !== 0);
    } else if (layout === 5) {
      buildTrellis(room, plants, 1192, 2.48, 0.73);
      buildReservoir(room, -4.72);
      box(room, painted, 2.48, 0.35, -7.29, 7.70, 0.70, 1.38);
    } else if (layout === 6) {
      const bed = group(room, -0.38, 0.58, -6.69);
      box(bed, dark, 0, -0.28, 0, 11.27, 0.55, 2.05);
      box(bed, water, 0, 0, 0, 10.91, 0.08, 1.77);
      for (const x of [-4.22, -2.15, 0, 2.18, 4.34]) {
        plants.push(buildPlant(bed, x, 0.05, 0.26, x === 0 ? 2.04 : 0.86, 1260 + x * 100, true));
      }
      batchStatic(bed, kit);
    } else {
      buildReservoir(room, -3.70, -6.89);
      buildReservoir(room, 4.45, -7.17);
      buildPlanter(room, plants, 0.16, -6.04, 1.61, 1308, true);
    }
    batchStatic(drain, kit);
    batchStatic(room, kit);
    return {
      root: room,
      animate(time, reducedMotion, low) {
        plants.forEach((plant, i) => {
          const phase = layout * 0.46 + i * 1.55;
          plant.rotation.y = phase;
          plant.rotation.z = reducedMotion || low && i > 1 ? 0 : Math.sin(time * 1.16 + phase) * 0.068;
        });
      },
    };
  };
}
