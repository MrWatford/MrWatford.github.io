import * as THREE from "../lib/three.module.min.js";
import { gusSurface } from "./gus-village.js?v=3";

// South to north. Each platform shares an edge with the next at walking height.
const ledges = [
  { near: 15, far: 5.8, left: -2.9, right: 2.9 },
  { near: 5.8, far: 2.5, left: -2.9, right: 7.15 },
  { near: 2.5, far: -3.65, left: 2.95, right: 7.15 },
  { near: -3.65, far: -7, left: -2.9, right: 7.15 },
  { near: -7, far: -15, left: -2.9, right: 2.9 }
];
const WAYLIGHTS = [[-2.2, 11.58], [2.25, 5.04], [5.62, 3.24], [3.37, 0.1],
  [5.62, -4.5], [1.28, -5.68], [-2.2, -8.8], [2.2, -10.65]];
const TURN_OUT = "Turn right at the lanterns";
const SPAN = "Cross the cliffside span";
const TURN_IN = "Turn left toward the portal";

function canMove(x, z) {
  return ledges.some(({ near, far, left, right }) =>
    z >= far && z < near && x >= left + 0.23 && x <= right - 0.23);
}

function instruction({ x, z }) {
  if (z > 5.56) return "Follow the lanterns along the cliff";
  if (z > 2.5 && x < 4.55) return TURN_OUT;
  if (z > -4.05) return SPAN;
  if (x > 1.8) return TURN_IN;
  return null;
}

export function createGusCliffRoad(root, cube) {
  const group = new THREE.Group();
  group.name = "Gus cliff road";
  root.add(group);
  const sky = new THREE.Color(0x6d7289);
  const rockMap = gusSurface("plaster");
  const masonryMap = gusSurface("stone");
  const paint = (color, map = null) => new THREE.MeshStandardMaterial({ color, map, roughness: 0.9 });
  const slate = paint(0x646775, rockMap);
  const slateEdge = paint(0x8a8892, rockMap);
  const soil = paint(0x746f68, rockMap);
  const flagstone = paint(0x9d9292, masonryMap);
  const brass = paint(0xa87950);
  const dark = paint(0x574d63, masonryMap);
  const pine = paint(0x55705e);
  const bark = paint(0x5f444b);
  const amber = new THREE.MeshBasicMaterial({ color: 0xffc071 });
  const violet = new THREE.MeshBasicMaterial({ color: 0xb27cf5 });
  const water = new THREE.MeshStandardMaterial({ color: 0x536e87, roughness: 0.39, metalness: 0.12 });
  const ripple = new THREE.MeshBasicMaterial({ color: 0x7994af });
  const batches = new Map();

  function block(material, tint, x, y, z, w, h, d) {
    if (!batches.has(material)) batches.set(material, []);
    batches.get(material).push([tint, x, y, z, w, h, d]);
  }

  function cairn(x, z) {
    block(dark, 0xd5beaf, x, 0.17, z, 0.66, 0.34, 0.66);
    block(flagstone, 0xc3b8b4, x, 0.58, z, 0.35, 0.52, 0.36);
    block(amber, 0xffffff, x, 0.94, z, 0.34, 0.34, 0.34);
    block(brass, 0xffffff, x, 1.15, z, 0.53, 0.09, 0.53);
  }

  function spruce(x, y, z, height, tint) {
    block(bark, 0xd4c6bd, x, y + height * 0.43, z, 0.35, height * 0.86, 0.36);
    for (let i = 0; i < 4; i++) {
      const width = height * (0.69 - i * 0.15);
      block(pine, tint, x, y + height * (0.49 + i * 0.18), z, width, height * 0.24, width * 0.89);
    }
  }

  block(water, 0xffffff, 7, -6.65, -12, 94, 0.22, 101);
  for (let i = 0; i < 27; i++) {
    block(ripple, i % 3 ? 0x9faab9 : 0xd4c3c4, 8 + i * 9 % 31 * 0.63, -6.52, 14 - i * 1.68,
      0.62 + i % 4 * 0.64, 0.05, 0.08);
  }
  for (const { near, far, left, right } of ledges) {
    const span = right - left, center = (right + left) / 2, length = near - far, depth = (near + far) / 2;
    block(slate, 0x9996a5, center - 0.65, -4.1, depth, span - 0.85, 6.6, length - 0.1);
    block(slate, 0xc0b2af, center, -1.28, depth, span, 2.12, length - 0.06);
    block(soil, 0xffffff, center, -0.12, depth, span, 0.24, length);
    for (let i = 0; i < Math.floor(length / 0.84); i++) {
      const z = far + 0.53 + i * 0.84;
      const offset = (i * 11 % 5) * 0.095;
      block(slateEdge, i % 4 ? 0xa8a4a8 : 0xd0c3b9, right - 0.18 - offset, -0.42 - offset, z,
        0.67, 0.68 + offset, 0.71);
      block(slate, 0xb8aaad, right - 0.68 - offset * 1.6, -2.1 - offset, z, 0.83, 1.65, 0.69);
    }
  }
  // The path slabs follow the two bends.
  for (const [x, z, rows, sideways] of [[0, 13.5, 9, false], [0, 4.28, 7, true], [4.92, 3.48, 9, false],
    [0, -5.1, 7, true], [0, -6.18, 9, false]]) {
    for (let i = 0; i < rows; i++) {
      const dx = sideways ? i * 0.78 : i % 3 * 0.095;
      const dz = sideways ? (i % 3 - 1) * 0.091 : -i * 0.82;
      block(flagstone, i % 5 === 1 ? 0xeaab87 : 0xc3bdca, x + dx, 0.011, z + dz,
        sideways ? 0.72 : 1.43, 0.042, sideways ? 1.36 : 0.75);
    }
  }
  for (const [x, z] of WAYLIGHTS) cairn(x, z);

  for (let i = 0; i < 15; i++) {
    const x = -9.25 - i * 5 % 6 * 0.63;
    const z = 17 - i * 3.43;
    const height = 4.4 + i * 5 % 9 * 0.71;
    block(slate, 0xb8b2bc, x, height / 2 - 5.9, z, 7.3, height, 4.78);
    block(slateEdge, 0xa0a5b2, x - 2.8, height - 4.8, z - 1.08, 7.7, 2.2, 4.7);
    spruce(x - 1, height - 5.9, z, 3 + i * 0.47 % 2.6, i % 4 ? 0xd1e0ce : 0xbdc6c2);
    const otherBank = 22 + i % 5 * 1.52;
    block(slate, 0x8895a8, otherBank, height / 2 - 5.95, z - 6.2, 5.9, height, 6.7);
    spruce(otherBank - 0.82, height - 5.95, z - 5.6, 3.4 + i % 3 * 0.81, 0x90a9a6);
  }

  // Lit slit windows and crenellations mark the stronghold beyond the return portal.
  const towers = [[-10.9, -34.8, 10.3, 4.8], [-5.5, -39.1, 13.5, 4.5], [0.9, -42.4, 10.6, 4.55],
    [7.5, -38.4, 12.6, 5.15], [13, -36.7, 8.3, 4.2]];
  block(slate, 0x8e91ab, 2.4, -3.45, -42.75, 29, 7.1, 19.6);
  for (let i = 0; i < 9; i++) {
    const x = -11.4 + i * 3.4;
    const z = -33.2 + i % 3 * 1.15;
    const height = 3.3 + i * 7 % 8 * 0.56;
    block(slate, 0x9aa0b2, x, height / 2 - 6.7, z, 4.8, height, 6.55);
    block(slateEdge, 0x9fa0b5, x - 0.4, height - 6.3, z - 1.48, 4.21, 1.02, 4.05);
  }
  for (let i = 0; i < 7; i++) {
    const x = -41 + i * 13.1;
    const height = 11 + i * 7 % 13;
    block(slate, 0x7e879c, x, height / 2 - 6.5, -60.3 - i % 3 * 3.4, 13.8, height, 15);
    block(slateEdge, 0xa7a6b2, x + 0.82, height - 4.7, -63.1 - i % 3 * 3.4, 8.1, 3.6, 9.1);
  }
  block(dark, 0xae9dbd, 0.45, 3.15, -40.3, 23.5, 6.3, 2.4);
  for (const [x, z, height, width] of towers) {
    block(dark, 0xb0a6ba, x, height / 2, z, width, height, width);
    block(flagstone, 0xa8a1bc, x, height - 0.75, z, width + 0.6, 0.47, width + 0.63);
    for (const side of [-1, 1]) for (const rail of [-1, 0, 1]) {
      block(dark, 0xbba8c3, x + rail * (width / 2 - 0.24), height + 0.39,
        z + side * (width / 2 - 0.21), 0.86, 0.78, 0.74);
    }
    block(violet, 0xbd9ddb, x, height - 3.1, z + width / 2 + 0.025, 0.24, 1.23, 0.06);
    block(violet, 0x8d80c3, x, height - 5.3, z + width / 2 + 0.025, 0.19, 0.89, 0.06);
  }

  for (const side of [-1, 1]) {
    block(dark, 0xc7b3bb, side * 2.1, 2.37, -13.88, 1.18, 4.74, 1.08);
    block(flagstone, 0xd3babf, side * 2.09, 0.32, -13.73, 1.54, 0.64, 1.26);
    block(flagstone, 0xd3babf, side * 2.19, 4.46, -13.85, 1.22, 0.4, 1.16);
    block(brass, 0xe8c6ac, side * 2.1, 2.99, -13.21, 0.59, 0.62, 0.15);
    block(amber, 0xffffff, side * 2.1, 2.99, -13.11, 0.32, 0.36, 0.074);
  }
  block(flagstone, 0xdbc0bd, 0, 4.71, -13.88, 5.13, 0.67, 1.11);
  block(violet, 0x8e6bdc, 0, 2.13, -13.97, 3.05, 4.22, 0.09);
  for (const side of [-1, 1]) {
    block(violet, 0xdfbeff, side * 1.49, 2.13, -13.90, 0.059, 4.13, 0.029);
    block(violet, 0xcb94ff, 0, 2.13 + side * 2.07, -13.90, 2.94, 0.057, 0.029);
  }
  for (let i = 0; i < 13; i++) {
    block(violet, i % 3 ? 0x8466bd : 0xd4abff, ((i * 13 % 23) - 11) * 0.105,
      0.43 + i * 0.27, -13.90, 0.16 + i % 4 * 0.18, 0.075, 0.021);
  }

  const stamp = new THREE.Object3D();
  const tint = new THREE.Color();
  for (const [material, blocks] of batches) {
    const mesh = new THREE.InstancedMesh(cube, material, blocks.length);
    mesh.castShadow = material !== water && material !== ripple && material !== amber && material !== violet;
    mesh.receiveShadow = material !== ripple && material !== amber && material !== violet;
    for (const [index, [color, x, y, z, w, h, d]] of blocks.entries()) {
      stamp.position.set(x, y, z);
      stamp.scale.set(w, h, d);
      stamp.updateMatrix();
      mesh.setMatrixAt(index, stamp.matrix);
      mesh.setColorAt(index, tint.setHex(color));
    }
    group.add(mesh);
  }
  for (const [color, x, y, z, intensity] of [[0xffba7d, 2.26, 1.55, 5.05, 18],
    [0xffac75, 5.67, 1.66, -4.43, 21], [0xaf87f7, 0, 2.15, -13.45, 29]]) {
    const lamp = new THREE.PointLight(color, intensity, 8, 2);
    lamp.position.set(x, y, z);
    group.add(lamp);
  }

  return { group, sky, canMove, instruction };
}
