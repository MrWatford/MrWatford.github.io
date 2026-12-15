import * as T from '../lib/three.module.min.js';
import { makeKit, radialTexture } from './kit.js';
import { createPilot } from './pilot.js';
import { createEquipmentView } from './equipment-view.js';
import { createFacility } from './facility.js';
import { findJetpack } from './jetpacks.js';
import { createCourseView, createParticles } from './props.js';
import { INTRO_ROUTE, SECTORS } from './sectors.js';
import { STEP } from './run.js';
import { CEILING } from './course.js';
import { createTitanMech } from './titan-mech.js';
import { createVelocityBike } from './velocity-bike.js';
import { createMechaDragon } from './mecha-dragon.js';
import { createAlienPrototype } from './alien-prototype.js';
import { createGravitySuit } from './gravity-suit.js';
import { createRoboRex } from './robo-rex.js';
import { createAeroArmor } from './aero-armor.js';
import { createWreckingPod } from './wrecking-pod.js';
import { createVehiclePickups } from './vehicle-pickups.js';
import { AERO_ARMOR, ALIEN_PROTOTYPE, GRAVITY_SUIT, MECHA_DRAGON, ROBO_REX, TITAN, VELOCITY, WRECKING_POD } from './vehicles.js';
import { createEmergencyView } from './emergency-view.js';
import { createOpeningView } from './opening-view.js';
import { createCrashEffects } from './crash-effects.js';
import { crashReaction } from './crash-reactions.js';
import { createHangarView } from './hangar-view.js';
import { createCelebrationView } from './celebration-view.js';

const PRESETS = {
  low: { ratio: 0.82, shadows: false },
  medium: { ratio: 1.2, shadows: false },
  high: { ratio: 1.55, shadows: true },
  ultra: { ratio: 2, shadows: true },
};
const prototypePack = findJetpack('ultimate-prototype');
const riftColor = new T.Color(0xc058ff);
const lockdownColor = new T.Color(0xff4236);
const daylight = new T.Color(0xeaf2ff);

export function createView(canvas) {
  const renderer = new T.WebGLRenderer({
    canvas, alpha: false, antialias: false, powerPreference: 'default',
  });
  const scene = new T.Scene();
  scene.background = new T.Color(0x081623);
  scene.fog = new T.Fog(0x0b1d2d, 27, 57);
  const camera = new T.OrthographicCamera(-10, 10, 5, -5, 0.2, 70);
  const kit = makeKit();
  const texture = radialTexture(kit);
  const palette = {
    ink: kit.material(0x15212e, { metalness: 0.44, roughness: 0.47 }),
    silver: kit.material(0x8299a9, { metalness: 0.45, roughness: 0.43 }),
    safety: kit.material(0xec8042, { emissive: 0x7d2405, emissiveIntensity: 0.23 }),
    cyan: kit.material(0x59d6fc, { emissive: 0x27badf, emissiveIntensity: 0.9, roughness: 0.41 }),
    whiteGlow: kit.unlit(0xc2f0ff),
  };
  renderer.outputColorSpace = T.SRGBColorSpace;
  renderer.toneMapping = T.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.21;
  renderer.shadowMap.type = T.PCFSoftShadowMap;
  scene.add(new T.HemisphereLight(0xb7e2ff, 0x3d5264, 2.15));

  const key = new T.DirectionalLight(0xeaf2ff, 2.45);
  key.shadow.camera.left = -7;
  key.shadow.camera.right = 7;
  key.shadow.camera.top = 8;
  key.shadow.camera.bottom = -6;
  key.shadow.camera.near = 0.5;
  key.shadow.camera.far = 32;
  key.shadow.bias = -0.0004;
  key.shadow.mapSize.set(1024, 1024);
  scene.add(key, key.target);
  const warm = new T.PointLight(0xff7842, 62, 14, 2);
  const blue = new T.PointLight(0x49b8ff, 126, 19, 2);
  const sectorColors = new Map(SECTORS.map(sector => [sector, new T.Color(sector.tint)]));
  scene.add(warm, blue);

  const facility = createFacility(kit, scene, palette, texture);
  const pilot = createPilot(kit, scene, palette);
  let equipmentView, previewName, hangarView, celebrationView, emergencyView, openingView, crashEffects, gadgetAura;
  pilot.root.traverse(item => { if (item.isMesh && !item.material.transparent) item.castShadow = true; });
  const models = new Map([[TITAN, createTitanMech(kit, scene)], [VELOCITY, createVelocityBike(kit, scene)],
    [MECHA_DRAGON, createMechaDragon(kit, scene)], [ALIEN_PROTOTYPE, createAlienPrototype(kit, scene, texture)],
    [GRAVITY_SUIT, createGravitySuit(kit, scene)], [ROBO_REX, createRoboRex(kit, scene)],
    [AERO_ARMOR, createAeroArmor(kit, scene)], [WRECKING_POD, createWreckingPod(kit, scene)]]);
  for (const { root } of models.values()) {
    root.traverse(item => { if (item.isMesh && !item.material.transparent) item.castShadow = true; });
  }
  const vehiclePickups = createVehiclePickups(kit, scene, CEILING);
  const ceilingTrack = kit.group(scene, 0, CEILING, 0);
  kit.box(ceilingTrack, palette.ink, 0, 0.12, -0.14, 58, 0.22, 0.69);
  kit.box(ceilingTrack, palette.silver, 0, 0.028, 0.22, 58, 0.055, 0.078);
  kit.box(ceilingTrack, kit.unlit(0xbda3ff), 0, 0.019, 0.267, 58, 0.031, 0.024);
  ceilingTrack.visible = false;
  const course = createCourseView(kit, scene, palette, texture);
  const particles = createParticles(kit, scene, texture);
  const shadowGeometry = kit.own(new T.PlaneGeometry(1.7, 1.4));
  const shadowMaterial = kit.unlit(0x040b13, { map: texture, transparent: true, opacity: 0.58, depthWrite: false });
  const shadow = kit.mesh(scene, shadowGeometry, shadowMaterial, 0, 0.032, 0.0);
  shadow.rotation.x = -Math.PI / 2;
  const stand = kit.group(scene, 5.65, 0, 0);
  kit.tube(stand, palette.ink, 0, 0.17, 0, 1.73, 0.33);
  kit.tube(stand, palette.silver, 0, 0.34, 0, 1.58, 0.09);
  kit.tube(stand, palette.cyan, 0, 0.411, 0, 1.5, 0.041);
  kit.tube(stand, palette.ink, 0, 0.442, 0, 1.44, 0.045);

  const glows = [0x36b5ff, 0x36b5ff, 0x30c8ff].map((color, index) => {
    const material = kit.own(new T.SpriteMaterial({
      map: texture, color, transparent: true, opacity: 0.21, depthWrite: false, blending: T.AdditiveBlending,
    }));
    const item = new T.Sprite(material);
    item.position.set(4 + index * 2.3, 3.3 + index * 1.8, -3.62 - index * 0.39);
    item.scale.set(8 + index, 5 + index, 1);
    scene.add(item);
    return item;
  });

  const limitedDevice = navigator.deviceMemory <= 4 || navigator.hardwareConcurrency <= 4;
  const initialQuality = limitedDevice ? 'low' : 'medium';
  let options = { quality: 'auto', reducedMotion: false, reducedFlashing: false, highContrast: false };
  let quality = initialQuality;
  let resolution = 1;
  let width = 0;
  let height = 0;
  let aspect = 1;
  let previewMode = false;
  let frameTime = 0;
  let frames = 0;
  let fps = 0;

  function resize(force = false, preview = false) {
    const w = canvas.clientWidth || 1;
    const h = canvas.clientHeight || 1;
    if (!force && w === width && h === height && previewMode === preview) return;
    width = w;
    height = h;
    aspect = w / h;
    previewMode = preview;
    const pixelCap = Math.sqrt(3400000 / (w * h));
    const deviceRatio = window.devicePixelRatio || 1;
    const ratio = preview ? Math.min(deviceRatio * (limitedDevice ? 1.16 : 1.5), 1.85)
      : Math.min(PRESETS[quality].ratio * resolution, deviceRatio);
    renderer.setPixelRatio(Math.min(ratio, pixelCap));
    renderer.setSize(w, h, false);
  }

  function sample(dt, active) {
    if (!active || !dt || dt > 0.16) return;
    frameTime += dt;
    frames++;
    if (frameTime < 2) return;
    fps = frames / frameTime;
    frameTime = frames = 0;
    if (options.quality !== 'auto') return;
    const next = fps < 48 ? Math.max(0.67, resolution - 0.14) : fps > 57 ? Math.min(1, resolution + 0.07) : resolution;
    if (next !== resolution) {
      resolution = next;
      resize(true);
    }
  }

  return {
    configure(settings) {
      const next = settings.quality === 'auto' ? initialQuality : settings.quality;
      if (next !== quality || options.quality !== settings.quality) {
        resolution = 1;
        frameTime = frames = 0;
      }
      quality = next;
      options = { ...settings, reducedFlashing: Boolean(settings.reducedFlashing || settings.reducedMotion) };
      const enabled = PRESETS[quality].shadows;
      renderer.shadowMap.enabled = key.castShadow = enabled;
      if (!enabled && key.shadow.map) {
        key.shadow.map.dispose();
        key.shadow.map = null;
      }
      resize(true, previewMode);
    },
    burst(type, x, y) {
      const crash = type !== 'coin';
      particles.burst(type, x, y, options.reducedFlashing ? 4 : quality === 'low' ? 8 : crash ? 29 : 13);
    },
    clear() { particles.clear(); },
    drawEmergency(round, alpha, thrust, outfit, dt) {
      resize();
      sample(dt, dt > 0);
      emergencyView ??= createEmergencyView(kit, palette, texture);
      emergencyView.draw(renderer, { round, alpha, aspect, thrust, outfit,
        reducedMotion: options.reducedMotion, reducedFlashing: options.reducedFlashing, highContrast: options.highContrast });
    },
    drawEquipment(name, preview, time) {
      resize(false, true);
      if (previewName !== name) {
        equipmentView?.dispose();
        equipmentView = createEquipmentView(renderer, name === 'locker');
        previewName = name;
      }
      equipmentView.draw(preview, time, options.reducedMotion, options.reducedFlashing);
    },
    drawHangar(inspection, time, dt) {
      resize(false, true);
      hangarView ??= createHangarView(kit, texture, models, scene);
      hangarView.draw(renderer, inspection, time, dt, options.reducedMotion);
    },
    closeHangar() { hangarView?.release(); },
    drawCelebration(canvas, celebration, jetpack, outfit) {
      resize();
      celebrationView ??= createCelebrationView(kit, palette, texture);
      celebrationView.draw(renderer, canvas, celebration, jetpack, outfit, options.reducedMotion);
    },
    draw({ run, alpha, time, dt, menu, active, thrust, crashTime, jetpack, outfit, opening }) {
      resize();
      sample(dt, active);
      const x = opening?.x ?? (menu ? stand.position.x : T.MathUtils.lerp(run.previousX, run.x, alpha));
      const y = opening?.y ?? (menu ? 0.462 : T.MathUtils.lerp(run.previousY, run.y, alpha));
      const follow = opening?.follow ?? 1;
      const halfHeight = menu ? (aspect < 1 ? 4.85 : 4.3) : Math.max(5.22, 8.6 / aspect);
      const frameHeight = halfHeight * (opening?.zoom ?? 1);
      const halfWidth = frameHeight * aspect;
      const centerX = menu ? (aspect < 1.05 ? 4.95 : 0.9) : (opening?.focusX ?? x) + halfWidth * 0.49 * follow;
      const centerY = opening?.focusY ?? (menu ? (aspect < 1.05 ? 2.74 : 3.18) : 4.16);
      const frozen = Boolean(run?.crash?.cryo);
      const shocked = Boolean(run?.crash?.surge);
      const knockedBack = Boolean(run?.crash?.door);
      const shorted = Boolean(run?.crash?.laser);
      const crushed = Boolean(run?.crash?.press);
      const intercepted = Boolean(run?.crash?.interceptor);
      const shake = opening?.shake ?? (options.reducedMotion || frozen || !crashTime ? 0
        : Math.sin(crashTime * 54) * Math.max(0, 0.13 - crashTime * 0.22));
      const drift = menu && !options.reducedMotion ? Math.sin(time * 0.22) * 0.27 : 0;
      camera.left = -halfWidth;
      camera.right = halfWidth;
      camera.top = frameHeight;
      camera.bottom = -frameHeight;
      camera.position.set(centerX - T.MathUtils.lerp(8.8, 2.45, opening?.sideAngle ?? 1) + shake + drift,
        centerY + T.MathUtils.lerp(1.5, 2.55, follow) + shake, 24);
      camera.lookAt(centerX + drift, centerY, 0);
      camera.updateProjectionMatrix();

      const vehicle = run?.vehicle;
      const wreck = run?.wreck;
      const profile = vehicle?.profile ?? wreck?.profile;
      const propulsion = vehicle?.profile.toggle ? active && vehicle.direction > 0 : thrust;
      const mount = vehicle && !options.reducedMotion ? Math.min(1, (run.time - vehicle.startTime) / profile.entryTime) : 1;
      const suitActive = vehicle?.profile === GRAVITY_SUIT;
      const aeroActive = vehicle?.profile === AERO_ARMOR;
      const podActive = vehicle?.profile === WRECKING_POD;
      const suitRoll = T.MathUtils.lerp(vehicle?.previousRoll ?? 0, vehicle?.roll ?? 0, alpha);
      ceilingTrack.visible = suitActive;
      if (suitActive) ceilingTrack.position.x = centerX;
      pilot.root.visible = !suitActive && (!aeroActive || mount < 0.68);
      const flightPack = !menu && !vehicle && run.prototypeUntil > run.time ? prototypePack : jetpack;
      pilot.pose({ time, x, y, vy: run?.vy ?? 0, grounded: (opening ? opening.walking : run?.grounded) && !vehicle,
        active: active || Boolean(opening), thrust: thrust && !vehicle, menu, jetpack: flightPack, outfit,
        ridePose: vehicle?.profile.id, crashTime, frozen, shocked, knockedBack, shorted, crushed, intercepted,
        drone: run?.crash?.drone, steam: run?.crash?.steam, warped: run?.crash?.anomaly,
        showJetpack: aeroActive || podActive ? false : opening?.equipped,
        reach: opening?.reach, cinematicIdle: Boolean(opening && !opening.walking && !opening.ignite && y < 0.05),
        landingAge: time - (run?.landedAt ?? -Infinity), closeCallAge: time - (run?.closeCallAt ?? -Infinity),
        reducedMotion: options.reducedMotion, reducedFlashing: options.reducedFlashing });
      if (vehicle && !suitActive) {
        if (profile === VELOCITY) {
          const pitch = T.MathUtils.clamp(run.vy * 0.043, -0.29, 0.31);
          pilot.root.scale.setScalar(T.MathUtils.lerp(1, 0.73, mount));
          pilot.root.position.set(x - (0.32 + pitch * 0.56) * mount, y + 0.39 * mount, 0.045);
          pilot.root.rotation.z = pitch;
        } else if (profile === MECHA_DRAGON) {
          const pitch = T.MathUtils.clamp(run.vy * 0.025, -0.17, 0.19);
          pilot.root.scale.setScalar(T.MathUtils.lerp(1, 0.60, mount));
          pilot.root.position.set(x - (0.27 + pitch * 0.75) * mount, y + 0.94 * mount, 0.05);
          pilot.root.rotation.z = pitch;
        } else if (profile === ALIEN_PROTOTYPE) {
          const pitch = T.MathUtils.clamp(run.vy * 0.027, -0.16, 0.16);
          pilot.root.scale.setScalar(T.MathUtils.lerp(1, 0.31, mount));
          pilot.root.position.set(x - pitch * 0.92 * mount, y + 0.88 * mount, 0.10 * mount);
          pilot.root.rotation.z = pitch;
        } else if (profile === AERO_ARMOR) {
          pilot.root.scale.setScalar(T.MathUtils.lerp(1, 0.79, mount));
          pilot.root.position.x += 0.14 * (1 - mount);
        } else if (profile === WRECKING_POD) {
          pilot.root.scale.setScalar(T.MathUtils.lerp(1, 0.43, mount));
          pilot.root.position.set(x - 0.13 * mount, y + 0.50 * mount, 0.10 * mount);
          pilot.root.rotation.z = options.reducedMotion ? 0 : T.MathUtils.clamp(-run.vy * 0.017, -0.22, 0.22);
        } else if (profile === ROBO_REX) {
          pilot.root.scale.setScalar(T.MathUtils.lerp(1, 0.27, mount));
          pilot.root.position.set(x - 0.29 * mount, y + 1.41 * mount, 0.12 * mount);
        } else {
          pilot.root.scale.setScalar(T.MathUtils.lerp(1, 0.34, mount));
          pilot.root.position.set(x + 0.13 * mount, y + 1.16 * mount, 0.35 * mount);
          pilot.root.rotation.y = 0.84;
        }
      }
      if (run?.recovery && !options.reducedMotion) {
        pilot.root.rotation.z = Math.max(0, run.recovery.until - run.time) * -0.46;
      }
      for (const [kind, model] of models) model.root.visible = kind === profile;
      const model = models.get(profile);
      if (model) {
        model.pose({ x: wreck?.x ?? x, y: wreck?.y ?? y, vy: run?.vy ?? 0, time, thrust: propulsion, grounded: run?.grounded, mount,
          wreckAge: wreck ? run.time - wreck.time : undefined,
          reducedMotion: options.reducedMotion, reducedFlashing: options.reducedFlashing,
          wingPhase: vehicle?.wingPhase ?? 0, wingActivity: vehicle?.wingActivity ?? 0,
          roll: wreck?.roll ?? suitRoll, surface: vehicle?.surface, flipAge: time - (vehicle?.flipTime ?? -Infinity),
          landAge: time - (vehicle?.landedAt ?? -Infinity) });
      }
      const hazardTime = menu ? 0 : Math.max(0, run.time - STEP * (1 - alpha));
      const sectorRoute = menu ? INTRO_ROUTE : run.course.sectorRoute;
      const encounter = menu ? undefined : run.gates.find(gate => gate.encounter && Math.abs(gate.x - centerX) < 49)?.encounter;
      facility.update(centerX, time, options.reducedMotion, quality === 'low', sectorRoute, encounter);
      course.update(menu || opening ? null : run, x, time, hazardTime, options);
      vehiclePickups.update(menu || opening ? null : run, x, time, options.reducedMotion);
      particles.update(dt, propulsion, x, y, quality, options.reducedMotion, vehicle, flightPack);
      const guard = active ? run.gadgets.guardUntil - run.time : 0;
      if (guard > 0) {
        gadgetAura ??= kit.mesh(scene, kit.own(new T.RingGeometry(0.88, 0.96, 40)),
          kit.unlit(0x8af6ff, { transparent: true, opacity: 0.76, depthWrite: false, toneMapped: false }), 0, 0, 0);
        gadgetAura.position.set(x, y + (vehicle?.profile.height ?? 1.55) * 0.53, 0.34);
        const size = (vehicle ? 1.66 : 1.06) * (options.reducedMotion ? 1 : 1 + (0.46 - guard) * 0.48);
        gadgetAura.scale.setScalar(size);
        gadgetAura.material.opacity = Math.min(options.reducedFlashing ? 0.4 : 0.76, guard * 2.3);
      }
      if (gadgetAura) gadgetAura.visible = guard > 0;
      stand.visible = menu;
      glows.forEach(item => { item.visible = menu && quality !== 'low'; });
      shadow.position.x = pilot.root.position.x;
      shadow.visible = !menu;
      const inverted = suitActive && suitRoll > 0.5;
      const surfaceGap = inverted ? CEILING - GRAVITY_SUIT.height - y : y;
      shadow.position.y = inverted ? CEILING - 0.032 : 0.032;
      shadow.position.z = inverted ? -0.12 : 0;
      shadow.rotation.x = inverted ? Math.PI / 2 : -Math.PI / 2;
      shadowMaterial.opacity = 0.54 / (1 + surfaceGap * 0.6);
      shadow.scale.setScalar((vehicle ? 1.35 : 1) + surfaceGap * 0.13);
      warm.position.set(x - 1.6, 4.3, 3.6);
      blue.position.set(x + 2.3, 4.8, -3);
      const { current, neighboring, mix } = sectorRoute.lightingAt(menu ? 0 : x);
      blue.color.copy(sectorColors.get(current)).lerp(sectorColors.get(neighboring), mix);
      if (encounter?.discovery.shape === 'rift') {
        blue.color.lerp(riftColor, Math.max(0, 1 - Math.abs(x - encounter.center) / 9));
      }
      blue.intensity = T.MathUtils.lerp(current.fill, neighboring.fill, mix);
      warm.intensity = T.MathUtils.lerp(current.key, neighboring.key, mix);
      key.intensity = opening ? T.MathUtils.lerp(1.45, 2.45, follow) : 2.45;
      key.color.copy(daylight);
      if (opening) {
        openingView ??= createOpeningView(kit, scene, palette, texture);
        const alarm = opening.alarm * (options.reducedFlashing ? 0.53 : 0.73 + Math.sin(time * 4.8) * 0.18);
        blue.color.lerp(lockdownColor, alarm);
        key.color.lerp(lockdownColor, alarm * 0.34);
        blue.intensity *= 1 + alarm * 0.78;
        warm.intensity *= opening.ignite ? 1.6 : 1;
      }
      openingView?.update(opening, flightPack, quality === 'low');
      const reaction = crashTime && crashReaction(run?.crash);
      const effect = reaction && ['zapper', 'surge', 'drone', 'steam'].includes(reaction.type) ? reaction.type : undefined;
      if (effect) crashEffects ??= createCrashEffects(kit, scene, texture);
      crashEffects?.(effect, x, y, crashTime, options.reducedMotion, quality === 'low', options.reducedFlashing);
      key.position.set(x - 4.2, 12, 7);
      key.target.position.set(x + 3, 0.5, -1);
      renderer.render(scene, camera);
    },
    stats() {
      return {
        fps, quality, ratio: renderer.getPixelRatio(), calls: renderer.info.render.calls,
        triangles: renderer.info.render.triangles, geometries: renderer.info.memory.geometries,
        textures: renderer.info.memory.textures,
      };
    },
    dispose() {
      key.shadow.dispose();
      equipmentView?.dispose();
      celebrationView?.dispose();
      emergencyView?.dispose();
      openingView?.dispose();
      pilot.dispose();
      kit.dispose();
      renderer.dispose();
    },
  };
}
