import * as THREE from "../lib/three.module.min.js";
import { gusSurface } from "./gus-village.js?v=3";

const GATE_Z = -10.75;
const HALL_HALF_WIDTH = 4.68;
const VENTS = [
  { name: "first", z: 5.3, halfDepth: 1.12, period: 4.55, warn: 2.22, fire: 3.20, offset: 0.36 },
  { name: "second", z: -2.35, halfDepth: 1.28, period: 4.95, warn: 2.02, fire: 3.10, offset: 2.36 }
];
const COOL = 0x548187;
const CHARGING = 0xffb466;
const HOT = 0xff7959;
const STOPPED = 0x78d5af;

export function createGusFoundry(parent, box, cube, valvePosition) {
  const group = new THREE.Group();
  group.name = "Stronghold foundry";
  group.visible = false;
  parent.add(group);
  const sky = new THREE.Color(0x463741);
  const stone = gusSurface("stone");
  const cast = gusSurface("plaster");
  const paint = (color, map = null) => new THREE.MeshStandardMaterial({ color, map, roughness: 0.86 });
  const blackstone = paint(0x625865, stone);
  const slate = paint(0x8d848b, cast);
  const steel = paint(0x504c56);
  const brass = paint(0xa37a58);
  const copper = paint(0x9c6658, cast);
  const lamp = new THREE.MeshBasicMaterial({ color: 0xffba74 });
  const batches = new Map();

  function block(material, tint, x, y, z, w, h, d) {
    if (!batches.has(material)) batches.set(material, []);
    batches.get(material).push([tint, x, y, z, w, h, d]);
  }

  block(blackstone, 0x746e76, 0, -0.47, 0.5, 11.3, 0.91, 31.4);
  for (let row = 0; row < 29; row++) {
    const z = 14.31 - row * 1.04;
    if (VENTS.some(vent => Math.abs(z - vent.z) < vent.halfDepth + 0.52)) continue;
    for (let col = -4; col <= 4; col++) {
      const color = Math.abs(col) === 4 ? 0x94899a : (row + col * 7) % 8 === 0 ? 0xc6b2ad : 0xaaa8b4;
      block(slate, color, col * 1.1, -0.073, z, 1.085, 0.145, 1.027);
    }
  }
  for (const side of [-1, 1]) {
    block(blackstone, 0xa09aa2, side * 5.64, 2.85, 0.1, 0.61, 5.7, 31.2);
    block(slate, 0x8a7c8a, side * 5.26, 0.26, 0, 0.48, 0.52, 31);
    block(copper, 0xb58c82, side * 4.91, 2.3, 1.77, 0.35, 0.38, 22.8);
    block(steel, 0xcabad0, side * 4.96, 3.07, 2.9, 0.28, 0.30, 18.6);
    for (const z of [11.7, 7.6, 2.55, -0.24, -5.21, -9.26, -13.7]) {
      block(blackstone, 0xbeb0b8, side * 5.23, 2.73, z, 0.63, 5.47, 0.84);
      block(slate, 0xbfaab3, side * 5.12, 4.92, z, 0.92, 0.48, 1.16);
      block(brass, 0xf0c9a2, side * 4.9, 2.3, z, 0.49, 0.49, 0.16);
      block(steel, 0xc8bac5, side * 5.04, 3.62, z, 0.45, 0.56, 0.51);
      block(lamp, 0xffdbb2, side * 4.78, 3.6, z, 0.23, 0.27, 0.31);
    }
    for (const z of [5.3, -2.35]) {
      block(copper, 0xd8a090, side * 4.98, 1.20, z, 0.44, 2.39, 0.48);
      block(brass, 0xcbae98, side * 4.95, 0.28, z, 0.6, 0.48, 0.68);
    }
    block(blackstone, 0x9c8799, side * 3.86, 2.63, GATE_Z, 2.72, 5.26, 1.06);
    block(slate, 0xc5acac, side * 2.38, 2.59, GATE_Z + 0.25, 0.52, 5.18, 0.64);
    block(lamp, 0xffe3b6, side * 2.41, 3.24, GATE_Z + 0.68, 0.27, 0.38, 0.081);
  }
  for (const z of [10.85, 4.1, -1.45, -7.85, GATE_Z]) {
    block(blackstone, 0xbb99aa, 0, 5.34, z, 11.1, 0.67, 1.02);
    block(steel, 0xb69daa, 0, 5.02, z + 0.22, 10.6, 0.16, 0.36);
  }
  block(blackstone, 0x82717c, 0, 2.85, 15.95, 11.54, 5.7, 0.6);
  block(blackstone, 0x8c7c89, 0, -0.47, -17.65, 5.15, 0.91, 5.35);
  block(blackstone, 0x554757, 0, 2.55, -20.48, 5.4, 5.1, 0.58);
  for (const side of [-1, 1]) {
    block(blackstone, 0x8f7d89, side * 2.64, 2.35, -17.6, 0.53, 4.7, 5.7);
    block(slate, 0xab949b, side * 2.3, 2.31, -15.1, 0.46, 4.61, 0.83);
    block(steel, 0xc3aaa2, side * 2.26, 2.72, -17.5, 0.3, 0.59, 0.41);
    block(lamp, 0xeaba9f, side * 2.05, 2.71, -17.5, 0.19, 0.29, 0.27);
  }
  block(steel, 0xb59298, 0, 4.35, -15.1, 5.03, 0.47, 0.84);

  // The press and valve housing leave a clear lane down the middle.
  const [valveX, valveZ] = valvePosition;
  block(blackstone, 0xbab0b4, valveX, 0.25, valveZ, 1.95, 0.5, 1.28);
  block(steel, 0xe0bec0, valveX, 0.88, valveZ - 0.28, 1.04, 1.72, 0.55);
  block(brass, 0xd5ad93, valveX, 1.81, valveZ - 0.28, 1.13, 0.18, 0.67);
  block(copper, 0xd39b83, -3.97, 1.39, valveZ - 0.38, 1.64, 0.31, 0.31);
  const pressZ = valveZ - 0.3;
  block(blackstone, 0xd4bdc4, 3.67, 0.31, pressZ, 1.87, 0.62, 2.1);
  block(steel, 0xd3bbbf, 3.67, 2.72, pressZ, 1.83, 0.64, 2.09);
  block(copper, 0xd1a08e, 3.67, 2.41, pressZ, 1.78, 0.14, 2.04);
  block(brass, 0xf0cdac, 3.68, 1.78, pressZ, 0.49, 1.22, 0.54);
  block(steel, 0xdabfc2, 3.68, 1.15, pressZ, 1.27, 0.24, 1.42);
  block(brass, 0xc7a694, 3.68, 0.68, pressZ, 1.18, 0.14, 1.33);
  for (const side of [-1, 1]) {
    const z = pressZ + side * 0.85;
    block(steel, 0xa49ba5, 3.05, 1.44, z, 0.35, 2.14, 0.33);
    block(steel, 0xa49ba5, 4.36, 1.44, z, 0.35, 2.14, 0.33);
    block(brass, 0xdcc0a3, 3.67, 2.67, z + side * 0.209, 1.85, 0.24, 0.15);
  }

  const stamp = new THREE.Object3D();
  const tint = new THREE.Color();
  for (const [material, blocks] of batches) {
    const mesh = new THREE.InstancedMesh(cube, material, blocks.length);
    mesh.castShadow = material !== lamp;
    mesh.receiveShadow = material !== lamp;
    for (const [i, [color, x, y, z, w, h, d]] of blocks.entries()) {
      stamp.position.set(x, y, z);
      stamp.scale.set(w, h, d);
      stamp.updateMatrix();
      mesh.setMatrixAt(i, stamp.matrix);
      mesh.setColorAt(i, tint.setHex(color));
    }
    group.add(mesh);
  }
  for (const [color, intensity, x, z] of [[0xffab75, 30, -2.66, 8.7], [0xf9a66b, 28, 2.86, 1.32],
    [0xffb786, 39, -1.77, -7.4], [0xcf9cff, 22, 0.52, -13.6]]) {
    const light = new THREE.PointLight(color, intensity, 10, 2);
    light.position.set(x, 3.72, z);
    group.add(light);
  }

  const plumePaint = new THREE.MeshBasicMaterial();
  const plumeTiers = [
    { y: 0.26, width: 0.46, height: 0.52, color: 0xff6b35 },
    { y: 0.61, width: 0.33, height: 0.63, color: 0xff9850 },
    { y: 1.15, width: 0.18, height: 0.55, color: 0xffcf83 },
    { y: 1.58, width: 0.11, height: 0.18, color: 0xffac63 }
  ];
  const ventNodes = VENTS.map(vent => {
    const panel = new THREE.Group();
    panel.name = `Foundry ${vent.name} grate`;
    panel.position.z = vent.z;
    group.add(panel);
    const glow = new THREE.MeshBasicMaterial({ color: COOL });
    const bed = box(panel, glow, 0, -0.049, 0, 9.78, 0.082, vent.halfDepth * 2);
    bed.castShadow = false;
    for (let i = -5; i <= 5; i++) {
      box(panel, steel, i * 0.889, -0.014, 0, 0.73, 0.058, vent.halfDepth * 2);
    }
    for (const rim of [-1, 1]) {
      box(panel, glow, 0, 0.014, rim * vent.halfDepth, 9.78, 0.039, 0.064).castShadow = false;
      box(panel, brass, rim * 4.79, 0.16, 0, 0.25, 0.31, vent.halfDepth * 2 + 0.16);
    }
    const jets = new THREE.InstancedMesh(cube, plumePaint, 10 * plumeTiers.length);
    jets.name = `Foundry ${vent.name} pressure jets`;
    panel.add(jets);
    for (let i = 0; i < 10; i++) {
      const x = (i - 4.5) * 0.95;
      const z = (i % 3 - 1) * 0.36;
      const height = 0.83 + (i * 3 % 7) * 0.057;
      for (const [layer, tier] of plumeTiers.entries()) {
        stamp.position.set(x + (i % 2 ? -1 : 1) * layer * 0.042, tier.y * height, z);
        stamp.scale.set(tier.width, tier.height * height, tier.width * 0.84);
        stamp.updateMatrix();
        const index = i * plumeTiers.length + layer;
        jets.setMatrixAt(index, stamp.matrix);
        jets.setColorAt(index, tint.setHex(tier.color));
      }
    }
    return { ...vent, glow, jets, phase: "cool", hit: false };
  });

  const wheel = new THREE.Group();
  wheel.name = "Foundry shutoff wheel";
  wheel.position.set(valveX, 1.47, valveZ + 0.08);
  group.add(wheel);
  const valveGlow = new THREE.MeshBasicMaterial({ color: CHARGING });
  box(wheel, valveGlow, 0, 0, 0, 0.31, 0.31, 0.26);
  for (const side of [-1, 1]) {
    box(wheel, brass, side * 0.33, 0, 0, 0.11, 0.78, 0.19);
    box(wheel, brass, 0, side * 0.33, 0, 0.56, 0.11, 0.19);
  }

  const gate = new THREE.Group();
  gate.name = "Foundry lift gate";
  gate.position.z = GATE_Z;
  group.add(gate);
  for (let i = -4; i <= 4; i++) box(gate, steel, i * 0.46, 2.04, 0, 0.31, 4.08, 0.32);
  for (const y of [0.46, 2.37, 3.84]) box(gate, brass, 0, y, 0.22, 4.1, 0.20, 0.15);

  let open, age, lift;

  function setLift(progress) {
    lift = progress;
    gate.position.y = 4.83 * THREE.MathUtils.smoothstep(lift, 0, 1);
    gate.visible = lift < 1;
    wheel.rotation.z = 0.75 * lift;
  }

  function setVent(vent, phase) {
    vent.phase = phase;
    vent.glow.color.setHex(phase === "hot" ? HOT : phase === "warn" ? CHARGING : open ? STOPPED : COOL);
    vent.jets.visible = phase === "hot";
    if (phase !== "hot") vent.hit = false;
  }

  function reset(stage) {
    group.visible = stage === "foundry" || stage === "foundry-safe";
    if (!group.visible) return;
    open = stage === "foundry-safe";
    age = 0;
    setLift(open ? 1 : 0);
    valveGlow.color.setHex(open ? STOPPED : CHARGING);
    for (const vent of ventNodes) setVent(vent, open ? "cool" : vent.offset >= vent.warn ? "warn" : "cool");
  }

  function shutOff(reducedMotion) {
    if (open) return;
    open = true;
    valveGlow.color.setHex(STOPPED);
    for (const vent of ventNodes) setVent(vent, "cool");
    if (reducedMotion) setLift(1);
  }

  function update(dt, player, reducedMotion) {
    if (open) {
      if (lift < 1) setLift(reducedMotion ? 1 : Math.min(1, lift + dt / 0.83));
      return 0;
    }
    age += dt;
    let damage = 0;
    for (const vent of ventNodes) {
      const clock = (age + vent.offset) % vent.period;
      const phase = clock >= vent.fire ? "hot" : clock >= vent.warn ? "warn" : "cool";
      if (phase !== vent.phase) setVent(vent, phase);
      if (phase !== "hot") continue;
      if (!reducedMotion) vent.jets.scale.y = 0.79 + 0.19 * Math.sin(clock * 11.5) ** 2;
      else vent.jets.scale.y = 0.95;
      if (!vent.hit && Math.abs(player.z - vent.z) <= vent.halfDepth) {
        vent.hit = true;
        damage += 22;
      }
    }
    return damage;
  }

  function instruction(player) {
    if (open) return lift < 1 ? "The lift gate is rising" : null;
    const vent = ventNodes.find(vent => player.z > vent.z - vent.halfDepth - 0.40);
    if (!vent) return null;
    if (player.z - vent.z > vent.halfDepth + 1.45) return `Approach the ${vent.name} grate`;
    if (vent.phase === "cool") return `Cross the ${vent.name} grate`;
    return vent.phase === "warn" ? `The ${vent.name} grate is heating · Wait on the stone`
      : `Jets over the ${vent.name} grate · Wait for them to stop`;
  }

  return {
    group, sky, reset, shutOff, update, instruction,
    onGrate(z) { return VENTS.some(vent => Math.abs(z - vent.z) <= vent.halfDepth); },
    canMove(x, z) {
      if (Math.abs(x - valveX) <= 1.10 && Math.abs(z - valveZ) <= 0.72) return false;
      if (x >= 2.68 && Math.abs(z - valveZ + 0.3) <= 1.17) return false;
      return Math.abs(x) <= HALL_HALF_WIDTH &&
        (z >= GATE_Z + 0.54 || (lift === 1 && Math.abs(x) <= 1.95));
    },
    fitCamera(camera) {
      const position = camera.position;
      position.x = THREE.MathUtils.clamp(position.x, -4.88, 4.88);
      position.y = Math.min(4.88, position.y);
      position.z = THREE.MathUtils.clamp(position.z, lift === 1 ? -14.58 : GATE_Z + 0.65, 15.34);
    }
  };
}
