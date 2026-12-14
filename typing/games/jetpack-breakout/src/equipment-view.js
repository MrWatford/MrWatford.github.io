import * as T from '../lib/three.module.min.js';
import { makeKit } from './kit.js';
import { createJetpackSlot } from './jetpack-model.js';
import { createPilot } from './pilot.js';

export function createEquipmentView(renderer, character) {
  const kit = makeKit();
  const scene = new T.Scene();
  scene.background = new T.Color(character ? 0x10232e : 0x0c1b28);
  const camera = new T.OrthographicCamera(-1, 1, 1, -1, 0.1, 12);
  const pivot = character ? null : kit.group(scene, 0, 0.16, 0);
  const model = pivot ? createJetpackSlot(pivot) : null;
  const pilot = character ? createPilot(kit, scene, {
    silver: kit.material(0x8299a9), ink: kit.material(0x15212e),
    cyan: kit.material(0x59d6fc, { emissive: 0x27badf, emissiveIntensity: 0.85 }), safety: kit.material(0xec8042),
  }) : null;
  const disk = kit.material(0x223542, { roughness: 0.57, metalness: 0.26 });
  const track = kit.unlit(0x497080);
  const pedestal = kit.group(scene, 0, character ? -0.08 : -0.35, 0);
  if (character) pedestal.scale.setScalar(1.27);
  kit.tube(pedestal, disk, 0, -0.028, 0, 0.394, 0.088);
  kit.tube(pedestal, track, 0, 0.0, 0, 0.398, 0.012);
  kit.tube(pedestal, disk, 0, 0.029, 0, 0.362, 0.067);
  const accent = kit.unlit(0x64deff);
  for (let index = 0; index < 12; index++) {
    const marker = kit.group(pedestal);
    marker.rotation.y = index * Math.PI / 6;
    kit.box(marker, index % 3 === 0 ? accent : track, 0, 0.065, -0.325, 0.009, 0.006, 0.06);
  }

  scene.add(new T.HemisphereLight(0xd5f4ff, 0x537c9a, 2.1));
  const front = new T.DirectionalLight(0xffe9ce, 3.1);
  front.position.set(-2, 2.5, 3);
  const edge = new T.DirectionalLight(0x55c6ff, 2.3);
  edge.position.set(2, 0.9, -1);
  scene.add(front, edge);
  camera.position.set(0, character ? 1.13 : 0.63, 2.6);
  camera.lookAt(0, character ? 0.86 : 0.078, 0);

  return {
    draw({ item, jetpack, rotation, thrust, bounds }, time, reducedMotion, reducedFlashing) {
      if (!bounds) return;
      const { width, height, x, y, availableWidth, availableHeight } = bounds;
      const unit = (character ? 2.25 : 1.17) / Math.max(1, Math.min(availableWidth, availableHeight));
      const offsetX = (x - width / 2) * unit;
      const offsetY = (height / 2 - y) * unit;
      camera.left = -width * unit / 2 - offsetX;
      camera.right = width * unit / 2 - offsetX;
      camera.top = height * unit / 2 - offsetY;
      camera.bottom = -height * unit / 2 - offsetY;
      camera.updateProjectionMatrix();

      accent.color.setHex(item?.color ?? item?.accent ?? 0x64deff);
      if (pilot) {
        pilot.root.visible = Boolean(item);
        if (item) pilot.pose({ time, x: 0, y: thrust ? 0.23 : 0, vy: 0, grounded: !thrust,
          active: thrust, thrust, menu: !thrust, reducedMotion, reducedFlashing, outfit: item, jetpack, previewRotation: rotation });
      } else {
        pivot.visible = Boolean(item);
        if (item) {
          pivot.rotation.y = rotation;
          pivot.position.y = 0.155 + (thrust ? 0.076 : 0) + (reducedMotion ? 0 : Math.sin(time * 2.5) * 0.014);
          model.select(item);
          model.pose(time, thrust, reducedMotion, reducedFlashing);
        }
      }
      renderer.render(scene, camera);
    },
    dispose() {
      model?.dispose();
      pilot?.dispose();
      kit.dispose();
    },
  };
}
