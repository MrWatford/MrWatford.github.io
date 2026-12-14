import * as T from '../lib/three.module.min.js';
import { batchStatic } from './kit.js';
import { ROOM_SIZE } from './sectors.js';

export function createMaximumSecurity(kit, scene, glowMap) {
  const { box, group, mesh, tube } = kit;
  const iron = kit.material(0x20252e, { metalness: 0.48, roughness: 0.50 });
  const floor = kit.material(0x303439, { metalness: 0.47, roughness: 0.53 });
  const armored = kit.material(0x515660, { metalness: 0.44, roughness: 0.46 });
  const raised = kit.material(0x81838a, { metalness: 0.49, roughness: 0.41 });
  const soot = kit.material(0x141922, { metalness: 0.23, roughness: 0.67 });
  const steelRed = kit.material(0x9f3f3d, { metalness: 0.27, roughness: 0.52 });
  const alarm = kit.unlit(0xf25c53);
  const white = kit.unlit(0xeeebeb);
  const status = kit.unlit(0xd58b68);
  const lockDark = kit.material(0x432627, { metalness: 0.55, roughness: 0.47 });
  const armor = kit.bevel(4.43, 4.94, 0.17, 0.30);
  const cameraShell = kit.bevel(0.52, 0.37, 0.77, 0.093);
  const chassis = kit.bevel(0.71, 0.89, 0.51, 0.12);
  const screenFrame = kit.bevel(2.28, 1.04, 0.24, 0.09);
  const vaultRim = kit.own(new T.TorusGeometry(1.88, 0.15, 8, 48));
  const signShape = kit.own(new T.PlaneGeometry(5.54, 1.18));
  const monitorShape = kit.own(new T.PlaneGeometry(2.12, 0.87));
  const ceilingGlow = kit.own(new T.SpriteMaterial({
    map: glowMap, color: 0xe14635, transparent: true, opacity: 0.28, depthWrite: false, blending: T.AdditiveBlending,
  }));

  const signMap = kit.texture(580, 124, context => {
    context.fillStyle = '#201c22';
    context.fillRect(0, 0, 580, 124);
    context.strokeStyle = '#9b6562';
    context.lineWidth = 3;
    context.strokeRect(2, 2, 576, 120);
    context.fillStyle = '#ed7b6e';
    context.fillRect(17, 17, 78, 91);
    context.font = '900 48px system-ui';
    context.fillStyle = '#261d23';
    context.fillText('06', 24, 80);
    context.font = '900 35px system-ui';
    context.fillStyle = '#f7eded';
    context.fillText('MAXIMUM SECURITY', 115, 61);
    context.font = '600 19px monospace';
    context.fillStyle = '#ddaaa4';
    context.fillText('NEXUS / RESTRICTED WING', 117, 91);
  });
  const sign = kit.unlit(0xffffff, { map: signMap });
  const warningMap = kit.texture(384, 156, context => {
    context.fillStyle = '#23191d';
    context.fillRect(0, 0, 384, 156);
    context.strokeStyle = '#754246';
    context.lineWidth = 3;
    context.strokeRect(3, 3, 378, 150);
    context.fillStyle = '#ff9a8b';
    context.font = '900 23px system-ui';
    context.fillText('SECURITY INTERLOCK', 18, 35);
    context.fillStyle = '#9b6867';
    context.font = '600 13px monospace';
    context.fillText('NEXUS / LOCKDOWN ACTIVE', 20, 56);
    for (let i = 0; i < 7; i++) {
      const x = 23 + (i % 4) * 48;
      const y = 75 + Math.floor(i / 4) * 30;
      context.fillStyle = i % 3 ? '#6b4247' : '#d17d6c';
      context.fillRect(x, y, 41, 22);
    }
    context.fillStyle = '#e78473';
    context.fillRect(251, 76, 107, 8);
    context.fillStyle = '#a9685f';
    context.fillRect(251, 99, 92, 6);
    context.fillRect(251, 117, 78, 6);
  });
  const warning = kit.unlit(0xffffff, { map: warningMap });

  function securityCamera(room, x, y, z, facing) {
    const mount = group(room, x, y, z);
    const wallDepth = -8.96 - z;
    box(mount, iron, 0, 0.64, wallDepth / 2, 0.21, 0.19, -wallDepth);
    box(mount, soot, 0, 0.43, -0.09, 0.4, 0.66, 0.23);
    tube(mount, raised, 0, 0.12, 0.12, 0.15, 0.42);
    const head = group(mount, 0, -0.05, 0.12);
    mesh(head, cameraShell, armored, 0, 0, 0.005);
    mesh(head, cameraShell, soot, 0, 0.02, 0.12, 0.77, 0.83, 0.74);
    tube(head, soot, 0, -0.006, 0.41, 0.148, 0.08).rotation.x = Math.PI / 2;
    tube(head, lockDark, 0, -0.006, 0.459, 0.115, 0.03).rotation.x = Math.PI / 2;
    tube(head, alarm, 0, 0, 0.48, 0.054, 0.021).rotation.x = Math.PI / 2;
    box(head, white, 0.186, 0.021, 0.363, 0.052, 0.037, 0.05);
    return { head, facing };
  }

  function terminal(room, x, z, stand = true) {
    const station = group(room, x, 0, z);
    if (stand) {
      box(station, soot, 0, 0.5, 0, 2.25, 1.00, 0.63);
      box(station, armored, 0, 1.02, 0.11, 2.45, 0.14, 0.92);
      box(station, alarm, 0, 1.06, 0.55, 1.80, 0.038, 0.035);
    }
    const y = stand ? 1.64 : 3.22;
    mesh(station, screenFrame, iron, 0, y, -0.085);
    mesh(station, monitorShape, warning, 0, y, 0.089);
    return station;
  }

  function vault(room, x, z) {
    const door = group(room, x, 3.18, z);
    tube(door, soot, 0, 0, 0, 2.38, 0.48).rotation.x = Math.PI / 2;
    tube(door, armored, 0, 0, 0.21, 2.10, 0.26).rotation.x = Math.PI / 2;
    mesh(door, vaultRim, raised, 0, 0, 0.34, 1.07, 1.07, 1.05);
    mesh(door, vaultRim, lockDark, 0, 0, 0.49, 0.86, 0.86, 0.84);
    for (let i = 0; i < 8; i++) {
      const angle = i * Math.PI / 4;
      const bolt = box(door, i % 2 ? iron : raised, Math.cos(angle) * 1.82, Math.sin(angle) * 1.82, 0.58, 0.52, 0.35, 0.31);
      bolt.rotation.z = angle;
    }
    const hub = group(door, 0, 0, 0.55);
    tube(hub, soot, 0, 0, 0, 0.69, 0.23).rotation.x = Math.PI / 2;
    tube(hub, steelRed, 0, 0, 0.14, 0.45, 0.07).rotation.x = Math.PI / 2;
    const lock = mesh(hub, cameraShell, lockDark, 0, 0, 0.18, 1.21, 1.21, 0.29);
    lock.rotation.z = Math.PI / 4;
    box(hub, alarm, 0, 0, 0.31, 0.32, 0.075, 0.07);
    batchStatic(hub, kit);
    batchStatic(door, kit);
    return hub;
  }

  function sentry(room, x, z) {
    const stand = group(room, x, 0, z);
    box(stand, soot, 0, 0.16, 0, 1.45, 0.32, 0.98);
    box(stand, armored, 0, 0.38, -0.46, 1.32, 0.17, 0.15);
    box(stand, iron, 0, 1.35, -0.49, 1.32, 1.83, 0.21);
    for (const side of [-1, 1]) {
      box(stand, raised, side * 0.63, 1.25, -0.33, 0.08, 1.68, 0.13);
      box(stand, steelRed, side * 0.16, 0.80, 0.11, 0.20, 0.97, 0.21).rotation.z = side * 0.08;
      box(stand, iron, side * 0.20, 0.36, 0.21, 0.24, 0.15, 0.43);
      tube(stand, raised, side * 0.42, 1.65, 0, 0.18, 0.25).rotation.z = Math.PI / 2;
    }
    mesh(stand, chassis, armored, 0, 1.55, 0.01);
    mesh(stand, cameraShell, soot, 0, 2.02, 0.08, 0.87, 0.75, 0.51);
    box(stand, status, 0, 2.02, 0.31, 0.29, 0.062, 0.054);
    box(stand, alarm, 0, 1.59, 0.29, 0.18, 0.076, 0.06);
    batchStatic(stand, kit);
  }

  return function buildRoom(variant) {
    const room = group(scene);
    const cameras = [];
    const hubs = [];
    box(room, floor, 0, -0.45, -4.25, ROOM_SIZE + 0.02, 0.90, 16.7).receiveShadow = true;
    box(room, soot, 0, 4.2, -9.8, ROOM_SIZE + 0.01, 9.8, 0.45);
    box(room, soot, 0, 9.38, -5.15, ROOM_SIZE + 0.01, 0.61, 8.9);
    box(room, soot, 0, -0.22, 3.97, ROOM_SIZE, 0.26, 0.35);
    box(room, alarm, 0, -0.025, 2.83, ROOM_SIZE - 0.14, 0.024, 0.037);
    box(room, raised, 0, 0.009, 2.33, ROOM_SIZE, 0.015, 0.047);
    box(room, steelRed, 0, 0.014, -2.94, ROOM_SIZE, 0.020, 0.059);
    box(room, iron, 0, 8.70, -6.16, ROOM_SIZE, 0.43, 1.57);
    box(room, armored, 0, 8.46, -6.10, ROOM_SIZE - 0.22, 0.10, 0.83);
    box(room, alarm, 0, 8.39, -6.08, ROOM_SIZE - 0.91, 0.055, 0.21);
    box(room, armored, 0, 0.70, -9.26, ROOM_SIZE, 1.42, 0.33);
    for (const x of [-5, 0, 5]) {
      box(room, iron, x, 4.99, -9.46, 4.82, 5.39, 0.21);
      mesh(room, armor, armored, x, 4.92, -9.24);
      box(room, soot, x, 4.84, -9.12, 4.11, 2.89, 0.18);
      box(room, lockDark, x, 5.12, -8.99, 3.64, 0.93, 0.14);
      box(room, steelRed, x, 2.82, -9.02, 4.18, 0.16, 0.09);
      box(room, iron, x - 2.42, 4.61, -8.88, 0.28, 8.53, 0.55);
      box(room, alarm, x - 2.42, 6.76, -8.56, 0.064, 0.90, 0.058);
      for (const y of [3.90, 4.23, 4.56]) box(room, armored, x, y, -8.98, 3.79, 0.08, 0.12);
    }
    for (let i = 0; i < 15; i++) {
      const x = i - 7;
      box(room, i % 5 ? soot : iron, x, 0.007, -0.69, i % 5 ? 0.033 : 0.069, 0.016, 4.10);
      box(room, soot, x + 0.44, 0.019, 3.39, 0.67, 0.03, 0.33);
      if (i % 3 === 0) box(room, steelRed, x + 0.44, 0.032, 3.52, 0.45, 0.024, 0.07);
    }
    box(room, soot, -6.93, 4.09, -3.65, 0.68, 8.18, 0.58);
    box(room, armored, -6.89, 4.22, -3.3, 0.41, 7.76, 0.15);
    box(room, alarm, -6.88, 6.07, -3.21, 0.080, 2.56, 0.06);
    box(room, soot, -6.93, 0.27, -3.27, 1.32, 0.54, 1.24);
    box(room, raised, -6.93, 0.16, -2.646, 1.04, 0.12, 0.045);
    mesh(room, signShape, sign, variant === 1 ? 0.7 : -0.23, 7.55, -8.17);

    if (variant === 0) {
      hubs.push(vault(room, 0, -7.74));
      terminal(room, -4.52, -6.71);
      cameras.push(securityCamera(room, 4.14, 5.83, -6.70, -0.58));
    } else if (variant === 1) {
      const desk = group(room, 0.34, 0, -6.81);
      box(desk, soot, 0, 0.57, 0, 8.27, 1.13, 1.27);
      box(desk, armored, 0, 1.17, 0, 8.53, 0.16, 1.46);
      box(desk, alarm, 0, 1.15, 0.76, 7.95, 0.071, 0.053);
      for (const x of [-2.72, 0, 2.72]) {
        mesh(desk, screenFrame, soot, x, 1.86, 0.02);
        mesh(desk, monitorShape, warning, x, 1.86, 0.172);
      }
      cameras.push(securityCamera(room, -4.92, 5.79, -7.16, 0.42));
      batchStatic(desk, kit);
    } else if (variant === 2) {
      for (const x of [-3.20, -0.91, 1.38]) sentry(room, x, -6.91);
      terminal(room, 4.25, -6.50);
      cameras.push(securityCamera(room, 2.72, 5.61, -7.00, -0.38));
    } else if (variant === 3) {
      hubs.push(vault(room, 3.62, -8.22));
      const post = group(room, -3.18, 0, -6.87);
      box(post, iron, 0, 2.89, 0, 2.33, 5.75, 0.49);
      box(post, soot, 0, 2.81, 0.27, 1.86, 4.63, 0.13);
      box(post, steelRed, 0, 4.74, 0.39, 1.59, 0.25, 0.11);
      for (const side of [-1, 1]) box(post, alarm, side * 0.76, 3.14, 0.42, 0.064, 1.93, 0.026);
      terminal(post, 0, 0.44, false);
      cameras.push(securityCamera(room, -1.52, 5.74, -6.12, 0.37));
      batchStatic(post, kit);
    } else if (variant === 4) {
      for (const x of [-3.67, 3.66]) hubs.push(vault(room, x, -8.07));
      terminal(room, 0.06, -5.71);
      cameras.push(securityCamera(room, 0, 6.26, -6.89, 0));
    } else if (variant === 5) {
      const gallery = group(room, 0, 0, -7.06);
      box(gallery, soot, 0, 2.76, 0, 10.25, 4.82, 0.42);
      for (const x of [-2.86, 0, 2.86]) {
        for (const y of [2.16, 3.65]) {
          mesh(gallery, screenFrame, iron, x, y, 0.24);
          mesh(gallery, monitorShape, warning, x, y, 0.40);
        }
      }
      terminal(room, 4.47, -5.82);
      batchStatic(gallery, kit);
    } else if (variant === 6) {
      sentry(room, -4.09, -6.77);
      sentry(room, 4.09, -6.77);
      box(room, soot, 0, 3.14, -7.53, 4.78, 6.22, 0.79);
      for (const x of [-2, -1, 0, 1, 2]) box(room, armored, x, 3.15, -7.04, 0.17, 5.39, 0.23);
      box(room, alarm, 0, 5.93, -6.85, 4.03, 0.087, 0.053);
    } else {
      box(room, armored, 0, 0.47, -6.74, 11.13, 0.93, 1.82);
      box(room, steelRed, 0, 0.91, -5.79, 10.80, 0.066, 0.062);
      for (const x of [-4.45, 0, 4.45]) cameras.push(securityCamera(room, x, 5.26, -6.42, x * -0.095));
      terminal(room, -2.05, -5.35);
      terminal(room, 2.34, -5.35);
    }
    const glow = new T.Sprite(ceilingGlow);
    glow.position.set(variant % 2 ? -2.63 : 2.95, 7.26, -7.16);
    glow.scale.set(6.8, 3.28, 1);
    room.add(glow);
    batchStatic(room, kit);
    return {
      root: room,
      animate(time, reducedMotion, low) {
        const phase = variant * 0.71 + (reducedMotion ? 0 : time * 0.53);
        for (const { head, facing } of cameras) {
          head.rotation.set(0.27 + 0.12 * Math.sin(phase * 0.83), facing + 0.57 * Math.sin(phase), 0);
        }
        hubs.forEach(hub => { hub.rotation.z = Math.sin(phase * 0.69) * 0.17; });
        glow.visible = !low;
      },
    };
  };
}
