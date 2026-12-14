import * as T from '../lib/three.module.min.js';
import { batchStatic } from './kit.js';
import { ROOM_SIZE } from './sectors.js';

export function createDefenseDivision(kit, scene, glowMap) {
  const { box, group, mesh, tube } = kit;
  const ink = kit.material(0x172235, { metalness: 0.39, roughness: 0.58 });
  const floor = kit.material(0x333f54, { metalness: 0.47, roughness: 0.50 });
  const armor = kit.material(0x40516c, { metalness: 0.56, roughness: 0.47 });
  const steel = kit.material(0x7d9aaf, { metalness: 0.54, roughness: 0.44 });
  const red = kit.material(0x8c3c52, { metalness: 0.45, roughness: 0.43 });
  const lamp = kit.unlit(0xff8c9f);
  const cold = kit.unlit(0x8fdbff);
  const white = kit.unlit(0xd8f3ff);
  const holo = kit.unlit(0x6ad4ff, { transparent: true, opacity: 0.28, depthWrite: false, side: T.DoubleSide });
  const glow = kit.own(new T.SpriteMaterial({
    map: glowMap, color: 0x2d64fa, opacity: 0.29, transparent: true, depthWrite: false, blending: T.AdditiveBlending,
  }));
  const panel = kit.bevel(4.54, 5.42, 0.24, 0.32);
  const shell = kit.bevel(1.54, 1.24, 0.83, 0.14);
  const rover = kit.bevel(3.36, 0.71, 1.68, 0.23);
  const screenFrame = kit.bevel(2.26, 1.00, 0.20, 0.088);
  const ring = kit.own(new T.TorusGeometry(1, 0.048, 7, 44));
  const field = kit.own(new T.OctahedronGeometry(0.72));
  const signShape = kit.own(new T.PlaneGeometry(7.16, 1.18));
  const display = kit.own(new T.PlaneGeometry(2.11, 0.83));
  const signMap = kit.texture(720, 120, context => {
    context.fillStyle = '#192239';
    context.fillRect(0, 0, 720, 120);
    context.strokeStyle = '#879fbf';
    context.lineWidth = 3;
    context.strokeRect(2, 2, 716, 116);
    context.fillStyle = '#ed9aab';
    context.fillRect(17, 17, 76, 86);
    context.font = '900 45px system-ui';
    context.fillStyle = '#2a2533';
    context.fillText('09', 24, 76);
    context.fillStyle = '#eff6ff';
    context.font = '900 34px system-ui';
    context.fillText('EXPERIMENTAL DEFENSE DIVISION', 112, 59);
    context.fillStyle = '#a7c8e4';
    context.font = '650 19px monospace';
    context.fillText('NEXUS / SIMULATION RANGE', 114, 89);
  });
  const sign = kit.unlit(0xffffff, { map: signMap });
  const monitorMap = kit.texture(384, 148, context => {
    context.fillStyle = '#172235';
    context.fillRect(0, 0, 384, 148);
    context.strokeStyle = '#40759a';
    context.lineWidth = 2;
    context.strokeRect(3, 3, 378, 142);
    context.font = '900 21px system-ui';
    context.fillStyle = '#b7eefb';
    context.fillText('SIMULATION / RANGE 09', 17, 32);
    for (let i = 0; i < 5; i++) {
      context.fillStyle = i % 2 ? '#bd566c' : '#557aaf';
      context.fillRect(18, 52 + i * 15, 98 + i * 13, 6);
    }
    context.strokeStyle = '#75caff';
    for (const radius of [13, 25, 39]) {
      context.beginPath();
      context.arc(284, 92, radius, 0, Math.PI * 2);
      context.stroke();
    }
  });
  const monitor = kit.unlit(0xffffff, { map: monitorMap });

  function desk(parent, x, z) {
    const root = group(parent, x, 0, z);
    box(root, ink, 0, 0.50, 0, 2.23, 1.00, 0.71);
    box(root, steel, 0, 1.02, 0.13, 2.42, 0.12, 0.88);
    mesh(root, screenFrame, ink, 0, 1.58, -0.036);
    mesh(root, display, monitor, 0, 1.58, 0.113);
    box(root, lamp, -0.62, 1.11, 0.43, 0.35, 0.062, 0.051);
  }

  function target(parent, x, y, z) {
    const root = group(parent, x, y, z);
    tube(root, steel, 0, 0, 0, 0.78, 0.12).rotation.x = Math.PI / 2;
    tube(root, ink, 0, 0, 0.083, 0.65, 0.07).rotation.x = Math.PI / 2;
    mesh(root, ring, lamp, 0, 0, 0.13, 0.55, 0.55, 0.49);
    mesh(root, ring, white, 0, 0, 0.14, 0.31, 0.31, 0.40);
    tube(root, lamp, 0, 0, 0.16, 0.12, 0.04).rotation.x = Math.PI / 2;
    for (const side of [-1, 1]) box(root, steel, side * 0.69, 0, 0.075, 0.21, 0.16, 0.15);
    return { root, x, y };
  }

  function sentinel(parent, x, z) {
    const root = group(parent, x, 0, z);
    tube(root, ink, 0, 0.18, 0, 1.19, 0.34);
    tube(root, steel, 0, 0.38, 0, 1.06, 0.12);
    tube(root, cold, 0, 0.46, 0, 0.95, 0.052);
    for (const side of [-1, 1]) {
      box(root, armor, side * 0.35, 1, 0.03, 0.37, 1.1, 0.44).rotation.z = side * -0.17;
      box(root, ink, side * 0.44, 0.52, 0.19, 0.34, 0.22, 0.69);
      tube(root, steel, side * 0.83, 1.87, 0.01, 0.27, 0.26).rotation.z = Math.PI / 2;
      box(root, ink, side * 0.94, 1.57, 0.14, 0.27, 0.65, 0.40);
    }
    const body = group(root, 0, 1.74, 0);
    mesh(body, shell, armor, 0, 0, 0);
    mesh(body, shell, ink, 0, -0.16, 0.33, 0.81, 0.55, 0.32);
    box(body, lamp, 0, -0.10, 0.496, 0.67, 0.089, 0.052);
    const head = group(body, 0, 0.75, -0.02);
    mesh(head, shell, steel, 0, 0, 0, 0.52, 0.46, 0.68);
    box(head, ink, 0, -0.006, 0.294, 0.63, 0.16, 0.072);
    box(head, lamp, 0, 0.002, 0.342, 0.41, 0.069, 0.042);
    batchStatic(root, kit);
    return head;
  }

  function demoVehicle(parent, x, z) {
    const root = group(parent, x, 0, z);
    root.rotation.y = -0.22;
    mesh(root, rover, ink, 0, 0.47, 0, 1.02, 0.95, 1.08);
    mesh(root, rover, armor, 0.03, 0.96, 0, 1.08, 1.02, 0.99);
    mesh(root, shell, steel, -0.56, 1.45, 0, 0.88, 0.64, 1.29);
    box(root, red, 0.65, 1.23, 0.82, 0.79, 0.28, 0.06);
    box(root, cold, -0.52, 1.49, 0.53, 0.69, 0.112, 0.069);
    for (const x of [-1.22, -0.38, 0.46, 1.31]) {
      tube(root, steel, x, 0.44, 0.89, 0.28, 0.10).rotation.x = Math.PI / 2;
      tube(root, ink, x, 0.44, 0.95, 0.18, 0.055).rotation.x = Math.PI / 2;
    }
    batchStatic(root, kit);
  }

  function simulator(parent, x, z) {
    const unit = group(parent, x, 0, z);
    tube(unit, ink, 0, 0.29, 0, 1.14, 0.56);
    tube(unit, steel, 0, 0.59, 0, 1.02, 0.14);
    tube(unit, cold, 0, 0.69, 0, 0.91, 0.042);
    const light = group(unit, 0, 2.01, 0);
    mesh(light, field, holo, 0, 0, 0, 0.86, 1.45, 0.82);
    mesh(light, ring, cold, 0, 0, 0.02, 0.91, 0.91, 0.70);
    const cross = mesh(light, ring, cold, 0, 0, 0.1, 0.85, 0.85, 0.76);
    cross.rotation.x = 1.06;
    return light;
  }

  return function buildRoom(variant) {
    const room = group(scene);
    const targets = [], heads = [], sims = [];
    box(room, floor, 0, -0.45, -4.25, ROOM_SIZE + 0.02, 0.9, 16.7).receiveShadow = true;
    box(room, ink, 0, 4.2, -9.8, ROOM_SIZE + 0.01, 9.8, 0.45);
    box(room, ink, 0, 9.38, -5.15, ROOM_SIZE + 0.01, 0.61, 8.9);
    box(room, ink, 0, -0.22, 3.97, ROOM_SIZE, 0.26, 0.35);
    box(room, cold, 0, -0.025, 2.83, ROOM_SIZE - 0.15, 0.024, 0.037);
    box(room, steel, 0, 0.008, 2.33, ROOM_SIZE, 0.015, 0.047);
    box(room, red, 0, 0.013, -2.94, ROOM_SIZE, 0.021, 0.057);
    box(room, armor, 0, 8.73, -6.31, ROOM_SIZE, 0.38, 0.68);
    box(room, lamp, 0, 8.55, -6.28, ROOM_SIZE - 0.58, 0.064, 0.14);
    for (const x of [-5, 0, 5]) {
      mesh(room, panel, armor, x, 4.83, -9.33);
      box(room, ink, x, 4.73, -9.161, 4.12, 3.77, 0.15);
      box(room, red, x, 5.80, -9.03, 3.84, 0.62, 0.14);
      box(room, lamp, x, 6.07, -8.93, 3.45, 0.062, 0.032);
      box(room, steel, x - 2.43, 4.62, -8.91, 0.21, 8.68, 0.48);
      box(room, cold, x - 2.43, 5.01, -8.63, 0.068, 2.06, 0.035);
      for (let i = 0; i < 3; i++) box(room, armor, x, 3.52 + i * 0.50, -8.98, 3.83, 0.072, 0.19);
    }
    for (let i = 0; i < 15; i++) {
      const x = i - 7;
      box(room, i % 5 ? ink : steel, x, 0.007, -0.62, i % 5 ? 0.032 : 0.069, 0.014, 4.21);
      box(room, ink, x + 0.44, 0.02, 3.37, 0.68, 0.033, 0.34);
    }
    box(room, ink, -6.93, 4.09, -3.65, 0.68, 8.18, 0.58);
    box(room, armor, -6.89, 4.22, -3.3, 0.41, 7.76, 0.15);
    box(room, lamp, -6.88, 6.03, -3.21, 0.08, 2.45, 0.053);
    box(room, ink, -6.93, 0.27, -3.27, 1.32, 0.54, 1.24);
    box(room, steel, -6.93, 0.16, -2.646, 1.04, 0.12, 0.045);
    mesh(room, signShape, sign, variant === 2 ? 0.89 : -0.31, 7.54, -8.17);

    if (variant === 0) {
      heads.push(sentinel(room, -3.64, -6.63), sentinel(room, 1.11, -6.52));
      desk(room, 4.48, -6.33);
    } else if (variant === 1) {
      box(room, steel, 0, 5.69, -7.24, 12.5, 0.25, 0.53);
      for (const x of [-3.19, 0.73, 4.18]) {
        targets.push(target(room, x, 3.85, -6.82));
        box(room, armor, x, 4.92, -7.17, 0.082, 1.44, 0.16);
      }
      desk(room, -1.45, -6.01);
    } else if (variant === 2) {
      demoVehicle(room, -2.41, -6.39);
      sims.push(simulator(room, 2.24, -6.48));
      desk(room, 4.63, -6.34);
    } else if (variant === 3) {
      sims.push(simulator(room, -3.19, -6.6), simulator(room, 0.42, -6.84));
      heads.push(sentinel(room, 4.12, -6.52));
    } else if (variant === 4) {
      box(room, armor, 0, 0.42, -6.71, 11.81, 0.84, 2.53);
      box(room, cold, 0, 0.81, -5.42, 11.31, 0.067, 0.051);
      const dais = group(room, 0, 0.82, 0);
      demoVehicle(dais, -2.95, -6.60);
      heads.push(sentinel(dais, 3.73, -6.76));
      desk(room, 0.82, -4.99);
    } else if (variant === 5) {
      for (const [x, y] of [[-4.72, 2.23], [-2.4, 4.53], [0, 2.87], [2.4, 4.53], [4.72, 2.23]]) {
        box(room, armor, x, 3.0, -7.23, 0.091, 5.71, 0.17);
        targets.push(target(room, x, y, -6.88));
      }
    } else if (variant === 6) {
      for (const x of [-4.60, 0, 4.60]) sims.push(simulator(room, x, -6.92));
      box(room, lamp, 0, 5.32, -7.31, 11.91, 0.083, 0.062);
      desk(room, -2.53, -5.44);
      desk(room, 2.53, -5.44);
    } else {
      const tower = group(room, 0, 1.76, 0);
      box(room, armor, 0, 0.87, -6.66, 4.02, 1.74, 2.17);
      heads.push(sentinel(tower, 0, -6.69));
      for (const x of [-4.15, 4.15]) {
        targets.push(target(room, x, 2.55, -6.88));
        desk(room, x, -5.93);
      }
    }
    const accent = new T.Sprite(glow);
    accent.position.set(-1.15, 4.83, -8.65);
    accent.scale.set(7.80, 4.19, 1);
    room.add(accent);
    batchStatic(room, kit);
    return {
      root: room,
      animate(time, reducedMotion, low) {
        const phase = variant * 0.75 + (reducedMotion ? 0 : time);
        targets.forEach(({ root, x, y }, i) => {
          root.position.x = x + 0.57 * Math.sin(phase * 0.91 + i * 1.21);
          root.position.y = y + 0.26 * Math.sin(phase * 1.21 + i * 0.81);
          root.rotation.y = 0.12 * Math.sin(phase * 1.42 + i);
        });
        heads.forEach((head, i) => { head.rotation.y = 0.52 * Math.sin(phase * 0.62 + i); });
        sims.forEach((item, i) => { item.rotation.y = phase * 0.49 + i * 0.74; });
        accent.visible = !low;
      },
    };
  };
}
