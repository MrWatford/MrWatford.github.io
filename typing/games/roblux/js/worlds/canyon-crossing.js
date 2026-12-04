// Roblux — Skybreak Trails: Canyon Crossing (intermediate parkour course).
// Floating sandstone mesas in a sunset canyon. New ideas, one per section:
// 1 vanishing glow-bridge (rolling wave) · 2 spinning stone discs · 3 swinging bumpers on a long bridge
// · 4 stepping slabs with side-wind gusts (wind socks + streaks warn first) · 5 cross-sweeper + lift platform
// · 6 crumbling stairs to the Sunset Bell. 5 checkpoints, 3 medallions.
import * as THREE from "../../lib/three.module.min.js";
import * as K from "../engine/kit.js";
import { courseKit, N } from "./course-kit.js";
import { worldById } from "../game/worlds.js";

const V = THREE.Vector3;
export const COURSE_ID = "canyon-crossing";

export function create(ctx) {
  const MEDALS = worldById(COURSE_ID).medals;
  const k = courseKit(ctx, {
    id: COURSE_ID, name: "Canyon Crossing", medalTimes: MEDALS, achievements: { finish: "canyon-finish", gold: "canyon-gold" },
    theme: { top: "sand", rock: "cliffWarm", trees: ["pine", "lime"], flowers: [0xff8a3a, 0xffd25a, 0xff5a5a, 0xfff2c8], tuft: [0xb8a04a, 0xc8b45a], bush: 0x8aa04a },
    onFinish: () => trailblazer(ctx),
  });
  const { isle, pillar, checkpoint, mover, crumbleTile, medallion, arrow, sign, slab } = k;

  // 0. Start mesa
  isle(0, 0, 0, 10, 41, { trees: 3, clear: -Math.PI / 2 });
  k.startArea(new V(0, 0, 3.5), -6.5, ["Canyon Crossing", "Intermediate · Skybreak Trails", "Ring the Sunset Bell!"], 0xff8a3a, "#a8481f");

  // 1. Vanishing glow-bridge: panels appear and vanish in a rolling wave (they blink before vanishing)
  for (let i = 0; i < 5; i++) k.timedPlatform(0, 0.2, -11.4 - i * 3.3, 2.6, 2.6, 4, -i * 0.55, 0xffa24a);
  sign(["Glow bridge", "Panels blink, then vanish — go with the wave!"], 3.6, 0, -8.4, -0.4, { bg: "#a8481f" });
  isle(0, 0.6, -31.6, 6, 42, { trees: 1, clear: N / 2 });
  checkpoint(3.2, 0.6, -30.2);
  arrow(0, 0.6, -35.8);

  // 2. Spinning stone discs (alternate directions)
  mover(0, 1.0, -41.8, 4.4, 4.4, null, { round: true, spin: 0.6 });
  mover(0, 1.5, -48.3, 4.4, 4.4, null, { round: true, spin: -0.65 });
  mover(0, 2.0, -54.0, 4.4, 4.4, null, { round: true, spin: 0.7 });
  sign(["Spinning stones", "They carry you around — jump when lined up"], -3.8, 0.6, -29.4, 0.5);
  pillar(-5.0, 2.8, -48.3, 1.0, 7); medallion("m1", -5.0, 4.0, -48.3);
  isle(0, 2.5, -62.5, 6.5, 43, { trees: 1, clear: N / 2 });
  checkpoint(3.2, 2.5, -60.5);

  // 3. Long bridge with swinging bumpers (time your dash; a bump only pushes you back)
  slab(0, 2.5, -78, 3.2, 19.4, "ashlar");
  for (const s of [-1, 1]) { const rail = new THREE.Mesh(K.roundBox(0.18, 0.18, 18, 0.05, 1, 1), K.mat("woodDark")); rail.position.set(s * 1.55, 2.62, -77.5); k.add(rail); }
  k.swinger(0, 2.5, -72.5, 0, 3.4, 2.6, 0, 0.9, 1.6);
  k.swinger(0, 2.5, -78.0, 0, 3.4, 2.6, 0.9, 0.9, 1.6);
  k.swinger(0, 2.5, -83.5, 0, 3.4, 2.6, 1.8, 0.9, 1.6);
  sign(["Swing bridge", "Dash through when the bumper swings to the side"], 3.6, 2.5, -66, -0.5, { bg: "#7a3a1a" });
  isle(0, 2.5, -94, 6.5, 44, { trees: 1, clear: N / 2 });
  checkpoint(-3.2, 2.5, -92);
  arrow(0, 2.5, -98.6);

  // 4. Windy steps: side gusts blow toward +x in pulses (wind socks puff up and streaks fly first)
  const steps = [[0, 2.8, -102.8], [1.1, 3.1, -106.4], [-0.5, 3.4, -110.0], [0.9, 3.7, -113.6], [-0.3, 4.0, -117.2]];
  for (const [x, y, z] of steps) slab(x, y, z, 2.7, 2.7, "cliffWarm");
  k.gustZone(0, 2.8, -110.6, 4.5, 9, new V(1, 0, 0), 10, 4.5, 0);
  sign(["Windy steps", "Wait on a step while the wind socks puff up"], -3.6, 2.5, -97, 0.5, { bg: "#1f5f8a" });
  isle(0, 4.2, -126.5, 8, 45, { trees: 0 });
  checkpoint(-5.0, 4.2, -122.5);

  // 5. Cross sweeper on the mesa, then a lift platform up to the high mesa
  k.sweeper(0, 4.2, -126.5, 11, 0.7, 2);
  sign(["Cross sweeper", "Jump the logs as they come round"], 5.2, 4.2, -122, -0.6);
  mover(0, 4.2, -137.3, 3, 3, (t) => new V(0, (Math.sin(t * 0.7) + 1) * 2.5, 0), { mat: "wood" });
  isle(0, 9.6, -147.5, 6, 46, { trees: 1, clear: N / 2, depth: 10 });
  checkpoint(3, 9.6, -146);
  k.bouncePad(-3.4, 9.6, -149.1, 17.5);
  slab(-3.4, 15.4, -151.9, 2.2, 2.2, "cliffWarm"); medallion("m2", -3.4, 16.6, -151.9);

  // 6. Crumbling stairs to the bell (faster crumble than Meadow Run)
  const stair = [[0, 10.2, -154.7], [0.8, 10.8, -157.3], [-0.4, 11.4, -159.9], [0.6, 12.0, -162.5], [0, 12.6, -165.1]];
  for (const [x, y, z] of stair) crumbleTile(x, y, z, 2.4, { warn: 1.0, back: 2.5 });
  pillar(-4.6, 12.4, -159.9, 0.9, 7); medallion("m3", -4.6, 13.6, -159.9);
  isle(0, 12.6, -173.5, 5, 47, { trees: 0, plants: false });
  k.finishBell(0, 13.2, -172.1);

  // ---------- scenery: canyon walls, rock arches, distant mesas, balloons ----------
  const R = (i) => { const s = Math.sin(i * 91.7) * 1000; return s - Math.floor(s); };
  for (let i = 0; i < 18; i++) { const side = i % 2 ? 1 : -1, z = 20 - i * 14, x = side * (48 + R(i) * 30), h = 30 + R(i + 9) * 40; const rock = new THREE.Mesh(K.cliffRock(9 + R(i + 3) * 8, h, 60 + i), K.mat("cliffWarm")); rock.position.set(x, -40, z); rock.receiveShadow = true; k.add(rock); const cap = new THREE.Mesh(new THREE.CylinderGeometry(7.5, 8, 0.8, 18), K.mat("sand")); cap.position.set(x, -40 + h + 0.2, z); k.add(cap); }
  for (const [x, y, z, s] of [[-30, 10, -60, 1], [34, 14, -150, 1.3], [-20, 22, -230, 1.6]]) { const arch = new THREE.Mesh(new THREE.TorusGeometry(10 * s, 2.6 * s, 10, 24, Math.PI), K.mat("cliffWarm")); arch.position.set(x, y, z); arch.rotation.y = 0.4; k.add(arch); }
  for (const [x, y, z, c] of [[-26, 24, -40, 0xff6a3a], [30, 30, -110, 0x37d6c6], [-14, 34, -190, 0xffd25a]]) { const g = new THREE.Group(); g.position.set(x, y, z); g.userData.anim = true; k.add(g); const env = new THREE.Mesh(new THREE.SphereGeometry(3.2, 20, 14).scale(1, 1.15, 1), k.keep(new THREE.MeshStandardMaterial({ color: c, roughness: 0.6 }))); g.add(env); for (let s = 0; s < 6; s++) { const st = new THREE.Mesh(new THREE.SphereGeometry(3.25, 20, 14, s / 6 * Math.PI * 2, 0.12).scale(1, 1.15, 1), K.mat("cream")); g.add(st); } const basket = new THREE.Mesh(K.roundBox(1.4, 1.0, 1.4, 0.15, 1, 1), K.mat("woodDark")); basket.position.y = -5.4; g.add(basket); for (const [bx, bz] of [[-0.6, -0.6], [0.6, -0.6], [-0.6, 0.6], [0.6, 0.6]]) { const rope = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 2.4, 4), K.mat("woodDark")); rope.position.set(bx, -3.9, bz); g.add(rope); } k.anims.push((t) => { g.position.y = y + Math.sin(t * 0.2 + x) * 2; g.position.x = x + Math.sin(t * 0.05 + z) * 6; }); }
  k.sky({ seed: 7, seaY: -26, cloudColor: 0xffd2b0, seaColor: 0xf2b894, falls: false, far: [[-50, 4, -30, 9, 51], [56, 10, -80, 8, 52], [-64, 16, -140, 11, 53], [48, 2, -170, 7, 54], [-34, 20, -240, 10, 55], [66, 18, -230, 12, 56]] });

  return Object.assign(k.world(), {
    atmosphere: { top: 0x3b3d8e, horizon: 0xffa868, bottom: 0xffd2a8, sunColor: 0xffb27a, sunDir: [0.25, 0.28, -0.93], sunIntensity: 2.7, sunGlow: 1.4, skyLight: 0xffc7a0, groundLight: 0x8a5a4a, hemi: 0.95, fog: 0xf2ad80, fogNear: 100, fogFar: 430, exposure: 1.0, bloom: 0.12, bloomThreshold: 1.3, saturation: 1.1, contrast: 1.06, clouds: 0.6, cloud: 0xffd8b8, cloudShade: 0xc8788a, envIntensity: 0.6 },
  });
}

// Finishing all three Skybreak courses (any order) earns the Trailblazer achievement.
export function trailblazer(ctx) {
  const P = ctx.state.p.progress.parkour;
  if (["meadow-run", "canyon-crossing", "stormspire-summit"].every((id) => (P[id]?.finishes || 0) > 0)) ctx.state.achieve("skybreak-trailblazer");
}
