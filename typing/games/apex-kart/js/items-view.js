// Apex Kart Racing — what the power-ups look like: item boxes, flying shock discs, oil puddles,
// smoke clouds, shield bubbles, beacon beams, and the little icons used in the HUD.
import * as THREE from "../lib/three.module.min.js";
import { TIME } from "./scenery.js";

// HUD icons (simple original drawings, 64x64)
export const ICONS = {
  turbo: `<svg viewBox="0 0 64 64"><polygon points="32,4 56,18 56,46 32,60 8,46 8,18" fill="#1aa8ff" stroke="#bff0ff" stroke-width="3"/><polygon points="36,12 20,36 31,36 27,54 44,28 33,28" fill="#fff36a"/></svg>`,
  shield: `<svg viewBox="0 0 64 64"><circle cx="32" cy="32" r="26" fill="rgba(90,220,255,.35)" stroke="#7de8ff" stroke-width="4"/><path d="M18 24 Q24 14 36 14" stroke="#fff" stroke-width="5" fill="none" stroke-linecap="round"/></svg>`,
  disc: `<svg viewBox="0 0 64 64"><circle cx="32" cy="32" r="25" fill="#ffd23a" stroke="#ff9a1a" stroke-width="4"/><circle cx="32" cy="32" r="9" fill="#2a2a34"/><polygon points="34,6 26,26 33,26 29,40" fill="none" stroke="#fff" stroke-width="3"/></svg>`,
  oil: `<svg viewBox="0 0 64 64"><path d="M32 6 C44 24 50 32 50 42 A18 18 0 0 1 14 42 C14 32 20 24 32 6Z" fill="#20222c" stroke="#555" stroke-width="2"/><path d="M22 42 A10 10 0 0 0 30 52" stroke="#c88cff" stroke-width="4" fill="none"/><path d="M26 40 A6 6 0 0 0 31 47" stroke="#6ae0ff" stroke-width="3" fill="none"/></svg>`,
  gust: `<svg viewBox="0 0 64 64"><path d="M6 24 H40 A8 8 0 1 0 32 16" stroke="#bfeaff" stroke-width="6" fill="none" stroke-linecap="round"/><path d="M6 36 H48 A8 8 0 1 1 40 44" stroke="#7fd0ff" stroke-width="6" fill="none" stroke-linecap="round"/><path d="M12 48 H28" stroke="#bfeaff" stroke-width="6" stroke-linecap="round"/></svg>`,
  magnet: `<svg viewBox="0 0 64 64"><path d="M14 10 V34 A18 18 0 0 0 50 34 V10 H38 V34 A6 6 0 0 1 26 34 V10Z" fill="#e8303a" stroke="#fff" stroke-width="2"/><rect x="14" y="10" width="12" height="9" fill="#dfe6f0"/><rect x="38" y="10" width="12" height="9" fill="#dfe6f0"/></svg>`,
  smoke: `<svg viewBox="0 0 64 64"><circle cx="22" cy="36" r="13" fill="#b8bcc8"/><circle cx="36" cy="28" r="15" fill="#d4d8e2"/><circle cx="46" cy="40" r="11" fill="#a8adba"/><rect x="12" y="40" width="42" height="12" rx="6" fill="#c4c8d4"/></svg>`,
  repair: `<svg viewBox="0 0 64 64"><rect x="6" y="14" width="52" height="38" rx="7" fill="#2fb84a" stroke="#fff" stroke-width="3"/><rect x="28" y="20" width="8" height="26" fill="#fff"/><rect x="19" y="29" width="26" height="8" fill="#fff"/><rect x="24" y="8" width="16" height="8" rx="3" fill="none" stroke="#fff" stroke-width="3"/></svg>`,
  rocket: `<svg viewBox="0 0 64 64"><path d="M32 4 C44 14 44 34 40 44 H24 C20 34 20 14 32 4Z" fill="#e8ecf2" stroke="#ff6a1a" stroke-width="3"/><circle cx="32" cy="22" r="5" fill="#1a6aff"/><path d="M24 44 L18 54 L28 48 L32 60 L36 48 L46 54 L40 44Z" fill="#ff9a1a"/></svg>`,
  beacon: `<svg viewBox="0 0 64 64"><rect x="28" y="24" width="8" height="34" fill="#9aa8bc"/><circle cx="32" cy="20" r="7" fill="#3ab8ff"/><path d="M18 8 A20 20 0 0 0 18 32 M46 8 A20 20 0 0 1 46 32" stroke="#7fd0ff" stroke-width="4" fill="none"/><path d="M10 2 A30 30 0 0 0 10 38 M54 2 A30 30 0 0 1 54 38" stroke="#3a8bff" stroke-width="3" fill="none" opacity=".7"/></svg>`,
};

export class ItemView {
  constructor(scene, sys, gfx, fx) {
    this.scene = scene; this.sys = sys; this.fx = fx; this.group = new THREE.Group(); scene.add(this.group);
    const n = sys.boxes.length;
    // item box = a spinning glass cube with a glowing gold "A" crystal inside
    const shell = new THREE.MeshPhysicalMaterial({ color: 0xffffff, metalness: 0.1, roughness: 0.05, transparent: true, opacity: 0.32, clearcoat: 1, iridescence: 1, iridescenceIOR: 1.8, emissive: 0x3a6aff, emissiveIntensity: 0.6, depthWrite: false });
    this.shells = new THREE.InstancedMesh(new THREE.BoxGeometry(1.25, 1.25, 1.25), shell, n);
    const core = new THREE.MeshStandardMaterial({ color: 0xffd23a, emissive: 0xffb020, emissiveIntensity: 3.2, metalness: 0.6, roughness: 0.2 });
    this.cores = new THREE.InstancedMesh(new THREE.OctahedronGeometry(0.38, 0), core, n);
    const edges = new THREE.MeshStandardMaterial({ color: 0x9fe8ff, emissive: 0x3ab8ff, emissiveIntensity: 2.2 });
    this.frames = new THREE.InstancedMesh(new THREE.TorusGeometry(0.62, 0.035, 6, 4), edges, n);
    const ring2 = new THREE.TorusGeometry(0.62, 0.035, 6, 4); ring2.rotateY(Math.PI / 2);
    this.frames2 = new THREE.InstancedMesh(ring2, edges, n);
    for (const m of [this.shells, this.cores, this.frames, this.frames2]) { m.frustumCulled = false; this.group.add(m); }
    this.shells.renderOrder = 3;
    this.boxScale = new Float32Array(n).fill(1);
    // pools
    this.discMat = new THREE.MeshStandardMaterial({ color: 0xffe066, emissive: 0xffb020, emissiveIntensity: 2.5, metalness: 0.7, roughness: 0.2 });
    this.discs = []; for (let i = 0; i < 10; i++) { const g = new THREE.Group(); g.add(new THREE.Mesh(new THREE.TorusGeometry(0.45, 0.12, 10, 24), this.discMat)); const c = new THREE.Mesh(new THREE.CircleGeometry(0.34, 20), new THREE.MeshStandardMaterial({ color: 0x2a2a34, emissive: 0x3ab8ff, emissiveIntensity: 1.2, side: THREE.DoubleSide })); g.add(c); g.visible = false; this.group.add(g); this.discs.push(g); }
    const oil = new THREE.MeshPhysicalMaterial({ color: 0x050507, metalness: 0.2, roughness: 0.16, envMapIntensity: 0.45, clearcoat: 1, iridescence: 1, iridescenceIOR: 1.8, iridescenceThicknessRange: [200, 600], polygonOffset: true, polygonOffsetFactor: -4 });
    // an irregular splat shape instead of a perfect circle
    const splat = new THREE.CircleGeometry(1, 40); { const pa = splat.attributes.position; for (let k = 1; k < pa.count; k++) { const a = Math.atan2(pa.getY(k), pa.getX(k)); const r = 0.78 + 0.16 * Math.sin(a * 3 + 1) + 0.09 * Math.sin(a * 7); pa.setXY(k, Math.cos(a) * r, Math.sin(a) * r); } }
    this.puddles = []; for (let i = 0; i < 16; i++) { const p = new THREE.Mesh(splat, oil); p.rotation.x = -Math.PI / 2; p.visible = false; this.group.add(p); this.puddles.push(p); }
    // shield bubble (bright rim, see-through middle) and beacon beam, one per kart
    this.shieldMat = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { time: TIME },
      vertexShader: "varying vec3 vN; varying vec3 vV; void main(){ vec4 mv = modelViewMatrix * vec4(position,1.0); vN = normalize(normalMatrix * normal); vV = normalize(-mv.xyz); gl_Position = projectionMatrix * mv; }",
      fragmentShader: "uniform float time; varying vec3 vN; varying vec3 vV; void main(){ float f = pow(1.0 - abs(dot(vN, vV)), 2.5); float band = 0.5 + 0.5 * sin(vN.y * 14.0 + time * 4.0); gl_FragColor = vec4(vec3(0.35, 0.85, 1.0) * (f * 1.6 + band * 0.08), f * 0.9 + 0.05); }" });
    this.beamMat = new THREE.MeshBasicMaterial({ color: 0x3ab8ff, transparent: true, opacity: 0.35, blending: THREE.AdditiveBlending, depthWrite: false });
    this.perKart = new Map();
    this.m = new THREE.Matrix4(); this.q = new THREE.Quaternion(); this.v = new THREE.Vector3(); this.s = new THREE.Vector3(); this.e = new THREE.Euler();
  }

  kartBits(model) {
    let b = this.perKart.get(model);
    if (!b) {
      const shield = new THREE.Mesh(new THREE.SphereGeometry(1.75, 24, 16), this.shieldMat); shield.position.y = 0.8; shield.scale.set(1, 0.8, 1.25); shield.visible = false; model.add(shield);
      const beam = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.5, 5, 12, 1, true), this.beamMat); beam.position.y = 3.6; beam.visible = false; model.add(beam);
      b = { shield, beam }; this.perKart.set(model, b);
    }
    return b;
  }

  update(dt, t, karts, models, camPos) {
    const S = this.sys, m = this.m;
    // boxes spin and pop back in after being collected
    S.boxes.forEach((b, i) => {
      const target = b.wait > 0 ? 0 : 1; this.boxScale[i] += (target - this.boxScale[i]) * Math.min(1, dt * (target ? 6 : 20));
      const sc = this.boxScale[i] < 0.02 ? 0.0001 : this.boxScale[i];
      const bob = Math.sin(t * 2 + i) * 0.12;
      this.e.set(t * 0.9 + i, t * 1.3, 0.3); this.q.setFromEuler(this.e);
      m.compose(this.v.set(b.x, b.y + bob, b.z), this.q, this.s.setScalar(sc)); this.shells.setMatrixAt(i, m); this.frames.setMatrixAt(i, m); this.frames2.setMatrixAt(i, m);
      this.e.set(0, -t * 2.5, 0); this.q.setFromEuler(this.e); m.compose(this.v, this.q, this.s.setScalar(sc)); this.cores.setMatrixAt(i, m);
    });
    this.shells.instanceMatrix.needsUpdate = this.cores.instanceMatrix.needsUpdate = this.frames.instanceMatrix.needsUpdate = this.frames2.instanceMatrix.needsUpdate = true;
    // discs
    this.discs.forEach((g, i) => {
      const c = S.discs[i]; g.visible = !!c; if (!c) return;
      g.position.set(c.x, c.y + 0.2, c.z); g.rotation.set(Math.PI / 2, 0, t * 20);
      if (this.fx) this.fx.glow.emit(g.position, new THREE.Vector3((Math.random() - 0.5) * 2, 1, (Math.random() - 0.5) * 2), 0xffd860, { life: 0.3, size: 0.18, drag: 2 });
    });
    // oil puddles + smoke clouds
    let pi = 0;
    for (const h of S.hazards) {
      if (h.type === "oil" && pi < this.puddles.length) { const p = this.puddles[pi++]; p.visible = true; const grow = Math.min(1, h.age * 4); p.scale.setScalar(h.r * grow); p.position.set(h.x, h.y + 0.04, h.z); }
      else if (h.type === "smoke" && this.fx) {
        const n = this.fx.count("smoke" + h.x.toFixed(1), 22 * dt * (h.age < h.life - 1.5 ? 1 : 0));
        for (let k = 0; k < n; k++) this.fx.smoke.emit(new THREE.Vector3(h.x + (Math.random() - 0.5) * h.r * 1.4, h.y + 0.5 + Math.random() * 2.5, h.z + (Math.random() - 0.5) * h.r * 1.4), new THREE.Vector3((Math.random() - 0.5), 0.4, (Math.random() - 0.5)), 0xbfc4cf, { life: 2.6, size: 3.2, grow: 1.2, drag: 0.6, alpha: 0.55 });
      }
    }
    for (; pi < this.puddles.length; pi++) this.puddles[pi].visible = false;
    // per-kart effects
    karts.forEach((k, i) => {
      const model = models[i]; if (!model) return; const b = this.kartBits(model);
      b.shield.visible = k.shieldT > 0 && (k.shieldT > 2 || Math.floor(t * 8) % 2 === 0);
      b.beam.visible = k.beaconT > 0; if (b.beam.visible) b.beam.rotation.y = t * 3;
      if ((k.stunT > 0 || k.slickT > 0) && this.fx) { // little orbiting sparks so everyone can see who got hit
        const a = t * 9 + i; const p = model.position;
        this.fx.glow.emit(new THREE.Vector3(p.x + Math.cos(a) * 0.9, p.y + 1.6, p.z + Math.sin(a) * 0.9), new THREE.Vector3(0, 0.5, 0), k.stunT > 0 ? 0xffe066 : 0xc88cff, { life: 0.25, size: 0.2 });
      }
    });
  }

  dispose() {
    this.scene.remove(this.group);
    this.group.traverse((o) => { if (o.geometry) o.geometry.dispose(); if (o.material && o.material !== this.shieldMat) o.material.dispose(); });
    for (const [model, b] of this.perKart) { model.remove(b.shield); model.remove(b.beam); b.shield.geometry.dispose(); b.beam.geometry.dispose(); }
    this.shieldMat.dispose(); this.beamMat.dispose();
  }
}
