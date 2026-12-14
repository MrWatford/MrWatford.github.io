import * as T from '../lib/three.module.min.js';
import { makeKit } from './kit.js';
import { buildOverdrive } from './overdrive-model.js';

const rainbow = [0xff6e83, 0xffcf78, 0x87ffa8, 0x5ccdff, 0xc291ff];
const sides = [-1, 1];

function buildChassis(kit, root, pack, metals, motion) {
  const { body, trim, dark, light, core } = metals;
  const rounded = (parent, material, x, y, z, width, height, depth, radius) =>
    kit.mesh(parent, kit.bevel(width, height, depth, radius), material, x, y, z);
  const ring = (parent, material, y, z, radius, thickness, rotation = 0) => {
    const item = kit.mesh(parent, kit.own(new T.TorusGeometry(radius, thickness, 8, 32)), material, 0, y, z);
    item.rotation.y = rotation;
    return item;
  };
  const outlets = [];
  const outlet = (x, y, z, radius, angle = 0) => {
    const group = kit.group(root, x, y, z);
    group.rotation.z = angle;
    kit.tube(group, dark, 0, 0.015, 0, radius * 1.15, 0.051);
    kit.tube(group, trim, 0, -0.014, 0, radius, 0.023);
    kit.tube(group, light, 0, -0.03, 0, radius * 0.72, 0.011);
    outlets.push({ group, radius });
  };
  const plate = (width, height, depth, radius = 0.046) => {
    rounded(root, dark, 0, 0.018, 0.05, width * 0.87, height * 0.87, 0.11, radius);
    rounded(root, body, 0, 0, -0.037, width, height, depth, radius);
  };

  switch (pack.shape) {
    case 'classic': return buildOverdrive(kit, root, metals, motion);
    case 'twin': {
      const casing = kit.lathe([[0, -0.16], [0.077, -0.16], [0.101, -0.06], [0.115, 0.09], [0.085, 0.19], [0, 0.226]]);
      rounded(root, dark, 0, 0.045, -0.008, 0.27, 0.27, 0.14, 0.035);
      for (const side of sides) {
        const x = side * 0.133;
        kit.mesh(root, casing, body, x, 0, -0.082);
        kit.tube(root, trim, x, 0.079, -0.082, 0.117, 0.065);
        kit.tube(root, trim, x, -0.085, -0.082, 0.108, 0.026);
        outlet(x, -0.174, -0.082, 0.072, side * -0.16);
        kit.box(root, light, x, 0.084, -0.195, 0.024, 0.038, 0.008);
      }
      break;
    }
    case 'armor': {
      plate(0.38, 0.34, 0.2);
      for (const side of sides) {
        const flank = rounded(root, trim, side * 0.163, -side * 0.034, -0.116, 0.14, 0.316, 0.13, 0.019);
        flank.rotation.z = side * 0.19;
        for (let line = 0; line < 4; line++) {
          kit.box(flank, line === 0 ? light : dark, 0, 0.055 - line * 0.038, -0.072, 0.085, 0.014, 0.021);
        }
        outlet(side * 0.12, -0.191 - side * 0.023, -0.077, 0.058);
      }
      break;
    }
    case 'turbo': {
      plate(0.36, 0.37, 0.15);
      ring(root, trim, 0.045, -0.181, 0.141, 0.037);
      const rotor = kit.group(root, 0, 0.045, -0.19);
      const fins = 5 + pack.pitch % 4;
      for (let index = 0; index < fins; index++) {
        const pivot = kit.group(rotor);
        pivot.rotation.z = index * Math.PI * 2 / fins;
        kit.box(pivot, dark, 0.028, 0.072, 0, 0.058, 0.09, 0.024).rotation.z = -0.54;
      }
      kit.ellipsoid(rotor, core, 0, 0, -0.018, 0.056, 0.056, 0.033);
      motion.push(time => { rotor.rotation.z = time * 7; });
      outlet(0, -0.186, -0.084, 0.105);
      break;
    }
    case 'foil': {
      const spindle = kit.lathe([[0, -0.205], [0.047, -0.19], [0.085, -0.08], [0.115, 0.08], [0.078, 0.18], [0.021, 0.255], [0, 0.26]]);
      kit.mesh(root, spindle, body, 0, 0, -0.055);
      for (const side of sides) {
        const blade = rounded(root, trim, side * 0.125, 0.014, -0.072, 0.086, 0.35, 0.071, 0.026);
        blade.rotation.z = -side * 0.55;
        kit.box(blade, light, 0, -0.042, -0.039, 0.016, 0.162, 0.01);
        outlet(side * 0.099, -0.155, -0.073, 0.05, side * -0.21);
      }
      break;
    }
    case 'boiler': {
      const chamber = kit.lathe([[0, -0.16], [0.119, -0.16], [0.148, -0.105], [0.15, 0.13], [0.102, 0.182], [0, 0.182]]);
      kit.mesh(root, chamber, body, 0, 0.02, -0.082);
      for (const y of [-0.10, 0, 0.105, 0.162]) kit.tube(root, trim, 0, y, -0.082, 0.156, 0.024);
      for (const side of sides) {
        const pipe = kit.tube(root, trim, side * 0.175, -0.046, -0.073, 0.033, 0.234);
        pipe.rotation.z = side * 0.14;
        kit.ellipsoid(root, dark, side * 0.166, 0.08, -0.073, 0.046, 0.05, 0.045);
      }
      const dial = ring(root, dark, 0.052, -0.225, 0.053, 0.011);
      const needle = kit.group(root, 0, 0.052, -0.242);
      kit.ellipsoid(dial, light, 0, 0, 0.004, 0.038, 0.038, 0.012);
      kit.box(needle, dark, 0, 0.013, 0, 0.008, 0.031, 0.008);
      motion.push(time => { needle.rotation.z = Math.sin(time * 5) * 0.8; });
      outlet(0, -0.164, -0.08, 0.091);
      break;
    }
    case 'wing': {
      plate(0.22, 0.36, 0.15);
      kit.ellipsoid(root, core, 0, 0.032, -0.14, 0.078, 0.115, 0.033);
      if (pack.id === 'golden-phoenix') {
        for (const side of sides) {
          const plumes = rounded(root, trim, side * 0.072, -0.19, -0.117, 0.048, 0.206, 0.034, 0.022);
          plumes.rotation.z = side * -0.41;
          kit.box(plumes, light, 0, -0.031, -0.023, 0.012, 0.104, 0.013);
        }
      }
      for (const side of sides) {
        const hinge = kit.group(root, side * 0.058, 0.08, -0.076);
        const feathers = 3 + pack.pitch % 2;
        for (let index = 0; index < feathers; index++) {
          const feather = rounded(hinge, index % 2 ? body : trim, side * (0.07 + index * 0.035), -index * 0.05,
            index * 0.012, 0.214 - index * 0.014, 0.061, 0.042, 0.022);
          feather.rotation.z = side * (0.6 + index * 0.13);
          kit.box(feather, light, side * 0.026, 0.003, -0.026, 0.088 - index * 0.01, 0.011, 0.007);
        }
        motion.push((time, thrust) => {
          hinge.rotation.y = side * (0.21 + (thrust ? 0.18 + Math.sin(time * (8 + pack.pitch * 0.048)) * 0.16 : Math.sin(time * 2) * 0.035));
        });
        outlet(side * 0.11, -0.148, -0.072, 0.054, side * -0.48);
      }
      break;
    }
    case 'reactor': {
      rounded(root, dark, 0, 0, 0.034, 0.23, 0.39, 0.107, 0.037);
      const ampoule = kit.ellipsoid(root, core, 0, 0.01, -0.106, 0.118, 0.172, 0.102);
      motion.push((time, thrust) => { ampoule.scale.x = 0.118 * (1 + Math.sin(time * 8) * (thrust ? 0.12 : 0.045)); });
      for (const side of sides) {
        const frame = rounded(root, body, side * 0.132, 0.012, -0.089, 0.068, 0.409, 0.116, 0.028);
        frame.rotation.z = side * 0.085;
        kit.box(frame, light, 0, 0.06, -0.064, 0.025, 0.071, 0.01);
        outlet(side * 0.117, -0.178, -0.086, 0.056);
      }
      for (const y of [-0.119, 0.131]) kit.tube(root, trim, 0, y, -0.1, 0.129, 0.038, 0.113);
      outlet(0, -0.165, -0.106, 0.07);
      break;
    }
    case 'crystal': {
      rounded(root, body, 0, -0.02, 0.019, 0.3, 0.295, 0.121, 0.029);
      const prism = kit.own(new T.OctahedronGeometry(1));
      const center = kit.mesh(root, prism, core, -0.017, 0.04, -0.124, 0.11, 0.245, 0.114);
      center.rotation.z = 0.19;
      for (const side of sides) {
        const shard = kit.mesh(root, prism, trim, side * 0.112, side * 0.044, -0.09, 0.065, 0.162, 0.083);
        shard.rotation.z = side * 0.39;
        outlet(side * 0.094, -0.184 + side * 0.031, -0.086, 0.045, side * -0.09);
      }
      motion.push(time => { center.rotation.y = time * 0.82; });
      break;
    }
    case 'wave': {
      kit.ellipsoid(root, body, 0, 0.007, -0.071, 0.196, 0.15, 0.15);
      ring(root, dark, 0.007, -0.179, 0.093, 0.021);
      kit.ellipsoid(root, core, 0, 0.007, -0.181, 0.079, 0.079, 0.058);
      for (const side of sides) {
        const arm = kit.tube(root, trim, side * 0.145, -0.025, -0.105, 0.055, 0.22);
        arm.rotation.z = side * 0.35;
        kit.ellipsoid(root, trim, side * 0.176, 0.086, -0.106, 0.056, 0.049, 0.055);
        outlet(side * 0.108, -0.134, -0.105, 0.064);
      }
      break;
    }
    case 'orb':
    case 'rotor':
    case 'portal': {
      const portal = pack.shape === 'portal';
      const rotor = pack.shape === 'rotor';
      const y = rotor ? 0.06 : 0.018;
      const z = -0.128;
      const outer = ring(root, body, y, z, 0.181, portal ? 0.044 : 0.031);
      if (rotor) outer.rotation.x = 0.63;
      const inner = ring(root, light, y, z - 0.028, 0.139, portal ? 0.012 : 0.016);
      ring(root, trim, y, z + 0.029, 0.174, 0.012, 0.25);
      kit.ellipsoid(root, portal ? dark : core, 0, y, z + (portal ? 0.015 : 0), 0.105, 0.109, portal ? 0.057 : 0.094);
      const spar = kit.group(root, 0, y, z - 0.034);
      for (let index = 0; index < (rotor ? 5 : 3); index++) {
        const pivot = kit.group(spar);
        pivot.rotation.z = index * Math.PI * (rotor ? 0.4 : 2 / 3);
        kit.box(pivot, trim, 0, 0.129, 0, 0.033, rotor ? 0.111 : 0.076, 0.042);
      }
      motion.push((time, thrust) => {
        inner.rotation.y = Math.sin(time * 1.5) * (portal ? 0.17 : 0.57);
        spar.rotation.z = time * (thrust ? 2.9 : 0.92) * (rotor ? 2 : 1);
      });
      outlet(0, -0.21, z, portal ? 0.115 : 0.078);
      break;
    }
    case 'gourd': {
      for (let index = 0; index < 7; index++) {
        const angle = index * Math.PI * 2 / 7;
        const rib = kit.ellipsoid(root, body, Math.cos(angle) * 0.079, -0.005, -0.084 + Math.sin(angle) * 0.046,
          0.116, 0.159, 0.104);
        rib.rotation.z = Math.cos(angle) * -0.12;
      }
      kit.tube(root, trim, 0, 0.159, -0.083, 0.046, 0.081).rotation.z = -0.42;
      for (const side of sides) {
        kit.ellipsoid(root, core, side * 0.067, 0.026, -0.194, 0.037, 0.031, 0.019).rotation.z = side * 0.4;
        outlet(side * 0.084, -0.151, -0.09, 0.064, side * -0.21);
      }
      kit.box(root, light, 0, -0.046, -0.222, 0.102, 0.017, 0.01);
      break;
    }
  }
  return outlets;
}

function makePlume(kit, outlet, pack) {
  const { group, radius } = outlet;
  const { color, effect, pitch } = pack;
  const plume = kit.group(group, 0, -0.021, 0);
  const bright = kit.unlit(color, { toneMapped: false });
  const glow = kit.unlit(color, { transparent: true, opacity: 0.26, depthWrite: false, toneMapped: false });
  const flame = kit.ellipsoid(plume, bright, 0, -0.098, 0, radius * 0.74, 0.16, radius * 0.74);
  const halo = kit.ellipsoid(plume, glow, 0, -0.139, 0, radius, 0.19, radius);
  const ringEffect = effect === 'vortex' || effect === 'void';
  const puffEffect = effect === 'vapor' || effect === 'bubbles';
  const torus = ringEffect && kit.own(new T.TorusGeometry(1, effect === 'void' ? 0.052 : 0.086, 6, 19));
  const count = pack.shape === 'classic' ? 0 : 6;
  const trail = pack.trail ?? rainbow;
  const shards = Array.from({ length: count }, (_, index) => {
    const material = effect === 'spectrum' ? kit.unlit(trail[index % trail.length], { toneMapped: false })
      : puffEffect || ringEffect ? glow : bright;
    return torus ? kit.mesh(plume, torus, material, 0, 0, 0) : kit.ellipsoid(plume, material, 0, 0, 0, 1, 1, 1);
  });
  flame.visible = !puffEffect && effect !== 'void';
  halo.visible = effect !== 'bubbles';
  return (time, thrust, steady) => {
    plume.visible = thrust;
    if (!thrust) return;
    const phase = steady ? 0 : time;
    const pulse = 0.9 + Math.sin(phase * (pitch * 0.26)) * (effect === 'pulse' ? 0.36 : 0.14);
    const length = effect === 'ion' ? 1.25 : effect === 'arc' ? 0.79 : 1;
    flame.scale.y = 0.16 * pulse * length;
    halo.scale.y = 0.21 * pulse * length;
    for (let index = 0; index < count; index++) {
      const shard = shards[index];
      const travel = (index / count + phase * (effect === 'ion' ? 4.1 : 1.9)) % 1;
      const angle = index * 2.40 + phase * 14;
      const spread = travel * (puffEffect ? 0.14 : effect === 'arc' ? 0.094 : 0.071);
      shard.position.set(Math.cos(angle) * spread, -0.055 - travel * 0.44 * length, Math.sin(angle) * spread);
      const size = puffEffect ? 0.021 + travel * 0.054 : 0.005 + (1 - travel) * radius * (ringEffect ? 0.64 : 0.36);
      shard.scale.set(size, size * (ringEffect || puffEffect ? 1 : effect === 'arc' ? 3.7 : 2.4), size);
      shard.rotation.x = ringEffect ? Math.PI * 0.47 + Math.sin(angle) * 0.32 : 0;
      shard.rotation.z = angle;
    }
  };
}

export function createJetpackSlot(parent, shadows = false) {
  let kit, root, animate, current;

  return {
    select(pack) {
      if (pack === current) return;
      root?.removeFromParent();
      kit?.dispose();
      current = pack;
      kit = makeKit();
      root = kit.group(parent);
      root.name = pack.id;
      root.scale.set(...pack.proportions);
      const classic = pack.shape === 'classic';
      const metals = {
        body: kit.material(pack.body, { metalness: classic ? 0.45 : 0.55, roughness: classic ? 0.43 : 0.35 }),
        trim: kit.material(pack.trim, { metalness: 0.4, roughness: 0.36 }),
        dark: kit.material(0x15212e, { metalness: 0.44, roughness: 0.47 }),
        light: kit.material(pack.color, { emissive: pack.color, emissiveIntensity: 0.64, roughness: 0.41 }),
        core: kit.material(pack.color, { emissive: pack.color, emissiveIntensity: 0.31, roughness: 0.21, metalness: 0.34 }),
      };
      const motion = [];
      const outlets = buildChassis(kit, root, pack, metals, motion);
      if (shadows) root.traverse(item => { if (item.isMesh) item.castShadow = true; });
      for (const outlet of outlets) motion.push(makePlume(kit, outlet, pack));
      animate = motion;
    },
    pose(time, thrust, reducedMotion, reducedFlashing) {
      for (const update of animate) update(reducedMotion ? 0 : time, thrust, reducedMotion || reducedFlashing);
    },
    dispose() { kit?.dispose(); },
  };
}
