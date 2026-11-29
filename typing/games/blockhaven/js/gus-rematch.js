import * as THREE from "../lib/three.module.min.js";
import { gusSurface } from "./gus-village.js?v=3";

const GUARD = 2;
const OPEN_TIME = 2.8;
const EXIT_Z = -12.55;
const SWEEP = { windup: 0.83, range: 3.25, damage: 22 };
const CHARGE = { windup: 1.08, reach: 5.8, halfWidth: 1.35, duration: 0.30, damage: 28 };
const canMove = (x, z) => Math.abs(x) <= 5.78 && z >= -11.38 && z <= 13.8;

export function createGusRematch({ root, box, face, steve, arms, legs, blade, shield }) {
  const stone = gusSurface("stone");
  const timber = gusSurface("wood");
  const paint = (color, map = null) => new THREE.MeshStandardMaterial({ color, map, roughness: 0.83 });
  const basalt = paint(0x54444b, stone);
  const trim = paint(0x807074, stone);
  const dark = paint(0x33313d, stone);
  const iron = paint(0x55505c);
  const wood = paint(0x65433a, timber);
  const brass = paint(0xa17850);
  const fire = new THREE.MeshBasicMaterial({ color: 0xffb36c });
  const daylight = new THREE.MeshBasicMaterial({ color: 0x92a8b7 });
  const warningPaint = new THREE.MeshBasicMaterial({ color: 0xfb9d61 });

  box(root, basalt, 0, -0.39, 0, 15.4, 0.7, 30);
  for (let z = -13; z <= 15; z += 3.5) {
    box(root, trim, 0, -0.08, z, 14.95, 0.16, 3.45);
    for (const side of [-1, 1]) box(root, dark, side * 3.27, 0, z, 0.45, 0.026, 3.45).castShadow = false;
  }
  for (const side of [-1, 1]) {
    box(root, dark, side * 7.6, 3.2, -1.0, 1.02, 6.4, 28.4);
    for (const z of [-10.7, -5.2, 0.7, 6.6, 12.6]) {
      box(root, basalt, side * 6.96, 2.96, z, 0.84, 5.92, 0.83);
      box(root, trim, side * 6.96, 0.31, z, 1.05, 0.62, 1.16);
      box(root, trim, side * 6.71, 5.5, z, 1.49, 0.36, 1.2);
      box(root, iron, side * 6.5, 2.84, z, 0.33, 0.54, 0.46);
      box(root, fire, side * 6.29, 2.84, z, 0.13, 0.32, 0.29).castShadow = false;
    }
    for (const z of [-8.3, -4.3, 2.3, 7.75]) {
      box(root, wood, side * 6.53, 0.55, z, 1.04, 1.1, 1.24);
      box(root, iron, side * 6.53, 1.08, z, 1.09, 0.13, 1.3);
      box(root, brass, side * 5.994, 0.68, z, 0.07, 0.32, 0.33);
      if (z < 0) box(root, wood, side * 6.53, 1.48, z, 0.86, 0.72, 1.03);
    }
  }
  box(root, dark, 0, 6.66, -1.6, 15.95, 0.34, 29.7);
  box(root, basalt, 0, 3.1, 15.55, 15.4, 6.2, 0.72);
  for (const side of [-1, 1]) {
    box(root, basalt, side * 5.33, 2.85, EXIT_Z, 4.65, 5.7, 1.18);
    box(root, trim, side * 2.85, 2.51, EXIT_Z + 0.32, 0.68, 5.02, 1.1);
  }
  box(root, trim, 0, 5.18, EXIT_Z, 6.3, 0.77, 1.38);
  box(root, daylight, 0, 3.0, -19.2, 17, 8, 0.15).castShadow = false;
  box(root, basalt, 0, -0.09, -14.61, 6, 0.18, 3.02);
  const hillside = paint(0x637769, stone);
  for (const [x, y, width, height] of [[-5.4, 0.53, 6.1, 2.2], [-4.55, 1.82, 4.4, 0.65], [5.25, 0.24, 6.3, 1.34]]) {
    box(root, hillside, x, y, -17.8, width, height, 2.12);
  }
  for (const [color, strength, x, y, z, distance] of [
    [0xffb37a, 52, 3.8, 3.95, 4.6, 13],
    [0xff8e5e, 37, -4.22, 3.06, -5.5, 12],
    [0xafd9f5, 45, 0.35, 3.8, -13.6, 12]
  ]) {
    const light = new THREE.PointLight(color, strength, distance, 2);
    light.position.set(x, y, z);
    root.add(light);
  }
  const exit = new THREE.Group();
  exit.name = "Rematch exit barricade";
  root.add(exit);
  const panels = Array.from({ length: 6 }, (_, i) => box(exit, i % 2 ? wood : dark,
    (i - 2.5) * 0.83, 2.18, EXIT_Z, 0.79, 4.36, 0.46));
  const brace = box(exit, iron, 0, 1.93, EXIT_Z + 0.29, 4.97, 0.37, 0.21);
  const droppedShield = box(root, iron, 0, 0.1, 0, 0.66, 0.13, 0.81);
  droppedShield.rotation.y = -0.45;

  const sweep = new THREE.Mesh(new THREE.RingGeometry(SWEEP.range - 0.16, SWEEP.range, 44), warningPaint);
  sweep.name = "Steve rematch sweep";
  sweep.rotation.x = -Math.PI / 2;
  root.add(sweep);
  const lane = new THREE.Group();
  lane.name = "Steve charge lane";
  const chargePaint = new THREE.MeshBasicMaterial({ color: 0xffbe68, transparent: true, opacity: 0.77 });
  for (const side of [-1, 1]) {
    box(lane, chargePaint, side * CHARGE.halfWidth, 0, -CHARGE.reach / 2, 0.12, 0.012, CHARGE.reach).castShadow = false;
  }
  for (let i = 1; i < 5; i++) {
    const arrow = box(lane, chargePaint, 0, 0, -i * 1.15, 0.34, 0.012, 0.34);
    arrow.rotation.y = Math.PI / 4;
    arrow.castShadow = false;
  }
  root.add(lane);

  const aim = new THREE.Vector3();
  const anchor = new THREE.Vector3();
  let guard, phase, clock, age, chargeDistance, chargeHit;

  function reset() {
    guard = GUARD;
    phase = "guard";
    clock = age = 0;
    sweep.visible = lane.visible = false;
    droppedShield.visible = false;
    shield.visible = true;
    brace.visible = true;
    for (const [i, panel] of panels.entries()) {
      panel.position.set((i - 2.5) * 0.83, 2.18, EXIT_Z);
      panel.rotation.set(0, 0, 0);
    }
  }

  function open() {
    phase = "open";
    clock = OPEN_TIME;
    sweep.visible = lane.visible = false;
  }

  function hit(action, player, facing, slamRange) {
    if (!guard) return null;
    const dx = steve.position.x - player.x, dz = steve.position.z - player.z;
    const distance = Math.hypot(dx, dz);
    if (distance > (action.slam ? slamRange : 3) ||
        (!action.slam && -dx * Math.sin(facing) - dz * Math.cos(facing) < distance * 0.32)) return null;
    if (phase === "lunge") return { kind: "block", position: steve.position };
    if (action.slam) {
      if (phase === "open") return null;
      open();
      return { kind: "open", position: steve.position };
    }
    if (phase !== "open") return { kind: "block", position: steve.position };
    guard--;
    phase = "recover";
    clock = 0.93;
    shield.visible = guard === GUARD;
    if (guard === GUARD - 1) {
      droppedShield.position.set(THREE.MathUtils.clamp(steve.position.x + 0.7, -5.85, 5.85), 0.11, steve.position.z - 0.58);
      droppedShield.visible = true;
    }
    return { kind: "hit", position: steve.position, complete: guard === 0 };
  }

  function update(dt, player, reducedMotion) {
    if (!guard) return 0;
    age += dt;
    const position = steve.position;
    const dx = player.x - position.x, dz = player.z - position.z;
    const distance = Math.hypot(dx, dz);
    clock = Math.max(0, clock - dt);
    let damage = 0, stride = 0;
    if (phase === "guard") {
      face(steve, dx, dz, dt);
      if (distance <= (guard === GUARD ? 2.48 : 4.65)) {
        phase = guard === GUARD ? "sweep" : "aim";
        clock = guard === GUARD ? SWEEP.windup : CHARGE.windup;
        if (phase === "aim") {
          aim.set(dx, 0, dz).normalize();
          if (!distance) aim.set(0, 0, 1);
          anchor.copy(position);
          lane.position.set(position.x, 0.028, position.z);
          lane.rotation.y = Math.atan2(-aim.x, -aim.z);
          steve.rotation.y = lane.rotation.y;
        }
      } else {
        const step = Math.min(distance - 2.3, 2.8 * dt);
        position.x += dx / distance * step;
        position.z += dz / distance * step;
        stride = reducedMotion ? 0 : Math.sin(age * 10.5) * 0.31;
      }
    } else if (phase === "sweep" && clock === 0) {
      if (distance < SWEEP.range) damage = SWEEP.damage;
      phase = "recover";
      clock = 0.84;
    } else if (phase === "aim" && clock === 0) {
      phase = "lunge";
      clock = CHARGE.duration;
      chargeDistance = 0;
      chargeHit = false;
    } else if (phase === "lunge") {
      const next = (1 - clock / CHARGE.duration) * CHARGE.reach;
      const px = player.x - anchor.x, pz = player.z - anchor.z;
      const forward = px * aim.x + pz * aim.z;
      const sideways = Math.abs(px * aim.z - pz * aim.x);
      const x = anchor.x + aim.x * next, z = anchor.z + aim.z * next;
      const inside = canMove(x, z);
      if (inside && !chargeHit && sideways < CHARGE.halfWidth &&
          forward >= chargeDistance - 0.65 && forward <= next + 0.65) {
        chargeHit = true;
        damage = CHARGE.damage;
      }
      if (inside) {
        position.x = x;
        position.z = z;
        chargeDistance = next;
      }
      if (!inside || clock === 0) {
        if (!chargeHit) open();
        else {
          phase = "recover";
          clock = 0.85;
        }
      }
    } else if (clock === 0) {
      phase = "guard";
    }
    sweep.visible = phase === "sweep";
    sweep.position.set(position.x, 0.027, position.z);
    lane.visible = phase === "aim" || phase === "lunge";
    blade.material = sweep.visible || lane.visible ? warningPaint : iron;
    arms[0].rotation.x = phase === "sweep" ? -2.25 * (1 - clock / SWEEP.windup)
      : lane.visible ? -0.54 : phase === "open" ? 0.55
        : phase === "recover" ? 0.85 * THREE.MathUtils.smoothstep(clock, 0.62, 0.87) : stride;
    arms[0].rotation.z = phase === "sweep" ? -0.58 : 0;
    arms[1].rotation.x = phase === "open" ? 0.48 : -0.79;
    legs[0].rotation.x = -stride;
    legs[1].rotation.x = stride;
    return damage;
  }

  function stageBreakout(time, gus) {
    const push = THREE.MathUtils.smoothstep(time, 0.10, 1.98);
    const impact = THREE.MathUtils.smoothstep(time, 0.47, 0.80);
    const release = THREE.MathUtils.smoothstep(time, 0.91, 1.64);
    gus.root.position.set(0, 0, -6.35 - push * 5.1);
    gus.root.rotation.y = 0;
    gus.body.rotation.x += impact * (1 - release) * 0.41;
    gus.arms[0].rotation.x -= impact * (1 - release) * 1.35;
    gus.arms[1].rotation.x -= impact * (1 - release) * 1.19;
    steve.position.set(0.2 + push * 0.52, 0, -8.2 - push * 5.45);
    steve.rotation.set(0, Math.PI, push * 0.42);
    arms[0].rotation.x = 0.75;
    arms[1].rotation.x = 0.4;
    blade.material = iron;
    sweep.visible = lane.visible = false;
    const debris = THREE.MathUtils.smoothstep(time, 1.21, 2.35);
    brace.visible = debris === 0;
    for (const [i, panel] of panels.entries()) {
      const side = i < 3 ? -1 : 1;
      panel.position.x = (i - 2.5) * 0.83 + side * debris * 2.1;
      panel.position.y = 2.18 - debris * (1.64 + i % 3 * 0.12);
      panel.position.z = EXIT_Z - debris * (0.28 + i % 3 * 0.49);
      panel.rotation.z = side * debris * (1.0 + i % 2 * 0.45);
    }
  }

  return {
    reset, hit, update, stageBreakout, canMove,
    frameBreakout(time, camera, target) {
      const push = THREE.MathUtils.smoothstep(time, 0.95, 2.45);
      camera.position.set(-4.9 + push * 0.27, 2.86 + push * 0.23, -6.12 - push * 4.76);
      target.set(0.04, 1.57, -8.6 - push * 3.35);
    },
    fitCamera(camera) {
      const position = camera.position;
      position.x = THREE.MathUtils.clamp(position.x, -6.37, 6.37);
      position.y = Math.min(position.y, 6.02);
      position.z = THREE.MathUtils.clamp(position.z, -11.4, 14.85);
    },
    instruction(player, canSlam) {
      if (!guard) return "Steve is driven toward the exit";
      if (phase === "open") return player.distanceToSquared(steve.position) <= 3 ** 2
        ? "F · Strike while Steve is open" : "Close in while Steve is open";
      if (phase === "sweep") return "Wide sweep · Step outside the ring";
      if (phase === "aim" || phase === "lunge") return "Charge · Step out of the marked lane";
      if (phase === "recover") return "Steve recovers his footing";
      return guard === GUARD
        ? canSlam ? "Q · Break Steve’s guard" : "Keep clear until the slam is ready"
        : "Steve has lost his shield";
    },
    get guard() { return guard; },
    get maxGuard() { return GUARD; }
  };
}
