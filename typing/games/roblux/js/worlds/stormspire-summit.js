// Roblux — Skybreak Trails: Stormspire Summit (advanced parkour course).
// Slate islands under a twilight storm. Combines everything, tighter but always fair:
// 1 narrow beams in pulsing side-wind · 2 fast vanishing panels + a quick slider · 3 spinning disc with its own
// sweeper · 4 slim bridge with swinging bumpers · 5 updraft ladder (two fans) · 6 fast-crumble stairs and a lift
// to the Storm Bell on the spire. 5 checkpoints, 3 medallions. Soft distant lightning (off in Reduced motion).
import * as THREE from "../../lib/three.module.min.js";
import * as K from "../engine/kit.js";
import { courseKit, N } from "./course-kit.js";
import { worldById } from "../game/worlds.js";
import { trailblazer } from "./canyon-crossing.js";

const V = THREE.Vector3;
export const COURSE_ID = "stormspire-summit";

export function create(ctx) {
  const MEDALS = worldById(COURSE_ID).medals;
  const k = courseKit(ctx, {
    id: COURSE_ID, name: "Stormspire Summit", medalTimes: MEDALS, achievements: { finish: "stormspire-finish", gold: "stormspire-gold" },
    theme: { top: "grassDark", rock: "cliff", trees: ["pine"], flowers: [0x8a7dff, 0x5ad6ff, 0xffffff], tuft: [0x3f7a5a, 0x4f8a6a], bush: 0x3f7a4a },
    onFinish: () => trailblazer(ctx),
  });
  const { isle, pillar, beam, checkpoint, mover, crumbleTile, medallion, arrow, sign, slab } = k;
  const crystal = (x, y, z, s = 0.6) => { const c = K.crystalCluster(s, Math.round(Math.abs(x * 7 + z))); c.position.set(x, y, z); k.add(c); };

  // 0. Start
  isle(0, 0, 0, 9, 61, { trees: 2, clear: -Math.PI / 2 });
  k.startArea(new V(0, 0, 3.5), -6.5, ["Stormspire Summit", "Advanced · Skybreak Trails", "Ring the Storm Bell!"], 0x8a7dff, "#3a2f8a");
  crystal(-5, 0, 2); crystal(5.5, 0, -2, 0.5);

  // 1. Narrow beams with side gusts (blowing toward -x)
  const bp = [[0, 0.5, -12], [2.2, 1.0, -17.5], [-0.8, 1.5, -23], [1.6, 2.0, -28.5]];
  beam(0, 0, -8.4, 0, 0.5, -11.2, 0.8, "woodDark");
  for (let i = 0; i < bp.length; i++) { pillar(bp[i][0], bp[i][1], bp[i][2], 0.8, 7); if (i) beam(...bp[i - 1], ...bp[i], 0.75, "woodDark"); }
  beam(1.6, 2.0, -28.5, 0.6, 2.4, -31.4, 0.8, "woodDark");
  k.gustZone(0, 0.5, -20, 4.5, 10.5, new V(-1, 0, 0), 7, 5, 1);
  sign(["Gusty beams", "Wait on a pillar while the wind socks puff up"], 3.6, 0, -8.6, -0.4, { bg: "#3a2f8a" });
  isle(0, 2.4, -36.5, 5.5, 62, { trees: 1, clear: N / 2 });
  checkpoint(3, 2.4, -35);
  arrow(0, 2.4, -40.4);

  // 2. Fast vanishing panels, then a quick slider
  for (let i = 0; i < 2; i++) k.timedPlatform(0, 2.6, -44.6 - i * 3.5, 2.4, 2.4, 3, -i * 0.45, 0x8a7dff);
  slab(0, 2.6, -51.6, 2.6, 2.6, "ashlarGrey"); // solid: a safe spot to wait for the slider
  k.timedPlatform(-3.4, 3.6, -51.6, 2.0, 2.0, 3, 0.6, 0x5ad6ff); medallion("m1", -3.4, 4.8, -51.6);
  mover(0, 3.0, -55.7, 3.2, 2.6, (t) => new V(Math.sin(t * 0.8) * 2.2, 0, 0));
  isle(0, 3.4, -63.1, 6, 63, { trees: 1, clear: N / 2 });
  checkpoint(-3, 3.4, -61.5);

  // 3. Spinning disc with its own sweeper turning the other way
  mover(0, 3.4, -72.4, 6.4, 6.4, null, { round: true, spin: 0.45, mat: "ashlarGrey" });
  k.sweeper(0, 3.4, -72.4, 5.8, -1.0, 1);
  sign(["Storm wheel", "Ride the disc, hop the log"], 3.8, 3.4, -66.5, -0.5);
  isle(0, 3.8, -81.4, 5.5, 64, { trees: 0 });
  checkpoint(3, 3.8, -80.4);

  // 4. Slim bridge with swinging bumpers
  slab(0, 3.8, -94.7, 2.0, 17.2, "ashlarGrey");
  k.swinger(0, 3.8, -90.9, 0, 3.2, 2.8, 0, 1.0, 1.6);
  k.swinger(0, 3.8, -97.9, 0, 3.2, 2.8, 1.4, 1.0, 1.6);
  isle(0, 3.8, -108.4, 6, 65, { trees: 0 });
  checkpoint(-3.2, 3.8, -106.9);
  pillar(5.4, 5.0, -108.4, 0.9, 7); medallion("m2", 5.4, 6.2, -108.4);
  crystal(-4.6, 3.8, -111.4, 0.7);

  // 5. Updraft ladder: two fans carry you up to the high ledges
  k.updraft(0, 2.5, -116.9, 10, new V(0, 0, -5), 2.1, 2.0);
  isle(0, 10.5, -123.5, 4.5, 66, { trees: 0, depth: 8 });
  k.updraft(0, 8.5, -130.0, 12, new V(0, 0, -5), 2.1, 2.0);
  sign(["Updraft ladder", "Drift forward while you rise"], 3.4, 3.8, -111.9, -0.5, { bg: "#1f5f8a" });
  isle(0, 18, -137, 5, 67, { trees: 1, clear: N / 2, depth: 10 });
  checkpoint(2.6, 18, -136);
  k.bouncePad(-3, 18, -139, 17.5); slab(-3, 24.2, -141.6, 2.2, 2.2, "ashlarGrey"); medallion("m3", -3, 25.4, -141.6);

  // 6. Fast-crumble stairs and a lift to the spire top
  for (const [x, y, z] of [[0, 18.4, -144.2], [0.6, 19.0, -147]]) crumbleTile(x, y, z, 2.2, { warn: 0.6, back: 2.2 });
  slab(-0.4, 19.6, -149.8, 2.4, 2.4, "ashlarGrey"); // solid: safe spot to wait for the lift
  mover(0, 19.6, -154.4, 3, 3, (t) => new V(0, (Math.sin(t * 0.8) + 1) * 2.0, 0), { mat: "ashlarGrey" });
  isle(0, 24, -162, 4.5, 68, { trees: 0, plants: false, depth: 6 });
  { const rock = new THREE.Mesh(K.cliffRock(6, 46, 77), K.mat("cliff")); rock.position.set(0, -26, -162); k.add(rock); }
  k.finishBell(0, 24.6, -161);
  crystal(3.4, 24, -164, 0.5); crystal(-3.4, 24, -164, 0.5);

  // ---------- scenery: slate spires, storm clouds, distant lightning ----------
  const R = (i) => { const s = Math.sin(i * 57.3) * 1000; return s - Math.floor(s); };
  for (let i = 0; i < 16; i++) { const side = i % 2 ? 1 : -1, z = 10 - i * 16, x = side * (40 + R(i) * 40), h = 40 + R(i + 5) * 50; const rock = new THREE.Mesh(K.cliffRock(5 + R(i + 2) * 6, h, 90 + i), K.mat("cliff")); rock.position.set(x, -45, z); k.add(rock); }
  k.sky({ seed: 11, seaY: -28, cloudColor: 0x8a8fc8, seaColor: 0x3a3f6a, falls: false, far: [[-46, 8, -50, 8, 71], [52, 16, -100, 9, 72], [-58, 22, -170, 10, 73], [40, 6, -210, 7, 74]] });
  // lightning: a soft, brief brightening far away (no strobe), every 7–14 s; off with Reduced motion
  let nextBolt = 6, boltT = 0;
  const boltMat = k.keep(new THREE.MeshBasicMaterial({ color: 0xdfe6ff, transparent: true, opacity: 0, depthWrite: false, fog: false }));
  const bolt = new THREE.Mesh(new THREE.PlaneGeometry(6, 80), boltMat); bolt.position.set(-120, 30, -260); bolt.lookAt(0, 30, 0); k.add(bolt);

  return Object.assign(k.world({
    frame(dt, t) {
      if (ctx.settings.reducedMotion) { boltMat.opacity = 0; return; }
      if (t > nextBolt) { nextBolt = t + 7 + Math.random() * 7; boltT = 0.45; bolt.position.x = (Math.random() - 0.5) * 300; bolt.lookAt(0, 30, 0); }
      if (boltT > 0) { boltT -= dt; const k2 = Math.max(0, boltT / 0.45); boltMat.opacity = k2 * 0.7; }
    },
  }), {
    atmosphere: { top: 0x1c1f4a, horizon: 0x6a6ab0, bottom: 0x2a2a50, sunColor: 0xc4ccff, sunDir: [0.4, 0.62, 0.3], sunIntensity: 1.9, sunGlow: 0.6, skyLight: 0x9aa0e0, groundLight: 0x3a3a5a, hemi: 1.2, fog: 0x4a4f8a, fogNear: 80, fogFar: 330, exposure: 1.15, bloom: 0.16, bloomThreshold: 1.15, saturation: 1.05, contrast: 1.08, clouds: 1.0, cloud: 0x9aa0d0, cloudShade: 0x3a3a6a, envIntensity: 0.55 },
  });
}
