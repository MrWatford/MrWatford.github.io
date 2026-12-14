import * as T from '../lib/three.module.min.js';
import { batchStatic } from './kit.js';
import { ROOM_SIZE } from './sectors.js';

export function createClassifiedTechnology(kit, scene, glowMap) {
  const { box, group, mesh, tube } = kit;
  const ink = kit.material(0x201932, { metalness: 0.43, roughness: 0.54 });
  const floor = kit.material(0x383143, { metalness: 0.45, roughness: 0.40 });
  const armor = kit.material(0x4d466d, { metalness: 0.48, roughness: 0.45 });
  const gold = kit.material(0xbe915a, { metalness: 0.57, roughness: 0.39 });
  const bronze = kit.material(0x5e4852, { metalness: 0.45, roughness: 0.52 });
  const glass = kit.unlit(0x9e9bfc, { transparent: true, opacity: 0.22, depthWrite: false, side: T.DoubleSide });
  const violet = kit.unlit(0x9183fa);
  const cyan = kit.unlit(0x8ef6ef);
  const warm = kit.unlit(0xffd397);
  const portalRing = kit.own(new T.TorusGeometry(1.81, 0.17, 10, 60));
  const edge = kit.own(new T.TorusGeometry(1.81, 0.028, 7, 56));
  const aperture = kit.own(new T.CircleGeometry(1.63, 52));
  const probe = kit.own(new T.IcosahedronGeometry(0.62, 0));
  const chamber = kit.own(new T.CylinderGeometry(0.93, 0.93, 2.99, 28, 1, true));
  const panel = kit.bevel(4.55, 5.36, 0.23, 0.34);
  const consoleFrame = kit.bevel(2.32, 0.88, 0.25, 0.09);
  const display = kit.own(new T.PlaneGeometry(2.16, 0.73));
  const signage = kit.own(new T.PlaneGeometry(6.21, 1.19));
  const accentMat = kit.own(new T.SpriteMaterial({
    map: glowMap, color: 0xa05bff, opacity: 0.27, transparent: true, depthWrite: false, blending: T.AdditiveBlending,
  }));

  const portalMap = kit.texture(256, 256, context => {
    const gradient = context.createRadialGradient(128, 128, 0, 128, 128, 128);
    gradient.addColorStop(0, '#b7fcff');
    gradient.addColorStop(0.11, '#4275a6');
    gradient.addColorStop(0.45, '#372262');
    gradient.addColorStop(0.80, '#191d4b');
    gradient.addColorStop(1, '#3d5188');
    context.fillStyle = gradient;
    context.fillRect(0, 0, 256, 256);
    for (let arm = 0; arm < 6; arm++) {
      context.strokeStyle = arm % 2 ? '#d58dff8c' : '#8beaff9c';
      context.lineWidth = arm % 2 ? 1.9 : 2.9;
      context.beginPath();
      for (let step = 0; step < 62; step++) {
        const radius = 8 + step * 1.76;
        const angle = arm * Math.PI / 3 + step * 0.061;
        const x = 128 + Math.cos(angle) * radius, y = 128 + Math.sin(angle) * radius;
        if (step === 0) context.moveTo(x, y);
        else context.lineTo(x, y);
      }
      context.stroke();
    }
    context.fillStyle = '#e2ffff';
    for (let i = 0; i < 29; i++) {
      const radius = 18 + (i * 27) % 103;
      const angle = i * 2.399;
      context.fillRect(128 + Math.cos(angle) * radius, 128 + Math.sin(angle) * radius, 1 + i % 2, 1 + i % 2);
    }
  });
  const portalMat = kit.unlit(0xffffff, { map: portalMap });
  const screenMap = kit.texture(384, 128, context => {
    context.fillStyle = '#1b2039';
    context.fillRect(0, 0, 384, 128);
    context.strokeStyle = '#566b9c';
    context.strokeRect(4, 4, 376, 120);
    context.font = '900 24px system-ui';
    context.fillStyle = '#a8f8ef';
    context.fillText('PROJECT / EVENTIDE', 16, 35);
    context.font = '650 16px monospace';
    context.fillStyle = '#d6b48a';
    context.fillText('LOCAL FIELD TELEMETRY', 17, 61);
    for (let i = 0; i < 10; i++) {
      context.fillStyle = i % 2 ? '#a67fdb' : '#64b9c0';
      const rise = 11 + (i * 7) % 29;
      context.fillRect(20 + i * 26, 105 - rise, 19, rise);
    }
  });
  const displayMat = kit.unlit(0xffffff, { map: screenMap });
  const signMap = kit.texture(660, 125, context => {
    context.fillStyle = '#251d38';
    context.fillRect(0, 0, 660, 125);
    context.strokeStyle = '#b69b85';
    context.lineWidth = 3;
    context.strokeRect(2, 2, 656, 121);
    context.fillStyle = '#e6bc82';
    context.fillRect(18, 17, 84, 90);
    context.font = '900 48px system-ui';
    context.fillStyle = '#30263c';
    context.fillText('10', 25, 80);
    context.font = '900 35px system-ui';
    context.fillStyle = '#eee9ff';
    context.fillText('CLASSIFIED TECHNOLOGY', 120, 61);
    context.font = '650 18px monospace';
    context.fillStyle = '#b5c5e6';
    context.fillText('NEXUS / EVENTIDE LABORATORIES', 122, 90);
  });
  const sign = kit.unlit(0xffffff, { map: signMap });

  function portal(parent, x, y, z, size) {
    const stand = group(parent, x, y, z);
    stand.scale.setScalar(size);
    mesh(stand, portalRing, ink, 0, 0, -0.07, 1.22, 1.22, 1.25);
    mesh(stand, portalRing, gold, 0, 0, 0.08, 1.08, 1.08, 1.24);
    mesh(stand, edge, cyan, 0, 0, 0.251, 1.02, 1.02, 0.79);
    mesh(stand, edge, violet, 0, 0, 0.125, 0.923, 0.923, 0.82);
    for (let i = 0; i < 8; i++) {
      const phase = i * Math.PI / 4;
      const latch = box(stand, bronze, 2.05 * Math.cos(phase), 2.05 * Math.sin(phase), 0.18, 0.35, 0.32, 0.39);
      latch.rotation.z = phase;
      const light = box(stand, warm, 2.13 * Math.cos(phase), 2.13 * Math.sin(phase), 0.397, 0.088, 0.11, 0.039);
      light.rotation.z = phase;
    }
    const iris = mesh(stand, aperture, portalMat, 0, 0, 0.04, 1.04, 1.04, 1);
    batchStatic(stand, kit);
    return iris;
  }

  function desk(parent, x, z) {
    const bench = group(parent, x, 0, z);
    box(bench, ink, 0, 0.47, 0, 2.35, 0.94, 0.67);
    box(bench, gold, 0, 0.99, 0.07, 2.48, 0.10, 0.82);
    mesh(bench, consoleFrame, ink, 0, 1.53, -0.025);
    mesh(bench, display, displayMat, 0, 1.53, 0.159);
    box(bench, cyan, 0.49, 1.06, 0.397, 0.58, 0.053, 0.045);
  }

  function containment(parent, x, z) {
    const pod = group(parent, x, 0, z);
    tube(pod, ink, 0, 0.31, 0, 1.21, 0.62);
    tube(pod, gold, 0, 0.65, 0, 1.12, 0.16);
    tube(pod, cyan, 0, 0.751, 0, 0.94, 0.033);
    tube(pod, ink, 0, 3.85, 0, 1.13, 0.22);
    tube(pod, gold, 0, 3.69, 0, 0.89, 0.11);
    mesh(pod, chamber, glass, 0, 2.21, 0);
    const sample = mesh(pod, probe, cyan, 0, 2.20, 0.04, 0.87, 1.13, 0.90);
    for (const side of [-1, 1]) {
      box(pod, armor, side * 0.92, 2.22, 0.01, 0.08, 2.89, 0.17);
      box(pod, warm, side * 0.92, 3.29, 0.11, 0.049, 0.41, 0.028);
    }
    batchStatic(pod, kit);
    return sample;
  }

  function floatStand(parent, x, z) {
    const stand = group(parent, x, 0, z);
    tube(stand, ink, 0, 0.32, 0, 1.35, 0.62);
    tube(stand, gold, 0, 0.66, 0, 1.24, 0.12);
    tube(stand, violet, 0, 0.75, 0, 1.04, 0.069);
    const cradle = group(stand, 0, 2.09, 0);
    mesh(cradle, probe, gold, 0, 0, 0, 1.21, 1.43, 1);
    for (const y of [-0.53, 0, 0.53]) {
      mesh(cradle, edge, cyan, 0, y, 0, 0.50 - Math.abs(y) * 0.22, 0.50 - Math.abs(y) * 0.22, 0.79).rotation.x = Math.PI / 2;
    }
    return cradle;
  }

  return function buildRoom(variant) {
    const room = group(scene);
    const portals = [], specimens = [];
    box(room, floor, 0, -0.45, -4.25, ROOM_SIZE + 0.02, 0.9, 16.7).receiveShadow = true;
    box(room, ink, 0, 4.2, -9.8, ROOM_SIZE + 0.01, 9.8, 0.45);
    box(room, ink, 0, 9.38, -5.15, ROOM_SIZE + 0.01, 0.61, 8.9);
    box(room, ink, 0, -0.22, 3.97, ROOM_SIZE, 0.26, 0.35);
    box(room, violet, 0, -0.025, 2.83, ROOM_SIZE - 0.14, 0.024, 0.037);
    box(room, gold, 0, 0.007, 2.33, ROOM_SIZE, 0.015, 0.047);
    box(room, bronze, 0, 0.014, -2.94, ROOM_SIZE, 0.020, 0.059);
    box(room, armor, 0, 8.69, -6.42, ROOM_SIZE, 0.43, 0.69);
    box(room, cyan, 0, 8.45, -6.39, ROOM_SIZE - 0.55, 0.043, 0.10);
    for (const x of [-5, 0, 5]) {
      mesh(room, panel, armor, x, 4.74, -9.31);
      box(room, ink, x, 4.56, -9.136, 4.21, 3.59, 0.18);
      box(room, bronze, x, 6.11, -8.99, 3.97, 0.21, 0.14);
      box(room, gold, x - 2.43, 4.53, -8.88, 0.19, 8.30, 0.57);
      box(room, violet, x - 2.43, 4.93, -8.57, 0.066, 3.88, 0.034);
      for (let i = 0; i < 3; i++) box(room, armor, x, 3.58 + i * 0.55, -8.99, 3.81, 0.066, 0.13);
    }
    for (let i = 0; i < 15; i++) {
      const x = i - 7;
      box(room, i % 5 ? ink : gold, x, 0.007, -0.68, i % 5 ? 0.031 : 0.069, 0.014, 4.10);
      box(room, ink, x + 0.43, 0.016, 3.39, 0.68, 0.024, 0.33);
    }
    box(room, ink, -6.93, 4.09, -3.65, 0.68, 8.18, 0.58);
    box(room, bronze, -6.89, 4.22, -3.3, 0.41, 7.76, 0.15);
    box(room, cyan, -6.88, 6.15, -3.21, 0.08, 2.60, 0.055);
    box(room, ink, -6.93, 0.27, -3.27, 1.32, 0.54, 1.24);
    box(room, gold, -6.93, 0.16, -2.646, 1.04, 0.12, 0.045);
    mesh(room, signage, sign, variant === 2 ? 0.64 : -0.32, 7.56, -8.13);

    if (variant === 0) {
      portals.push(portal(room, 0.3, 3.80, -6.88, 1.36));
      desk(room, -4.38, -6.1);
      specimens.push(floatStand(room, 4.61, -6.37));
    } else if (variant === 1) {
      for (const x of [-3.89, -0.01, 3.84]) specimens.push(floatStand(room, x, -6.72));
      box(room, armor, 0, 5.11, -7.05, 11.87, 0.26, 0.47);
      box(room, violet, 0, 4.98, -6.82, 11.07, 0.048, 0.067);
      desk(room, 1.94, -5.67);
    } else if (variant === 2) {
      specimens.push(containment(room, -3.24, -6.17), containment(room, 2.76, -6.88));
      desk(room, 0.22, -5.46);
    } else if (variant === 3) {
      portals.push(portal(room, -3.31, 3.73, -7.1, 0.94));
      specimens.push(containment(room, 3.11, -6.37));
      desk(room, 0.12, -5.8);
    } else if (variant === 4) {
      portals.push(portal(room, -3.69, 3.83, -7.08, 0.98), portal(room, 3.71, 3.83, -7.08, 0.98));
      desk(room, 0, -5.68);
    } else if (variant === 5) {
      const bank = group(room, 0, 0.77, 0);
      box(room, armor, 0, 0.38, -6.68, 11.64, 0.76, 2.34);
      box(room, gold, 0, 0.76, -5.49, 11.37, 0.075, 0.055);
      for (const x of [-4.26, 0, 4.26]) specimens.push(containment(bank, x, -6.74));
    } else if (variant === 6) {
      const tower = group(room, 0, 1.64, 0);
      box(room, bronze, 0, 0.81, -6.87, 3.59, 1.61, 2.35);
      box(room, violet, 0, 1.59, -5.64, 3.42, 0.087, 0.056);
      specimens.push(floatStand(tower, 0, -6.82));
      for (const x of [-4.47, 4.49]) {
        specimens.push(floatStand(room, x, -6.82));
        desk(room, x > 0 ? 2.69 : -2.69, -5.47);
      }
    } else {
      portals.push(portal(room, 0, 5.05, -7.23, 0.76));
      for (const x of [-4.20, 0, 4.20]) desk(room, x, -6.16);
      box(room, ink, 0, 0.33, -7.08, 11.51, 0.64, 1.93);
    }

    const accent = new T.Sprite(accentMat);
    accent.position.set(0.4, 4.25, -8.27);
    accent.scale.set(7.0, 5.8, 1);
    room.add(accent);
    batchStatic(room, kit);
    return {
      root: room,
      animate(time, reducedMotion, low) {
        const t = variant * 0.82 + (reducedMotion ? 0 : time);
        for (const iris of portals) iris.rotation.z = t * 0.29;
        specimens.forEach((item, i) => {
          item.rotation.set(Math.sin(t * 0.5 + i) * 0.16, t * 0.43 + i * 1.70, Math.cos(t * 0.55 + i) * 0.15);
          item.position.y = 2.15 + 0.26 * Math.sin(t * 1.16 + i * 0.88);
        });
        accent.visible = !low;
      },
    };
  };
}
