import * as T from '../lib/three.module.min.js';
import { seededRandom } from './random.js';
import { batchStatic } from './kit.js';
import { ROOM_SIZE } from './sectors.js';

export function createCryogenicLab(kit, scene, mistTexture) {
  const { box, group, mesh, tube, ellipsoid } = kit;
  const dark = kit.material(0x172c3c, { metalness: 0.43, roughness: 0.59 });
  const steel = kit.material(0x567583, { metalness: 0.53, roughness: 0.40 });
  const ceramic = kit.material(0x9ebec7, { metalness: 0.27, roughness: 0.46 });
  const frost = kit.material(0xc7e6ec, { roughness: 0.55, metalness: 0.09 });
  const floor = kit.material(0x355a69, { metalness: 0.39, roughness: 0.41 });
  const blue = kit.material(0x4798b7, { emissive: 0x236277, emissiveIntensity: 0.42, roughness: 0.31 });
  const glow = kit.unlit(0xb8fbff);
  const amber = kit.unlit(0xffcb86);
  const crystal = kit.material(0x75c7e4, { emissive: 0x246980, emissiveIntensity: 0.36, roughness: 0.29, metalness: 0.26 });
  const pane = kit.unlit(0x67cbef, { transparent: true, opacity: 0.155, depthWrite: false, side: T.DoubleSide });
  const prisms = kit.own(new T.CylinderGeometry(0.07, 0.56, 1, 5, 1, false));
  const chamberShell = kit.own(new T.CylinderGeometry(0.90, 0.90, 3.24, 28, 1, true));
  const pressureShell = kit.lathe([[0, -0.74], [0.69, -0.74], [0.79, -0.46], [0.82, 0.46], [0.64, 0.75], [0, 0.75]]);
  const ballast = kit.bevel(1.35, 0.5, 0.66, 0.1);
  const displayShape = kit.own(new T.PlaneGeometry(1.51, 0.52));
  const signShape = kit.own(new T.PlaneGeometry(5.48, 1.19));
  const plates = kit.own(new T.PlaneGeometry(4.47, 4.78));
  const signTexture = kit.texture(580, 126, context => {
    context.fillStyle = '#182938';
    context.fillRect(0, 0, 580, 126);
    context.strokeStyle = '#8db7c5';
    context.lineWidth = 3;
    context.strokeRect(2, 2, 576, 122);
    context.fillStyle = '#c4f4ff';
    context.fillRect(17, 18, 80, 90);
    context.font = '900 50px system-ui';
    context.fillStyle = '#173343';
    context.fillText('04', 24, 81);
    context.font = '900 31px system-ui';
    context.fillStyle = '#ebfbff';
    context.fillText('CRYOGENIC LABORATORY', 115, 61);
    context.font = '600 19px monospace';
    context.fillStyle = '#a0ccd9';
    context.fillText('NEXUS / THERMAL CONTAINMENT', 116, 92);
  });
  const sign = kit.unlit(0xffffff, { map: signTexture });
  const wallTexture = kit.texture(256, 272, context => {
    const paint = context.createLinearGradient(0, 0, 50, 272);
    paint.addColorStop(0, '#d4e8ef');
    paint.addColorStop(0.26, '#799daa');
    paint.addColorStop(0.57, '#507988');
    paint.addColorStop(1, '#a3c6d1');
    context.fillStyle = paint;
    context.fillRect(0, 0, 256, 272);
    const random = seededRandom(7490);
    for (let i = 0; i < 580; i++) {
      context.fillStyle = 'rgba(224,251,255,' + (0.04 + random() * 0.20) + ')';
      context.fillRect(random() * 256, random() * 272, 1 + random() * 8, 1 + random() * 1.5);
    }
    for (let i = 0; i < 34; i++) {
      const x = random() * 256;
      const y = random() * 106;
      context.strokeStyle = 'rgba(228,251,255,.19)';
      context.beginPath();
      context.moveTo(x, y);
      context.lineTo(x + 1, y + 12 + random() * 78);
      context.stroke();
    }
  });
  const wall = kit.material(0x91c3d5, { map: wallTexture, metalness: 0.12, roughness: 0.58 });
  const screenTexture = kit.texture(280, 96, context => {
    context.fillStyle = '#102738';
    context.fillRect(0, 0, 280, 96);
    context.fillStyle = '#a9e5fb';
    context.font = '600 15px monospace';
    context.fillText('CRYO / HOLD TEMP', 14, 24);
    context.font = '800 32px monospace';
    context.fillText('−142 °C', 14, 70);
    context.fillStyle = '#54b3cc';
    for (let i = 0; i < 8; i++) context.fillRect(181 + i * 10, 70 - i * 5, 5, 8 + i * 5);
  });
  const monitor = kit.unlit(0xefffff, { map: screenTexture });

  function compressor(room, x, z, angle = 0) {
    const unit = group(room, x, 0, z);
    unit.rotation.y = angle;
    box(unit, dark, 0, 0.31, 0, 2.45, 0.58, 1.02);
    const cylinder = mesh(unit, pressureShell, steel, 0, 1.12, 0, 1, 1.65, 0.81);
    cylinder.rotation.z = Math.PI / 2;
    for (const side of [-1, 1]) {
      tube(unit, dark, side * 0.79, 1.12, 0, 0.819, 0.20, 0.67).rotation.z = Math.PI / 2;
      tube(unit, blue, side * 0.91, 1.12, 0, 0.793, 0.052, 0.64).rotation.z = Math.PI / 2;
    }
    tube(unit, ceramic, 0, 2.09, -0.36, 0.19, 0.73);
    tube(unit, dark, 0, 2.49, -0.36, 0.32, 0.13);
    tube(unit, blue, -0.57, 2.43, -0.36, 0.152, 1.18).rotation.z = Math.PI / 2;
    mesh(unit, ballast, ceramic, 0.31, 1.08, 0.58, 0.69, 0.68, 0.19);
    box(unit, glow, 0.31, 1.09, 0.66, 0.29, 0.074, 0.024);
    batchStatic(unit, kit);
  }

  function capsule(room, x, z, variant) {
    const pod = group(room, x, 0, z);
    tube(pod, dark, 0, 0.15, 0, 1.32, 0.32);
    tube(pod, ceramic, 0, 0.4, 0, 1.19, 0.28);
    tube(pod, blue, 0, 0.56, 0, 0.98, 0.05);
    tube(pod, blue, 0, 3.92, 0, 0.94, 0.07);
    tube(pod, ceramic, 0, 4.03, 0, 1.13, 0.24);
    tube(pod, dark, 0, 4.24, 0, 1.22, 0.19);
    mesh(pod, chamberShell, pane, 0, 2.23, 0);
    mesh(pod, ballast, steel, 0, 0.9, 0, 0.96, 0.55, 0.86);
    const prototype = group(pod, 0, 1.72, 0);
    prototype.rotation.z = variant ? -0.21 : 0.28;
    mesh(prototype, pressureShell, dark, 0, 0.43, 0, 0.55, 0.68, 0.52);
    for (const side of [-1, 1]) {
      const nozzle = group(prototype, side * 0.43, 0.43, 0.025);
      nozzle.rotation.z = side * -0.19;
      mesh(nozzle, pressureShell, ceramic, 0, 0.14, -0.04, 0.34, 0.58, 0.32);
      tube(nozzle, glow, 0, -0.31, -0.04, 0.16, 0.04);
      box(pod, variant ? ceramic : steel, side * 0.86, 2.24, 0.34, 0.12, 3.2, 0.13);
      box(pod, frost, side * 0.88, 1.01, 0.39, 0.11, 0.58, 0.09);
    }
    ellipsoid(prototype, crystal, 0, 0.61, 0.25, 0.23, 0.59, 0.084);
    batchStatic(pod, kit);
  }

  function iceBank(room, x, z, seed, size = 1) {
    const ice = group(room, x, 0, z);
    const random = seededRandom(seed);
    for (let n = 0; n < 7; n++) {
      const tall = size * (0.38 + random() * 1.05);
      const spike = mesh(ice, prisms, n % 3 === 0 ? frost : crystal, (n - 3) * 0.27, tall * 0.47, random() * 0.37,
        size * (0.31 + random() * 0.36), tall, 0.52 * size);
      spike.rotation.set((random() - 0.5) * 0.30, random() * 1.7, (random() - 0.5) * 0.48);
    }
    batchStatic(ice, kit);
  }

  function controlDesk(room, x, z) {
    const bench = group(room, x, 0, z);
    box(bench, dark, 0, 0.42, 0, 1.93, 0.84, 0.59);
    box(bench, ceramic, 0, 0.87, 0, 2.06, 0.16, 0.74);
    mesh(bench, ballast, dark, 0, 1.34, -0.05, 1.25, 1.16, 0.44);
    mesh(bench, displayShape, monitor, 0, 1.34, 0.12);
    box(bench, amber, 0.55, 0.93, 0.25, 0.13, 0.04, 0.12);
    box(bench, glow, 0.35, 0.93, 0.25, 0.13, 0.04, 0.12);
    batchStatic(bench, kit);
  }

  return function buildRoom(variant) {
    const room = group(scene);
    box(room, floor, 0, -0.45, -4.25, ROOM_SIZE + 0.02, 0.90, 16.7).receiveShadow = true;
    box(room, dark, 0, 4.2, -9.8, ROOM_SIZE + 0.01, 9.8, 0.45);
    box(room, dark, 0, 9.38, -5.15, ROOM_SIZE + 0.01, 0.61, 8.9);
    box(room, dark, 0, -0.22, 3.97, ROOM_SIZE, 0.26, 0.35);
    box(room, glow, 0, -0.027, 2.83, ROOM_SIZE - 0.14, 0.024, 0.037);
    box(room, ceramic, 0, 0.009, 2.33, ROOM_SIZE, 0.015, 0.047);
    box(room, blue, 0, 0.013, -2.94, ROOM_SIZE, 0.020, 0.059);
    box(room, dark, 0, 8.88, -6.35, ROOM_SIZE, 0.46, 1.86);
    box(room, ceramic, 0, 8.59, -6.39, ROOM_SIZE - 0.24, 0.12, 0.68);
    box(room, glow, 0, 8.49, -6.38, ROOM_SIZE - 0.77, 0.073, 0.21);
    box(room, steel, 0, 0.63, -9.24, ROOM_SIZE, 1.21, 0.74);
    for (const x of [-5, 0, 5]) {
      box(room, steel, x, 5.21, -9.38, 4.81, 5.26, 0.23);
      mesh(room, plates, wall, x, 5.13, -9.24);
      box(room, dark, x - 2.4, 4.45, -9.01, 0.22, 8.5, 0.41);
      box(room, frost, x, 2.76, -8.96, 4.48, 0.12, 0.16);
      box(room, steel, x, 6.22, -9.16, 4.51, 0.11, 0.22);
      box(room, glow, x - 2.39, 5.32, -8.77, 0.069, 0.81, 0.051);
    }
    for (let i = 0; i < 15; i++) {
      const x = i - 7;
      box(room, i % 5 ? dark : steel, x, 0.007, -0.65, i % 5 ? 0.031 : 0.068, 0.014, 4.10);
      box(room, dark, x + 0.46, 0.016, 3.38, 0.68, 0.032, 0.32);
    }
    box(room, dark, -6.93, 4.09, -3.65, 0.68, 8.18, 0.58);
    box(room, steel, -6.89, 4.22, -3.3, 0.41, 7.76, 0.15);
    box(room, glow, -6.88, 6.61, -3.21, 0.078, 0.95, 0.058);
    box(room, dark, -6.93, 0.27, -3.27, 1.32, 0.54, 1.24);
    box(room, frost, -6.93, 0.16, -2.646, 1.04, 0.12, 0.045);
    mesh(room, signShape, sign, variant === 1 ? 2.39 : -0.16, 7.45, -8.17);

    if (variant === 0) {
      capsule(room, -3.62, -6.05, false);
      capsule(room, 3.34, -6.53, true);
      controlDesk(room, -0.62, -6.06);
    } else if (variant === 1) {
      compressor(room, -3.46, -6.33);
      compressor(room, 1.4, -6.67, -0.2);
      controlDesk(room, 4.73, -6.34);
    } else if (variant === 2) {
      const rig = group(room, 0.47, 0, -6.77);
      mesh(rig, ballast, dark, 0, 0.21, 0, 3.45, 1, 1.77);
      tube(rig, glow, 0, 0.57, 0, 1.02, 0.039);
      const specimen = mesh(rig, pressureShell, blue, 0, 1.59, 0, 1.07, 2.94, 0.75);
      specimen.rotation.z = 1.2;
      for (const side of [-1, 1]) {
        const fin = mesh(rig, prisms, ceramic, -0.15, 1.79 + side * 0.52, side * 0.47, 1.39, 1.45, 0.33);
        fin.rotation.z = -0.51 * side;
      }
      controlDesk(room, -4.11, -6.44);
      iceBank(room, 2.47, -6.63, 2401, 1.29);
    } else if (variant === 3) {
      capsule(room, -4.52, -6.64, true);
      compressor(room, 3.07, -6.87, 0.19);
      controlDesk(room, -0.11, -6.03);
    } else if (variant === 4) {
      for (const x of [-4.38, 0, 4.38]) capsule(room, x, -6.79, x === 0);
      box(room, ceramic, 0, 5.02, -7.51, 11.22, 0.31, 0.57);
      box(room, glow, 0, 4.87, -7.20, 10.94, 0.055, 0.071);
    } else if (variant === 5) {
      compressor(room, -4.60, -7.21, -0.19);
      for (const x of [-1.78, 0.26, 2.37, 4.51]) iceBank(room, x, -6.81, 821 + x * 100, x > 0 ? 1.79 : 1.37);
      controlDesk(room, -3.19, -5.51);
    } else if (variant === 6) {
      for (const x of [-4.42, 0.30, 4.85]) {
        box(room, dark, x, 0.28, -6.42, 3.23, 0.56, 1.76);
        const prototype = mesh(room, pressureShell, ceramic, x, 1.39, -6.49, 0.69, 2.45, 0.69);
        prototype.rotation.z = 1.12;
        iceBank(room, x + 0.94, -6.31, 671 + x * 100, 0.65);
      }
    } else {
      compressor(room, -3.92, -7.04, -0.2);
      compressor(room, 3.94, -7.04, 0.2);
      box(room, blue, 0, 4.19, -7.37, 8.54, 0.32, 0.57);
      box(room, glow, 0, 4.20, -7.06, 7.71, 0.07, 0.043);
      controlDesk(room, -1.34, -6.12);
      controlDesk(room, 1.5, -5.86);
    }
    iceBank(room, -5.37, -5.49, 701 + variant, 0.65);
    iceBank(room, 5.37, -6.23, 726 + variant, 0.82);

    const mist = [-3, 4].map(x => {
      const material = kit.own(new T.SpriteMaterial({
        map: mistTexture, transparent: true, color: 0xb6ddff, opacity: 0.33, depthWrite: false,
      }));
      const patch = new T.Sprite(material);
      patch.position.set(x, 0.52, -5.23);
      patch.scale.set(2.88, 0.84, 1);
      room.add(patch);
      return { patch, x };
    });
    batchStatic(room, kit);
    return {
      root: room,
      animate(time, reducedMotion, low) {
        mist.forEach(({ patch, x }, item) => {
          patch.visible = !low || item === 0;
          const breeze = reducedMotion ? 0 : Math.sin(time * 0.57 + variant * 1.91 + item * 2.6);
          patch.position.x = x + breeze * 1.22;
          patch.material.opacity = 0.27 + breeze * 0.087;
        });
      },
    };
  };
}
