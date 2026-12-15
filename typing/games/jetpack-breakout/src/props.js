import * as T from '../lib/three.module.min.js';
import { AERO_ARMOR, ALIEN_PROTOTYPE, DRAGON_POWER_STROKE, GRAVITY_SUIT, MECHA_DRAGON, ROBO_REX, TITAN, VELOCITY, WRECKING_POD } from './vehicles.js';
import { barrierAngle } from './hazards.js';
import { createDroneFactory } from './drone.js';
import { createSteamFactory } from './steam.js';
import { createCryoEmitterFactory } from './cryo-emitter.js';
import { createFloorSurgeFactory } from './floor-surge.js';
import { createBlastDoorFactory } from './blast-door.js';
import { createLaserBarrierFactory } from './laser-barrier.js';
import { createFreightPressFactory } from './freight-press.js';
import { createInterceptorFactory } from './training-interceptor.js';
import { createGravityFactory } from './gravity-anomaly.js';

export function createCourseView(kit, scene, p, texture) {
  const hazardCount = 8;
  const coinCount = hazardCount * 10;
  const copper = kit.material(0xec9624, { metalness: 0.58, roughness: 0.28, emissive: 0x913400, emissiveIntensity: 0.26 });
  const gold = kit.material(0xffc83d, { metalness: 0.48, roughness: 0.27, emissive: 0xa84e03, emissiveIntensity: 0.21 });
  const silver = kit.material(0x553113, { metalness: 0.62, roughness: 0.37 });
  const corona = kit.unlit(0xff721f, { transparent: true, opacity: 0.23, depthWrite: false, blending: T.AdditiveBlending });
  const arc = kit.unlit(0xffb144);
  const arcLine = kit.own(new T.LineBasicMaterial({ color: 0xffc67a }));
  const core = kit.unlit(0xffecd3);
  const rotorArc = kit.unlit(0xff5577);
  const rotorCore = kit.unlit(0xffe4ed);
  const rotorLine = kit.own(new T.LineBasicMaterial({ color: 0xffa6b9 }));
  const rotorGlow = kit.unlit(0xff3565, { transparent: true, opacity: 0.29, depthWrite: false, blending: T.AdditiveBlending });
  const guideMaterial = kit.unlit(0xff7a93, { transparent: true, opacity: 0.31, depthWrite: false });
  const guideGeometry = kit.own(new T.TorusGeometry(1, 0.011, 5, 44));
  const brass = kit.material(0xb66a21, { metalness: 0.44, roughness: 0.49 });
  const capGeometry = kit.bevel(0.42, 0.27, 0.38, 0.063);
  const coinGeometry = kit.own(new T.CylinderGeometry(0.24, 0.24, 0.065, 24));
  const edgeGeometry = kit.own(new T.TorusGeometry(0.202, 0.021, 8, 24));
  const stampGeometry = kit.bevel(0.074, 0.23, 0.019, 0.026);
  const specialModels = [
    ['drone', createDroneFactory(kit, p)],
    ['steam', createSteamFactory(kit, p, texture)],
    ['cryo', createCryoEmitterFactory(kit, p, texture)],
    ['surge', createFloorSurgeFactory(kit, p)],
    ['door', createBlastDoorFactory(kit, p)],
    ['laser', createLaserBarrierFactory(kit, p)],
    ['press', createFreightPressFactory(kit, p)],
    ['interceptor', createInterceptorFactory(kit, p, texture)],
    ['anomaly', createGravityFactory(kit, p, texture)],
  ];
  function batch(geometry, material, count) {
    const item = kit.own(new T.InstancedMesh(geometry, material, count));
    item.instanceMatrix.setUsage(T.DynamicDrawUsage);
    item.frustumCulled = false;
    item.count = 0;
    scene.add(item);
    return item;
  }
  const bodies = batch(coinGeometry, copper, coinCount);
  const caches = batch(coinGeometry, kit.material(0xc266ed, { emissive: 0x7426a5, emissiveIntensity: 0.9 }), coinCount);
  const gilded = batch(coinGeometry, kit.unlit(0xffe17c), coinCount);
  const prisms = batch(coinGeometry, kit.unlit(0xec83ff), coinCount);
  const files = batch(kit.bevel(0.5, 0.68, 0.12, 0.09), kit.unlit(0x99ffea), coinCount);
  const rims = batch(edgeGeometry, gold, coinCount * 2);
  const stamps = batch(stampGeometry, gold, coinCount * 2);
  const signature = new T.Object3D();
  const marker = new T.Object3D();
  const coin = new T.Object3D();
  coin.add(signature, marker);

  const hazards = Array.from({ length: hazardCount }, () => {
    const root = kit.group(scene);
    const barrier = kit.group(root);
    const rail = kit.group(barrier);
    const guide = kit.mesh(barrier, guideGeometry, guideMaterial, 0, 0, -0.16);
    const hub = kit.group(barrier, 0, 0, -0.12);
    kit.tube(hub, p.ink, 0, 0, 0, 0.31, 0.24).rotation.x = Math.PI / 2;
    kit.tube(hub, rotorArc, 0, 0, 0.12, 0.19, 0.04).rotation.x = Math.PI / 2;
    kit.tube(hub, rotorCore, 0, 0, 0.15, 0.079, 0.03).rotation.x = Math.PI / 2;
    const aura = kit.tube(rail, corona, 0, 0, 0, 0.22, 1);
    const beam = kit.tube(rail, arc, 0, 0, 0, 0.105, 1);
    const white = kit.tube(rail, core, 0, 0, 0, 0.042, 1);
    const ends = [-1, 1].map(side => {
      const shell = kit.group(rail);
      kit.mesh(shell, capGeometry, p.ink, 0, 0, 0);
      kit.mesh(shell, capGeometry, silver, 0, 0, 0, 0.76, 0.81, 1.084);
      kit.tube(shell, brass, 0, side * -0.105, 0, 0.191, 0.086);
      const accent = kit.tube(shell, arc, 0, side * -0.145, 0, 0.146, 0.027);
      kit.box(shell, core, 0, 0, 0.215, 0.14, 0.035, 0.038);
      shell.rotation.z = side * 0.1;
      return { shell, accent };
    });
    const points = new Float32Array(3 * 13);
    const lineGeometry = kit.own(new T.BufferGeometry());
    lineGeometry.setAttribute('position', new T.BufferAttribute(points, 3).setUsage(T.DynamicDrawUsage));
    const trace = new T.Line(lineGeometry, arcLine);
    trace.frustumCulled = false;
    rail.add(trace);
    return { root, barrier, visibleModel: barrier, specials: new Map(), rail, guide, hub, aura, beam, white, ends, points, trace };
  });

  function drawHazard(hazard, gate, time, options, courseX) {
    hazard.root.visible = true;
    const special = specialModels.find(([kind]) => gate[kind]);
    let specialView;
    if (special) {
      const [kind, build] = special;
      if (!hazard.specials.has(kind)) hazard.specials.set(kind, build(hazard.root));
      specialView = hazard.specials.get(kind);
    }
    const model = specialView?.root ?? hazard.barrier;
    if (model !== hazard.visibleModel) {
      hazard.visibleModel.visible = false;
      model.visible = true;
      hazard.visibleModel = model;
    }
    if (specialView) {
      specialView.update(gate, time, options, courseX);
      return;
    }
    hazard.barrier.position.set(gate.x, gate.y, 0);
    const rotating = Boolean(gate.spin);
    hazard.rail.rotation.z = barrierAngle(gate, time);
    hazard.guide.visible = hazard.hub.visible = rotating;
    hazard.guide.scale.setScalar(gate.half);
    hazard.aura.material = rotating ? rotorGlow : corona;
    hazard.beam.material = rotating ? rotorArc : arc;
    hazard.white.material = rotating ? rotorCore : core;
    hazard.trace.material = rotating ? rotorLine : arcLine;
    hazard.aura.scale.y = hazard.beam.scale.y = hazard.white.scale.y = gate.half * 2;
    hazard.aura.scale.x = hazard.aura.scale.z = options.highContrast ? 0.285 : 0.22;
    hazard.ends.forEach(({ shell, accent }, end) => {
      shell.position.y = (end ? 1 : -1) * gate.half;
      accent.material = rotating ? rotorArc : arc;
    });
    for (let point = 0; point < 13; point++) {
      const pulse = options.reducedFlashing || options.reducedMotion ? 1 : time * 16;
      hazard.points[point * 3] = Math.sin(point * 2.41 + pulse) * Math.sin(Math.PI * point / 12) * 0.21;
      hazard.points[point * 3 + 1] = gate.half * ((point / 6) - 1);
      hazard.points[point * 3 + 2] = 0.09;
    }
    hazard.trace.geometry.attributes.position.needsUpdate = true;
  }

  const record = kit.group(scene);
  const recordMaterial = kit.unlit(0x65dcee, { transparent: true, opacity: 0.63, depthWrite: false });
  for (let index = 0; index < 14; index++) {
    kit.box(record, recordMaterial, 0, 0.36 + index * 0.55, -0.18, 0.045, 0.26, 0.045);
  }

  return {
    update(run, x, time, hazardTime, options) {
      let index = 0;
      let coinIndex = 0;
      let cacheIndex = 0;
      let goldIndex = 0;
      let prismIndex = 0;
      let fileIndex = 0;
      const gates = run?.gates ?? [];
      for (const gate of gates) {
        if (gate.x < x - 9 || gate.x > x + 34) continue;
        drawHazard(hazards[index++], gate, hazardTime, options, x);
        for (const piece of gate.coins) {
          if (piece.collected || piece.x < x - 8) continue;
          coin.position.set(piece.x, piece.y, 0.04);
          coin.scale.setScalar(piece.cache ? 1.24 : 1);
          coin.rotation.y = options.reducedMotion ? 0.32 : time * 3.8 + piece.x * 0.23;
          if (piece.research) {
            coin.updateMatrixWorld(true);
            files.setMatrixAt(fileIndex++, coin.matrixWorld);
            continue;
          }
          marker.rotation.set(Math.PI / 2, 0, 0);
          marker.position.z = 0;
          coin.updateMatrixWorld(true);
          if (piece.cache) caches.setMatrixAt(cacheIndex++, marker.matrixWorld);
          else if (piece.discoveryBonus === 2) gilded.setMatrixAt(goldIndex++, marker.matrixWorld);
          else if (piece.discoveryBonus === 1) prisms.setMatrixAt(prismIndex++, marker.matrixWorld);
          else bodies.setMatrixAt(coinIndex - cacheIndex - goldIndex - prismIndex, marker.matrixWorld);
          for (let face = 0; face < 2; face++) {
            marker.rotation.x = 0;
            marker.position.z = face ? -0.042 : 0.042;
            signature.position.set(0, 0, face ? -0.043 : 0.043);
            signature.rotation.z = face ? 0.46 : -0.46;
            coin.updateMatrixWorld(true);
            rims.setMatrixAt(coinIndex * 2 + face, marker.matrixWorld);
            stamps.setMatrixAt(coinIndex * 2 + face, signature.matrixWorld);
          }
          coinIndex++;
        }
      }
      for (; index < hazardCount; index++) hazards[index].root.visible = false;
      caches.count = cacheIndex;
      gilded.count = goldIndex;
      prisms.count = prismIndex;
      files.count = fileIndex;
      bodies.count = coinIndex - cacheIndex - goldIndex - prismIndex;
      rims.count = stamps.count = coinIndex * 2;
      for (const item of [bodies, caches, gilded, prisms, files, rims, stamps]) item.instanceMatrix.needsUpdate = true;
      const recordX = ((run?.previousBest ?? 0) + 1) / 3;
      record.visible = Boolean(run?.previousBest && recordX > x - 3 && recordX < x + 23);
      record.position.x = recordX;
    },
  };
}

export function createParticles(kit, scene, texture) {
  const pool = Array.from({ length: 100 }, () => {
    const material = kit.own(new T.SpriteMaterial({
      map: texture, color: 0xffffff, transparent: true, depthWrite: false, blending: T.AdditiveBlending,
    }));
    const sprite = new T.Sprite(material);
    sprite.visible = false;
    scene.add(sprite);
    return { sprite, life: 0, age: 0, vx: 0, vy: 0, size: 0 };
  });
  let next = 0;
  let cooldown = 0;

  function emit(x, y, z, color, life, size, vx, vy) {
    const slot = pool[next++ % pool.length];
    slot.sprite.position.set(x, y, z);
    slot.sprite.material.color.setHex(color);
    slot.sprite.material.opacity = 0.8;
    slot.sprite.scale.setScalar(size);
    slot.sprite.visible = true;
    Object.assign(slot, { life, age: life, vx, vy, size });
  }

  return {
    burst(type, x, y, amount) {
      const tint = { coin: 0xffc14c, cache: 0xd68dff, 'research-file': 0x91ffe9, gadget: 0x79e8ee, freeze: 0x79d8ff, shock: 0xb884ff, impact: 0xffe6bf,
        short: 0xff74be, crush: 0xffca85, warp: 0x8dfcff, 'drone-impact': 0xd7e9f6, 'steam-impact': 0xd3e4e8,
        breach: 0xffa457, 'titan-mount': 0x8dfcff,
        'titan-land': 0xbb743f, 'titan-break': 0xffae58, 'velocity-mount': 0x5ebfff, 'velocity-eject': 0x409dff,
        'dragon-mount': 0xa5fff0, 'dragon-eject': 0xff5966, 'alien-mount': 0x55ffc1,
        'alien-eject': 0x9aff68, 'gravity-suit-mount': 0xd9beff, 'suit-flip': 0xae81ff,
        'suit-contact': 0xffd68f, 'gravity-suit-eject': 0xe1a8ff, 'robo-rex-mount': 0xd6ef9a,
        'robo-rex-land': 0xcd9b5c, 'robo-rex-eject': 0xffbe60, 'aero-armor-mount': 0xa2ffef,
        'aero-armor-eject': 0x66cebc, 'wrecking-pod-mount': 0xffda79, 'wrecking-pod-land': 0xc7af83,
        'wrecking-pod-eject': 0xffc958 }[type] ?? 0xff8139;
      for (let index = 0; index < amount; index++) {
        const angle = Math.random() * Math.PI * 2;
        const speed = 1.1 + Math.random() * (type === 'coin' ? 2.6 : 6.5);
        const color = index % 3 === 0 ? 0xeaffff : tint;
        emit(x, y, 0.32, color, 0.24 + Math.random() * 0.37, 0.15 + Math.random() * 0.31, Math.cos(angle) * speed, Math.sin(angle) * speed);
      }
    },
    update(dt, thrust, x, y, quality, reducedMotion, vehicle, jetpack) {
      cooldown -= dt;
      const profile = vehicle?.profile;
      if (dt > 0 && profile !== GRAVITY_SUIT && profile !== ROBO_REX && profile !== WRECKING_POD
        && (thrust || profile === VELOCITY || profile === ALIEN_PROTOTYPE) && cooldown <= 0) {
        cooldown = quality === 'low' ? 0.043 : 0.018;
        const size = 0.27 + Math.random() * 0.24;
        if (profile === VELOCITY) {
          const trail = thrust ? 1.27 : 0.66;
          emit(x - 0.97, y + 0.42, 0.30, 0x359aff, 0.30, size * trail, -4.5, thrust ? -1.4 : -0.24);
          if (quality !== 'low' && !reducedMotion) emit(x - 0.97, y + 0.42, -0.27, 0x70e0ff, 0.31, size * trail, -5.2, -0.48);
        } else if (profile === ALIEN_PROTOTYPE) {
          emit(x - 0.21, y + 0.12, 0.12, 0x46ffac, 0.27, size * (thrust ? 1.32 : 0.75), -2.4, thrust ? -4.1 : -1.7);
          if (quality !== 'low' && !reducedMotion) emit(x - 0.42, y + 0.19, -0.12, 0xa5ffda, 0.22, size * 0.81, -3.0, -1.6);
        } else if (profile === MECHA_DRAGON) {
          if (!reducedMotion && vehicle.wingPhase < DRAGON_POWER_STROKE) {
            emit(x + 1.60, y + 1.13, 0.16, 0xff783d, 0.21, size * 0.83, 3.8, 0.37);
            if (quality !== 'low') emit(x + 1.67, y + 1.17, 0.08, 0xffcf71, 0.15, size * 0.67, 5.5, -0.02);
          }
        } else if (profile === TITAN) {
          emit(x - 0.57, y + 0.75, 0.31, 0xff922f, 0.30, size * 1.42, -2.6, -4.4);
          if (quality !== 'low' && !reducedMotion) emit(x - 0.57, y + 0.72, -0.24, 0xffdc8e, 0.26, size, -3.4, -3.5);
        } else if (profile === AERO_ARMOR) {
          emit(x - 0.19, y + 0.05, 0.18, 0x56eed5, 0.25, size * 0.77, -1.9, -4.2);
          if (quality !== 'low' && !reducedMotion) emit(x - 0.30, y + 0.94, 0.39, 0xa2fff2, 0.20, size * 0.53, -2.8, -2.8);
        } else if (jetpack && jetpack.shape !== 'classic') {
          const vapor = jetpack.effect === 'vapor' || jetpack.effect === 'bubbles';
          emit(x - 0.35, y + 0.7, 0.04, jetpack.color, vapor ? 0.41 : 0.24, size * (vapor ? 1.16 : 0.81), -2.4, vapor ? -1.6 : -3.5);
          if (quality !== 'low' && !reducedMotion) emit(x - 0.37, y + 0.67, -0.07, jetpack.trim, 0.27, size * 0.62, -3.2, -2.2);
        } else {
          emit(x - 0.35, y + 0.7, 0.04, 0x36c6ff, 0.27, size, -2.2, -3.1);
          if (quality !== 'low' && !reducedMotion) emit(x - 0.37, y + 0.67, -0.07, 0xffa355, 0.25, size * 0.8, -3.4, -1.85);
        }
      }
      for (const slot of pool) {
        if (!slot.sprite.visible) continue;
        slot.age -= dt;
        if (slot.age <= 0) {
          slot.sprite.visible = false;
          continue;
        }
        const progress = 1 - slot.age / slot.life;
        slot.sprite.position.x += slot.vx * dt;
        slot.sprite.position.y += slot.vy * dt;
        slot.sprite.material.opacity = 0.8 * (1 - progress);
        slot.sprite.scale.setScalar(slot.size * (1 + progress * 0.6));
      }
    },
    clear() {
      cooldown = 0;
      pool.forEach(({ sprite }) => { sprite.visible = false; });
    },
  };
}
