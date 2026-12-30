// One flying aircraft: model + surfaces + engine points.
import * as T from '../../lib/three.module.min.js';
import { G } from './glsl.js';
import { buildJet } from './jetgeo.js';
import { jetMaterial, makePanels, depthMat } from './jetmat.js';
import { ROSTER as R0, DRONE } from '../roster.js';
const ROSTER = { ...R0, drone: DRONE };
const cache = new Map(); let panels = false;
export const model = id => { if (!cache.has(id)) cache.set(id, buildJet(ROSTER[id])); return cache.get(id); };
export class Jet {
  constructor(r, id, skin = {}, player = false) { if (!panels) { makePanels(r, player === 'low' ? 1024 : 2048); panels = true; } this.g = new T.Group(); this.mat = jetMaterial(); this.solid = new T.Mesh(undefined, this.mat.solid); this.glass = new T.Mesh(undefined, this.mat.glass); this.solid.frustumCulled = this.glass.frustumCulled = false; this.glass.renderOrder = 8; this.g.add(this.solid, this.glass); this.surf = this.mat.U.uSurf.value; this.mat.U.uMask.value = player ? 0 : 1; this.set(id, skin); }
  set(id, skin = {}) {
    const d = this.d = ROSTER[id], m = model(id), U = this.mat.U; this.id = id; this.solid.geometry = m.solid; this.glass.geometry = m.glass; const c = skin.col || d.col; U.uPaintA.value.setRGB(...c[0]); U.uPaintB.value.setRGB(...c[1]); U.uAccent.value.setRGB(...c[2]); U.uPat.value = skin.pat ?? d.pat; U.uMarks.value = skin.marks === false || d.recon ? 0 : 1; const n = skin.num ?? d.num; U.uNum.value.set(Math.floor(n / 10) % 10, n % 10); U.uLen.value = d.L; U.uHalf.value = d.span / 2; U.uGloss.value = skin.gloss ?? 0; U.uWear.value = skin.wear ?? (d.recon ? .5 : 1);
    U.uDec.value[0].set(...d.dec[0], 0); U.uDec.value[1].set(...d.dec[1], 0); this.noz = []; for (const q of d.noz) for (const k of q.x ? [1, -1] : [1]) this.noz.push({ p: new T.Vector3(k * q.x, q.y, q.s + q.len - d.cg), r: q.r, flat: !!q.flat }); const w = d.wings.reduce((a, b) => { const t = b.secs[b.secs.length - 1]; return !a || t[0] > a[0] ? t : a; }, null); this.tips = [1, -1].map(k => new T.Vector3(k * w[0], w[1], w[2] + w[3] * .9 - d.cg));
  }
  controls(roll, pitch, yaw, gear = 0) { const s = this.surf, k = .35; s[1] = roll * .38; s[2] = -roll * .38; s[3] = -pitch * k - roll * .16; s[4] = -pitch * k + roll * .16; s[5] = yaw * .32; s[6] = pitch * .3; s[7] = pitch * .3; s[8] = gear; }
}
// a tight shadow map around the player's own aircraft
export class SelfShadow {
  constructor(size = 2048) { this.t = new T.WebGLRenderTarget(size, size, { depthTexture: new T.DepthTexture(size, size, T.UnsignedIntType), minFilter: T.NearestFilter, magFilter: T.NearestFilter }); this.t.depthTexture.compareFunction = T.LessEqualCompare; this.t.depthTexture.minFilter = this.t.depthTexture.magFilter = T.LinearFilter; this.cam = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1); this.sc = new T.Scene(); this.mat = depthMat(); this.m = new T.Mesh(undefined, this.mat); this.m.frustumCulled = false; this.m.matrixAutoUpdate = false; this.sc.add(this.m); this.sc.matrixWorldAutoUpdate = false; G.uJetShadow.value = this.t.depthTexture; }
  render(r, jet) { const R = jet.d.L * .56, c = this.cam, p = jet.g.position; c.left = c.bottom = -R; c.right = c.top = R; c.near = 1; c.far = R * 4; c.position.copy(p).addScaledVector(G.uSun.value, R * 2); c.up.set(0, 1, 0); if (Math.abs(G.uSun.value.y) > .98) c.up.set(0, 0, 1); c.lookAt(p); c.updateMatrixWorld(); c.updateProjectionMatrix(); jet.g.updateMatrixWorld(true); this.m.geometry = jet.solid.geometry; this.m.matrixWorld.copy(jet.g.matrixWorld); this.mat.uniforms.uSurf.value = jet.surf; r.setRenderTarget(this.t); r.clear(true, true, false); r.render(this.sc, c); G.uJetShadowM.value.multiplyMatrices(c.projectionMatrix, c.matrixWorldInverse); jet.mat.U.uSelf.value = 1; }
}
