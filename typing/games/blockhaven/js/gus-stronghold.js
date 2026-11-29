import * as THREE from "../lib/three.module.min.js";
import { gusSurface } from "./gus-village.js?v=3";
import { createGusCliffRoad } from "./gus-cliff-road.js?v=chapters-1-3-r1";
import { createGusFoundry } from "./gus-foundry.js?v=chapters-1-3-r2";

const GATE_Z = -9.4;
const CHAMBER_Z = 5.8;
const BRIDGE_HALF_WIDTH = 3.25;
const strongholdStages = new Set(["return", "stronghold-defense", "stronghold-clear", "stronghold-open"]);

export function createGusStronghold({ scene, box, cube, face, makeVillager, foundryValve }) {
  const root = new THREE.Group();
  root.name = "Gus return route";
  root.visible = false;
  scene.add(root);
  const keep = new THREE.Group();
  keep.name = "Gus stronghold approach";
  root.add(keep);
  const cliff = createGusCliffRoad(root, cube);
  cliff.group.visible = false;
  const foundry = createGusFoundry(root, box, cube, foundryValve);
  const sky = new THREE.Color(0x48313f);
  const stoneMap = gusSurface("stone");
  const woodMap = gusSurface("wood");
  const surface = (color, map = null) => new THREE.MeshStandardMaterial({ color, map, roughness: 0.86 });
  const dark = surface(0x483a48, stoneMap);
  const masonry = surface(0x71616a, stoneMap);
  const brass = surface(0x967051);
  const iron = surface(0x4b4653);
  const wood = surface(0x694943, woodMap);
  const fire = new THREE.MeshBasicMaterial({ color: 0xffb15f });
  const portalGlow = new THREE.MeshBasicMaterial({ color: 0xaa67dc });
  const ember = new THREE.MeshStandardMaterial({ color: 0xa54a33, emissive: 0xc84923, emissiveIntensity: 0.72 });
  const batches = new Map();

  function block(paint, color, x, y, z, width, height, depth) {
    if (!batches.has(paint)) batches.set(paint, []);
    batches.get(paint).push({ color, x, y, z, width, height, depth });
  }

  function lantern(x, y, z) {
    block(dark, 0xffffff, x, y - 0.27, z, 0.53, 0.12, 0.53);
    block(dark, 0xffffff, x, y + 0.27, z, 0.53, 0.12, 0.53);
    block(fire, 0xffffff, x, y, z, 0.30, 0.41, 0.30);
    for (const side of [-1, 1]) for (const end of [-1, 1]) {
      block(iron, 0xffffff, x + side * 0.188, y, z + end * 0.188, 0.05, 0.46, 0.05);
    }
  }

  block(ember, 0xffffff, 0, -2.31, 7.2, 37, 0.17, 34);
  for (let i = 0; i < 58; i++) {
    const side = i % 2 ? -1 : 1;
    block(fire, i % 4 ? 0xb4683e : 0xffffff, side * (4.1 + (i * 19 % 92) * 0.148), -2.22,
      15.8 - (i * 29 % 112) * 0.21, 0.52 + (i % 5) * 0.28, 0.024, 0.08 + (i % 3) * 0.04);
  }
  block(dark, 0xb7aeb7, 0, -0.39, 11.4, 7.5, 0.7, 12.5);
  block(dark, 0xc6b3bb, 0, -0.43, -4.4, 14.5, 0.81, 20);
  for (let row = 0; row < 29; row++) {
    const z = 16 - row * 1.04;
    const columns = z < CHAMBER_Z ? 13 : 7;
    for (let col = 0; col < columns; col++) {
      const x = col - (columns - 1) / 2;
      const color = Math.abs(x) === 2 ? 0xa89278 : (row + col * 3) % 7 === 0 ? 0xc4adb0 : 0xaaa1af;
      block(masonry, color, x, -0.068, z, 0.989, 0.131, 1.025);
    }
  }

  for (const side of [-1, 1]) {
    for (let i = 0; i < 6; i++) {
      const z = 14.45 - i * 1.68;
      block(dark, 0xb2a2ad, side * 3.51, 0.42, z, 0.43, 0.84, 1.66);
      block(masonry, 0xbca8b4, side * 3.51, 0.89, z - 0.44, 0.62, 0.23, 0.72);
      if (i % 2 === 0) lantern(side * 3.48, 1.36, z - 0.44);
    }
    for (const z of [6.7, 10.2, 14.3]) {
      block(dark, 0x94808d, side * 3.21, -1.28, z, 1.12, 1.9, 1.33);
      block(dark, 0xc3a9b4, side * 3.37, -0.67, z, 1.38, 0.34, 1.56);
    }
    for (let i = 0; i < 7; i++) {
      const x = side * (8.6 + (i % 3) * 2.3);
      const z = 19.2 - i * 4.6;
      const height = 2.05 + (i * 7 % 5) * 0.83;
      block(dark, 0xa48791, x, height / 2 - 2.15, z, 4.6, height, 4.9);
      block(dark, 0xd0adaf, x + side * 1.02, height - 1.74, z - 0.70, 3.22, 0.84, 3.55);
    }
    block(dark, 0xe6c6c1, side * 6.28, 3.65, 4.98, 4.22, 7.3, 1.4);
    block(masonry, 0xdbbab5, side * 4.25, 2.88, 5.65, 0.82, 5.77, 1.11);
    block(dark, 0xe3bfb6, side * 4.25, 5.90, 5.56, 1.35, 0.40, 1.35);
    lantern(side * 4.25, 3.93, 6.37);
    block(dark, 0xc0a8b3, side * 6.98, 2.95, -4.25, 0.68, 5.9, 19.6);
    for (const z of [1.75, -3.25, -8.05, -12.4]) {
      block(masonry, 0xcab0ae, side * 6.1, 2.75, z, 0.86, 5.5, 0.8);
      block(dark, 0xe4beb7, side * 6.13, 0.31, z, 1.38, 0.62, 1.24);
      block(masonry, 0xd1b0ad, side * 5.33, 5.68, z, 2.35, 0.48, 1.03);
      lantern(side * 5.92, 2.9, z + 0.61);
    }
    for (const z of [-2, -4.4]) {
      block(wood, 0xd6b4a0, side * 5.54, 0.4, z, 0.96, 0.80, 1.04);
      block(iron, 0xdab3a5, side * 5.54, 0.67, z - 0.02, 1.01, 0.095, 1.07);
    }
    block(dark, 0xc7a2ad, side * 4.92, 2.65, GATE_Z, 4.17, 5.3, 1.2);
    block(masonry, 0xd7b5b1, side * 2.78, 2.61, GATE_Z + 0.21, 0.65, 5.22, 0.68);
    lantern(side * 3.12, 3.36, GATE_Z + 0.76);
  }
  for (let i = 0; i < 4; i++) {
    block(masonry, 0xc7a6a6, 0, 4.66 + i * 0.44, 5.35, 8.38 + i * 1.9, 0.43, 1.42);
  }
  block(dark, 0xb39caa, 0, 6.45, -3.34, 14.5, 0.63, 18.9);
  block(dark, 0xb990a1, 0, 3.1, -14.6, 14.7, 6.2, 0.65);
  block(masonry, 0xc1a0a1, 0, 4.92, GATE_Z, 6, 0.78, 1.38);
  block(iron, 0xd5b6af, 0, 5.52, GATE_Z + 0.51, 1.09, 0.5, 0.2);
  block(fire, 0xc69470, 0, 5.51, GATE_Z + 0.64, 0.20, 0.23, 0.05);
  block(portalGlow, 0xffffff, 0, 2.5, 16.54, 2.83, 4.61, 0.08);
  for (const side of [-1, 1]) block(masonry, 0xc8b1bd, side * 1.76, 2.51, 16.6, 0.68, 5.02, 0.88);
  block(dark, 0xd8c1cd, 0, 4.99, 16.6, 4.25, 0.55, 0.96);

  const part = new THREE.Object3D();
  const tint = new THREE.Color();
  for (const [paint, blocks] of batches) {
    const mesh = new THREE.InstancedMesh(cube, paint, blocks.length);
    mesh.castShadow = paint !== fire && paint !== portalGlow && paint !== ember;
    mesh.receiveShadow = paint !== fire && paint !== portalGlow;
    for (const [i, brick] of blocks.entries()) {
      part.position.set(brick.x, brick.y, brick.z);
      part.scale.set(brick.width, brick.height, brick.depth);
      part.updateMatrix();
      mesh.setMatrixAt(i, part.matrix);
      mesh.setColorAt(i, tint.setHex(brick.color));
    }
    keep.add(mesh);
  }

  for (const [color, intensity, x, y, z, distance] of [
    [0xc482ff, 18, 0, 2.4, 15.35, 10], [0xffa45c, 42, 0, 4.1, 5.65, 15],
    [0xf9a368, 32, -3.82, 2.88, 0.9, 10], [0xff9b5d, 37, 2.8, 3.24, -7.9, 12],
    [0xf4a076, 20, 0, 2.4, -12.25, 9]
  ]) {
    const light = new THREE.PointLight(color, intensity, distance, 2);
    light.position.set(x, y, z);
    keep.add(light);
  }

  const gate = new THREE.Group();
  gate.name = "Braced stronghold gate";
  gate.position.z = GATE_Z;
  keep.add(gate);
  const bars = [];
  for (let i = -4; i <= 4; i++) {
    const bar = box(gate, iron, i * 0.54, 2.16, 0, 0.43, 4.32, 0.40);
    bars.push(bar);
  }
  for (const y of [0.72, 2.21, 3.64]) {
    box(gate, wood, 0, y, 0.22, 4.87, 0.33, 0.19);
    for (let i = -3; i <= 3; i++) box(gate, brass, i * 0.69, y, 0.33, 0.15, 0.15, 0.08);
  }
  const clasp = box(gate, brass, 0, 2.28, 0.40, 0.57, 0.53, 0.19);
  box(gate, fire, 0, 2.29, 0.505, 0.12, 0.17, 0.025).castShadow = false;
  const rubble = new THREE.Group();
  rubble.name = "Shattered stronghold gate";
  keep.add(rubble);
  const fragments = bars.map((_, i) => box(rubble, i % 3 ? iron : brass, 0, 0, 0, 0.34, 0.38 + i % 3 * 0.19, 0.43));

  const allies = [-1, 1].map(side => {
    const rig = makeVillager({ role: "smith", id: `gus-cavern-smith-${side}`, district: "artisan" });
    rig.root.name = side < 0 ? "Cavern smith escort" : "Cavern smith lantern bearer";
    keep.add(rig.root);
    const equipment = side < 0 ? brass : fire;
    box(rig.root, equipment, side * 0.41, 1.16, -0.52, 0.25, 0.35, 0.24).castShadow = false;
    return { ...rig, side };
  });

  let stage, age, breakTime;

  function mark(next, reducedMotion) {
    stage = next;
    if (foundry.group.visible) {
      if (stage === "foundry-safe") foundry.shutOff(reducedMotion);
      return;
    }
    gate.visible = stage !== "stronghold-open" && breakTime === null;
    rubble.visible = !gate.visible;
  }

  function canMove(x, z) {
    if (cliff.group.visible) return cliff.canMove(x, z);
    if (foundry.group.visible) return foundry.canMove(x, z);
    if (z > CHAMBER_Z) return Math.abs(x) <= BRIDGE_HALF_WIDTH;
    if (z > 4.2) return Math.abs(x) <= 3.72;
    if (z < GATE_Z + 0.6) return stage === "stronghold-open" && Math.abs(x) <= 2.16;
    return Math.abs(x) <= 5.18;
  }

  function poseDebris(progress) {
    for (const [i, fragment] of fragments.entries()) {
      const side = i % 2 === 0 ? -1 : 1;
      const spread = 2.38 + (i % 5) * 0.21;
      fragment.position.set(side * (0.12 + spread * progress),
        0.19 + (1 - progress) * (0.5 + i % 4 * 0.62) + Math.sin(progress * Math.PI) * 0.5,
        GATE_Z - 0.2 + progress * (0.1 + i % 3 * 0.57));
      fragment.rotation.set(0.3 + i * 0.09, i * 1.1, progress * side * 1.4);
    }
  }

  function reset(next) {
    cliff.group.visible = next === "cliff-road";
    keep.visible = strongholdStages.has(next);
    foundry.reset(next);
    root.visible = cliff.group.visible || keep.visible || foundry.group.visible;
    age = 0;
    breakTime = null;
    clasp.visible = true;
    mark(next);
    poseDebris(1);
    for (const ally of allies) {
      if (cliff.group.visible) {
        cliff.group.add(ally.root);
        const leading = ally.side > 0;
        ally.root.position.set(leading ? 6.13 : -1.74, 0, leading ? -1.35 : 8.35);
        ally.root.rotation.y = Math.PI;
        continue;
      }
      keep.add(ally.root);
      ally.root.position.set(ally.side * (next === "return" ? 1.64 : 4.62), 0, next === "return" ? 10.55 : 2.65);
      ally.root.rotation.y = 0;
    }
  }

  function update(dt, player, reducedMotion) {
    if (foundry.group.visible) return foundry.update(dt, player, reducedMotion);
    age += dt;
    if (breakTime !== null && breakTime < 1) {
      breakTime = reducedMotion ? 1 : Math.min(1, breakTime + dt / 0.54);
      poseDebris(breakTime);
    }
    for (const ally of allies) {
      const position = ally.root.position;
      if (cliff.group.visible) {
        const distanceSq = position.distanceToSquared(player);
        if (distanceSq < 30) face(ally.root, player.x - position.x, player.z - position.z, dt);
        ally.pose(dt, { age, speed: 0, activity: distanceSq < 8 ? "trade" : "idle", reducedMotion, distanceSq });
        continue;
      }
      const x = ally.side * (stage === "return" ? 1.64 : 4.62);
      const z = stage === "return" ? THREE.MathUtils.clamp(player.z + 1.65, 3.9, 11) : 2.65;
      const blend = 1 - Math.exp(-dt * 3.4);
      const dx = x - position.x, dz = z - position.z;
      const distance = Math.hypot(dx, dz);
      position.x += dx * blend;
      position.z += dz * blend;
      if (distance > 0.05) face(ally.root, dx, dz, dt);
      else face(ally.root, player.x - position.x, player.z - position.z, dt);
      ally.pose(dt, { age, speed: Math.min(4, distance * 3.4), activity: "idle", reducedMotion,
        distanceSq: position.distanceToSquared(player) });
    }
    return 0;
  }

  const gateInRange = (player, range) => Math.hypot(player.x, player.z - GATE_Z) <= range;
  return {
    root, reset, mark, canMove, update, gateInRange,
    onGrate(z) { return foundry.group.visible && foundry.onGrate(z); },
    get sky() { return cliff.group.visible ? cliff.sky : foundry.group.visible ? foundry.sky : sky; },
    instruction(player) {
      if (cliff.group.visible) return cliff.instruction(player);
      return foundry.group.visible ? foundry.instruction(player) : null;
    },
    smash(player, range, reducedMotion) {
      if (stage !== "stronghold-clear" || breakTime !== null || !gateInRange(player, range)) return false;
      breakTime = reducedMotion ? 1 : 0;
      clasp.visible = false;
      mark(stage);
      poseDebris(breakTime);
      return true;
    },
    fitCamera(camera, target) {
      if (foundry.group.visible) {
        foundry.fitCamera(camera);
        return;
      }
      const position = camera.position;
      if (cliff.group.visible) {
        position.x = Math.max(-4.9, position.x);
        position.z = Math.max(-13, position.z);
        target.y += 0.57;
        return;
      }
      position.x = THREE.MathUtils.clamp(position.x, position.z > 4.9 ? -3.15 : -5.75, position.z > 4.9 ? 3.15 : 5.75);
      position.y = Math.min(5.86, position.y);
      position.z = THREE.MathUtils.clamp(position.z, stage === "stronghold-open" ? -13.6 : GATE_Z + 0.75, 15.92);
    }
  };
}
