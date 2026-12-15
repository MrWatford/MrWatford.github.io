import * as T from '../lib/three.module.min.js';
import { batchStatic } from './kit.js';

const accentColors = { titan: 0xffaa61, velocity: 0x77bcff, dragon: 0xc891ff, alien: 0x98fab4, 'gravity-suit': 0xae9aff, 'robo-rex': 0xd2eca3, 'aero-armor': 0x94f5e9, 'wrecking-pod': 0xffd878 };

export function createHangarView(kit, texture, garage, gameplay) {
  const scene = new T.Scene();
  scene.background = new T.Color(0x142330);
  scene.fog = new T.Fog(0x10202a, 17, 36);
  const camera = new T.OrthographicCamera(-7, 7, 5, -5, 0.2, 48);
  const architecture = kit.group(scene);
  const mount = kit.group(scene);
  const steel = kit.material(0x4c6573, { roughness: 0.63, metalness: 0.58 });
  const casing = kit.material(0x243948, { roughness: 0.59, metalness: 0.48 });
  const graphite = kit.material(0x111c24, { roughness: 0.78, metalness: 0.22 });
  const panels = kit.material(0x314753, { roughness: 0.82 });
  const paint = kit.material(0xc78037, { roughness: 0.66 });
  const bolts = kit.material(0x78919c, { metalness: 0.66 });
  const fluorescents = kit.unlit(0xb0ddf1, { toneMapped: false });
  const accent = kit.unlit(0xffaa61, { toneMapped: false });

  kit.box(architecture, graphite, 0, -0.43, 0, 32, 0.82, 26);
  kit.box(architecture, casing, 0, 3.15, -7.25, 31, 7.43, 0.7);
  kit.box(architecture, graphite, 0, 6.86, -3.2, 31, 0.37, 9);
  for (const x of [-12, -7.6, 7.6, 12]) {
    kit.box(architecture, steel, x, 3.37, -5.98, 0.65, 6.8, 0.63);
    kit.box(architecture, graphite, x, 0.48, -5.56, 0.92, 0.96, 0.91);
    kit.box(architecture, fluorescents, x + 0.45, 4.03, -5.81, 0.075, 3.0, 0.085);
  }
  kit.box(architecture, graphite, 0, 2.74, -6.81, 10.1, 5.48, 0.18);
  for (let index = 0; index < 7; index++) kit.box(architecture, panels, 0, 0.39 + index * 0.68, -6.65, 9.6, 0.63, 0.18);
  for (const side of [-1, 1]) {
    kit.box(architecture, steel, side * 5.04, 2.69, -6.82, 0.30, 5.41, 0.58);
    kit.box(architecture, paint, side * 5.03, 1.31, -6.51, 0.21, 0.94, 0.033);
    kit.box(architecture, steel, side * 9.13, 0.65, -5.87, 2.14, 1.3, 0.88);
    for (let index = 0; index < 5; index++) kit.box(architecture, graphite, side * 9.13, 0.24 + index * 0.19, -5.40, 1.82, 0.053, 0.06);
    for (let index = 0; index < 7; index++) kit.box(architecture, steel, side * 2.76, 0.59 + index * 0.68, -6.51, 3.65, 0.11, 0.058);
  }
  kit.box(architecture, casing, 0, 5.47, -6.52, 10.48, 0.34, 0.49);
  kit.box(architecture, fluorescents, 0, 5.26, -6.26, 8.8, 0.058, 0.055);
  for (const z of [-5.55, -2.25, 1.55]) {
    kit.box(architecture, steel, 0, 6.23, z, 20, 0.32, 0.38);
    for (const x of [-6.5, 0, 6.5]) kit.box(architecture, fluorescents, x, 6.03, z, 2.6, 0.06, 0.14);
  }
  for (let index = -5; index <= 5; index++) {
    kit.box(architecture, panels, index * 2.3, -0.006, 0, 0.024, 0.016, 24);
    kit.box(architecture, panels, 0, -0.007, index * 2.3, 25, 0.014, 0.024);
    for (const side of [-1, 1]) {
      kit.box(architecture, paint, side * 4.22, 0.004, index * 0.74, 0.21, 0.018, 0.53).rotation.y = side * 0.43;
    }
  }
  batchStatic(architecture, kit);

  const baySign = kit.texture(768, 180, context => {
    context.fillStyle = '#0c1d29'; context.fillRect(0, 0, 768, 180);
    context.strokeStyle = '#557785'; context.lineWidth = 5; context.strokeRect(5, 5, 758, 170);
    context.fillStyle = '#ffc58c'; context.fillRect(26, 32, 11, 116);
    context.fillStyle = '#edf8fa'; context.font = '850 63px system-ui'; context.fillText('NEXUS', 61, 92);
    context.fillStyle = '#a2d9e8'; context.font = '700 25px monospace'; context.fillText('VEHICLE INSPECTION BAY', 65, 137);
  });
  kit.mesh(scene, kit.own(new T.PlaneGeometry(3.82, 0.89)), kit.unlit(0xffffff, { map: baySign, toneMapped: false }),
    0, 4.08, -6.46);

  const platform = kit.group(scene);
  kit.tube(platform, graphite, 0, 0.105, 0, 3.16, 0.21);
  kit.tube(platform, steel, 0, 0.218, 0, 3.10, 0.12);
  kit.tube(platform, accent, 0, 0.277, 0, 3.06, 0.052);
  kit.tube(platform, casing, 0, 0.299, 0, 2.98, 0.053);
  kit.tube(platform, graphite, 0, 0.329, 0, 2.74, 0.016);
  for (let index = 0; index < 28; index++) {
    const angle = index * Math.PI / 14;
    const marker = kit.box(platform, index % 7 ? bolts : fluorescents, Math.sin(angle) * 2.86, 0.336,
      Math.cos(angle) * 2.86, index % 7 ? 0.047 : 0.13, 0.026, 0.19);
    marker.rotation.y = angle;
  }
  const contact = kit.mesh(platform, kit.own(new T.PlaneGeometry(3.28, 2.08)),
    kit.unlit(0x00070b, { map: texture, transparent: true, opacity: 0.68, depthWrite: false }), 0, 0.345, 0);
  contact.rotation.x = -Math.PI / 2;
  batchStatic(platform, kit);

  scene.add(new T.HemisphereLight(0xc8e9ff, 0x666066, 1.63));
  const overhead = new T.DirectionalLight(0xffe2c7, 2.75);
  overhead.position.set(-5, 7, 5);
  const fill = new T.DirectionalLight(0x88c6ff, 2.15);
  fill.position.set(6, 3, -3);
  const uplight = new T.PointLight(0xffaa61, 29, 8, 2);
  uplight.position.set(-2.2, 0.98, 2);
  scene.add(overhead, fill, uplight);

  const bounds = new T.Box3();
  const piece = new T.Box3();
  const size = new T.Vector3();
  let model, focus = 1.9, yaw = 0, hovers = false;

  function pose(item, time, angle, reducedMotion) {
    item.pose({ x: 0, y: 0, vy: 0, time, grounded: true, mount: 1, preview: true, rotation: angle,
      thrust: false, reducedMotion, wingPhase: 0, wingActivity: 0, roll: 0, flipAge: Infinity, landAge: Infinity });
  }

  return {
    draw(renderer, { profile, rotation, bounds: frame }, time, dt, reducedMotion) {
      if (!frame?.availableWidth || !frame.availableHeight) return;
      const next = garage.get(profile);
      if (model !== next) {
        if (model) gameplay.add(model.root);
        model = next;
        yaw = rotation;
        mount.position.set(0, 0, 0);
        mount.scale.setScalar(1);
        mount.add(model.root);
        model.root.visible = true;
        pose(model, 0, 0, true);
        mount.updateMatrixWorld(true);
        bounds.makeEmpty();
        model.root.traverseVisible(mesh => {
          if (!mesh.isMesh) return;
          if (!mesh.geometry.boundingBox) mesh.geometry.computeBoundingBox();
          bounds.union(piece.copy(mesh.geometry.boundingBox).applyMatrix4(mesh.matrixWorld));
        });
        bounds.getSize(size);
        const scale = Math.min(5.45 / Math.hypot(size.x, size.z), 3.61 / size.y);
        hovers = profile.id === 'velocity' || profile.id === 'alien';
        mount.position.y = 0.35 - bounds.min.y * scale + (hovers ? 0.32 : 0);
        mount.scale.setScalar(scale);
        focus = 0.86 + size.y * scale * 0.48;
        accent.color.setHex(accentColors[profile.id]);
        uplight.color.copy(accent.color);
      }
      yaw = reducedMotion ? rotation : T.MathUtils.damp(yaw, rotation, 15, dt);
      pose(model, time, yaw, reducedMotion);
      model.root.position.y += hovers && !reducedMotion ? 0.095 * Math.sin(time * 2.1) : 0;

      const { width, height, x, y, availableWidth, availableHeight } = frame;
      const unit = Math.max(9.0 / availableWidth, 6.0 / availableHeight);
      const offsetX = (x - width / 2) * unit;
      const offsetY = (height / 2 - y) * unit;
      camera.left = -width * unit / 2 - offsetX;
      camera.right = width * unit / 2 - offsetX;
      camera.top = height * unit / 2 - offsetY;
      camera.bottom = -height * unit / 2 - offsetY;
      camera.position.set(2.2, focus + 2.05, 13);
      camera.lookAt(0, focus, 0);
      camera.updateProjectionMatrix();
      renderer.render(scene, camera);
    },
    release() {
      if (!model) return;
      gameplay.add(model.root);
      model = null;
    },
  };
}
