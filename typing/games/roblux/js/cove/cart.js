// Roblux — the Cove Life town cart (pure driving rules, tested in Node). An easy-going electric cart: push
// forward to go, left/right to steer, back to brake and reverse. It bumps softly off things and never
// drives into water, so there is no way to crash, get hurt or lose it.

export const CART = { top: 9.2, reverse: 3.4, accel: 6.5, brake: 14, coast: 3.2, wheelbase: 1.7, steer: 0.62, front: 0.72, rear: -0.72, radius: 0.74, parkRadius: 3.2 };
export const makeCart = (x, z, yaw = 0) => ({ x, z, yaw, y: 0, speed: 0, steer: 0, roll: 0, bump: 0, trip: 0 });
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

// inp: {x: right +1, y: forward +1}. env: {ground(x,z), wet(x,z) → true where the cart must not go,
// push(x, y, z, r) → {x, z} how far a circle has to move to be clear of solid things, slow: people ahead 0..1}
export function stepCart(c, dt, inp, env) {
  const f = clamp(inp.y || 0, -1, 1), s = clamp(inp.x || 0, -1, 1);
  // gentle steering that calms down with speed
  const maxSteer = CART.steer / (1 + Math.abs(c.speed) * 0.16); c.steer += clamp(s * maxSteer - c.steer, -dt * 2.6, dt * 2.6);
  const top = CART.top * (1 - 0.94 * (env.slow || 0));
  if (f > 0.05) { if (c.speed < 0) c.speed = Math.min(0, c.speed + CART.brake * dt); else c.speed += clamp(f * top - c.speed, -CART.brake * dt, CART.accel * dt); }
  else if (f < -0.05) { if (c.speed > 0.1) c.speed = Math.max(0, c.speed - CART.brake * dt); else c.speed = Math.max(f * CART.reverse, c.speed - CART.accel * 0.6 * dt); }
  else c.speed -= Math.sign(c.speed) * Math.min(Math.abs(c.speed), CART.coast * dt);
  if (c.speed > top) c.speed = Math.max(top, c.speed - CART.brake * dt);
  const ox = c.x, oz = c.z, oy = c.yaw;
  // steering right (+1) turns clockwise seen from above; forward is (sin yaw, cos yaw)
  c.yaw -= c.speed / CART.wheelbase * Math.tan(c.steer) * dt;
  c.x += Math.sin(c.yaw) * c.speed * dt; c.z += Math.cos(c.yaw) * c.speed * dt;
  let hit = 0;
  for (let pass = 0; pass < 3; pass++) {
    let any = false;
    for (const o of [CART.front, CART.rear]) {
      const px = c.x + Math.sin(c.yaw) * o, pz = c.z + Math.cos(c.yaw) * o, p = env.push(px, env.ground(px, pz), pz, CART.radius), d = Math.hypot(p.x, p.z);
      if (d > 1e-4) { any = true; hit = Math.max(hit, d); c.x += p.x; c.z += p.z; // the end that was hit slides, the other follows: turns the cart along a wall
        const side = p.x * Math.cos(c.yaw) - p.z * Math.sin(c.yaw); c.yaw += clamp(side * Math.sign(o) * 0.35, -0.03, 0.03); }
    }
    if (!any) break;
  }
  // An end may not go into water, but an end that is already at the edge may always move to higher ground.
  const wetNow = () => [CART.front + 0.6, CART.rear - 0.6].some((o) => { const x = c.x + Math.sin(c.yaw) * o, z = c.z + Math.cos(c.yaw) * o; if (!env.wet(x, z)) return false; const wx = ox + Math.sin(oy) * o, wz = oz + Math.cos(oy) * o; return !(env.wet(wx, wz) && env.ground(x, z) > env.ground(wx, wz)); });
  let blocked = wetNow();
  if (blocked && !hit) { c.yaw = oy; c.x = ox + Math.sin(oy) * c.speed * dt; c.z = oz + Math.cos(oy) * c.speed * dt; blocked = wetNow(); } // turning would dip a corner in: roll straight instead
  if (blocked) { c.x = ox; c.z = oz; c.yaw = oy; c.bump = Math.abs(c.speed); c.speed = 0; }
  else {
    // after a bump, keep only the speed that really moved the cart
    const moved = ((c.x - ox) * Math.sin(c.yaw) + (c.z - oz) * Math.cos(c.yaw)) / dt;
    c.bump = hit > 0 ? Math.max(0, Math.abs(c.speed) - Math.abs(moved)) : 0;
    if (hit > 0) c.speed = Math.sign(c.speed) * Math.min(Math.abs(c.speed), Math.max(0, moved * Math.sign(c.speed)));
  }
  c.trip = Math.hypot(c.x - ox, c.z - oz); c.y = env.ground(c.x, c.z);
  return c;
}
// Where to stand when getting out: the first clear side (left, right, behind, in front).
export function exitSpot(c, env) {
  const r = [Math.cos(c.yaw), -Math.sin(c.yaw)], f = [Math.sin(c.yaw), Math.cos(c.yaw)];
  for (const [a, b] of [[1.5, 0], [-1.5, 0], [0, -2.4], [0, 2.4], [2.2, 0], [-2.2, 0]]) {
    const x = c.x + r[0] * a + f[0] * b, z = c.z + r[1] * a + f[1] * b, p = env.push(x, env.ground(x, z), z, 0.4);
    if (Math.hypot(p.x, p.z) < 1e-3 && !env.wet(x, z)) return { x, z };
  }
  return null;
}
