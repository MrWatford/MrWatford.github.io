import * as THREE from "../lib/three.module.min.js";
import { gusSurface } from "./gus-village.js?v=3";

const SWING_RANGE = 3.22;
const PUNCH_RANGE = 3;
const HALF_ANGLE = Math.PI * 0.40;
const WINDUP = 0.93;
const SECOND_WINDUP = 0.63;
const OPEN_TIME = 2.6;
const RESOLVE = 2;
const gully = [
  [-34, -15, 5.75], [-15, -9, 4.95], [-9, -4, 4.32], [-4, 2, 5.13],
  [2, 8, 5.72], [8, 15, 5.1], [15, 34, 6.2]
];
const startSky = new THREE.Color(0x626976);
const dawnSky = new THREE.Color(0xc68e7e);
const GUS_REST = new THREE.Vector3(3.25, 0.65, -3.42);
const STEVE_REST = new THREE.Vector3(-2.75, 0.28, -6.25);

function canMove(x, z) {
  const stretch = gully.find(([start, end]) => z >= start && z < end);
  return x >= -5.95 && !!stretch && x <= stretch[2] - 0.47;
}

export function createGusRiverside({ root, box, cube, face, steve, arms, legs, blade }) {
  const sky = startSky.clone();
  const stoneMap = gusSurface("stone");
  const earthMap = gusSurface("plaster");
  const paint = (color, map = null) => new THREE.MeshStandardMaterial({ color, map, roughness: 0.88 });
  const grass = paint(0x707850, earthMap);
  const hillside = paint(0x6a7062, earthMap);
  const earth = paint(0x786351, earthMap);
  const sand = paint(0xac9776, earthMap);
  const gravel = paint(0x817874, stoneMap);
  const water = new THREE.MeshStandardMaterial({ color: 0x4d7784, roughness: 0.31, metalness: 0.13 });
  const ripplePaint = new THREE.MeshBasicMaterial({ color: 0x82a1a5, transparent: true, opacity: 0.55 });
  const iron = paint(0x57505c);
  const danger = new THREE.MeshBasicMaterial({ color: 0xffa168 });
  const batches = new Map();
  function block(paint, color, x, y, z, width, height, depth) {
    if (!batches.has(paint)) batches.set(paint, []);
    batches.get(paint).push([color, x, y, z, width, height, depth]);
  }

  for (const [near, far, shore] of gully) {
    const length = far - near, center = (near + far) / 2;
    block(earth, 0xffffff, (shore - 30) / 2, -0.97, center, shore + 30, 1.85, length);
    block(grass, 0xffffff, (shore - 31.7) / 2, -0.10, center, shore + 28.3, 0.20, length);
    block(sand, 0xffffff, shore - 0.83, -0.083, center, 1.66, 0.166, length);
    block(sand, 0xb6bcbc, shore + 0.31, -0.315, center, 0.64, 0.29, length);
  }
  block(water, 0xffffff, 18.1, -0.46, 0, 28.8, 0.10, 68);
  block(earth, 0xc7c6b3, 32.6, -0.88, 0, 10.4, 1.58, 70);
  block(grass, 0xd9d9c4, 32.9, -0.044, 0, 9.8, 0.09, 70);
  for (let i = 0; i < 16; i++) {
    const z = -33 + i * 4.6;
    const x = -10.8 - i * 7 % 6 * 0.42;
    const rise = 2.3 + (i * 14 % 9) * 0.53;
    block(earth, 0xc5beac, x, rise / 2, z, 5.38, rise, 5.5);
    block(grass, 0xd5dcc0, x - 0.16, rise + 0.08, z, 5.11, 0.15, 5.55);
    block(hillside, 0xcabfc3, x - 2.3, rise + 1.34, z - 0.41, 5.35, 2.68, 4.65);
    block(grass, 0xb6c2ae, x - 2.29, rise + 2.73, z - 0.42, 5.35, 0.14, 4.69);
    block(hillside, 0xb3c0bb, 31.4 + i % 4 * 2.05, 1.26 + i % 3, z + 1.55,
      7.6, 3.25 + i % 5 * 0.88, 6.3);
  }
  for (let i = 0; i < 58; i++) {
    const z = -16 + i * 0.60;
    const side = i % 3 ? 1 : -1;
    const x = side * (3.09 + i * 11 % 15 * 0.1);
    if (!canMove(x, z)) continue;
    block(i % 5 ? grass : gravel, i % 5 ? 0xb2bc90 : 0xd4baab,
      x, 0.15 + i % 3 * 0.08, z, 0.10 + i % 4 * 0.05, 0.32 + i % 3 * 0.18, 0.13);
    if (side > 0) block(grass, 0xc7be8c, x + 0.16, 0.22, z + 0.13, 0.11, 0.44, 0.14);
  }
  // Fallen timber near the breach links the riverside entry to the storeroom behind it.
  const wood = paint(0x704c40, gusSurface("wood"));
  for (let i = 0; i < 5; i++) {
    box(root, wood, -5.14 + i % 2 * 1.1, 0.22 + i % 3 * 0.17, 11.5 + i * 0.53,
      0.4, 0.26, 2.38).rotation.y = -0.46 + i * 0.16;
  }
  const needles = paint(0x536c51);
  for (let i = 0; i < 16; i++) {
    const across = i % 3 === 0;
    const x = across ? 31 + i % 5 : -8.25 - i % 3 * 0.46;
    const z = -29 + i * 3.91;
    const height = 2.6 + i % 5 * 0.32;
    block(wood, 0xbbada5, x, height / 2, z, 0.4, height, 0.43);
    for (let tier = 0; tier < 3; tier++) {
      const width = height * (0.76 - 0.2 * tier);
      block(needles, [0xb4c1aa, 0xc5cfb2, 0xd7dcbd][tier], x, height * (0.50 + tier * 0.25),
        z, width, height * 0.28, width * 0.91);
    }
  }

  const stamp = new THREE.Object3D();
  const tint = new THREE.Color();
  for (const [material, parts] of batches) {
    const mesh = new THREE.InstancedMesh(cube, material, parts.length);
    mesh.castShadow = material !== water;
    mesh.receiveShadow = true;
    for (const [index, [color, x, y, z, w, h, d]] of parts.entries()) {
      stamp.position.set(x, y, z);
      stamp.scale.set(w, h, d);
      stamp.updateMatrix();
      mesh.setMatrixAt(index, stamp.matrix);
      mesh.setColorAt(index, tint.setHex(color));
    }
    root.add(mesh);
  }
  const ripples = new THREE.InstancedMesh(cube, ripplePaint, 46);
  for (let i = 0; i < ripples.count; i++) {
    stamp.position.set(7.1 + i * 17 % 118 * 0.18, -0.401, -25.3 + i * 1.16);
    stamp.scale.set(0.85 + i % 5 * 0.29, 0.014, 0.045);
    stamp.updateMatrix();
    ripples.setMatrixAt(i, stamp.matrix);
  }
  root.add(ripples);
  const sun = new THREE.Mesh(new THREE.CircleGeometry(1.8, 20),
    new THREE.MeshBasicMaterial({ color: 0xffdb9e, toneMapped: false, fog: false, side: THREE.DoubleSide }));
  sun.position.set(-1.2, 5.2, 37);
  sun.rotation.y = -0.29;
  root.add(sun);
  const dawn = new THREE.DirectionalLight(0xffaf79, 0);
  dawn.position.set(11, 5.5, -14);
  root.add(dawn);
  const sweep = new THREE.Group();
  sweep.name = "Riverside sweep warning";
  const sector = new THREE.Mesh(new THREE.RingGeometry(SWING_RANGE - 0.14, SWING_RANGE, 40, 1,
    Math.PI / 2 - HALF_ANGLE, HALF_ANGLE * 2), danger);
  sector.rotation.x = -Math.PI / 2;
  sweep.add(sector);
  const fan = new THREE.Mesh(new THREE.RingGeometry(0.23, SWING_RANGE - 0.13, 36, 1,
    Math.PI / 2 - HALF_ANGLE, HALF_ANGLE * 2), new THREE.MeshBasicMaterial({
    color: 0xff762f, transparent: true, opacity: 0.24, depthWrite: false
  }));
  fan.rotation.x = -Math.PI / 2;
  fan.position.y = -0.005;
  sweep.add(fan);
  root.add(sweep);

  const aim = new THREE.Vector3();
  let resolve, phase, clock, age, blows;

  function lightAt(progress) {
    sky.copy(startSky).lerp(dawnSky, progress);
    sun.visible = progress > 0;
    sun.position.y = 2.15 + progress * 2.1;
    dawn.intensity = progress * 1.75;
  }

  function reset(ending) {
    resolve = ending ? 0 : RESOLVE;
    age = clock = blows = 0;
    phase = "advance";
    sweep.visible = false;
    ripples.position.z = 0;
    lightAt(ending ? 1 : 0);
  }

  function setSwing(dx, dz, delay, next) {
    phase = next;
    clock = delay;
    aim.set(dx, 0, dz).normalize();
    if (!aim.lengthSq()) aim.set(0, 0, 1);
    const direction = Math.atan2(-aim.x, -aim.z);
    steve.rotation.y = direction;
    sweep.rotation.y = direction;
    sweep.position.set(steve.position.x, 0.026, steve.position.z);
  }

  function hit(action, player, facing, slamRange) {
    if (!resolve) return null;
    const dx = steve.position.x - player.x, dz = steve.position.z - player.z;
    const distance = Math.hypot(dx, dz);
    if (action.slam ? distance > slamRange : distance > PUNCH_RANGE ||
      -dx * Math.sin(facing) - dz * Math.cos(facing) < distance * 0.32) return null;
    if (phase !== "open") return { kind: "block", position: steve.position };
    resolve--;
    phase = "recoil";
    clock = 0.81;
    return { kind: "hit", position: steve.position, complete: resolve === 0 };
  }

  function update(dt, player, reducedMotion) {
    if (!resolve) return 0;
    age += dt;
    if (!reducedMotion) ripples.position.z = Math.sin(age * 0.52) * 0.29;
    const position = steve.position;
    const dx = player.x - position.x, dz = player.z - position.z;
    const distance = Math.hypot(dx, dz);
    clock = Math.max(0, clock - dt);
    let stride = 0, damage = 0;

    if (phase === "advance") {
      face(steve, dx, dz, dt);
      if (distance <= 2.61) {
        blows = resolve === RESOLVE ? 1 : 2;
        setSwing(dx, dz, WINDUP, "swing");
      } else {
        const step = Math.min(distance - 2.48, dt * 3.25);
        const x = position.x + dx / distance * step, z = position.z + dz / distance * step;
        if (canMove(x, z)) position.set(x, 0, z);
        else if (canMove(position.x, z)) position.z = z;
        stride = reducedMotion ? 0 : Math.sin(age * 10) * 0.31;
      }
    } else if (phase === "swing" && !clock) {
      if (distance < SWING_RANGE && dx * aim.x + dz * aim.z >= distance * Math.cos(HALF_ANGLE)) damage = 22;
      blows--;
      if (blows) setSwing(dx, dz, SECOND_WINDUP, "swing");
      else {
        phase = "open";
        clock = OPEN_TIME;
      }
    } else if (!clock) {
      phase = "advance";
    }

    sweep.visible = phase === "swing";
    blade.material = sweep.visible ? danger : iron;
    const swingLength = blows === 1 && resolve === 1 ? SECOND_WINDUP : WINDUP;
    arms[0].rotation.x = sweep.visible ? -2.35 * (1 - clock / swingLength)
      : phase === "open" ? 0.67 : phase === "recoil" ? 0.42 : stride;
    arms[0].rotation.z = sweep.visible ? -0.74 : 0;
    arms[1].rotation.x = phase === "open" ? 0.39 : -0.26;
    legs[0].rotation.x = -stride;
    legs[1].rotation.x = stride;
    return damage;
  }

  function stageEnding(time, gus) {
    const exchange = THREE.MathUtils.smoothstep(time, 0.36, 0.82);
    const collapse = THREE.MathUtils.smoothstep(time, 1.22, 3.12);
    const strike = exchange * (1 - collapse);
    gus.root.position.set(0.48 + (GUS_REST.x - 0.48) * collapse, GUS_REST.y * collapse,
      -3.08 + (GUS_REST.z + 3.08) * collapse);
    gus.root.rotation.set(-0.13 * strike, 0.23 - collapse * 0.58, collapse * Math.PI / 2);
    gus.body.rotation.x += 0.31 * strike;
    gus.arms[0].rotation.x -= strike * 1.21;
    gus.arms[1].rotation.x -= strike * 0.68;
    steve.position.set(-0.08 + (STEVE_REST.x + 0.08) * collapse, STEVE_REST.y * collapse,
      -4.78 + (STEVE_REST.z + 4.78) * collapse);
    const steveFacing = Math.PI + 0.32;
    steve.rotation.set(0, steveFacing - collapse * (steveFacing + 0.42), -collapse * Math.PI / 2);
    arms[0].rotation.x = -1.69 * exchange + 1.91 * collapse;
    arms[0].rotation.z = -0.36 * strike - 0.24 * collapse;
    arms[1].rotation.x = 0.38 * strike;
    legs[0].rotation.x = 0.18 * collapse;
    blade.material = iron;
    sweep.visible = false;
    lightAt(THREE.MathUtils.smoothstep(time, 1.82, 3.75));
  }

  return {
    sky, reset, canMove, hit, update, stageEnding,
    frameEnding(camera, target, time, wide) {
      const drift = THREE.MathUtils.smoothstep(time, 1.52, 3.75);
      if (wide) {
        camera.position.set(6.25 + drift * 3.65, 3.1 + drift * 2.3, -8.7 - drift * 3.2);
        target.set(0.03 + drift * 4.57, 1.31 - drift * 0.58, -3.8 - drift * 0.4);
      } else {
        camera.position.set(6.25 + drift * 6.75, 3.1 + drift * 2.5, -8.7 - drift * 3.4);
        target.set(0.03 + drift * 0.17, 1.32 - drift * 2.45, -3.9 - drift * 0.94);
      }
    },
    instruction(player, canSlam, slamRange) {
      if (!resolve) return "The final exchange";
      if (phase === "swing") return resolve === RESOLVE ? "Sweep · Step clear of the marked arc"
        : blows === 2 ? "First swing · Stay clear for the second" : "Second swing · Step clear of the new arc";
      if (phase === "open") {
        const distance = player.distanceToSquared(steve.position);
        if (distance <= PUNCH_RANGE ** 2) return `${canSlam ? "F or Q" : "F"} · Counter while Steve recovers`;
        return canSlam && distance <= slamRange ** 2
          ? "Close in now or counter with a slam" : "Close in while Steve recovers";
      }
      if (phase === "recoil") return "Steve staggers back";
      return "Watch Steve’s blade";
    },
    get resolve() { return resolve; },
    get maxResolve() { return RESOLVE; }
  };
}
