import * as T from '../lib/three.module.min.js';
import { CLASSIC_ROCKET } from './jetpacks.js';
import { createJetpackSlot } from './jetpack-model.js';
import { CLASSIC_DAREDEVIL } from './outfits.js';
import { createOutfitFitting } from './outfit-model.js';
import { buildPilotHead } from './pilot-head.js';
import { fabricNormal, makeClothLimb } from './pilot-skin.js';

const sleeve = [[0.05, 0.034, 0.038], [0.024, 0.074, 0.078], [-0.032, 0.089, 0.096],
  [-0.093, 0.086, 0.091], [-0.155, 0.073, 0.078], [-0.199, 0.075, 0.079],
  [-0.227, 0.075, 0.076], [-0.26, 0.073, 0.069, 0.006], [-0.294, 0.071, 0.067, 0.003],
  [-0.335, 0.062, 0.060], [-0.364, 0.054, 0.051], [-0.369, 0.011, 0.011]];
const trousers = [[0.061, 0.048, 0.049], [0.028, 0.079, 0.080], [-0.034, 0.096, 0.099],
  [-0.105, 0.092, 0.102], [-0.179, 0.081, 0.086], [-0.237, 0.077, 0.079],
  [-0.274, 0.079, 0.085], [-0.31, 0.075, 0.081], [-0.371, 0.071, 0.077, -0.005],
  [-0.426, 0.063, 0.072], [-0.48, 0.061, 0.064], [-0.497, 0.019, 0.018]];

function joint(parent, x, y) {
  const bone = new T.Bone();
  bone.position.set(x, y, 0);
  parent.add(bone);
  return bone;
}

export function createPilot(kit, scene, palette) {
  const root = kit.group(scene);
  const lean = kit.group(root, 0, 0.74, 0);
  const collar = kit.material(0x202c36);
  const weave = fabricNormal(kit);
  const orange = kit.material(0xeb6325, { roughness: 0.69, normalMap: weave, normalScale: new T.Vector2(0.42, 0.42) });
  const seams = kit.material(0x922e19, { roughness: 0.8 });
  const pants = kit.material(0x263746, { roughness: 0.85, normalMap: weave, normalScale: new T.Vector2(0.36, 0.36) });
  const rubber = kit.material(0x121920, { roughness: 0.9 });
  const gloves = kit.material(0xca8c66, { roughness: 0.8 });

  const waist = kit.lathe([[0, -0.14], [0.18, -0.13], [0.207, -0.04], [0.2, 0.07], [0, 0.1]]);
  kit.mesh(lean, waist, pants, 0, 0, 0, 1, 1, 0.76);
  const jacket = kit.lathe([[0, -0.02], [0.166, 0], [0.185, 0.028], [0.176, 0.10], [0.192, 0.158],
    [0.219, 0.215], [0.238, 0.29], [0.232, 0.350], [0.198, 0.404], [0.158, 0.431], [0.104, 0.458], [0, 0.458]], 32);
  kit.mesh(lean, jacket, orange, 0, 0.014, 0, 1, 1, 0.68);
  kit.tube(lean, collar, 0, 0.443, 0, 0.123, 0.085, 0.099);
  kit.tube(lean, rubber, 0, 0.023, 0, 0.185, 0.056, 0.143);
  const buckle = kit.bevel(0.095, 0.07, 0.024, 0.014);
  kit.mesh(lean, buckle, palette.silver, 0, 0.026, 0.143);
  kit.box(lean, seams, 0, 0.237, 0.15, 0.022, 0.324, 0.017);
  const patch = kit.bevel(0.096, 0.048, 0.012, 0.012);
  kit.mesh(lean, patch, palette.ink, 0.113, 0.313, 0.146);
  kit.box(lean, palette.cyan, 0.112, 0.313, 0.157, 0.059, 0.008, 0.007);

  const { head, hair, goggles, lens, animate } = buildPilotHead(kit, lean, palette);
  const harness = kit.group(lean);
  harness.name = 'classic-flight-harness';
  const webbing = kit.material(0x344956, { roughness: 0.78, normalMap: weave });
  const stitch = kit.material(0xbca185, { roughness: 0.85 });
  for (const side of [-1, 1]) {
    const shoulderStrap = kit.box(harness, webbing, side * 0.146, 0.323, 0.123, 0.041, 0.186, 0.025);
    shoulderStrap.rotation.set(0.13, side * 0.36, -side * 0.16);
    kit.box(harness, webbing, side * 0.139, 0.124, 0.110, 0.039, 0.211, 0.025).rotation.y = side * 0.54;
    kit.mesh(harness, buckle, palette.silver, side * 0.146, 0.233, 0.143, 0.56, 0.43, 0.62);
    for (let index = 0; index < 4; index++) {
      kit.box(harness, stitch, side * 0.142, 0.143 + index * 0.015, 0.130, 0.009, 0.003, 0.003);
    }
    kit.mesh(harness, patch, collar, side * 0.167, -0.002, 0.105, 0.70, 1.5, 1.9).rotation.y = side * 0.62;
  }
  kit.box(harness, webbing, 0, 0.225, 0.155, 0.206, 0.025, 0.016);
  kit.mesh(harness, buckle, palette.silver, 0.017, 0.225, 0.169, 0.64, 0.52, 0.78);

  const armSegments = [];
  const legSegments = [];
  const toe = kit.bevel(0.164, 0.13, 0.27, 0.043);
  for (const side of [-1, 1]) {
    const shoulder = joint(lean, side * 0.22, 0.33);
    const elbow = joint(shoulder, 0, -0.211);
    makeClothLimb(kit, lean, shoulder, elbow, orange, sleeve, 'jett-sleeve', 0.083);
    kit.tube(elbow, collar, 0, -0.161, 0, 0.061, 0.062);
    kit.mesh(elbow, buckle, palette.silver, side * 0.039, -0.155, 0.043, 0.32, 0.46, 0.45);
    kit.ellipsoid(elbow, rubber, 0, -0.211, 0.005, 0.049, 0.061, 0.048);
    for (let digit = 0; digit < 3; digit++) {
      kit.ellipsoid(elbow, gloves, (digit - 1) * 0.023, -0.246, 0.020, 0.015, 0.026, 0.023);
    }
    kit.ellipsoid(elbow, rubber, -side * 0.044, -0.224, 0.022, 0.019, 0.028, 0.019).rotation.z = -side * 0.38;
    armSegments.push({ shoulder, elbow });

    const hip = joint(lean, side * 0.104, -0.075);
    const knee = joint(hip, 0, -0.273);
    makeClothLimb(kit, lean, hip, knee, pants, trousers, 'jett-trouser-leg', 0.092);
    kit.mesh(knee, buckle, palette.silver, 0, -0.028, 0.061, 1.1, 1.4, 1.1);
    kit.mesh(knee, toe, palette.ink, 0, -0.259, 0.055);
    kit.mesh(knee, toe, rubber, 0, -0.311, 0.058, 1.065, 0.35, 1.05);
    for (const z of [-0.046, 0.014, 0.075, 0.136, 0.175]) {
      kit.box(knee, rubber, 0, -0.327, z, 0.167, 0.016, 0.026);
    }
    kit.mesh(knee, patch, collar, 0, -0.192, 0.078, 1.3, 1.66, 0.79).rotation.x = -0.13;
    kit.mesh(knee, patch, palette.safety, 0, -0.22, 0.132, 1, 0.26, 1);
    legSegments.push({ hip, knee });
  }

  const packMount = kit.group(lean, 0, 0.23, -0.201);
  const slot = createJetpackSlot(packMount, true);
  const fitting = createOutfitFitting({ lean, head, hair, goggles, arms: armSegments, legs: legSegments,
    materials: { jacket: orange, seam: seams, trousers: pants, lenses: lens, gloves } });

  const iceShell = kit.bevel(0.84, 1.69, 0.94, 0.12);
  const iceFace = kit.material(0x90dafa, {
    transparent: true, opacity: 0.53, depthWrite: false, roughness: 0.24, metalness: 0.17,
    emissive: 0x31aacd, emissiveIntensity: 0.20,
  });
  const ice = kit.mesh(root, iceShell, iceFace, 0, 0.83, -0.065);
  ice.name = 'cryo-shell';

  function pose({ time, x, y, vy, grounded, active, thrust, menu, ridePose, crashTime, frozen, shocked, knockedBack, shorted, crushed, intercepted,
    reducedMotion, reducedFlashing, jetpack = CLASSIC_ROCKET, outfit = CLASSIC_DAREDEVIL, previewRotation, showJetpack = true,
    reach = 0, drone, steam, warped, cinematicIdle = false, landingAge = Infinity, closeCallAge = Infinity, celebration }) {
    root.position.set(x, y, 0.02);
    root.scale.setScalar(menu && previewRotation === undefined ? 2.85 : 1);
    const displayAngle = jetpack === CLASSIC_ROCKET ? -0.51 : -0.86;
    root.rotation.y = menu ? displayAngle + (reducedMotion ? 0 : Math.sin(time * 0.48) * 0.13) : 1.35;
    if (previewRotation !== undefined) root.rotation.y = previewRotation;
    const run = active && grounded && !crashTime;
    const idle = menu || cinematicIdle;
    const stride = time * 15;
    const breath = reducedMotion || frozen ? 0 : Math.sin(time * 2.4) * 0.012;
    const landing = run && !reducedMotion && landingAge < 0.24 ? Math.sin(Math.max(0, landingAge) / 0.24 * Math.PI) : 0;
    const adjustment = menu && previewRotation === undefined && !reducedMotion
      ? Math.sin(T.MathUtils.smoothstep(time % 8, 4.7, 6.1) * Math.PI) : 0;
    lean.position.y = 0.74 + (run ? Math.sin(stride * 2) * 0.026 : breath) - landing * 0.083;
    lean.rotation.x = idle ? 0.01 : run ? 0.13 + landing * 0.16 : 0.11 - vy * 0.045;
    lean.rotation.y = menu ? -0.1 : 0;
    head.rotation.y = menu ? 0.32 + (reducedMotion ? 0 : Math.sin(time * 0.95) * 0.12) : -0.11;
    head.rotation.x = run ? -0.12 : -lean.rotation.x * 0.45;
    for (let index = 0; index < 2; index++) {
      const swing = Math.sin(stride + index * Math.PI);
      const { shoulder, elbow } = armSegments[index];
      const { hip, knee } = legSegments[index];
      shoulder.rotation.x = run ? -swing * 0.57 : idle ? -0.12 : 0.42 + index * 0.28;
      shoulder.rotation.z = index ? 0.18 : -0.18;
      elbow.rotation.x = run ? -0.83 : idle ? -0.19 : -0.34;
      hip.rotation.x = run ? 0.69 * swing : idle ? -0.06 + index * 0.12 : -0.54 + index * 0.42;
      knee.rotation.x = run ? Math.max(0.02, -swing * 0.99) + landing * 0.21 : idle ? 0.035 : 0.8 - index * 0.19;
    }
    goggles.position.y = adjustment * 0.029;
    goggles.rotation.x = adjustment * -0.18;
    if (adjustment > 0) {
      const { shoulder, elbow } = armSegments[1];
      shoulder.rotation.x -= adjustment * 1.19;
      shoulder.rotation.z -= adjustment * 0.36;
      elbow.rotation.x -= adjustment * 1.32;
    }
    if (ridePose === 'velocity' || ridePose === 'dragon' || ridePose === 'alien' || ridePose === 'wrecking-pod') {
      lean.rotation.x = ridePose === 'velocity' ? 0.49 : 0.31;
      head.rotation.x = -0.32;
      for (const { shoulder, elbow } of armSegments) {
        shoulder.rotation.x = -0.88;
        elbow.rotation.x = -0.32;
      }
      for (const { hip, knee } of legSegments) {
        hip.rotation.x = -1.09;
        knee.rotation.x = 1.15;
      }
    }
    if (reach > 0) {
      const { shoulder, elbow } = armSegments[1];
      shoulder.rotation.x = -0.24 - reach * 1.12;
      elbow.rotation.x = -0.28 - reach * 0.43;
      lean.rotation.x += reach * 0.24;
      head.rotation.y -= reach * 0.22;
    }
    if (active && !ridePose && !reducedMotion && closeCallAge >= 0 && closeCallAge < 0.3) {
      const tuck = Math.sin(closeCallAge / 0.3 * Math.PI);
      lean.rotation.x += tuck * 0.12;
      head.rotation.x += tuck * 0.26;
      for (const { elbow } of armSegments) elbow.rotation.x -= tuck * 0.26;
    }
    root.rotation.z = 0;
    ice.visible = Boolean(frozen);
    if (frozen) {
      const settle = Math.min(1, crashTime / 0.62);
      root.position.y = Math.max(0.03, y * (1 - settle ** 2));
      root.position.x += (1 - (1 - settle) ** 2) * (reducedMotion ? 0.39 : 1.08);
      root.rotation.z = reducedMotion ? 0 : -0.12 * Math.sin(settle * Math.PI);
      lean.rotation.x = 0.08;
    } else if (shocked) {
      const settle = Math.min(1, crashTime / 0.56);
      const kick = reducedMotion ? 0 : Math.sin(settle * Math.PI) * 0.27;
      root.position.set(x + 0.74 * settle, Math.max(0.03, y * (1 - settle)) + kick, 0.02);
      root.rotation.z = settle * (reducedMotion ? -0.22 : -1.32);
      lean.rotation.x = -0.18;
    } else if (knockedBack) {
      const settle = Math.min(1, crashTime / 0.65);
      root.position.x -= (1 - (1 - settle) ** 3) * (reducedMotion ? 0.52 : 1.38);
      root.position.y = Math.max(0.05, y * (1 - settle ** 2)) + (reducedMotion ? 0 : Math.sin(settle * Math.PI) * 0.26);
      root.rotation.z = settle * (reducedMotion ? 0.18 : 1.33);
      lean.rotation.x = -0.31;
    } else if (shorted) {
      const settle = Math.min(1, crashTime / 0.74);
      root.position.x += settle * 0.58;
      root.position.y = Math.max(0.045, y * (1 - settle ** 2)) + (reducedMotion ? 0 : Math.sin(Math.PI * settle) * 0.24);
      root.rotation.z = -settle * (reducedMotion ? 0.22 : Math.PI * 1.51);
      root.rotation.y += reducedMotion ? 0 : settle * 2.15;
    } else if (crushed) {
      const impact = Math.min(1, crashTime / 0.20);
      const drop = Math.min(1, crashTime / 0.61);
      root.scale.set(1 + 0.26 * impact, 1 - 0.64 * impact, 1 + 0.22 * impact);
      root.position.x -= 0.37 * drop;
      root.position.y = Math.max(0.025, y * (1 - drop ** 1.8));
      root.rotation.z = reducedMotion ? 0 : 0.18 * drop;
    } else if (intercepted) {
      const settle = Math.min(1, crashTime / 0.66);
      root.position.x -= (1 - (1 - settle) ** 3) * (reducedMotion ? 0.46 : 1.57);
      root.position.y = Math.max(0.046, y * (1 - settle ** 2)) + (reducedMotion ? 0 : Math.sin(Math.PI * settle) * 0.36);
      root.rotation.z = settle * (reducedMotion ? 0.20 : 1.91);
    } else if (drone || steam || warped) {
      const settle = Math.min(1, crashTime / 0.72);
      const arch = Math.sin(settle * Math.PI);
      const motion = reducedMotion ? 0.16 : 1;
      root.position.x += (drone ? -0.8 : steam ? 0.72 : 0.31) * settle;
      root.position.y = Math.max(0.04, y * (1 - settle ** 1.7)) + arch * motion * (steam ? 1.15 : 0.46);
      root.rotation.z = motion * (drone ? 1.82 * settle : steam ? -4.25 * settle : -0.92 * Math.sin(settle * 6.1));
      root.rotation.y += motion * (warped ? 5.8 : 0.4) * settle;
      for (const { shoulder, elbow } of armSegments) {
        shoulder.rotation.x = -0.52 - motion * arch;
        elbow.rotation.x = -0.44;
      }
    } else if (crashTime) {
      const impact = Math.min(1, crashTime / 0.65);
      root.position.y = Math.max(0.04, y * (1 - impact ** 1.7)) + Math.sin(impact * Math.PI) * 0.3;
      root.position.x -= impact * 1.05;
      root.rotation.z = reducedMotion ? 0.18 : impact * 1.46;
      armSegments.forEach(({ shoulder, elbow }) => {
        shoulder.rotation.x = -1.04;
        elbow.rotation.x = -0.44;
      });
    }
    if (celebration) {
      const salute = celebration.kind === 'promotion';
      const t = celebration.time;
      const lift = T.MathUtils.smoothstep(t, 0.08, 0.57);
      const returnToRest = T.MathUtils.smoothstep(t, 1.15, 1.75);
      const gesture = lift * (1 - returnToRest * 0.36);
      const { shoulder, elbow } = armSegments[salute ? 1 : 0];
      root.rotation.y = salute ? -0.18 : 0.37;
      root.rotation.z = (salute ? 0.045 : -0.07) * gesture;
      root.position.y += salute ? 0 : Math.sin(Math.PI * lift) * 0.065;
      lean.rotation.x = -0.11 * gesture;
      head.rotation.x = -0.10 * gesture;
      shoulder.rotation.x = -0.12 - (salute ? 1.32 : 2.42) * gesture;
      shoulder.rotation.z += (salute ? -0.17 : -0.19) * gesture;
      elbow.rotation.x = -0.19 - (salute ? 1.48 : 0.67) * gesture;
    }
    fitting.select(outfit);
    harness.visible = outfit === CLASSIC_DAREDEVIL;
    animate(time, reducedMotion, crashTime ? 0.95 : T.MathUtils.clamp(Math.abs(vy) * 0.041, 0, 0.5), celebration ? 1 : 0);
    packMount.visible = showJetpack;
    if (showJetpack) {
      slot.select(jetpack);
      slot.pose(time, thrust, reducedMotion, reducedFlashing);
    }
  }

  return { root, pose, dispose() { fitting.dispose(); slot.dispose(); } };
}
