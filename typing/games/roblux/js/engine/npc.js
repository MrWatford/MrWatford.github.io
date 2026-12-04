// Roblux — simulated townsfolk (clearly game characters, never pretend players). Each NPC follows a looping
// waypoint route with a small state machine: walk → idle (look around / wave / tend) → walk, stops politely
// when the player blocks the path ("recover" once clear), and turns to talk when you press E.
// Far-away NPCs are frozen and hidden to save time; Low graphics uses fewer NPCs.
import * as THREE from "../../lib/three.module.min.js";
import { Avatar } from "../avatar/avatar.js";

const V = THREE.Vector3;
export class NPC {
  // def: {name, look, route:[[x,z,idleSeconds?, action?]], speed, lines:[...], ground(x,z)}
  constructor(ctx, def) {
    this.ctx = ctx; this.def = def; this.name = def.name; this.avatar = new Avatar(def.look);
    this.pos = new V(def.route[0][0], def.ground(def.route[0][0], def.route[0][1]), def.route[0][1]);
    this.yaw = 0; this.wp = 1; this.state = "walk"; this.t = 0; this.speed = 0; this.line = 0; this.talkT = 0;
    this.avatar.root.position.copy(this.pos); ctx.root.add(this.avatar.root);
    this.collider = ctx.physics.add({ type: "cyl", pos: this.pos.clone(), radius: 0.36, height: 1.7, moving: true, tag: "npc" });
    this.interact = ctx.addInteract({ pos: this.pos, radius: def.talkRadius || 2.2, label: "Talk to " + def.name, act: () => this.talk() });
  }
  talk() {
    this.state = "talk"; this.talkT = 4; this.avatar.wave = 1.4; this.ctx.audio.play("interact");
    if (this.def.onTalk) { this.def.onTalk(this); return; } // custom conversations (jobs, favours)
    const L = this.def.lines; this.ctx.ui.say(this.name, L[this.line++ % L.length]);
  }
  update(dt, player) {
    const d2 = this.pos.distanceToSquared(player);
    const far = d2 > 75 * 75; this.avatar.root.visible = !far; if (far) return;
    const route = this.def.route, target = route[this.wp];
    let want = 0;
    if (this.state === "talk") {
      this.talkT -= dt; this.face(Math.atan2(player.x - this.pos.x, player.z - this.pos.z), dt * 6);
      if (this.talkT <= 0 || d2 > 16) this.state = "walk";
    } else if (this.state === "idle") {
      this.t -= dt; if (target[3] === "look") this.yaw += Math.sin(this.t * 1.3) * dt * 0.6;
      if (this.t <= 0) { this.state = "walk"; this.wp = (this.wp + 1) % route.length; }
    } else {
      const dx = target[0] - this.pos.x, dz = target[1] - this.pos.z, dist = Math.hypot(dx, dz);
      if (dist < 0.25) { if (target[2]) { this.state = "idle"; this.t = target[2]; if (target[3] === "wave" || target[3] === "tend") this.avatar.wave = 1.6; } else this.wp = (this.wp + 1) % route.length; }
      else {
        const dir = Math.atan2(dx, dz); this.face(dir, dt * 5);
        // polite stop if the player stands right in front
        const px = player.x - this.pos.x, pz = player.z - this.pos.z, ahead = px * Math.sin(this.yaw) + pz * Math.cos(this.yaw);
        const blocked = ahead > 0 && ahead < 1.4 && Math.abs(px * Math.cos(this.yaw) - pz * Math.sin(this.yaw)) < 0.7;
        this.state = blocked ? "recover" : "walk";
        if (!blocked) want = this.def.speed;
      }
    }
    this.speed += (want - this.speed) * Math.min(1, dt * 6);
    if (this.speed > 0.01) { this.pos.x += Math.sin(this.yaw) * this.speed * dt; this.pos.z += Math.cos(this.yaw) * this.speed * dt; }
    this.pos.y = this.def.ground(this.pos.x, this.pos.z);
    this.collider.delta.set(0, 0, 0); this.collider.setTransform(this.pos);
  }
  face(target, k) { let d = target - this.yaw; d = Math.atan2(Math.sin(d), Math.cos(d)); this.yaw += d * Math.min(1, k); }
  frame(dt) { if (!this.avatar.root.visible) return; this.avatar.root.position.copy(this.pos); this.avatar.root.rotation.y = this.yaw; this.avatar.animate(dt, { speed: this.speed, grounded: true }); }
  dispose() { this.ctx.physics.remove(this.collider); this.avatar.dispose(); }
}
