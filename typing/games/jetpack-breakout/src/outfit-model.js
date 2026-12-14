import * as T from '../lib/three.module.min.js';
import { makeKit } from './kit.js';
import { CLASSIC_DAREDEVIL } from './outfits.js';

const sides = [-1, 1];
const uncovered = new Set(['classic', 'glasses', 'shades', 'domino', 'neon', 'legend', 'steampunk']);

function buildHead(kit, head, outfit, material) {
  const { fabric, lining, trim, light, visor, dark, white } = material;
  const round = (mat, y, z, sx, sy, sz) => kit.ellipsoid(head, mat, 0, y, z, sx, sy, sz);
  const band = (mat, y, z, sx, sy, sz) => kit.tube(head, mat, 0, y, z, sx, sy, sz);
  const dome = (mat, size = 1) => kit.mesh(head,
    kit.lathe([[0, 0.195], [0.143, 0.195], [0.173, 0.224], [0.18, 0.279], [0.16, 0.34], [0.105, 0.39], [0, 0.405]]),
    mat, 0, 0, 0, size, size, size * 0.98);
  const lens = (mat, x, y, z, w, h, bulge = 0.034) => {
    const piece = kit.mesh(head, kit.bevel(w, h, bulge, Math.min(w, h) * 0.25), mat, x, y, z);
    piece.rotation.y = x * 2.6;
    return piece;
  };

  switch (outfit.head) {
    case 'visor':
    case 'flight':
    case 'racing': {
      dome(fabric, outfit.head === 'racing' ? 1.10 : 1.04);
      round(lining, 0.17, 0.012, 0.171, 0.152, 0.153);
      const wide = outfit.head === 'racing' ? 0.295 : 0.25;
      lens(dark, 0, 0.204, 0.16, wide + 0.023, 0.126);
      lens(visor, 0, 0.211, 0.183, wide, outfit.head === 'visor' ? 0.039 : 0.084);
      kit.box(head, trim, 0, 0.112, 0.15, 0.122, 0.012, 0.025);
      for (const side of sides) kit.ellipsoid(head, trim, side * 0.168, 0.19, 0.012, 0.034, 0.067, 0.061);
      if (outfit.head === 'racing') kit.box(head, trim, 0, 0.356, 0.09, 0.048, 0.031, 0.172);
      break;
    }
    case 'astronaut': {
      round(fabric, 0.198, 0.032, 0.21, 0.219, 0.21);
      band(lining, 0.033, 0.014, 0.165, 0.054, 0.144);
      round(dark, 0.203, 0.15, 0.182, 0.133, 0.128);
      round(visor, 0.21, 0.176, 0.165, 0.113, 0.113);
      const reflection = kit.box(head, white, -0.046, 0.268, 0.26, 0.09, 0.014, 0.016);
      reflection.rotation.z = -0.22;
      for (const side of sides) kit.ellipsoid(head, trim, side * 0.19, 0.167, 0.007, 0.034, 0.057, 0.056);
      break;
    }
    case 'hazmat': {
      round(fabric, 0.198, 0.015, 0.194, 0.207, 0.175);
      lens(dark, 0, 0.204, 0.154, 0.29, 0.19, 0.056);
      lens(visor, 0, 0.244, 0.187, 0.244, 0.081);
      for (const side of sides) {
        const filter = kit.tube(head, lining, side * 0.087, 0.142, 0.179, 0.049, 0.066);
        filter.rotation.x = Math.PI / 2;
        kit.box(head, light, side * 0.086, 0.141, 0.216, 0.039, 0.014, 0.01);
      }
      break;
    }
    case 'cap':
    case 'desert':
    case 'hardhat':
    case 'fire':
    case 'command': {
      dome(fabric);
      band(trim, 0.23, 0.022, 0.177, 0.036, 0.15);
      if (outfit.head === 'hardhat' || outfit.head === 'fire') {
        band(trim, 0.226, -0.012, 0.206, 0.025, outfit.head === 'fire' ? 0.214 : 0.172);
        kit.box(head, lining, 0, 0.351, 0.025, 0.044, 0.039, 0.157);
      } else {
        const bill = kit.ellipsoid(head, lining, 0, 0.219, 0.141, 0.149, 0.022, 0.115);
        bill.rotation.x = -0.11;
      }
      if (outfit.head === 'desert') round(lining, 0.176, -0.099, 0.165, 0.113, 0.065);
      lens(light, 0, 0.276, 0.152, 0.05, 0.035, 0.02);
      break;
    }
    case 'hood': {
      round(fabric, 0.19, -0.009, 0.192, 0.219, 0.175);
      const opening = kit.own(new T.TorusGeometry(1, 0.19, 8, 28));
      kit.mesh(head, opening, trim, 0, 0.179, 0.102, 0.137, 0.149, 0.116);
      lens(visor, 0, 0.205, 0.163, 0.209, 0.068);
      break;
    }
    case 'festive': {
      dome(fabric);
      band(trim, 0.256, 0, 0.179, 0.044, 0.169);
      const tip = kit.mesh(head, kit.own(new T.ConeGeometry(0.126, 0.263, 18)), fabric, 0.058, 0.37, 0.01);
      tip.rotation.z = -0.69;
      kit.ellipsoid(head, trim, 0.143, 0.465, 0.009, 0.052, 0.052, 0.052);
      break;
    }
    case 'pirate': {
      dome(lining);
      band(trim, 0.234, -0.012, 0.197, 0.027, 0.177);
      for (const side of sides) {
        const flap = kit.ellipsoid(head, lining, side * 0.105, 0.281, 0.056, 0.125, 0.058, 0.153);
        flap.rotation.z = side * 0.46;
      }
      lens(dark, -0.075, 0.193, 0.162, 0.102, 0.071, 0.02);
      kit.box(head, light, 0, 0.291, 0.177, 0.048, 0.036, 0.012);
      break;
    }
    case 'mask':
      round(fabric, 0.196, 0.019, 0.176, 0.203, 0.164);
      lens(visor, 0, 0.213, 0.173, 0.222, 0.044, 0.018);
      band(trim, 0.16, 0.01, 0.165, 0.03, 0.157);
      break;
    case 'knight': {
      dome(trim, 1.05);
      round(fabric, 0.164, 0.015, 0.18, 0.168, 0.162);
      lens(dark, 0, 0.182, 0.159, 0.25, 0.152);
      for (const x of [-0.082, -0.041, 0, 0.041, 0.082]) {
        const bar = kit.box(head, trim, x, 0.171, 0.186, 0.019, 0.113, 0.024);
        bar.rotation.z = x * -0.65;
      }
      kit.box(head, trim, 0, 0.237, 0.195, 0.23, 0.019, 0.028);
      break;
    }
    case 'robot': {
      lens(fabric, 0, 0.219, 0.019, 0.348, 0.327, 0.3);
      lens(dark, 0, 0.221, 0.178, 0.282, 0.158, 0.027);
      lens(light, 0, 0.226, 0.204, 0.214, 0.037, 0.014);
      for (const side of sides) kit.box(head, trim, side * 0.168, 0.219, 0.025, 0.058, 0.093, 0.095);
      kit.tube(head, trim, 0.105, 0.406, -0.026, 0.017, 0.112);
      kit.ellipsoid(head, light, 0.105, 0.467, -0.026, 0.025, 0.025, 0.025);
      break;
    }
    case 'dinosaur': {
      round(fabric, 0.218, -0.026, 0.197, 0.218, 0.18);
      round(fabric, 0.335, 0.138, 0.169, 0.083, 0.124);
      round(trim, 0.294, 0.154, 0.146, 0.041, 0.112);
      const tooth = kit.own(new T.ConeGeometry(0.027, 0.063, 6));
      for (const side of sides) {
        kit.ellipsoid(head, dark, side * 0.114, 0.374, 0.162, 0.024, 0.023, 0.018);
        kit.mesh(head, tooth, white, side * 0.092, 0.27, 0.184).rotation.z = Math.PI;
      }
      for (const z of [-0.057, -0.119, -0.167]) kit.mesh(head, tooth, trim, 0, 0.421 + z * 0.23, z);
      lens(visor, 0, 0.177, 0.161, 0.192, 0.061);
      break;
    }
    case 'glasses':
    case 'shades':
    case 'domino':
    case 'neon':
    case 'legend':
    case 'steampunk': {
      if (outfit.head === 'steampunk') {
        for (const side of sides) {
          kit.ellipsoid(head, trim, side * 0.069, 0.2, 0.152, 0.075, 0.064, 0.031);
          kit.ellipsoid(head, visor, side * 0.069, 0.2, 0.174, 0.056, 0.047, 0.023);
        }
      } else {
        const narrow = outfit.head === 'glasses' || outfit.head === 'shades';
        for (const side of sides) {
          lens(outfit.head === 'domino' ? trim : dark, side * 0.069, 0.2, 0.15, narrow ? 0.121 : 0.135, narrow ? 0.065 : 0.089);
          lens(outfit.head === 'neon' ? light : visor, side * 0.069, 0.2, 0.168, 0.094, narrow ? 0.04 : 0.051);
        }
      }
      kit.box(head, trim, 0, 0.204, 0.164, 0.04, 0.014, 0.022);
      break;
    }
  }
}

function buildGarment(kit, torso, arms, legs, outfit, material) {
  const { fabric, lining, trim, light, dark, white } = material;
  const plate = (parent, mat, x, y, z, width, height, depth, radius = 0.02) =>
    kit.mesh(parent, kit.bevel(width, height, depth, radius), mat, x, y, z);
  const chest = (mat, x, y, z, width, height, depth) => plate(torso, mat, x, y, z, width, height, depth);

  switch (outfit.garment) {
    case 'flight':
    case 'armor':
    case 'pressure':
    case 'robot': {
      const robot = outfit.garment === 'robot';
      chest(lining, 0, 0.256, 0.142, robot ? 0.378 : 0.306, 0.204, 0.091);
      chest(fabric, 0, 0.262, 0.194, robot ? 0.333 : 0.26, 0.146, 0.035);
      chest(dark, 0, 0.274, 0.216, 0.157, 0.057, 0.021);
      for (const x of [-0.052, 0, 0.052]) kit.box(torso, light, x, 0.275, 0.232, 0.024, 0.018, 0.009);
      for (const { shoulder, elbow } of arms) {
        plate(shoulder, trim, 0, -0.056, 0.023, 0.162, 0.13, 0.145, 0.028);
        if (outfit.garment === 'pressure' || robot) {
          for (const y of [-0.073, -0.107, -0.142]) kit.tube(elbow, trim, 0, y, 0, 0.07, 0.018);
        }
      }
      for (const { knee } of legs) plate(knee, trim, 0, -0.072, 0.077, 0.106, 0.14, 0.029);
      break;
    }
    case 'lab-coat':
    case 'overalls':
    case 'field':
    case 'cardigan':
    case 'suit': {
      const overalls = outfit.garment === 'overalls';
      const coat = outfit.garment === 'lab-coat';
      const tailored = outfit.garment === 'suit' || outfit.garment === 'cardigan' || coat;
      if (tailored) {
        for (const side of sides) {
          const lapel = chest(trim, side * 0.065, 0.311, 0.146, 0.065, 0.163, 0.028);
          lapel.rotation.z = side * 0.42;
        }
        const tie = chest(outfit.garment === 'suit' ? light : lining, 0, 0.247, 0.169, 0.034, 0.156, 0.026);
        tie.rotation.z = coat ? 0.04 : 0;
      }
      if (overalls) {
        chest(lining, 0, 0.2, 0.159, 0.268, 0.164, 0.05);
        for (const side of sides) {
          chest(trim, side * 0.108, 0.318, 0.142, 0.052, 0.136, 0.037);
          kit.box(torso, light, side * 0.108, 0.268, 0.167, 0.026, 0.029, 0.014);
        }
      }
      const x = outfit.garment === 'cardigan' || coat ? 0.12 : 0.156;
      chest(fabric, x, tailored ? 0.211 : 0.157, 0.152, 0.094, 0.077, 0.044);
      kit.box(torso, light, x, tailored ? 0.254 : 0.198, 0.181, 0.069, 0.014, 0.019);
      if (coat || outfit.garment === 'cardigan') {
        for (const { hip } of legs) plate(hip, fabric, 0, -0.044, 0.071, 0.154, 0.16, 0.075, 0.034);
      }
      if (outfit.garment === 'field' || overalls) {
        for (const { hip } of legs) plate(hip, trim, 0, -0.101, 0.096, 0.091, 0.097, 0.041);
      }
      break;
    }
    case 'rescue':
    case 'parka':
    case 'wrap':
    case 'track':
    case 'circuit': {
      const layered = outfit.garment === 'parka' || outfit.garment === 'wrap';
      const circuit = outfit.garment === 'circuit';
      const stripe = circuit ? light : trim;
      for (const y of layered ? [0.16, 0.232, 0.305] : [0.136, 0.289]) {
        kit.tube(torso, stripe, 0, y, 0.002, y > 0.23 ? 0.23 : 0.201, layered ? 0.034 : 0.023, 0.154);
      }
      for (const { elbow } of arms) {
        kit.tube(elbow, stripe, 0, -0.126, 0, 0.076, layered ? 0.052 : 0.025);
        if (circuit) kit.box(elbow, light, 0, -0.071, 0.071, 0.022, 0.126, 0.016);
      }
      for (const { knee } of legs) kit.tube(knee, stripe, 0, -0.177, 0.006, 0.073, 0.027);
      break;
    }
    case 'rank':
    case 'hero':
    case 'pirate': {
      if (outfit.garment === 'pirate') {
        const sash = chest(trim, 0, 0.183, 0.161, 0.06, 0.292, 0.032);
        sash.rotation.z = -0.65;
        for (const { hip } of legs) plate(hip, fabric, 0, -0.04, 0.071, 0.153, 0.18, 0.076, 0.03);
      } else {
        if (outfit.garment === 'hero') {
          const shape = new T.Shape();
          shape.moveTo(0, 0.088);
          for (let point = 1; point < 10; point++) {
            const theta = Math.PI * point / 5;
            const radius = point % 2 === 0 ? 0.088 : 0.038;
            shape.lineTo(Math.sin(theta) * radius, Math.cos(theta) * radius);
          }
          shape.closePath();
          kit.mesh(torso, kit.own(new T.ExtrudeGeometry(shape, { depth: 0.029, bevelEnabled: false })), trim, 0, 0.272, 0.153);
        } else {
          kit.mesh(torso, kit.own(new T.OctahedronGeometry(1)), trim, 0, 0.272, 0.165, 0.095, 0.09, 0.047).rotation.z = Math.PI / 4;
          chest(light, 0, 0.271, 0.211, 0.051, 0.034, 0.014);
        }
      }
      for (const { shoulder, elbow } of arms) {
        plate(shoulder, trim, 0, -0.024, 0.038, 0.155, 0.068, 0.131);
        kit.tube(elbow, outfit.id === 'independence-day-aviator' ? light : trim, 0, -0.176, 0, 0.063, 0.054);
      }
      break;
    }
    case 'dinosaur': {
      kit.ellipsoid(torso, trim, 0, 0.192, 0.149, 0.137, 0.22, 0.072);
      for (const y of [0.108, 0.183, 0.255]) kit.box(torso, fabric, 0, y, 0.218, 0.108, 0.012, 0.009);
      const tail = kit.ellipsoid(torso, lining, 0, -0.178, -0.206, 0.105, 0.068, 0.209);
      tail.rotation.x = -0.25;
      for (const { knee } of legs) {
        for (const x of [-0.043, 0, 0.043]) kit.ellipsoid(knee, white, x, -0.247, 0.17, 0.02, 0.025, 0.027);
      }
      break;
    }
  }
}

export function createOutfitFitting({ lean, head, hair, goggles, arms, legs, materials }) {
  const anchors = [lean, head, ...arms.flatMap(({ shoulder, elbow }) => [shoulder, elbow]),
    ...legs.flatMap(({ hip, knee }) => [hip, knee])];
  let current;
  let kit;
  let attachments = [];

  function dispose() {
    for (const part of attachments) part.removeFromParent();
    attachments = [];
    kit?.dispose();
    kit = null;
  }

  return {
    select(outfit) {
      if (outfit === current) return;
      dispose();
      current = outfit;
      const classic = outfit === CLASSIC_DAREDEVIL;
      const { jacket, seam, trousers, lenses, gloves } = materials;
      jacket.color.setHex(outfit.primary);
      seam.color.setHex(outfit.trim);
      trousers.color.setHex(outfit.secondary);
      lenses.color.setHex(outfit.accent);
      lenses.emissive.setHex(classic ? 0x159de9 : outfit.accent);
      gloves.color.setHex(classic || ['lab-coat', 'cardigan', 'suit', 'overalls'].includes(outfit.garment) ? 0xca8c66 : outfit.trim);
      hair.visible = uncovered.has(outfit.head);
      goggles.visible = classic;
      if (classic) return;

      kit = makeKit();
      attachments = anchors.map(anchor => kit.group(anchor));
      const [torso, helmet, leftShoulder, leftElbow, rightShoulder, rightElbow, leftHip, leftKnee, rightHip, rightKnee] = attachments;
      torso.name = outfit.id;
      const metal = ['armor', 'pressure', 'robot', 'flight'].includes(outfit.garment);
      const material = {
        fabric: kit.material(outfit.primary, { metalness: metal ? 0.43 : 0.06, roughness: metal ? 0.35 : 0.81 }),
        lining: kit.material(outfit.secondary), trim: kit.material(outfit.trim, { metalness: metal ? 0.55 : 0.19 }),
        light: kit.material(outfit.accent, { emissive: outfit.accent, emissiveIntensity: 0.34 }),
        visor: kit.material(outfit.head === 'shades' ? 0x192634 : outfit.accent, { roughness: 0.19, metalness: 0.46 }),
        dark: kit.material(0x16232d), white: kit.material(0xfff4d7, { roughness: 0.45 }),
      };
      buildHead(kit, helmet, outfit, material);
      buildGarment(kit, torso, [{ shoulder: leftShoulder, elbow: leftElbow }, { shoulder: rightShoulder, elbow: rightElbow }],
        [{ hip: leftHip, knee: leftKnee }, { hip: rightHip, knee: rightKnee }], outfit, material);
      for (const part of attachments) part.traverse(mesh => { if (mesh.isMesh) mesh.castShadow = true; });
    },
    dispose,
  };
}
