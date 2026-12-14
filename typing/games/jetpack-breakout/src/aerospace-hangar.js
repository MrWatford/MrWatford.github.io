import * as T from '../lib/three.module.min.js';
import { batchStatic } from './kit.js';
import { ROOM_SIZE } from './sectors.js';

export function createAerospaceHangar(kit, scene, glowMap) {
  const { box, group, tube, ellipsoid, mesh } = kit;
  const dark = kit.material(0x152736, { metalness: 0.43, roughness: 0.53 });
  const floor = kit.material(0x354553, { metalness: 0.38, roughness: 0.57 });
  const door = kit.material(0x345572, { metalness: 0.48, roughness: 0.49 });
  const steel = kit.material(0x7d9cad, { metalness: 0.57, roughness: 0.35 });
  const white = kit.material(0xb3c9d4, { metalness: 0.42, roughness: 0.40 });
  const orange = kit.material(0xdc763a, { metalness: 0.35, roughness: 0.49 });
  const blue = kit.material(0x306ca7, { metalness: 0.50, roughness: 0.37 });
  const canopy = kit.material(0x4d9ad0, { metalness: 0.55, roughness: 0.19, emissive: 0x154764, emissiveIntensity: 0.30 });
  const lamp = kit.unlit(0xd1f6ff);
  const amber = kit.unlit(0xffb77b);
  const glow = kit.own(new T.SpriteMaterial({
    map: glowMap, color: 0x6fc2ff, transparent: true, opacity: 0.21, depthWrite: false, blending: T.AdditiveBlending,
  }));
  const chassis = kit.bevel(3.31, 0.42, 1.17, 0.10);
  const nacelle = kit.lathe([[0, -0.87], [0.44, -0.87], [0.54, -0.67], [0.52, 0.49], [0.47, 0.77], [0.40, 0.79], [0, 0.79]]);
  const shuttleHull = kit.lathe([[0, -3.02], [0.60, -3], [0.78, -2.57], [0.79, -1.43], [0.63, 0.27], [0.49, 1.60], [0.29, 2.48], [0.01, 3.01], [0, 3.05]]);
  const rocketHull = kit.lathe([[0, 0], [0.63, 0], [0.74, 0.62], [0.66, 3.93], [0.49, 4.63], [0.28, 5.18], [0, 5.64]]);
  const fanRing = kit.own(new T.TorusGeometry(0.96, 0.079, 9, 44));
  const blade = kit.bevel(0.23, 0.86, 0.082, 0.061);
  const wingShape = new T.Shape();
  wingShape.moveTo(1.24, 0.31);
  wingShape.lineTo(0.37, 1.05);
  wingShape.lineTo(-1.54, 3.15);
  wingShape.quadraticCurveTo(-1.88, 3.26, -2.04, 3.03);
  wingShape.lineTo(-1.91, 1.52);
  wingShape.lineTo(-2.71, 0.43);
  wingShape.closePath();
  const wing = kit.own(new T.ExtrudeGeometry(wingShape, { depth: 0.12, bevelEnabled: true, bevelThickness: 0.055, bevelSize: 0.047, bevelSegments: 2 }));
  const finShape = new T.Shape();
  finShape.moveTo(0.5, 0);
  finShape.lineTo(0.60, 1.49);
  finShape.lineTo(1.33, 0.61);
  finShape.lineTo(1.28, 0.06);
  finShape.closePath();
  const fin = kit.own(new T.ExtrudeGeometry(finShape, { depth: 0.12, bevelEnabled: true, bevelThickness: 0.033, bevelSize: 0.028, bevelSegments: 2 }));
  const signGeometry = kit.own(new T.PlaneGeometry(5.61, 1.19));
  const signMap = kit.texture(580, 123, context => {
    context.fillStyle = '#172a3a';
    context.fillRect(0, 0, 580, 123);
    context.lineWidth = 3;
    context.strokeStyle = '#7bacc1';
    context.strokeRect(2, 2, 576, 119);
    context.fillStyle = '#ffad76';
    context.fillRect(17, 17, 77, 90);
    context.font = '900 47px system-ui';
    context.fillStyle = '#322825';
    context.fillText('07', 23, 81);
    context.font = '900 36px system-ui';
    context.fillStyle = '#eaf6ff';
    context.fillText('AEROSPACE HANGAR', 111, 60);
    context.font = '650 18px monospace';
    context.fillStyle = '#a4cde2';
    context.fillText('NEXUS / PROTOTYPE FLIGHT SYSTEMS', 114, 90);
  });
  const sign = kit.unlit(0xffffff, { map: signMap });

  function motorFan(parent, x, y, z, scale = 1) {
    const nacelleRoot = group(parent, x, y, z);
    nacelleRoot.scale.setScalar(scale);
    const body = mesh(nacelleRoot, nacelle, steel, 0, 0, -0.26, 1.62, 1.16, 1.62);
    body.rotation.x = Math.PI / 2;
    tube(nacelleRoot, dark, 0, 0, 0.48, 0.94, 0.12).rotation.x = Math.PI / 2;
    mesh(nacelleRoot, fanRing, white, 0, 0, 0.58);
    mesh(nacelleRoot, fanRing, blue, 0, 0, 0.66, 0.89, 0.89, 0.60);
    const rotor = group(nacelleRoot, 0, 0, 0.70);
    for (let i = 0; i < 10; i++) {
      const angle = i * Math.PI / 5;
      const petal = mesh(rotor, blade, steel, -Math.sin(angle) * 0.46, Math.cos(angle) * 0.46, 0);
      petal.rotation.set(0.32, -0.16, angle + 0.28);
    }
    ellipsoid(rotor, white, 0, 0, 0.061, 0.19, 0.19, 0.20);
    tube(rotor, amber, 0, 0, 0.24, 0.064, 0.035).rotation.x = Math.PI / 2;
    batchStatic(rotor, kit);
    batchStatic(nacelleRoot, kit);
    return rotor;
  }

  function shuttle(parent, x, y, z, scale, angle) {
    const body = group(parent, x, y, z);
    body.rotation.y = angle;
    body.scale.setScalar(scale);
    mesh(body, shuttleHull, white, 0, 0, 0, 0.64, 1, 1.06).rotation.z = -Math.PI / 2;
    ellipsoid(body, blue, -0.42, -0.29, 0, 2.25, 0.14, 0.65);
    const bubble = ellipsoid(body, canopy, 1.20, 0.39, 0, 0.99, 0.37, 0.428);
    bubble.rotation.z = -0.18;
    ellipsoid(body, lamp, 1.30, 0.54, 0.26, 0.32, 0.041, 0.055).rotation.z = -0.14;
    for (const side of [-1, 1]) {
      const plane = mesh(body, wing, side < 0 ? steel : white, 0.02, -0.153, 0, 1, side, 1);
      plane.rotation.x = Math.PI / 2;
      const tip = box(body, orange, -1.83, -0.11, side * 2.38, 0.64, 0.116, 1.20);
      tip.rotation.y = side * 0.34;
      mesh(body, nacelle, steel, -1.67, -0.028, side * 1.23, 0.77, 0.73, 0.74).rotation.z = -Math.PI / 2;
      tube(body, dark, -2.22, -0.025, side * 1.23, 0.31, 0.09).rotation.z = Math.PI / 2;
      tube(body, blue, -2.27, -0.025, side * 1.23, 0.21, 0.079).rotation.z = Math.PI / 2;
      box(body, lamp, -1.59, -0.11, side * 2.88, 0.17, 0.085, 0.10);
    }
    const tail = mesh(body, fin, orange, -2.23, 0.09, -0.16, 0.7, 0.83, 0.78);
    tail.rotation.y = Math.PI;
    box(body, orange, -0.43, 0.27, 0.57, 1.64, 0.051, 0.10).rotation.z = -0.052;
    batchStatic(body, kit);
    return body;
  }

  function testRocket(parent, x, z) {
    const rig = group(parent, x, 0, z);
    tube(rig, dark, 0, 0.2, 0, 1.26, 0.35);
    tube(rig, steel, 0, 0.42, 0, 1.11, 0.12);
    tube(rig, lamp, 0, 0.49, 0, 0.99, 0.05);
    mesh(rig, rocketHull, white, 0, 0.75, 0);
    tube(rig, blue, 0, 2.33, 0, 0.715, 0.54);
    tube(rig, orange, 0, 1.41, 0, 0.744, 0.19);
    tube(rig, dark, 0, 0.68, 0, 0.531, 0.13);
    for (let i = 0; i < 3; i++) {
      const bracket = group(rig, 0, 0.71, 0);
      bracket.rotation.y = i * Math.PI * 2 / 3 + 0.38;
      mesh(bracket, fin, orange, 0, 0.04, 0);
    }
    batchStatic(rig, kit);
  }

  function mechanic(parent, x, z, facing) {
    const worker = group(parent, x, 0, z);
    worker.rotation.y = facing;
    const body = group(worker, 0, 0.37, 0);
    ellipsoid(body, blue, 0, 0.16, 0, 0.15, 0.22, 0.095);
    box(body, orange, 0, 0.21, 0.083, 0.19, 0.21, 0.035);
    ellipsoid(body, white, 0, 0.45, 0.017, 0.112, 0.117, 0.105);
    ellipsoid(body, dark, 0, 0.425, 0.095, 0.049, 0.049, 0.028);
    for (const side of [-1, 1]) {
      ellipsoid(worker, dark, side * 0.082, 0.215, 0.015, 0.066, 0.221, 0.071);
      box(worker, dark, side * 0.081, 0.038, 0.043, 0.138, 0.084, 0.145);
    }
    const arm = group(body, 0.142, 0.26, 0.015);
    arm.rotation.z = 0.14;
    ellipsoid(arm, orange, 0, -0.081, 0.032, 0.056, 0.13, 0.059);
    ellipsoid(arm, blue, -0.02, -0.18, 0.082, 0.045, 0.095, 0.053);
    ellipsoid(body, orange, -0.158, 0.12, -0.012, 0.059, 0.124, 0.059);
    batchStatic(worker, kit);
    batchStatic(body, kit);
    return arm;
  }

  function platform(parent, x, y, z, width) {
    const lift = group(parent, x, y, z);
    box(lift, dark, 0, -y / 2, 0, width * 0.52, y, 1.55);
    box(lift, steel, 0, -0.13, 0, width, 0.31, 2.41);
    box(lift, orange, 0, -0.16, 1.23, width - 0.14, 0.075, 0.073);
    box(lift, lamp, 0, 0.02, 1.13, width - 0.58, 0.036, 0.05);
    return lift;
  }

  return function buildRoom(variant) {
    const room = group(scene);
    const fans = [];
    const crew = [];
    box(room, floor, 0, -0.45, -4.25, ROOM_SIZE + 0.02, 0.90, 16.7).receiveShadow = true;
    box(room, dark, 0, 4.20, -9.8, ROOM_SIZE + 0.01, 9.8, 0.45);
    box(room, dark, 0, 9.38, -5.15, ROOM_SIZE + 0.01, 0.61, 8.9);
    box(room, dark, 0, -0.22, 3.97, ROOM_SIZE, 0.26, 0.35);
    box(room, amber, 0, -0.025, 2.83, ROOM_SIZE - 0.14, 0.024, 0.037);
    box(room, white, 0, 0.009, 2.33, ROOM_SIZE, 0.015, 0.047);
    box(room, orange, 0, 0.014, -2.94, ROOM_SIZE, 0.021, 0.059);
    box(room, steel, 0, 0.43, -9.16, ROOM_SIZE, 0.74, 0.42);
    for (const x of [-5, 0, 5]) {
      box(room, steel, x, 4.73, -9.29, 4.81, 7.60, 0.39);
      box(room, door, x, 4.64, -9.02, 4.43, 7.29, 0.14);
      box(room, blue, x, 5.66, -8.92, 4.22, 1.18, 0.11);
      box(room, dark, x, 6.29, -8.85, 4.24, 0.097, 0.09);
      box(room, lamp, x, 6.36, -8.81, 3.61, 0.044, 0.039);
      box(room, steel, x - 2.42, 4.57, -8.78, 0.23, 8.88, 0.53);
      box(room, orange, x - 2.39, 5.53, -8.49, 0.081, 4.36, 0.055);
      for (const y of [1.48, 2.57, 3.71, 4.84, 7.08]) box(room, dark, x, y, -8.93, 4.38, 0.08, 0.12);
      box(room, dark, x, 8.73, -6.31, 4.27, 0.30, 0.65);
      box(room, lamp, x, 8.56, -6.27, 3.94, 0.07, 0.24);
    }
    for (let i = 0; i < 15; i++) {
      const x = i - 7;
      box(room, i % 5 ? dark : steel, x, 0.007, -0.64, i % 5 ? 0.032 : 0.069, 0.014, 4.10);
      if (i % 2 === 0) box(room, white, x + 0.27, 0.016, -1.88, 0.69, 0.016, 0.13);
      box(room, dark, x + 0.44, 0.016, 3.36, 0.69, 0.022, 0.35);
    }
    box(room, dark, -6.93, 4.09, -3.65, 0.68, 8.18, 0.58);
    box(room, orange, -6.89, 4.22, -3.3, 0.41, 7.76, 0.15);
    box(room, white, -6.88, 6.71, -3.21, 0.078, 1.15, 0.057);
    box(room, dark, -6.93, 0.27, -3.27, 1.32, 0.54, 1.24);
    box(room, orange, -6.93, 0.16, -2.646, 1.04, 0.12, 0.045);
    mesh(room, signGeometry, sign, variant === 2 ? 2.54 : -0.75, 7.52, -8.13);

    if (variant === 0) {
      platform(room, 0.01, 0.67, -6.65, 8.05);
      shuttle(room, 0.25, 1.78, -6.52, 1.36, 0.38);
      crew.push(mechanic(room, 4.73, -4.64, -0.63));
    } else if (variant === 1) {
      for (const x of [-3.21, 2.47]) {
        const base = platform(room, x - 0.21, 1.04, -6.06, 3.78);
        mesh(base, chassis, blue, 0, 0.32, -0.11, 0.7, 0.92, 0.72);
        fans.push(motorFan(room, x, 2.43, -6.43, x < 0 ? 1.30 : 1.54));
      }
      crew.push(mechanic(room, 4.81, -4.69, -0.34));
    } else if (variant === 2) {
      testRocket(room, -2.79, -6.39);
      const scaffold = platform(room, 1.03, 2.03, -6.85, 4.68);
      box(scaffold, steel, 0, 0.86, 1.14, 4.47, 0.064, 0.07);
      for (const x of [-2.14, -0.72, 0.70, 2.12]) box(scaffold, white, x, 0.42, 1.14, 0.067, 0.87, 0.073);
      fans.push(motorFan(room, 4.38, 2.18, -7.22, 1.04));
      crew.push(mechanic(scaffold, -1.53, 0.56, 0.57));
      batchStatic(scaffold, kit);
    } else if (variant === 3) {
      const deck = platform(room, -1.12, 1.32, -6.59, 7.28);
      shuttle(room, -0.73, 2.37, -6.56, 1.16, -0.35);
      box(deck, steel, -1.13, 0.33, -0.13, 0.57, 0.72, 0.76);
      box(deck, steel, 1.41, 0.33, -0.13, 0.57, 0.72, 0.76);
      for (const x of [-2.39, 1.96]) {
        box(deck, steel, x, 1.11, -0.77, 0.09, 2.21, 0.13);
        box(deck, orange, x, 2.25, -0.01, 0.12, 0.21, 1.67);
      }
      fans.push(motorFan(room, 4.41, 1.65, -6.46, 0.93));
      crew.push(mechanic(room, 3.31, -4.40, -0.41));
      batchStatic(deck, kit);
    } else if (variant === 4) {
      for (const x of [-4.17, 3.67]) {
        platform(room, x, 0.46, -6.55, 4.55);
        shuttle(room, x, 1.18, -6.59, 0.78, x * 0.12);
      }
      crew.push(mechanic(room, 0.4, -5.22, 0.49));
    } else if (variant === 5) {
      for (const x of [-4.23, 4.11]) testRocket(room, x, -6.84);
      const station = platform(room, 0.09, 1.39, -6.28, 4.23);
      crew.push(mechanic(station, -0.53, 0.52, 0.2));
    } else if (variant === 6) {
      fans.push(motorFan(room, 0.34, 3.68, -6.82, 2.08));
      box(room, steel, 0.34, 0.56, -6.71, 5.86, 1.10, 1.86);
      box(room, orange, 0.34, 1.12, -5.73, 5.58, 0.078, 0.051);
      crew.push(mechanic(room, -4.47, -5.37, 0.45));
    } else {
      for (const x of [-4.53, 3.82]) box(room, steel, x, 3.13, -7.35, 0.27, 6.26, 0.39);
      box(room, orange, -0.32, 6.26, -7.24, 9.43, 0.30, 0.55);
      for (const x of [-2.68, 2.32]) box(room, steel, x, 5.22, -7.08, 0.065, 1.87, 0.071);
      shuttle(room, 0, 3.61, -6.81, 1.28, 0.11);
      platform(room, 1.1, 0.47, -6.94, 8.7);
      crew.push(mechanic(room, 4.78, -4.76, -0.28));
    }
    const haze = new T.Sprite(glow);
    haze.position.set(2.37, 5.4, -8.49);
    haze.scale.set(6.10, 4.26, 1);
    room.add(haze);
    batchStatic(room, kit);
    return {
      root: room,
      animate(time, reducedMotion, low) {
        const phase = variant * 0.73 + (reducedMotion ? 0 : time);
        fans.forEach((fan, i) => { fan.rotation.z = phase * (3.8 + i * 0.83); });
        crew.forEach((arm, i) => { arm.rotation.x = -0.43 + 0.43 * Math.sin(phase * 1.52 + i); });
        haze.visible = !low;
      },
    };
  };
}
