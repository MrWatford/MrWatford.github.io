import * as T from '../lib/three.module.min.js';
import { batchStatic } from './kit.js';
import { ROOM_SIZE, TRANSIT_NETWORK, roomCell } from './sectors.js';

const TRACK_NEIGHBORS = [0, -1, 1, -2, 2];

export function createTransitNetwork(kit, scene, glowMap) {
  const { box, group, tube, mesh } = kit;
  const dark = kit.material(0x1e292f, { metalness: 0.42, roughness: 0.58 });
  const floor = kit.material(0x39464a, { metalness: 0.41, roughness: 0.54 });
  const steel = kit.material(0x788686, { metalness: 0.57, roughness: 0.39 });
  const varnish = kit.material(0x394247, { metalness: 0.46, roughness: 0.54 });
  const painted = kit.material(0xb47445, { metalness: 0.33, roughness: 0.53 });
  const copper = kit.material(0xa05a35, { metalness: 0.48, roughness: 0.49 });
  const porcelain = kit.material(0x8fa5a6, { metalness: 0.49, roughness: 0.40 });
  const glass = kit.material(0x32616c, { metalness: 0.36, roughness: 0.21, emissive: 0x245459, emissiveIntensity: 0.39 });
  const amber = kit.unlit(0xffc486);
  const teal = kit.unlit(0x82f3e7);
  const white = kit.unlit(0xfff0d7);
  const freight = kit.bevel(1.34, 1.24, 1.08, 0.092);
  const trolleyShape = kit.bevel(2.44, 0.39, 1.26, 0.10);
  const carShape = kit.bevel(6.98, 2.17, 1.63, 0.28);
  const sill = kit.bevel(6.95, 0.26, 1.54, 0.094);
  const windowShell = kit.bevel(1.01, 0.63, 0.075, 0.06);
  const signShape = kit.own(new T.PlaneGeometry(7.18, 1.20));
  const panelShape = kit.own(new T.PlaneGeometry(2.56, 0.84));
  const cabProfile = new T.Shape();
  cabProfile.moveTo(-3.62, -0.29);
  cabProfile.quadraticCurveTo(-3.69, -0.56, -3.32, -0.69);
  cabProfile.lineTo(3.39, -0.69);
  cabProfile.quadraticCurveTo(3.56, -0.65, 3.56, -0.47);
  cabProfile.lineTo(3.56, 1.12);
  cabProfile.quadraticCurveTo(3.55, 1.26, 3.38, 1.26);
  cabProfile.lineTo(-1.85, 1.26);
  cabProfile.quadraticCurveTo(-2.22, 1.20, -2.52, 0.98);
  cabProfile.lineTo(-3.39, 0.28);
  cabProfile.quadraticCurveTo(-3.62, 0.12, -3.62, -0.29);
  const cabShape = kit.own(new T.ExtrudeGeometry(cabProfile, { depth: 1.40, bevelEnabled: true, bevelThickness: 0.095, bevelSize: 0.09, bevelSegments: 3 }));
  cabShape.translate(0, 0, -0.7);

  const signMap = kit.texture(720, 120, context => {
    context.fillStyle = '#192928';
    context.fillRect(0, 0, 720, 120);
    context.strokeStyle = '#91b3a8';
    context.lineWidth = 3;
    context.strokeRect(2, 2, 716, 116);
    context.fillStyle = '#f2b96f';
    context.fillRect(17, 17, 76, 86);
    context.font = '900 44px system-ui';
    context.fillStyle = '#292b27';
    context.fillText('08', 25, 76);
    context.font = '900 32px system-ui';
    context.fillStyle = '#e5f7f2';
    context.fillText('UNDERGROUND TRANSIT NETWORK', 109, 60);
    context.font = '650 18px monospace';
    context.fillStyle = '#92d5ca';
    context.fillText('NEXUS / MAGLEV & FREIGHT', 111, 89);
  });
  const sign = kit.unlit(0xffffff, { map: signMap });
  const boardMap = kit.texture(400, 130, context => {
    context.fillStyle = '#142727';
    context.fillRect(0, 0, 400, 130);
    context.strokeStyle = '#557776';
    context.lineWidth = 3;
    context.strokeRect(3, 3, 394, 124);
    context.fillStyle = '#baf8ee';
    context.font = '900 23px system-ui';
    context.fillText('NEXUS EXPRESS', 18, 33);
    context.fillStyle = '#edb981';
    context.font = '700 17px monospace';
    context.fillText('08   FREIGHT LOOP    OPEN', 18, 68);
    context.fillStyle = '#73b5ac';
    context.fillText('03   SERVICE TUNNEL  HOLD', 18, 102);
  });
  const board = kit.unlit(0xffffff, { map: boardMap });
  const trainGlow = kit.own(new T.SpriteMaterial({
    map: glowMap, color: 0x41dfd9, transparent: true, opacity: 0.26, depthWrite: false, blending: T.AdditiveBlending,
  }));

  let cars;
  function makeCar(front) {
    const car = group(scene, 0, 0, -7.58);
    const surface = front ? 0.795 : 0.916;
    if (front) {
      mesh(car, cabShape, porcelain, 0, 1.18, 0);
      const pilotWindow = mesh(car, windowShell, glass, -2.66, 1.99, 0.759, 1.10, 0.76, 0.89);
      pilotWindow.rotation.z = 0.48;
      box(car, white, -3.30, 0.91, 0.758, 0.28, 0.09, 0.038);
      box(car, amber, -3.39, 0.76, 0.739, 0.19, 0.053, 0.041);
      box(car, teal, -3.37, 0.79, -0.67, 0.18, 0.05, 0.039);
    } else {
      mesh(car, carShape, porcelain, 0, 1.43, 0);
      box(car, varnish, 0, 1.69, surface + 0.02, 0.79, 1.49, 0.04);
      box(car, painted, 0.41, 1.67, surface + 0.044, 0.062, 1.46, 0.017);
    }
    mesh(car, sill, dark, 0.05, 0.45, 0, 1, 0.89, 0.96);
    box(car, painted, 0.12, 1.05, surface + 0.023, 6.48, 0.185, 0.063);
    box(car, teal, 0.20, 0.43, surface, 6.08, 0.078, 0.065);
    const windowPositions = front ? [-1.42, -0.25, 0.91, 2.08] : [-2.63, -1.47, 1.44, 2.60];
    for (const x of windowPositions) {
      mesh(car, windowShell, dark, x, 1.91, surface);
      mesh(car, windowShell, glass, x, 1.91, surface + 0.055, 0.89, 0.81, 0.43);
      box(car, teal, x, 2.03, surface + 0.086, 0.67, 0.044, 0.023);
    }
    const undercarriage = new T.Sprite(trainGlow);
    undercarriage.position.set(0, 0.27, 0.80);
    undercarriage.scale.set(5.83, 0.59, 1);
    car.add(undercarriage);
    batchStatic(car, kit);
    return { car, undercarriage };
  }

  function container(parent, x, y, z, tall = 1) {
    const crate = group(parent, x, y, z);
    crate.scale.y = tall;
    mesh(crate, freight, painted, 0, 0, 0);
    box(crate, dark, 0, 0, 0.56, 1.21, 1.03, 0.075);
    box(crate, copper, 0, 0.04, 0.613, 1.10, 0.79, 0.037);
    for (const offset of [-0.36, -0.12, 0.12, 0.36]) box(crate, varnish, offset, 0, 0.641, 0.084, 1.01, 0.03);
    box(crate, amber, -0.45, 0.34, 0.659, 0.22, 0.062, 0.021);
    box(crate, steel, 0, -0.47, 0.63, 1.24, 0.064, 0.046);
    batchStatic(crate, kit);
  }

  function platform(parent, x, z, length, level) {
    const bay = group(parent, x, 0, z);
    box(bay, dark, 0, level * 0.44, 0, length - 0.22, level * 0.88, 1.71);
    box(bay, steel, 0, level - 0.13, 0, length, 0.26, 1.92);
    box(bay, painted, 0, level - 0.11, 0.977, length - 0.17, 0.086, 0.058);
    box(bay, amber, 0, level + 0.01, 0.77, length - 0.56, 0.027, 0.10);
    return bay;
  }

  function terminal(parent, x, y, z) {
    const station = group(parent, x, y, z);
    box(station, dark, 0, 0.89, 0, 0.36, 1.77, 0.32);
    box(station, varnish, 0, 1.63, 0.066, 2.77, 1.02, 0.18);
    mesh(station, panelShape, board, 0, 1.63, 0.171);
    box(station, teal, -0.71, 1.08, 0.16, 1.22, 0.045, 0.049);
  }

  function trolley(parent, x, y, z, highStack) {
    const unit = group(parent, x, y, z);
    mesh(unit, trolleyShape, varnish, 0, 0.20, 0);
    box(unit, painted, 0, 0.31, 0.64, 2.19, 0.115, 0.046);
    box(unit, teal, -0.91, 0.26, 0.674, 0.26, 0.070, 0.032);
    box(unit, amber, 0.86, 0.26, 0.674, 0.26, 0.070, 0.032);
    for (const side of [-1, 1]) {
      tube(unit, dark, side * 0.76, 0.127, 0.56, 0.142, 0.17).rotation.x = Math.PI / 2;
      container(unit, side * 0.56, 0.82, 0, 0.76);
    }
    if (highStack) container(unit, 0.55, 1.64, -0.10, 0.57);
    batchStatic(unit, kit);
    return unit;
  }

  function buildRoom(variant) {
    const room = group(scene);
    box(room, floor, 0, -0.45, -4.25, ROOM_SIZE + 0.02, 0.90, 16.7).receiveShadow = true;
    box(room, dark, 0, 4.2, -9.8, ROOM_SIZE + 0.01, 9.8, 0.45);
    box(room, dark, 0, 9.38, -5.15, ROOM_SIZE + 0.01, 0.61, 8.9);
    box(room, dark, 0, -0.22, 3.97, ROOM_SIZE, 0.26, 0.35);
    box(room, teal, 0, -0.025, 2.83, ROOM_SIZE - 0.14, 0.024, 0.037);
    box(room, steel, 0, 0.007, 2.33, ROOM_SIZE, 0.015, 0.047);
    box(room, painted, 0, 0.014, -2.94, ROOM_SIZE, 0.020, 0.059);
    box(room, varnish, 0, 0.13, -7.64, ROOM_SIZE + 0.014, 0.30, 2.29);
    for (const z of [-8.58, -6.69]) {
      box(room, dark, 0, 0.29, z, ROOM_SIZE + 0.012, 0.16, 0.19);
      box(room, teal, 0, 0.385, z, ROOM_SIZE - 0.09, 0.031, 0.073);
    }
    for (const x of [-5, 0, 5]) {
      box(room, varnish, x, 4.45, -9.39, 4.80, 7.89, 0.33);
      box(room, dark, x, 3.54, -9.17, 4.28, 5.41, 0.12);
      box(room, varnish, x, 6.29, -9.06, 4.36, 0.98, 0.29);
      box(room, painted, x, 6.46, -8.89, 4.13, 0.26, 0.056);
      box(room, steel, x - 2.43, 4.49, -8.99, 0.24, 8.92, 0.55);
      box(room, teal, x - 2.43, 5.08, -8.68, 0.058, 2.98, 0.049);
      for (let bar = 0; bar < 5; bar++) box(room, varnish, x, 1.28 + bar * 0.83, -9.02, 4.12, 0.074, 0.28);
      box(room, dark, x, 8.66, -6.10, 3.86, 0.23, 0.74);
      box(room, white, x, 8.52, -6.02, 3.53, 0.06, 0.28);
    }
    for (let i = 0; i < 15; i++) {
      const x = i - 7;
      box(room, i % 5 ? dark : steel, x, 0.006, -0.68, i % 5 ? 0.032 : 0.069, 0.014, 4.10);
      box(room, dark, x + 0.43, 0.017, 3.34, 0.69, 0.029, 0.35);
      if (i % 2 === 0) box(room, painted, x + 0.38, 0.034, 3.43, 0.44, 0.021, 0.08);
    }
    box(room, dark, -6.93, 4.09, -3.65, 0.68, 8.18, 0.58);
    box(room, steel, -6.89, 4.22, -3.3, 0.41, 7.76, 0.15);
    box(room, amber, -6.88, 6.17, -3.21, 0.080, 2.58, 0.06);
    box(room, dark, -6.93, 0.27, -3.27, 1.32, 0.54, 1.24);
    box(room, painted, -6.93, 0.16, -2.646, 1.04, 0.12, 0.045);
    mesh(room, signShape, sign, variant === 2 ? 1.66 : -0.32, 7.52, -8.10);

    let carrier, lift;
    if (variant === 0) {
      const bay = platform(room, 0.09, -5.26, 11.64, 0.68);
      terminal(bay, -2.62, 0.68, -0.32);
      box(bay, steel, 0.81, 1.02, 0.10, 2.63, 0.12, 0.51);
      box(bay, varnish, 0.81, 1.21, -0.22, 2.63, 0.43, 0.11);
      for (const x of [-0.13, 1.74]) box(bay, dark, x, 0.84, 0.04, 0.15, 0.36, 0.27);
      batchStatic(bay, kit);
    } else if (variant === 1) {
      platform(room, 0.0, -5.21, 12.11, 0.59);
      carrier = trolley(room, 0, 0.60, -5.17, false);
      container(room, 4.82, 1.11, -5.46, 0.79);
      container(room, 4.82, 1.92, -5.47, 0.56);
    } else if (variant === 2) {
      const frame = group(room, -2.15, 0, -5.49);
      for (const side of [-1, 1]) {
        box(frame, varnish, side * 1.85, 3.16, -0.81, 0.22, 6.32, 0.42);
        box(frame, steel, side * 1.77, 3.07, -0.57, 0.11, 6.10, 0.13);
        box(frame, painted, side * 1.96, 2.17, -0.64, 0.16, 3.79, 0.14);
      }
      box(frame, dark, 0, 6.30, -0.75, 4.19, 0.60, 0.63);
      box(frame, amber, 0, 6.23, -0.402, 3.80, 0.072, 0.047);
      lift = group(frame);
      box(lift, dark, 0, 0.13, 0.02, 3.57, 0.31, 1.86);
      box(lift, painted, 0, 0.14, 0.98, 3.46, 0.11, 0.07);
      box(lift, teal, 0, 0.26, 0.95, 2.99, 0.042, 0.047);
      container(lift, 0.23, 0.80, -0.17, 0.86);
      terminal(room, 3.43, 0.25, -5.34);
      batchStatic(frame, kit);
    } else if (variant === 3) {
      const deck = platform(room, -0.75, -5.51, 10.81, 1.81);
      box(deck, varnish, 0, 2.59, 0.99, 10.06, 0.084, 0.10);
      for (const x of [-4.91, -2.45, 0, 2.45, 4.91]) box(deck, steel, x, 2.19, 0.98, 0.079, 0.76, 0.084);
      terminal(deck, -2.44, 1.83, -0.28);
      carrier = trolley(room, 0, 1.82, -5.73, true);
      batchStatic(deck, kit);
    } else if (variant === 4) {
      const depot = platform(room, 0, -5.24, 11.80, 0.42);
      for (const x of [-4.45, -1.75, 0.95, 3.65]) {
        container(depot, x, 1.04, -0.23);
        if (x < 1) container(depot, x, 2.08, -0.24, 0.76);
      }
    } else if (variant === 5) {
      const walk = platform(room, 0, -6.49, 12.19, 2.76);
      terminal(walk, -4.31, 2.76, -0.14);
      box(walk, steel, 0, 3.54, 1.04, 11.62, 0.083, 0.081);
      for (const x of [-5.47, -2.70, 0, 2.70, 5.47]) box(walk, varnish, x, 3.19, 1.04, 0.08, 0.75, 0.10);
      carrier = trolley(room, 0, 0.08, -5.31, false);
      batchStatic(walk, kit);
    } else if (variant === 6) {
      const service = platform(room, 0.05, -5.06, 11.43, 0.56);
      for (const x of [-3.68, 0.14, 4.07]) terminal(service, x, 0.56, -0.36);
      for (const x of [-5.46, 5.49]) {
        box(room, painted, x, 2.7, -6.98, 0.38, 5.39, 0.44);
        box(room, amber, x, 5.34, -6.70, 0.31, 0.18, 0.10);
      }
    } else {
      for (const x of [-4.5, 4.51]) box(room, steel, x, 2.79, -6.96, 0.25, 5.57, 0.42);
      box(room, painted, 0, 5.59, -6.90, 9.54, 0.41, 0.74);
      box(room, dark, 0.45, 4.74, -6.61, 0.12, 1.43, 0.16);
      container(room, 0.45, 3.46, -6.61);
      carrier = trolley(room, 0, 0.26, -5.18, false);
    }
    batchStatic(room, kit);

    return {
      root: room,
      animate(time, reducedMotion) {
        const phase = variant * 1.11 + (reducedMotion ? 0 : time);
        if (carrier) carrier.position.x = 2.61 * Math.sin(phase * 0.47);
        if (lift) lift.position.y = 0.65 + 1.72 * (1 + Math.sin(phase * 0.57)) / 2;
      },
    };
  }

  function updateTraffic(x, time, reducedMotion, low, { sectorAt, sectorForCell }) {
    const center = roomCell(x);
    const offset = TRACK_NEIGHBORS.find(delta => sectorForCell(center + delta) === TRANSIT_NETWORK);
    if (offset === undefined) {
      cars?.forEach(({ car }) => { car.visible = false; });
      return;
    }
    cars ??= Array.from({ length: 4 }, (_, i) => makeCar(i === 0));
    let nose = x + 63 - (time * 38) % 164;
    if (reducedMotion) {
      let nearbyCell = center + offset;
      while (sectorForCell(nearbyCell - 1) === TRANSIT_NETWORK) nearbyCell--;
      nose = (nearbyCell + 3) * ROOM_SIZE;
    }
    for (const [index, { car, undercarriage }] of cars.entries()) {
      const carX = nose + index * 7.69;
      car.visible = Math.abs(carX - x) < 34
        && sectorAt(carX - 3.8) === TRANSIT_NETWORK && sectorAt(carX + 3.8) === TRANSIT_NETWORK;
      if (car.visible) {
        car.position.x = carX;
        undercarriage.visible = !low;
      }
    }
  }

  return { buildRoom, updateTraffic };
}
