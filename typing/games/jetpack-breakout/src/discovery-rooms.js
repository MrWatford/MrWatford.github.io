import * as T from '../lib/three.module.min.js';
import { batchStatic } from './kit.js';
import { ROOM_SIZE } from './sectors.js';

export function buildDiscoveryRoom(kit, discovery) {
  const root = new T.Group();
  const shell = kit.group(root);
  const display = kit.group(root, 0, 0, -4.8);
  const color = new T.Color(discovery.color);
  const surface = kit.material(color.clone().multiplyScalar(0.24), { metalness: 0.58, roughness: 0.33 });
  const shadow = kit.material(color.clone().multiplyScalar(0.07), { metalness: 0.28 });
  const metal = kit.material(color.clone().multiplyScalar(0.6), { metalness: 0.49, roughness: 0.42 });
  const light = kit.unlit(color);
  const crystal = kit.own(new T.OctahedronGeometry(1));
  const ring = kit.own(new T.TorusGeometry(1, 0.048, 8, 36));
  const sign = kit.texture(768, 128, ctx => {
    ctx.fillStyle = '#07191f'; ctx.fillRect(0, 0, 768, 128);
    ctx.fillStyle = '#' + color.getHexString(); ctx.fillRect(18, 21, 10, 84);
    ctx.font = '600 22px monospace'; ctx.fillText('NEXUS / CLASSIFIED', 52, 43);
    ctx.font = '800 46px system-ui'; ctx.fillText(discovery.name, 52, 99, 665);
  });
  kit.mesh(shell, kit.own(new T.PlaneGeometry(7.68, 1.28)), kit.unlit(0xffffff, { map: sign }), 0, 6.94, -6.65);
  kit.box(shell, shadow, 0, 4.2, -7.4, ROOM_SIZE, 8.4, 0.35);
  kit.box(shell, surface, 0, -0.19, -1.7, ROOM_SIZE, 0.38, 13.5);
  kit.box(shell, shadow, 0, 8.62, -2.3, ROOM_SIZE, 0.42, 10);
  for (const side of [-1, 1]) {
    kit.box(shell, surface, side * 6.85, 4.2, -6.4, 0.8, 8.4, 1.25);
    kit.box(shell, light, side * 6.85, 4.2, -5.72, 0.064, 7.2, 0.06);
    kit.box(shell, light, side * 3.72, 0.032, -2.25, 6.9, 0.024, 0.05);
  }
  const animate = [];
  const pedestal = (x, radius, height) => {
    kit.tube(display, surface, x, height / 2, 0, radius, height);
    kit.tube(display, light, x, height, 0, radius * 0.89, 0.045);
  };
  const spin = (mesh, rate) => animate.push(time => { mesh.rotation.y = time * rate; });

  switch (discovery.shape) {
    case 'vault': {
      pedestal(0, 2.55, 0.58);
      const door = kit.group(display, 0, 3.32, -0.74);
      kit.ellipsoid(door, metal, 0, 0, 0, 2.16, 2.16, 0.25);
      kit.mesh(door, ring, light, 0, 0, 0.28, 1.86, 1.86, 1.86);
      const lock = kit.group(door, 0, 0, 0.37);
      kit.box(lock, light, 0, 0, 0, 1.3, 0.13, 0.08);
      kit.box(lock, light, 0, 0, 0, 0.13, 1.3, 0.08);
      animate.push(time => { lock.rotation.z = time * 0.7; });
      for (const side of [-1, 1]) {
        for (let index = 0; index < 14; index++) {
          const pile = kit.tube(display, metal, side * (2.9 + index % 4 * 0.69), 0.12 + index * 0.014, (index % 3) * 0.29, 0.31, 0.15 + (index % 6) * 0.11);
          pile.rotation.z = index * 0.07;
        }
      }
      break;
    }
    case 'craft': {
      pedestal(0, 2.35, 0.46);
      const craft = kit.group(display, 0, 3.7, 0);
      kit.ellipsoid(craft, metal, 0, 0, 0, 3.05, 0.54, 1.44);
      kit.ellipsoid(craft, shadow, 0, 0.54, 0, 1.42, 0.84, 0.96);
      kit.ellipsoid(craft, light, 0, -0.41, 0, 2.35, 0.065, 1.11);
      for (let index = 0; index < 8; index++) {
        const theta = index * Math.PI / 4;
        kit.ellipsoid(craft, light, 2.6 * Math.cos(theta), 0, 1.28 * Math.sin(theta), 0.15, 0.1, 0.17);
      }
      animate.push(time => { craft.position.y = 3.7 + 0.19 * Math.sin(time * 2); craft.rotation.y = time * 0.52; });
      break;
    }
    case 'dinosaur': {
      for (const x of [-5, -3, 2.8, 5]) {
        kit.tube(display, shadow, x, 1.8, -0.8, 0.21, 3.6);
        for (let leaf = 0; leaf < 3; leaf++) kit.ellipsoid(display, surface, x + (leaf - 1) * 0.56, 3.35 - leaf * 0.4, -0.7, 0.84, 0.53, 0.45);
      }
      const body = kit.group(display, -0.45, 3.2, 0.32);
      kit.ellipsoid(body, metal, 0, 0, 0, 2.2, 1.1, 0.76);
      const tail = kit.group(body, -1.48, 0.05, 0);
      kit.ellipsoid(tail, metal, -1.38, 0.32, 0, 1.92, 0.4, 0.33).rotation.z = -0.24;
      const head = kit.group(body, 1.45, 1.0, 0);
      kit.ellipsoid(head, metal, 0.46, 0.37, 0, 1.21, 0.65, 0.59);
      kit.ellipsoid(head, shadow, 0.75, 0.04, 0, 0.91, 0.2, 0.54);
      kit.ellipsoid(head, light, 0.66, 0.6, 0.5, 0.15, 0.11, 0.06);
      const legs = [-1, 1].map(side => {
        const leg = kit.group(body, -0.68 + side * 0.81, -0.72, side * 0.43);
        kit.ellipsoid(leg, metal, 0, -0.88, 0, 0.41, 1.16, 0.37);
        kit.ellipsoid(leg, metal, 0.24, -2.04, 0, 0.57, 0.22, 0.42);
        return leg;
      });
      animate.push(time => {
        body.position.x = -0.45 + 0.7 * Math.sin(time * 0.7);
        head.rotation.z = 0.18 * Math.sin(time * 1.7);
        tail.rotation.y = 0.24 * Math.sin(time * 2.1);
        legs.forEach((leg, index) => { leg.rotation.z = 0.11 * Math.sin(time * 2.1 + index * Math.PI); });
      });
      break;
    }
    case 'rift': {
      const portal = kit.group(display, -2.0, 3.54, -0.55);
      kit.mesh(portal, ring, light, 0, 0, 0, 2.57, 2.57, 2.57);
      const shards = kit.group(portal);
      for (let index = 0; index < 12; index++) {
        const theta = index * Math.PI / 6;
        kit.mesh(shards, crystal, index % 2 ? light : metal, 1.78 * Math.cos(theta), 1.78 * Math.sin(theta), 0.11, 0.24, 0.40, 0.22).rotation.z = theta;
      }
      const stars = kit.group(display, 3.6, 3.9, 0.07);
      for (let index = 0; index < 22; index++) {
        const x = (index * 19 % 41) * 0.11 - 2.2;
        const y = (index * 13 % 37) * 0.13 - 2.3;
        kit.box(stars, index % 3 ? light : metal, x, y, 0.02, 0.08 + index % 4 * 0.036, 0.08, 0.055);
      }
      for (const x of [-4.9, -3, -1, 1, 3, 5]) kit.box(display, light, x, 0.12, 0.68, 0.035, 0.018, 2.75);
      animate.push(time => { shards.rotation.z = time * 0.66; stars.position.y = 3.9 + 0.18 * Math.sin(time * 1.9); });
      break;
    }
    case 'titan': {
      const machine = kit.group(display, 0, 0.3, 0);
      kit.box(machine, surface, 0, 3.91, 0, 3.44, 2.22, 1.54);
      const head = kit.group(machine, 0, 5.46, 0.09);
      kit.box(head, metal, 0, 0, 0, 1.61, 1.19, 1.24);
      kit.box(head, light, 0, 0.16, 0.66, 1.1, 0.12, 0.08);
      kit.mesh(machine, crystal, light, 0, 3.94, 0.87, 0.43, 0.61, 0.22);
      for (const side of [-1, 1]) {
        kit.box(machine, metal, side * 0.94, 1.57, 0, 0.96, 2.55, 1.21);
        kit.box(machine, surface, side * 0.94, 0.29, 0.29, 1.36, 0.52, 1.7);
        const arm = kit.group(machine, side * 2.02, 4.44, 0);
        kit.ellipsoid(arm, metal, 0, 0, 0, 0.63, 0.58, 0.64);
        kit.box(arm, surface, 0, -1.08, 0, 0.78, 1.91, 0.93);
        kit.box(arm, light, 0, -1.33, 0.49, 0.37, 0.094, 0.03);
        animate.push(time => { arm.rotation.z = side * (0.08 + 0.12 * Math.sin(time * 1.7)); });
      }
      animate.push(time => { head.rotation.y = 0.38 * Math.sin(time * 1.1); });
      break;
    }
    case 'holiday': {
      const leaves = kit.own(new T.ConeGeometry(1, 1, 18));
      for (const [x, scale] of [[-3.4, 1.15], [0, 1.4], [3.45, 0.88]]) {
        for (let tier = 0; tier < 3; tier++) kit.mesh(display, leaves, metal, x, (1.15 + tier * 0.83) * scale, 0, (1.17 - tier * 0.26) * scale, 1.66 * scale, scale);
        const star = kit.mesh(display, crystal, light, x, 3.89 * scale, 0, 0.23, 0.46, 0.25);
        spin(star, 1.2);
        for (let index = 0; index < 3; index++) {
          const gift = kit.box(display, index % 2 ? metal : surface, x + (index - 1) * 0.69, 0.28, 1.04, 0.55, 0.53, 0.55);
          gift.rotation.y = index * 0.5;
        }
      }
      break;
    }
    case 'archive': {
      const labels = ['BLOCKHAVEN', 'APEX RACING', 'ROBLUX'];
      for (const [index, x] of [-4.2, 0, 4.2].entries()) {
        pedestal(x, 1.36, 1.12);
        const label = kit.texture(256, 48, ctx => {
          ctx.fillStyle = '#0d222e'; ctx.fillRect(0, 0, 256, 48);
          ctx.fillStyle = '#a0efff'; ctx.font = '800 22px monospace'; ctx.textAlign = 'center'; ctx.fillText(labels[index], 128, 31);
        });
        kit.mesh(display, kit.own(new T.PlaneGeometry(2.56, 0.48)), kit.unlit(0xffffff, { map: label }), x, 0.72, 1.39);
      }
      const voxel = kit.group(display, -4.2, 1.3, 0);
      for (let index = 0; index < 8; index++) kit.box(voxel, index % 2 ? light : metal, index % 3 * 0.42 - 0.4, 0.2 + Math.floor(index / 3) * 0.39, 0, 0.37, 0.37, 0.37);
      const car = kit.group(display, 0, 1.47, 0);
      kit.box(car, metal, 0, 0.13, 0, 2.05, 0.35, 0.68);
      kit.box(car, light, 0.29, 0.42, 0, 0.63, 0.27, 0.53);
      for (const x of [-0.68, 0.69]) for (const z of [-0.35, 0.35]) kit.ellipsoid(car, shadow, x, 0, z, 0.27, 0.27, 0.135);
      const token = kit.mesh(display, ring, light, 4.2, 2.16, 0, 0.65, 0.65, 0.65);
      spin(voxel, 0.6); spin(car, 0.44); spin(token, 1.3);
      break;
    }
    case 'prototype': {
      pedestal(0, 2.18, 0.57);
      const engine = kit.group(display, 0, 3.17, 0);
      kit.mesh(engine, crystal, light, 0, 0, 0, 0.74, 1.96, 0.71);
      for (const side of [-1, 1]) {
        kit.tube(engine, metal, side * 1.12, -0.12, 0, 0.41, 2.78);
        kit.mesh(engine, crystal, light, side * 1.12, -1.65, 0, 0.22, 0.63, 0.23);
      }
      kit.mesh(display, ring, light, 0, 3.2, -0.31, 2.21, 2.21, 2.21);
      spin(engine, 0.76);
      break;
    }
  }
  batchStatic(shell, kit);
  batchStatic(display, kit);
  return { root, animate(time, reducedMotion) { for (const update of animate) update(reducedMotion ? 0 : time); } };
}
