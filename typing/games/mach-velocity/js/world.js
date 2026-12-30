// Puts one world together and keeps it fed as the aircraft moves.
import * as T from '../lib/three.module.min.js';
import { G } from './gfx/glsl.js';
import { makeTextures, makeNoise3 } from './gfx/textures.js';
import { Land, makeWater } from './gfx/terrain.js';
import { ENVS } from './envs.js';
import { Props } from './gfx/props.js';
import { Forest } from './gfx/trees.js';
const C = (k, v) => G[k].value.setRGB(...v);
export class World {
  constructor(stage) { this.s = stage; }
  async init(p = () => {}) { const r = this.s.r; makeTextures(r, this.s.q.tex); p(.1); await makeNoise3(r, this.s.q.cloud >= .4 ? 128 : 96, 32); p(.3); this.land = new Land(r); this.water = makeWater(); this.s.scene.add(this.land.mesh.mesh, this.water); this.trees = new Forest(this.s, this.land); this.props = new Props(this.s, this); this.tier(); }
  tier() { const q = this.s.q; this.land.mesh.r0 = q.r0; this.water.material.uniforms.uReflSteps.value = q.refl; G.uDetail.value = q.detail; G.uTreeR.value = q.trees[1]; }
  async load(id, o = {}, p = () => {}) {
    const e = this.env = ENVS[id]; this.id = id; this.s.env(e);
    C('uRockA', e.rockA); C('uRockB', e.rockB); C('uGrassA', e.grassA); C('uGrassB', e.grassB); C('uSoil', e.soil); C('uSnowC', e.snowC); C('uSandC', e.sand); C('uForestC', e.forestC); C('uForestD', e.forestD); C('uDeep', e.deep); C('uShallow', e.shallow);
    G.uSnow.value.set(...e.snow); G.uStrata.value = e.strata || 0; G.uCity.value = e.city ? 1 : 0; G.uWet.value = e.wet || 0; G.uFoam.value = e.foam ?? 1; this.water.material.uniforms.uWave.value.set(...e.wave, 0); G.uWind.value.set(0, 0);
    for (const m of [this.water.material, this.land.mesh.mat]) { const d = {}; if (e.city) d.CITY = 1; if (e.rain) d.RAIN = 1; if (JSON.stringify(d) !== JSON.stringify(m.defines)) { m.defines = d; m.needsUpdate = true; } }
    this.props.clear(); const n = o.endless, sd = n ? n.seed % 1000 : 0; this.endless = !!n; this.radius = e.radius || 9200; this.mean = n ? [sd * 1.7 % 6.28, sd * 2.9 % 6.28, sd * 4.3 % 6.28, { alpine: 330, desert: 210, tropical: 420, arctic: 480, storm: 380, metro: 230 }[id]] : null;
    this.land.setup(e, e.path, n && { meander: this.mean }); this.z0 = n ? -Math.round(sd * 11) * 160 : 0; this.land.base.set(0, this.z0); this.rowBase = this.z0 / 160; await this.land.build(0, n ? -6400 : 0, p); if (n) { if (e.city) for (let k = 0; k < 7; k++) { this.props.at0 ??= undefined; this.props.cityFlow(0); if (this.props.at0 === null) this.props.at0 = undefined; } } else { if (e.city) this.props.city(this.land); this.props.bridges(e.bridges, !!e.city); this.props.runway(e.flat, !!e.city); this.props.towers(e.towers); } if (this.trees.type !== (e.tree || null)) this.trees.set(e.tree); this.s.cut();
  }
  get baseZ() { return this.land.base.y - this.z0; }
  // centre of the Endless corridor at z (current coordinates) and the compass heading that follows it
  meander(z) { const a = z + this.land.base.y, m = this.mean; return 900 * Math.sin(a / 3100 + m[0]) + 520 * Math.sin(a / 1370 + m[1]) + 210 * Math.sin(a / 640 + m[2]); }
  heading(z) { return Math.atan2(this.meander(z - 60) - this.meander(z + 60), 120); }
  // Endless: make new land ahead, and slide everything back toward zero before numbers get too big
  flow(z) { this.land.scroll(z); if (this.env.city) this.props.cityFlow(z); if (z > -81920 || this.land.jobs.length) return 0; this.land.rebase(81920); G.uWind.value.y -= 81920; this.rowBase = (this.land.base.y) / 160; if (this.env.city) { const p = this.props, e = this.env; p.clear(); p.cityFlow(z + 81920); } return 81920; }
  update(dt, cam) { G.uTime.value = (G.uTime.value + dt) % 3600; const w = this.env.wind; G.uWind.value.x += w[0] * dt; G.uWind.value.y += w[1] * dt; cam.updateMatrixWorld(); this.land.mesh.update(cam); this.trees.update(cam); }
}
