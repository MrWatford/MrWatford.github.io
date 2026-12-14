import * as T from '../lib/three.module.min.js';
import { createPilot } from './pilot.js';

export const CELEBRATION_DURATION = 1.75;

export function createCelebrationView(kit, palette, texture) {
  const scene = new T.Scene();
  scene.background = new T.Color(0x112638);
  const camera = new T.OrthographicCamera(-1.24, 1.24, 1, -1, 0.1, 13);
  camera.position.set(0.2, 1.44, 4.1);
  camera.lookAt(0, 0.91, 0);
  const key = new T.DirectionalLight(0xffe2c5, 2.4);
  key.position.set(-3, 4, 4);
  const rim = new T.DirectionalLight(0x62dada, 2.3);
  rim.position.set(2, 2, -3);
  scene.add(new T.HemisphereLight(0xccf3ff, 0x33445d, 1.65), key, rim);

  const pilot = createPilot(kit, scene, palette);
  const spotlight = new T.Sprite(kit.own(new T.SpriteMaterial({ map: texture, color: 0x6cfbe3,
    transparent: true, opacity: 0.40, depthWrite: false, blending: T.AdditiveBlending })));
  spotlight.position.set(0, 1.17, -0.98);
  spotlight.scale.set(2.27, 2.48, 1);
  scene.add(spotlight);
  const dark = kit.material(0x294150, { roughness: 0.53, metalness: 0.5 });
  kit.tube(scene, dark, 0, -0.142, 0, 0.78, 0.254);
  const trim = kit.unlit(0x78e6d6, { toneMapped: false });
  kit.tube(scene, trim, 0, -0.053, 0, 0.789, 0.015);
  const sparks = Array.from({ length: 12 }, (_, index) => {
    const material = kit.own(new T.SpriteMaterial({ map: texture, transparent: true, opacity: 0.36, depthWrite: false }));
    const mote = new T.Sprite(material);
    mote.position.z = index % 2 ? -0.46 : -0.83;
    scene.add(mote);
    return mote;
  });
  const viewport = new T.Vector4();

  return {
    draw(renderer, canvas, { kind, elapsed }, jetpack, outfit, reducedMotion) {
      const promotion = kind === 'promotion';
      const tint = promotion ? 0x78e6d6 : 0xffc16b;
      trim.color.setHex(tint);
      rim.color.setHex(tint);
      spotlight.material.color.setHex(tint);
      const time = reducedMotion ? 0.92 : elapsed;
      pilot.pose({ time, x: 0, y: 0, vy: 0, reducedMotion, outfit, jetpack, grounded: true,
        cinematicIdle: true, celebration: { kind, time } });
      for (let index = 0; index < sparks.length; index++) {
        const mote = sparks[index];
        mote.visible = !reducedMotion;
        const age = (time * (0.49 + index * 0.014) + index * 0.177) % 1;
        mote.position.x = (index % 2 ? -1 : 1) * (0.41 + (index % 5) * 0.17 + age * 0.14);
        mote.position.y = 0.09 + age * 1.75;
        mote.material.color.setHex(tint);
        mote.material.opacity = Math.sin(age * Math.PI) * 0.43;
        mote.scale.setScalar(0.038 + (index % 4) * 0.025);
      }

      const source = renderer.domElement;
      const density = renderer.getPixelRatio();
      const scale = Math.min(1, source.width / canvas.width, source.height / canvas.height);
      const width = Math.floor(canvas.width * scale);
      const height = Math.floor(canvas.height * scale);
      if (!width || !height) return;
      const painter = canvas.getContext('2d');
      if (!painter) return;
      renderer.getViewport(viewport);
      renderer.setViewport(0, 0, width / density, height / density);
      renderer.setScissor(0, 0, width / density, height / density);
      renderer.setScissorTest(true);
      try {
        renderer.render(scene, camera);
        painter.drawImage(source, 0, source.height - height, width, height, 0, 0, canvas.width, canvas.height);
      } finally {
        renderer.setScissorTest(false);
        renderer.setViewport(viewport);
      }
    },
    dispose() { pilot.dispose(); },
  };
}
