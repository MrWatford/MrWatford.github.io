import * as T from '../lib/three.module.min.js';
import { batchStatic } from './kit.js';
import { ROOM_SIZE } from './sectors.js';

export function createReactorCore(kit, scene, glowMap) {
  const { box, group, mesh, ellipsoid, tube } = kit;
  const dark = kit.material(0x17192d, { metalness: 0.43, roughness: 0.57 });
  const floor = kit.material(0x292b46, { metalness: 0.48, roughness: 0.45 });
  const steel = kit.material(0x626588, { metalness: 0.45, roughness: 0.4 });
  const painted = kit.material(0x35436e, { metalness: 0.42, roughness: 0.52 });
  const ceramic = kit.material(0xa6acda, { metalness: 0.32, roughness: 0.45 });
  const casing = kit.material(0x523c81, { metalness: 0.42, roughness: 0.36 });
  const blue = kit.unlit(0x7ddcff);
  const violet = kit.unlit(0xaf8cff);
  const white = kit.unlit(0xeaf4ff);
  const amber = kit.unlit(0xf6b781);
  const glass = kit.unlit(0x7766ed, { opacity: 0.16, transparent: true, depthWrite: false, side: T.DoubleSide });
  const core = kit.material(0xb3a5ff, { emissive: 0x6449e8, emissiveIntensity: 1.7, roughness: 0.32, flatShading: true });
  const crystal = kit.own(new T.IcosahedronGeometry(0.88, 1));
  const hoop = kit.own(new T.TorusGeometry(1.39, 0.13, 8, 44));
  const trace = kit.own(new T.TorusGeometry(1.39, 0.024, 6, 44));
  const capacitorPane = kit.own(new T.CylinderGeometry(0.72, 0.72, 2.85, 26, 1, true));
  const consoleShell = kit.bevel(1.92, 0.72, 0.31, 0.067);
  const signShape = kit.own(new T.PlaneGeometry(5.72, 1.19));
  const signatureShape = kit.own(new T.PlaneGeometry(1.75, 0.57));
  const haloStyle = kit.own(new T.SpriteMaterial({
    map: glowMap, color: 0x6e44f8, opacity: 0.33, transparent: true, depthWrite: false, blending: T.AdditiveBlending,
  }));
  const signTexture = kit.texture(600, 126, context => {
    context.fillStyle = '#1d1b33';
    context.fillRect(0, 0, 600, 126);
    context.strokeStyle = '#9c91c2';
    context.lineWidth = 3;
    context.strokeRect(2, 2, 596, 122);
    context.fillStyle = '#c4afff';
    context.fillRect(17, 18, 81, 90);
    context.font = '900 50px system-ui';
    context.fillStyle = '#251e43';
    context.fillText('05', 24, 81);
    context.font = '900 40px system-ui';
    context.fillStyle = '#edf1ff';
    context.fillText('REACTOR CORE', 115, 66);
    context.font = '600 18px monospace';
    context.fillStyle = '#a2c8f7';
    context.fillText('NEXUS / MAGNETIC CONTAINMENT', 116, 96);
  });
  const sign = kit.unlit(0xffffff, { map: signTexture });
  const screenTexture = kit.texture(320, 104, context => {
    context.fillStyle = '#1b223f';
    context.fillRect(0, 0, 320, 104);
    context.font = '700 16px monospace';
    context.fillStyle = '#a5dfff';
    context.fillText('CONTAINMENT / FIELD ACTIVE', 15, 23);
    context.strokeStyle = '#577fb9';
    context.lineWidth = 2;
    for (let i = 0; i < 3; i++) context.strokeRect(15, 36 + i * 19, 275, 13);
    context.fillStyle = '#9973ff';
    context.fillRect(18, 39, 158, 7);
    context.fillStyle = '#78c8fd';
    context.fillRect(18, 58, 224, 7);
    context.fillStyle = '#beb7fa';
    context.fillRect(18, 77, 183, 7);
  });
  const screen = kit.unlit(0xffffff, { map: screenTexture });

  function makeCoil(parent, x, y, z, scale, axis, glazed) {
    const unit = group(parent, x, y, z);
    unit.rotation.y = axis;
    unit.scale.setScalar(scale);
    tube(unit, dark, 0, 0.25, 0, 1.10, 0.49);
    tube(unit, steel, 0, 0.53, 0, 0.92, 0.17);
    tube(unit, blue, 0, 0.63, 0, 0.83, 0.059);
    tube(unit, dark, 0, 3.53, 0, 0.92, 0.29);
    tube(unit, violet, 0, 3.32, 0, 0.82, 0.072);
    tube(unit, painted, 0, 3.76, 0, 0.48, 0.34);
    if (glazed) mesh(unit, capacitorPane, glass, 0, 2.05, 0);
    tube(unit, casing, 0, 2.04, 0, 0.43, 2.75);
    const fields = [];
    const frame = group(unit, 0, 2.04, 0);
    const indicators = group(unit);
    for (let i = 0; i < 7; i++) {
      const height = (i - 3) * 0.39;
      tube(frame, ceramic, 0, height, 0, 0.57, 0.12);
      fields.push(tube(indicators, i % 2 === 0 ? blue : violet, 0, height + 2.08, 0, 0.62, 0.044));
    }
    batchStatic(frame, kit);
    batchStatic(unit, kit);
    return { fields, x };
  }

  function makeGimbal(room, x, y, z, size, intricate) {
    const machine = group(room, x, y, z);
    machine.scale.setScalar(size);
    const glow = new T.Sprite(haloStyle);
    glow.position.z = -0.67;
    glow.scale.set(4.9, 4.9, 1);
    machine.add(glow);

    mesh(machine, hoop, dark, 0, 0, -0.35, 1.38, 1.38, 1.33);
    mesh(machine, trace, blue, 0, 0, -0.20, 1.38, 1.38, 1.33);
    const mount = group(machine);
    for (const side of [-1, 1]) {
      box(mount, painted, side * 1.86, 0, -0.38, 0.72, 0.58, 0.56);
      tube(mount, steel, side * 1.83, 0, -0.08, 0.38, 0.13).rotation.x = Math.PI / 2;
      tube(mount, violet, side * 1.83, 0, 0, 0.25, 0.039).rotation.x = Math.PI / 2;
    }

    const outer = group(machine);
    mesh(outer, hoop, steel, 0, 0, 0, 1.10, 1.10, 1.15);
    mesh(outer, trace, violet, 0, 0, 0.119, 1.10, 1.10, 1.15);
    for (let n = 0; n < 8; n++) {
      const angle = n * Math.PI / 4;
      const anchor = box(outer, n % 2 ? painted : ceramic, 1.56 * Math.cos(angle), 1.56 * Math.sin(angle), 0, 0.25, 0.37, 0.28);
      anchor.rotation.z = angle;
    }
    const inner = group(machine);
    mesh(inner, hoop, casing, 0, 0, 0.025, 0.89, 0.89, 0.82);
    mesh(inner, trace, white, 0, 0, 0.127, 0.91, 0.91, 0.83);
    if (intricate) mesh(inner, trace, blue, 0, 0, -0.12, 0.94, 0.94, 0.86);
    const heart = mesh(machine, crystal, core, 0, 0, 0.09, 0.77, 1.03, 0.71);
    ellipsoid(machine, white, 0, 0, -0.06, 0.49, 0.49, 0.49);
    batchStatic(mount, kit);
    batchStatic(outer, kit);
    return { outer, inner, heart, glow };
  }

  function consoleAt(room, x, y, z) {
    const station = group(room, x, y, z);
    box(station, dark, 0, 0.53, 0, 1.94, 1.06, 0.59);
    box(station, steel, 0, 1.05, 0, 2.04, 0.12, 0.79);
    mesh(station, consoleShell, dark, 0, 1.51, -0.11);
    mesh(station, signatureShape, screen, 0, 1.51, 0.07);
    box(station, amber, -0.69, 1.13, 0.24, 0.18, 0.062, 0.098);
    box(station, blue, -0.43, 1.13, 0.24, 0.18, 0.062, 0.098);
  }

  return function buildRoom(variant) {
    const room = group(scene);
    const coils = [];
    const containment = [];
    box(room, floor, 0, -0.45, -4.25, ROOM_SIZE + 0.02, 0.9, 16.7).receiveShadow = true;
    box(room, dark, 0, 4.20, -9.8, ROOM_SIZE + 0.01, 9.8, 0.45);
    box(room, dark, 0, 9.38, -5.15, ROOM_SIZE + 0.01, 0.61, 8.9);
    box(room, dark, 0, -0.22, 3.97, ROOM_SIZE, 0.26, 0.35);
    box(room, violet, 0, -0.025, 2.83, ROOM_SIZE - 0.15, 0.024, 0.037);
    box(room, ceramic, 0, 0.008, 2.33, ROOM_SIZE, 0.015, 0.047);
    box(room, painted, 0, 0.014, -2.94, ROOM_SIZE, 0.021, 0.058);
    box(room, steel, 0, 8.82, -6.91, ROOM_SIZE, 0.31, 1.61);
    box(room, dark, 0, 0.52, -9.34, ROOM_SIZE, 1.27, 0.48);
    for (const z of [-8.31, -4.83]) {
      tube(room, dark, 0, 8.57, z, 0.27, ROOM_SIZE).rotation.z = Math.PI / 2;
      box(room, z < -7 ? violet : blue, 0, 8.40, z, ROOM_SIZE - 0.24, 0.056, 0.12);
    }
    for (const x of [-5, 0, 5]) {
      box(room, painted, x, 4.57, -9.49, 4.76, 6.58, 0.27);
      box(room, dark, x, 4.37, -9.31, 4.44, 5.5, 0.1);
      box(room, casing, x, 7.03, -9.18, 4.12, 0.42, 0.14);
      box(room, violet, x, 7.01, -9.09, 3.44, 0.042, 0.056);
      box(room, steel, x - 2.38, 4.61, -8.99, 0.24, 8.54, 0.57);
      box(room, blue, x - 2.37, 4.24, -8.65, 0.049, 4.34, 0.041);
      for (let slat = 0; slat < 5; slat++) box(room, painted, x, 2.02 + slat * 0.60, -9.14, 4.17, 0.118, 0.26);
    }
    for (let i = 0; i < 15; i++) {
      const x = i - 7;
      box(room, i % 5 ? dark : steel, x, 0.008, -0.67, i % 5 ? 0.032 : 0.068, 0.017, 4.12);
      box(room, dark, x + 0.42, 0.013, 3.38, 0.62, 0.023, 0.37);
      box(room, painted, x + 0.42, 0.024, 3.55, 0.40, 0.028, 0.024);
    }
    box(room, dark, -6.93, 4.09, -3.65, 0.68, 8.18, 0.58);
    box(room, steel, -6.89, 4.22, -3.3, 0.41, 7.76, 0.15);
    box(room, violet, -6.88, 5.86, -3.21, 0.081, 2.64, 0.06);
    box(room, dark, -6.93, 0.27, -3.27, 1.32, 0.54, 1.24);
    box(room, ceramic, -6.93, 0.16, -2.646, 1.04, 0.12, 0.045);
    mesh(room, signShape, sign, variant === 3 ? 1.91 : -0.18, 7.60, -8.21);

    if (variant === 0) {
      containment.push(makeGimbal(room, 0.1, 3.88, -6.64, 1.43, true));
      coils.push(makeCoil(room, -4.63, 0, -6.17, 0.81, 0.28, true));
      coils.push(makeCoil(room, 4.53, 0, -6.69, 0.91, -0.17, true));
      consoleAt(room, 2.62, 0, -5.83);
    } else if (variant === 1) {
      for (const x of [-3.91, -0.04, 3.83]) coils.push(makeCoil(room, x, 0, -6.47, x > 0 ? 1.04 : 0.98, 0, true));
      box(room, dark, 0, 5.84, -7.16, 11.79, 0.42, 0.77);
      box(room, blue, 0, 5.76, -6.75, 10.82, 0.056, 0.034);
      consoleAt(room, 2.2, 0, -5.22);
    } else if (variant === 2) {
      containment.push(makeGimbal(room, 2.44, 4.04, -7.06, 1.30, true));
      const deck = group(room, -2.21, 0, -6.40);
      box(deck, dark, 0, 0.49, 0, 6.39, 0.98, 2.25);
      box(deck, steel, 0, 1.02, 0, 6.50, 0.18, 2.34);
      box(deck, violet, 0, 1.14, 1.14, 6.48, 0.041, 0.057);
      box(deck, steel, 0, 1.84, 1.13, 5.98, 0.065, 0.088);
      for (const x of [-2.91, -1.46, 0, 1.46, 2.91]) box(deck, ceramic, x, 1.45, 1.14, 0.06, 0.75, 0.072);
      consoleAt(deck, 0.28, 1.10, -0.31);
      batchStatic(deck, kit);
    } else if (variant === 3) {
      containment.push(makeGimbal(room, -3.45, 3.58, -6.47, 1.12, false));
      containment.push(makeGimbal(room, 3.49, 4.07, -7.20, 0.91, false));
      coils.push(makeCoil(room, 0.01, 0, -6.32, 0.92, -0.22, false));
    } else if (variant === 4) {
      containment.push(makeGimbal(room, 0, 4.07, -6.74, 1.75, true));
      for (const x of [-4.95, 4.95]) {
        box(room, dark, x, 2.76, -7.49, 1.12, 5.50, 0.90);
        box(room, violet, x, 3.24, -7.02, 0.21, 3.80, 0.065);
      }
    } else if (variant === 5) {
      for (const x of [-4.6, 0, 4.6]) {
        coils.push(makeCoil(room, x, x === 0 ? 1.3 : 0, -6.58, x === 0 ? 1.20 : 0.82, x * 0.08, false));
      }
      box(room, steel, 0, 0.62, -6.52, 3.47, 1.22, 1.79);
      consoleAt(room, -2.58, 0, -5.45);
      consoleAt(room, 2.63, 0, -5.45);
    } else if (variant === 6) {
      containment.push(makeGimbal(room, -4.12, 4.19, -7.02, 1.05, false));
      containment.push(makeGimbal(room, 0.16, 2.52, -6.33, 0.97, false));
      containment.push(makeGimbal(room, 4.29, 4.19, -7.02, 1.05, false));
      box(room, blue, 0, 6.1, -7.5, 11.14, 0.085, 0.12);
    } else {
      for (const x of [-4.23, 4.17]) coils.push(makeCoil(room, x, 0.15, -6.38, 1.13, x * 0.09, true));
      box(room, dark, 0, 5.18, -6.93, 8.98, 0.58, 1.26);
      box(room, violet, 0, 5.16, -6.27, 8.24, 0.112, 0.071);
      for (const x of [-1.31, 1.31]) consoleAt(room, x, 0, -6.32);
    }
    batchStatic(room, kit);
    return {
      root: room,
      animate(time, reducedMotion, low) {
        const phase = variant * 0.81 + (reducedMotion ? 0 : time);
        for (const [i, item] of containment.entries()) {
          const angle = phase + i * 1.22;
          item.outer.rotation.set(0.19 + angle * 0.27, 0.33 * Math.sin(angle * 0.57), angle * -0.46);
          item.inner.rotation.set(-0.42, angle * 0.62, 0.28 + angle * 0.29);
          item.heart.rotation.set(angle * 0.27, angle * 0.52, angle * 0.19);
          item.glow.visible = !low || i === 0;
        }
        for (const { fields, x } of coils) {
          const shift = Math.sin(phase * 1.65 + x);
          fields.forEach((light, i) => { light.scale.x = light.scale.z = 0.61 + 0.055 * Math.sin(i + shift); });
        }
      },
    };
  };
}
