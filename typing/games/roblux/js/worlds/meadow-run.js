// Roblux — Skybreak Trails: Meadow Run (beginner parkour course).
// Floating meadow islands above a sea of clouds. Teaches one idea per section:
// 1 stepping stones · 2 balance beams · 3 moving platforms · 4 bounce pad · 5 crumbling bridge (with warning)
// · 6 slow sweeper log + updraft fan · 7 spiral climb to the summit bell.
// Built with the shared course kit (course-kit.js).
import * as THREE from "../../lib/three.module.min.js";
import * as K from "../engine/kit.js";
import { courseKit, N } from "./course-kit.js";

const V = THREE.Vector3;
export const COURSE_ID = "meadow-run";
export const MEDAL_TIMES = { gold: 75, silver: 100, bronze: 140 };

export function create(ctx) {
  const k = courseKit(ctx, { id: COURSE_ID, name: "Meadow Run", medalTimes: MEDAL_TIMES, achievements: { finish: "meadow-finish", gold: "meadow-gold", medallions: "meadow-medallions" } });
  const { isle, pillar, beam, checkpoint, mover, crumbleTile, medallion, arrow, sign } = k;

  // 0. Start island
  isle(0, 0, 0, 10, 1, { trees: 4, clear: -Math.PI / 2 });
  k.startArea(new V(0, 0, 3.5), -6.5, ["Meadow Run", "Beginner · Skybreak Trails", "Reach the summit bell!"]);

  // 1. Stepping stones
  pillar(0, 0.4, -13.2, 1.7, 7); pillar(-1.2, 0.9, -17.6, 1.6, 7); pillar(0.6, 1.3, -22.0, 1.6, 7); pillar(-0.4, 1.6, -26.2, 1.7, 7);
  sign(["Hop across!", "Hold Space for a bigger jump"], 3.2, 0, -8.2, -0.4);
  isle(0, 2.0, -34, 6.5, 6, { trees: 2, clear: N / 2 });
  checkpoint(3.0, 2.0, -33);
  arrow(0, 2.0, -38.5);
  pillar(-6.5, 2.6, -36.5, 1.3, 6); pillar(-10.8, 3.4, -38.6, 1.4, 6); medallion("m1", -10.8, 4.6, -38.6);

  // 2. Balance beams
  const bp = [[0, 2.0, -40.2], [2.6, 2.2, -45], [-0.6, 2.4, -50], [2.0, 2.6, -55]];
  for (let i = 0; i < bp.length; i++) { pillar(bp[i][0], bp[i][1], bp[i][2], 0.9, 6); if (i) beam(...bp[i - 1], ...bp[i], 0.95); }
  beam(2.0, 2.6, -55, 0.6, 2.8, -58.6, 1.1);
  sign(["Balance path", "Walk slowly — no rush"], -3.4, 2.0, -38.2, 0.5);
  isle(0, 2.8, -64, 6.5, 12, { trees: 2, clear: N / 2 });
  checkpoint(-3.0, 2.8, -62.5);
  arrow(0, 2.8, -68.8);

  // 3. Moving platforms
  mover(0, 3.0, -73.5, 3.2, 3.0, (t) => new V(Math.sin(t * 0.9) * 2.6, 0, 0));
  mover(0, 3.2, -79.5, 3.2, 3.0, (t) => new V(Math.sin(t * 0.9 + 2.2) * 2.6, 0, 0));
  mover(0, 3.4, -86.5, 3.2, 3.4, (t) => new V(0, 0, Math.sin(t * 0.8) * 1.8));
  sign(["Moving platforms", "Ride them — they carry you"], 4.2, 2.8, -67, -0.6);
  isle(0, 3.6, -97, 7.5, 13, { trees: 2, clear: N / 2 });
  checkpoint(3.6, 3.6, -94);

  // 4. Bounce pad up to the high meadow
  k.bouncePad(0, 3.6, -100.2, 17.5);
  sign(["Bounce pad!", "Step on it to launch up"], -3.6, 3.6, -96, 0.5, { bg: "#7a3a1a" });
  medallion("m2", 0, 11.1, -101.4);
  isle(0, 8.4, -108.2, 6, 14, { trees: 1, clear: N / 2, depth: 9 });
  checkpoint(2.8, 8.4, -106.5);
  arrow(0, 8.4, -112.6);

  // 5. Crumbling bridge
  for (let i = 0; i < 6; i++) crumbleTile(i % 2 ? 0.5 : -0.5, 8.4, -115.2 - i * 2.5);
  sign(["Crumbly bridge", "Tiles shake, then drop — keep moving!"], 3.4, 8.4, -112, -0.5, { bg: "#6a3a2a" });
  isle(0, 8.6, -137, 8, 15, { trees: 0 });
  checkpoint(-3.8, 8.6, -131.5);
  { const f = K.waterfall(2.6, 18); f.position.set(7.6, 8.4, -139); f.rotation.y = Math.PI / 2; k.add(f); }

  // 6. Sweeper log + updraft fan
  k.sweeper(0, 8.6, -137, 11.2, 0.55, 1);
  sign(["Sweeper log", "Jump over it as it turns"], -4.6, 8.6, -134, 0.6);
  k.updraft(0, 7.4, -149.2, 9, new V(0, 0, -7));
  sign(["Updraft!", "Jump into the wind to float across"], 4.4, 8.6, -140.5, -0.5, { bg: "#1f5f8a" });
  isle(0, 11.2, -161, 7, 16, { trees: 2, clear: N / 2 });
  checkpoint(3.2, 11.2, -157.5);

  // 7. Spiral climb to the bell
  const sx = 0, sz = -176;
  { const rock = new THREE.Mesh(K.cliffRock(3.0, 9.6, 8, 16), K.mat("cliff")); rock.position.set(sx, 10.8, sz); rock.castShadow = rock.receiveShadow = true; k.add(rock); ctx.physics.cyl(new V(sx, 5, sz), 3.0, 14.3); }
  isle(sx, 11.2, sz, 6.5, 17, { trees: 0, depth: 10 });
  const steps = 9;
  for (let i = 0; i < steps; i++) { const a = Math.PI * 0.5 + i * 0.72, y = 12.2 + i * 0.95; k.slab(sx + Math.cos(a) * 4.6, y, sz + Math.sin(a) * 4.6, 2.2, 2.0, i % 2 ? "ashlar" : "ashlarGrey", -a); if (i === 5) medallion("m3", sx + Math.cos(a) * 7.4, y + 1.6, sz + Math.sin(a) * 7.4); }
  { const a = Math.PI * 0.5 + 5 * 0.72; k.slab(sx + Math.cos(a) * 7.2, 12.2 + 5 * 0.95 - 0.4, sz + Math.sin(a) * 7.2, 1.4, 1.4); }
  k.finishBell(sx, 12.2 + steps * 0.95 + 0.2, sz);

  // scenery
  k.sky({ seed: 3, far: [[-48, 6, -40, 9, 21], [52, 14, -70, 8, 22], [-62, 18, -130, 11, 23], [46, 4, -150, 7, 24], [-30, 26, -230, 10, 25], [70, 22, -220, 12, 26], [-80, 2, -60, 7, 27], [28, -2, 20, 6, 28]] });
  { const cx = 14, cy = 30, cz = -250; const ci = K.island(16, 22, 30); ci.position.set(cx, cy, cz); k.add(ci); const keep = K.tower(5, 16, { dome: true, roof: "roofBlue", rows: 3 }); keep.position.set(cx, cy, cz); k.add(keep); for (const [dx, dz] of [[-9, 4], [9, 4], [-6, -7], [7, -6]]) { const t = K.tower(2.2, 12, { roof: "roofBlue", rows: 2 }); t.position.set(cx + dx, cy, cz + dz); k.add(t); } }
  for (let i = 0; i < 14; i++) { const l = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.18, 0.45, 6), K.mat("lampGlass")); const x = (i % 2 ? 1 : -1) * (7 + (i % 3)), y = 3 + i * 0.9, z = -10 - i * 12; l.position.set(x, y, z); l.userData.anim = true; k.add(l); k.anims.push((t) => { l.position.y = y + Math.sin(t + i) * 0.3; }); }

  return Object.assign(k.world(), {
    atmosphere: { top: 0x2a6ed8, horizon: 0xa8d2ff, bottom: 0xeaf4ff, sunColor: 0xffe9c8, sunDir: [-0.45, 0.58, 0.55], sunIntensity: 2.9, skyLight: 0xcfe4ff, groundLight: 0x8a9a6a, hemi: 1.0, fog: 0xbcdcff, fogNear: 110, fogFar: 460, exposure: 1.0, bloom: 0.1, bloomThreshold: 1.35, saturation: 1.08, contrast: 1.06, clouds: 0.7, cloudShade: 0xaec4e8, envIntensity: 0.65 },
  });
}
