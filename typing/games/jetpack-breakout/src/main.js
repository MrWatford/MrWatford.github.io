import { createAudio } from './audio.js';
import { createFlightAudio } from './flight-audio.js';
import { bindInput } from './input.js';
import { createProfile, renderProgressionResults } from './progression-ui.js';
import { CLOSE_CALL_XP } from './progression.js';
import { createClock, createRun, stepRun } from './run.js';
import { openSave, SAVE_KEY } from './save.js';
import { createSaveManager } from './save-manager.js';
import { createClassifiedFiles } from './classified-files.js';
import { createView } from './view.js';
import { findJetpack, JETPACKS } from './jetpacks.js';
import { findOutfit, OUTFITS } from './outfits.js';
import { createLocker, createWorkshop } from './equipment-browser.js';
import { createGadgetLab } from './gadget-lab.js';
import { findGadget, GADGETS, GADGET_RULES } from './gadgets.js';
import { PROTOTYPE_LAB } from './sectors.js';
import { GRAVITY_FIELD_HALF_WIDTH, gravityFieldAt, interceptorWarning } from './hazards.js';
import { CEILING } from './course.js';
import { AERO_ARMOR, GRAVITY_SUIT, MECHA_DRAGON, ROBO_REX, TITAN, VEHICLES, WRECKING_POD } from './vehicles.js';
import { createEmergencyEscape, EMERGENCY_PACK, ESCAPE_DURATION, ESCAPE_RING_COUNT, stepEmergencyEscape } from './emergency-escape.js';
import { createDailyRun, dailyChallenge, dailyProgress } from './daily-breakout.js';
import { createDailyBoard } from './daily-board.js';
import { BREACH_X, LOCKDOWN_WARNING, sampleOpening } from './opening.js';
import { crashReaction } from './crash-reactions.js';
import { CELEBRATION_DURATION } from './celebration-view.js';

const $ = id => document.getElementById(id);
const number = value => value.toLocaleString('en-US');
const meters = value => number(value) + ' m';

export function boot() {
  const root = $('game');
  const canvas = $('world');
  const incomingAlert = $('incoming-alert');
  const gravityAlert = $('gravity-alert');
  const vehicleStatus = $('vehicle-status');
  const gadgetStatus = $('gadget-status');
  const escapeFeedback = $('escape-feedback');
  const escapeTimer = $('escape-time');
  const escapeProgress = $('escape-rings');
  const ringSteps = Array.from({ length: ESCAPE_RING_COUNT }, () => document.createElement('i'));
  escapeProgress.append(...ringSteps);
  const localBest = $('local-best').querySelector('b');
  const inspection = { rotation: -0.57, profile: TITAN };
  const hangarVehicle = $('hangar-vehicle');
  const hangarDrag = $('hangar-drag');
  const celebrationCanvas = $('result-celebration');
  for (const { id, name } of VEHICLES) hangarVehicle.add(new Option(name, id));
  let storage, locks;
  try { storage = window.localStorage; } catch { /* Keep a session save. */ }
  try { locks = navigator.locks; } catch { /* Keep single-tab saves working. */ }
  const save = openSave(storage, locks);
  const renderProfile = createProfile(save.read);
  const renderFiles = createClassifiedFiles(save.read);
  const dailyBoard = createDailyBoard(save.read);
  const audio = createAudio();
  const gadgetLab = createGadgetLab(save, audio);
  const flightAudio = createFlightAudio(audio, $('security-caption'));
  const clock = createClock();
  const mediaMotion = matchMedia('(prefers-reduced-motion: reduce)');
  const panels = {
    loading: $('loading'), title: $('title'), hangar: $('hangar-panel'), paused: $('paused'), settings: $('settings-panel'),
    opening: $('opening'),
    'escape-ready': $('escape-ready'), escaping: $('escape-hud'), 'escape-paused': $('escape-paused'),
    daily: $('daily-panel'),
    results: $('results'), profile: $('profile-panel'), workshop: $('workshop-panel'), locker: $('locker-panel'),
    gadgets: $('gadgets-panel'), files: $('files-panel'), 'save-data': $('save-data-panel'), error: $('error'),
  };
  const fields = {
    quality: $('quality'), effects: $('effects'), music: $('music'), reducedMotion: $('motion'),
    reducedFlashing: $('flashing'), highContrast: $('contrast'), diagnostics: $('diagnostics'),
  };
  let state = 'loading';
  let settingsFrom = 'title';
  let settingsButton = $('settings');
  let profileFrom = 'title';
  let filesFrom = 'title';
  let dailyFrom = 'title';
  let dailyTick = 0;
  let equipmentFrom = 'title';
  let gadgetLabFrom = 'title';
  const resultEquipmentButtons = { workshop: 'result-shop', locker: 'result-open-locker' };
  const equipmentUnlocks = {};
  let equippedJetpack, equippedOutfit;
  let award;
  let view;
  let run;
  let celebration;
  let opening;
  let openingSeenGeneration;
  let escapeRound;
  let escapeSettling = false;
  let escapeFeedbackUntil = 0;
  let settings = save.read().settings;
  let lastTime = null;
  let alpha = 1;
  let crashTime = 0;
  let menuTime = 0;
  let diagnosticsTime = 0;
  let dirty = true;
  let noticeUntil = 0;
  let recordAnnounced = false;
  let activeSector = PROTOTYPE_LAB;
  let controlProfile;
  let hintStarted = false;
  // The site's shared play counter (js/play-counter.js): one "+1 for Jetpack Breakout" per visit.
  let playCounted = false;
  let lastDistance = -1;
  let lastCoins = -1;
  let frameId = 0;
  let showingSaveError = false;

  const saveManager = createSaveManager(save, {
    hasPausedRun: () => settingsFrom === 'paused' && Boolean(run),
    onSaved() {
      clearRun();
      refreshSettings();
      syncSettingsFields();
    },
  });

  const equipmentOptions = { save, audio, canvas, changed() {
    if (state === 'title') refreshEquipped();
    dirty = true;
  } };
  const equipment = { workshop: createWorkshop(equipmentOptions), locker: createLocker(equipmentOptions) };

  const input = bindInput(canvas, {
    playing: () => state === 'playing' || (state === 'escaping' && !escapeSettling),
    escape() {
      if (state === 'opening') { launchRun(); return true; }
      if (state === 'crash') { skipCrash(); return true; }
      if (state === 'playing') { pause(); return true; }
      if (state === 'paused') { resume(); return true; }
      if (state === 'escape-ready') { settleEscape(null); return true; }
      if (state === 'escaping') { pauseEscape(); return true; }
      if (state === 'escape-paused') { resumeEscape(); return true; }
      if (state === 'settings') { closeSettings(); return true; }
      if (state === 'save-data') { closeSaveManager(); return true; }
      if (state === 'profile') { closeProfile(); return true; }
      if (state === 'files') { closeFiles(); return true; }
      if (state === 'daily') { closeDaily(); return true; }
      if (state === 'gadgets') { closeGadgets(); return true; }
      if (equipment[state]) { closeEquipment(state); return true; }
      if (state === 'hangar') { showMenu('hangar'); return true; }
      return false;
    },
    restart() {
      if (state === 'opening') { launchRun(); return 'hold'; }
      if (state === 'crash') { skipCrash(); return true; }
      if (state === 'escape-ready' && !escapeSettling) { resumeEscape(); return 'hold'; }
      if (state !== 'results') return false;
      replay();
      return true;
    },
    suspend() {
      if (state === 'opening') {
        audio.thrust(false);
        audio.stopAnnouncement();
      }
      if (state === 'playing') pause();
      if (state === 'escaping') pauseEscape();
      equipment[state]?.stop();
    },
  });

  function transition(next, focus) {
    input.clear();
    if (next !== state) equipment[state]?.stop();
    if (state === 'hangar' && next !== 'hangar') view.closeHangar();
    if (state === 'opening' && next === 'playing') audio.stopAnnouncement();
    if (next !== 'playing') audio.thrust(false);
    state = next;
    flightAudio.transition(next, run);
    root.dataset.state = next;
    root.dataset.mode = run?.daily ? 'daily' : 'classic';
    $('local-best-label').textContent = run?.daily ? 'Classic best' : 'Local best';
    for (const [name, panel] of Object.entries(panels)) panel.hidden = name !== next;
    const inEscape = next === 'escape-ready' || next === 'escape-paused' || next === 'escaping';
    $('sector-name').hidden = inEscape;
    $('escape-location').hidden = !inEscape;
    $('hud').hidden = next !== 'playing' && next !== 'crash';
    $('daily-hud').hidden = !run?.daily || $('hud').hidden;
    $('pause').hidden = next === 'crash';
    $('crash-skip').hidden = next !== 'crash';
    $('notice').hidden = true;
    incomingAlert.hidden = true;
    gravityAlert.hidden = true;
    vehicleStatus.hidden = true;
    gadgetStatus.hidden = true;
    dirty = true;
    if (focus) $(focus).focus({ preventScroll: true });
  }

  function clearRun() {
    run = null;
    celebration = null;
    flightAudio.reset();
    opening = null;
    escapeRound = null;
    escapeSettling = false;
    settingsFrom = 'title';
    settingsButton = $('settings');
    crashTime = 0;
    updateSector(PROTOTYPE_LAB);
    updateControlTip();
    refreshEquipped();
    view.clear();
    dirty = true;
  }

  function showMenu(focus = 'play') {
    clearRun();
    $('save-run-ended').hidden = true;
    transition('title', focus);
  }

  function refreshEquipped() {
    const data = save.read();
    localBest.textContent = meters(data.best);
    equippedJetpack = findJetpack(data.jetpacks.equipped);
    equippedOutfit = findOutfit(data.outfits.equipped);
    $('equipped-jetpack').textContent = equippedJetpack.name;
    $('equipped-outfit').textContent = equippedOutfit.name;
  }

  function showNotice(message, seconds) {
    const notice = $('notice');
    notice.textContent = message;
    noticeUntil = run.time + seconds;
    notice.hidden = false;
  }

  function updateSector(sector) {
    activeSector = sector;
    $('sector-index').textContent = sector.id;
    $('sector-title').textContent = sector.name;
  }

  function updateControlTip(profile) {
    if (profile === controlProfile) return;
    controlProfile = profile;
    const secondary = profile ? profile.release : 'Release to fall';
    $('control-primary').textContent = profile?.control ?? 'Hold to rise';
    $('control-divider').hidden = !secondary;
    $('control-secondary').hidden = !secondary;
    if (secondary) $('control-secondary').textContent = secondary;
  }

  function start(challenge) {
    const data = save.read();
    audio.unlock();
    flightAudio.reset();
    celebration = null;
    if (!playCounted) {
      playCounted = true;
      try { if (window.PlayCount) window.PlayCount.hit('jetpack-breakout'); } catch (e) { /* counter is optional */ }
    }
    if (challenge) {
      run = createDailyRun(challenge, data.daily.days[challenge.day]?.best ?? 0);
      $('daily-hud-bar').max = challenge.target;
    } else {
      const seed = crypto.getRandomValues(new Uint32Array(1))[0];
      run = createRun(seed, data.best, data.gadgets.equipped, { discoveries: true });
      run.jetpack = findJetpack(data.jetpacks.equipped);
      run.outfit = findOutfit(data.outfits.equipped);
    }
    run.saveGeneration = data.generation;
    award = null;
    escapeRound = null;
    escapeSettling = false;
    lastDistance = lastCoins = -1;
    clock.reset();
    view.clear();
    alpha = 1;
    crashTime = 0;
    recordAnnounced = false;
    updateSector(PROTOTYPE_LAB);
    $('hud-best-label').textContent = challenge ? 'Daily best' : 'Best';
    $('best').textContent = meters(run.previousBest);
    if (challenge || settings.reducedMotion || mediaMotion.matches) {
      launchRun();
    } else {
      const first = !data.openingSeen && openingSeenGeneration !== data.generation;
      opening = { first, elapsed: 0, shot: null };
      panels.opening.dataset.length = first ? 'full' : 'short';
      transition('opening', 'world');
      advanceOpening(0);
    }
  }

  function advanceOpening(dt) {
    if (document.hidden || !document.hasFocus()) return;
    const before = opening.shot;
    opening.elapsed += dt;
    const shot = opening.shot = sampleOpening(opening.elapsed, opening.first);
    if (shot.done) { launchRun(); return; }
    panels.opening.style.setProperty('--opening-bars', `${(1 - shot.follow) * 5}%`);
    if (shot.beat !== before?.beat) {
      const { id, title, caption } = shot.beat;
      panels.opening.dataset.beat = id;
      $('opening-title').textContent = title;
      $('opening-line').textContent = opening.first ? caption : '';
      if (id === 'breach') {
        view.burst('breach', BREACH_X, 1.92);
        audio.play('breach');
      } else if (opening.first) {
        audio.play('opening-' + id);
        if (id === 'lockdown') audio.announce(LOCKDOWN_WARNING);
      }
    }
    if (shot.ignite && !before?.ignite) audio.ignite(run.jetpack);
    audio.thrust(shot.ignite, undefined, run.jetpack);
  }

  function launchRun() {
    if (opening?.first) {
      const generation = run.saveGeneration;
      openingSeenGeneration = generation;
      save.transact(() => save.markOpeningSeen(generation));
    }
    if (!opening?.shot?.ignited) audio.ignite(run.jetpack);
    opening = null;
    view.clear();
    clock.reset();
    transition('playing', 'world');
    updateHud();
    if (!hintStarted) {
      showNotice('Hold to rise. Release to fall.', 2.1);
      hintStarted = true;
    }
  }

  function replay() {
    start(run.daily ? dailyChallenge() : undefined);
  }

  function pause() {
    clock.reset();
    const profile = run.vehicle?.profile;
    $('pause-controls').textContent = profile === ROBO_REX ? 'Press at the cyan floor marker to jump.'
      : profile === WRECKING_POD ? 'Press at the cyan floor marker to bounce. Tap just before landing to queue another bounce.'
      : profile?.toggle ? profile.control + '. Follow the cyan markers.'
      : profile ? profile.control + '. ' + profile.release + '. Follow the cyan markers.' : 'Hold to rise. Release to fall.';
    transition('paused', 'paused-title');
  }

  function resume() {
    if (run.saveGeneration !== save.read().generation) {
      discardStaleRun();
      return;
    }
    clock.reset();
    audio.unlock();
    transition('playing', 'world');
  }

  function offerEscape() {
    escapeRound = createEmergencyEscape(run.seed);
    escapeFeedback.hidden = true;
    escapeFeedbackUntil = 0;
    alpha = 1;
    audio.play('escape-ready');
    transition('escape-ready', 'escape-title');
  }

  function updateEscapeTime(time) {
    const remaining = ESCAPE_DURATION - time;
    const timeLabel = `${(Math.ceil(remaining * 10) / 10).toFixed(1)} s`;
    if (escapeTimer.textContent !== timeLabel) escapeTimer.textContent = timeLabel;
    if (time >= escapeFeedbackUntil) escapeFeedback.hidden = true;
  }

  function refreshEscapeHUD() {
    const { time, hits, combo, multiplier, coins, next, rings } = escapeRound;
    updateEscapeTime(time);
    $('escape-combo').textContent = `${combo} · ×${multiplier}`;
    $('escape-coins').textContent = number(coins);
    escapeProgress.setAttribute('aria-label', `${hits} of ${ESCAPE_RING_COUNT} rings cleared`);
    for (let index = 0; index < rings.length; index++) {
      ringSteps[index].dataset.result = rings[index].result ?? '';
      ringSteps[index].toggleAttribute('data-current', index === next);
    }
  }

  function onEscapeRing(hit, coins) {
    escapeFeedback.textContent = hit ? `Ring cleared · +${coins} coins` : 'Ring missed · Combo reset';
    escapeFeedback.toggleAttribute('data-miss', !hit);
    escapeFeedback.hidden = false;
    escapeFeedbackUntil = escapeRound.time + 0.85;
    audio.play(hit ? 'escape-hit' : 'escape-miss', escapeRound.combo);
    refreshEscapeHUD();
  }

  function pauseEscape() {
    if (escapeSettling) return;
    clock.reset();
    transition('escape-paused', 'escape-paused-title');
  }

  function resumeEscape() {
    if (escapeSettling) return;
    audio.unlock();
    if (state === 'escape-ready') audio.ignite(EMERGENCY_PACK);
    refreshEscapeHUD();
    clock.reset();
    transition('escaping', 'world');
  }

  async function settleEscape(round) {
    if (escapeSettling || !escapeRound) return;
    escapeSettling = true;
    input.clear();
    audio.thrust(false);
    const completedRun = run;
    const settlement = await save.transact(() => save.settleEscape(completedRun, round));
    if (completedRun !== run || state === 'error') return;
    if (!settlement) { discardStaleRun(); return; }
    if (settlement.result) {
      const extra = settlement.award;
      for (const key of ['xp', 'bonusCoins', 'promotionCoins', 'masteryCoins']) award[key] += extra[key];
      for (const key of ['missions', 'trophies', 'promotions']) award[key].push(...extra[key]);
      award.current = extra.current;
      award.escape = settlement.result;
      audio.play(award.escape.perfect ? 'escape-perfect' : 'escape-complete');
    }
    escapeRound = null;
    finish();
  }

  function refreshSettings() {
    settings = save.read().settings;
    view.configure({ ...settings, reducedMotion: settings.reducedMotion || mediaMotion.matches });
    $('result-pilot').toggleAttribute('data-reduced-motion', settings.reducedMotion || mediaMotion.matches);
    root.toggleAttribute('data-reduced-motion', settings.reducedMotion || mediaMotion.matches);
    audio.setVolumes(settings.effects, settings.music);
    $('performance').hidden = !settings.diagnostics;
    if (!save.available && !showingSaveError) {
      $('save-note').textContent = 'Browser storage is unavailable. Records will last until you close or reload this page.';
      showingSaveError = true;
    }
    dirty = true;
  }

  function syncSettingsFields() {
    for (const [key, field] of Object.entries(fields)) {
      if (field.type === 'checkbox') field.checked = settings[key];
      else field.value = field.type === 'range' ? Math.round(settings[key] * 100) : settings[key];
    }
  }

  function showSettings(source, button) {
    settingsFrom = source;
    settingsButton = button;
    refreshSettings();
    syncSettingsFields();
    transition('settings', 'settings-title');
  }

  function closeSettings() {
    transition(settingsFrom, settingsButton.id);
  }

  function showSaveManager() {
    saveManager.open();
    transition('save-data', 'save-data-title');
    panels['save-data'].querySelector('.dialog').scrollTop = 0;
  }

  function closeSaveManager() {
    if (saveManager.handleBack()) return;
    refreshSettings();
    syncSettingsFields();
    transition('settings', 'manage-saves');
  }

  function discardStaleRun() {
    if (state === 'settings' || state === 'save-data') {
      clearRun();
      return;
    }
    showMenu();
    $('save-run-ended').hidden = false;
  }

  function showProfile() {
    profileFrom = state;
    renderProfile();
    transition('profile', 'profile-title');
  }

  function showFiles() {
    filesFrom = state;
    renderFiles(filesFrom === 'results' ? award.discovery.reports[0]?.discovery.id : undefined);
    transition('files', 'files-title');
  }

  function closeFiles() {
    if (filesFrom === 'results') {
      $('result-pilot').classList.remove('promoted');
      transition('results', 'result-open-files');
    } else {
      showMenu('classified');
    }
  }

  function showDaily() {
    dailyFrom = state;
    dailyBoard.render();
    dailyTick = 0;
    transition('daily', 'daily-title');
  }

  function closeDaily() {
    if (dailyFrom === 'results') {
      $('result-pilot').classList.remove('promoted');
      transition('results', 'result-daily');
    } else {
      showMenu('daily');
    }
  }

  function closeProfile() {
    if (profileFrom === 'results') {
      $('result-pilot').classList.remove('promoted');
      transition('results', 'result-profile');
    } else {
      showMenu('profile');
    }
  }

  function showEquipment(name) {
    equipmentFrom = state;
    transition(name, name + '-title');
    equipment[name].open(equipmentFrom === 'results' ? equipmentUnlocks[name] : undefined);
  }

  function closeEquipment(name) {
    if (equipmentFrom === 'results') {
      $('result-pilot').classList.remove('promoted');
      transition('results', resultEquipmentButtons[name]);
    } else {
      showMenu(name);
    }
  }

  function showEquipmentUnlocks(name, catalog, label, kind) {
    const unlocked = catalog.filter(item => item.level > award.previous.level && item.level <= award.current.level);
    equipmentUnlocks[name] = unlocked[0]?.id;
    $('result-' + name).hidden = !unlocked.length;
    $(label).textContent = `${unlocked.length} ${kind}${unlocked.length === 1 ? '' : 's'} available to buy`;
  }

  function showGadgets() {
    gadgetLabFrom = state;
    gadgetLab.open(gadgetLabFrom === 'results' ? equipmentUnlocks.gadgets : undefined);
    transition('gadgets', 'gadgets-title');
    panels.gadgets.querySelector('.dialog').scrollTop = 0;
  }

  function closeGadgets() {
    if (gadgetLabFrom === 'results') {
      $('result-pilot').classList.remove('promoted');
      transition('results', 'result-open-gadgets');
    } else {
      showMenu('gadgets');
    }
  }

  function renderHangar(profile) {
    const record = save.read().vehicles[profile.id];
    $('hangar-title').textContent = profile.name;
    $('hangar-description').textContent = profile.description;
    $('hangar-discovery').textContent = record.firstDiscovery
      ? 'First discovered ' + new Date(record.firstDiscovery).toLocaleDateString('en-US')
      : 'Collect its prototype crate during a run to discover it.';
    $('hangar-rides').textContent = number(record.rides);
    $('hangar-distance').textContent = meters(record.distance);
    $('hangar-longest').textContent = meters(record.longest);
    $('hangar-coins').textContent = number(record.coins);
    if (profile !== inspection.profile) {
      inspection.profile = profile;
      inspection.rotation = profile === MECHA_DRAGON ? -0.80 : -0.57;
    }
    dirty = true;
  }

  function showHangar() {
    renderHangar(inspection.profile);
    transition('hangar', 'hangar-title');
    measureHangar();
  }

  function measureHangar() {
    const frame = canvas.getBoundingClientRect();
    const area = hangarDrag.getBoundingClientRect();
    inspection.bounds = { width: frame.width, height: frame.height, availableWidth: area.width, availableHeight: area.height,
      x: area.left + area.width / 2 - frame.left, y: area.top + area.height / 2 - frame.top };
    dirty = true;
  }

  function updateHud() {
    if (run.distance !== lastDistance) {
      $('distance').textContent = meters(run.distance);
      lastDistance = run.distance;
    }
    if (run.coins !== lastCoins) {
      $('coins').textContent = number(run.coins);
      lastCoins = run.coins;
    }
    if (run.daily) {
      const label = `${number(dailyProgress(run))} / ${run.daily.target} ${run.daily.unit}`;
      const progress = $('daily-hud-progress');
      if (progress.textContent !== label) {
        progress.textContent = label;
        $('daily-hud-bar').value = dailyProgress(run);
      }
    }
    if (!$('notice').hidden && run.time >= noticeUntil) $('notice').hidden = true;
    const { equipped, uses, slowRemaining } = run.gadgets;
    const gadgetLabels = [];
    if (equipped.has('emergency-shield') && !uses['emergency-shield']) gadgetLabels.push('Shield ready');
    if (equipped.has('energy-repulsor')) {
      const remaining = GADGET_RULES.repulsorCharges - (uses['energy-repulsor'] ?? 0);
      if (remaining) gadgetLabels.push('Repulsor ' + remaining);
    }
    if (equipped.has('head-start') && run.distance < GADGET_RULES.headStartMeters) gadgetLabels.push('Head Start protected');
    if (slowRemaining > 0) gadgetLabels.push('Slow motion');
    if (!run.vehicle && run.prototypeUntil > run.time) gadgetLabels.push('Prototype boost');
    gadgetStatus.hidden = state !== 'playing' || !gadgetLabels.length;
    const gadgetLabel = gadgetLabels.join(' · ');
    if (gadgetStatus.textContent !== gadgetLabel) gadgetStatus.textContent = gadgetLabel;
    const interceptor = state === 'playing' && run.gates.find(gate => gate.interceptor && interceptorWarning(gate, run.x));
    if (interceptor) {
      const lane = interceptor.y > 4 ? 'upper' : 'lower';
      if (incomingAlert.hidden || incomingAlert.dataset.lane !== lane) {
        incomingAlert.dataset.lane = lane;
        incomingAlert.textContent = 'Incoming · ' + lane + ' lane';
        incomingAlert.hidden = false;
        audio.play('incoming');
      }
    } else {
      incomingAlert.hidden = true;
    }
    const anomaly = state === 'playing' && gravityFieldAt(run.gates, run.x, 7);
    if (anomaly) {
      const mode = anomaly.gravity > 1 ? 'heavy' : 'low';
      const prefix = mode === 'heavy' ? 'Heavy gravity' : 'Low gravity';
      const text = run.x < anomaly.x - GRAVITY_FIELD_HALF_WIDTH ? prefix + ' ahead'
        : prefix + (mode === 'heavy' ? ' · faster fall' : ' · slower fall');
      if (gravityAlert.textContent !== text) gravityAlert.textContent = text;
      gravityAlert.dataset.mode = mode;
      gravityAlert.hidden = false;
    } else {
      gravityAlert.hidden = true;
    }
    const profile = run.vehicle?.profile;
    updateControlTip(profile);
    const nearCrate = state === 'playing' && !profile && run.gates.find(({ crate }) => crate && !crate.collected
      && crate.x - run.x <= 13 && crate.x - run.x >= -0.25)?.crate;
    let vehicleControl = profile?.control;
    if (profile === ROBO_REX) {
      const jumpAt = profile.jumpCue(run);
      vehicleControl = !run.grounded ? 'Airborne' : jumpAt !== null && Math.abs(run.x - jumpAt) < 2.2 ? 'Jump now' : 'Press to jump';
    } else if (profile === WRECKING_POD) {
      const bounceAt = profile.jumpCue(run);
      if (!run.grounded) vehicleControl = run.vehicle.bounceBuffer > 0 ? 'Bounce queued' : 'Airborne';
      else if (bounceAt !== null && Math.abs(run.x - bounceAt) < 2.2) vehicleControl = 'Bounce now';
    } else if (profile === AERO_ARMOR && !run.grounded) {
      vehicleControl = run.thrust ? 'Thrusters on' : 'Controlled descent';
    } else if (profile === GRAVITY_SUIT) {
      const { surface, direction } = run.vehicle;
      vehicleControl = surface === 'ceiling' ? 'Ceiling run' : surface === 'floor' ? 'Floor run'
        : direction > 0 ? 'Flipping to ceiling' : 'Flipping to floor';
    } else if (profile?.toggle) {
      vehicleControl = run.vehicle.direction > 0 ? 'Rising' : 'Descending';
    }
    const vehicleLabel = run.recovery ? 'Ejected · Recovery active' : profile ? profile.name + ' · ' + vehicleControl
      : nearCrate ? nearCrate.vehicle.name + ' crate ahead' : '';
    vehicleStatus.hidden = state !== 'playing' || !vehicleLabel;
    const vehicleId = profile?.id ?? nearCrate?.vehicle?.id ?? '';
    if (vehicleStatus.dataset.vehicle !== vehicleId) vehicleStatus.dataset.vehicle = vehicleId;
    vehicleStatus.toggleAttribute('data-recovery', Boolean(run.recovery));
    if (vehicleStatus.textContent !== vehicleLabel) vehicleStatus.textContent = vehicleLabel;
    const sector = run.course.sectorRoute.sectorAt(run.x);
    if (sector !== activeSector) {
      updateSector(sector);
      if (state === 'playing') flightAudio.sector(sector, run);
    }
    if (state === 'playing') flightAudio.update(run);
    if (state === 'playing' && !run.recovery && run.previousBest > 0 && run.distance > run.previousBest && !recordAnnounced) {
      recordAnnounced = true;
      showNotice('New personal best', 2.0);
      audio.play('record');
    }
  }

  function finish() {
    const { daily, escape, discovery, payout } = award;
    $('result-mode').textContent = daily ? 'Daily Breakout · ' + run.daily.day : 'Classic Breakout';
    $('again').textContent = daily ? 'Play daily again' : 'Play again';
    $('result-daily').hidden = !daily;
    $('result-daily-objective').hidden = !daily;
    if (daily) {
      const status = daily.firstClear ? 'First clear' : daily.cleared ? 'Clear already rewarded' : 'Objective still open';
      $('result-daily-objective').textContent = `${dailyProgress(run)} / ${run.daily.target} ${run.daily.unit} · ${status}`;
    }
    $('result-distance').textContent = meters(run.distance);
    $('result-coins-label').textContent = daily ? 'Course coins' : 'Coins collected';
    $('result-coins').textContent = number(run.coins);
    const closeCalls = $('result-close-calls');
    closeCalls.hidden = Boolean(daily) || !run.closeCalls;
    closeCalls.textContent = `${number(run.closeCalls)} ${run.closeCalls === 1 ? 'close call' : 'close calls'} · +${number(run.closeCalls * CLOSE_CALL_XP)} XP`;
    const modeBonus = daily?.reward ?? escape?.coins ?? 0;
    $('result-bonus-label').textContent = daily ? 'Daily reward' : 'Escape bonus';
    $('result-mode-coins').textContent = number(modeBonus);
    $('result-escape-rating').hidden = !escape;
    if (escape) $('result-escape-rating').textContent = `${escape.rating} · ${escape.rings}/${ESCAPE_RING_COUNT} rings · Best combo ${escape.longest}`
      + (escape.perfect ? ` · +${escape.perfectBonus} perfect bonus included` : '');
    const flightCoins = daily ? 0 : run.coins + payout.bonus + discovery.coins;
    $('result-total-coins').textContent = number(flightCoins + modeBonus + award.bonusCoins);
    const sources = [];
    if (payout?.caches) sources.push(`Cache coins +${number(payout.caches)}`);
    if (payout?.multiplier) sources.push(`Coin Multiplier +${number(payout.multiplier)}`);
    if (discovery?.coins) sources.push(`Classified rewards +${number(discovery.coins)}`);
    $('result-gadget-coins').hidden = !sources.length;
    $('result-gadget-coins').textContent = sources.join(' · ');
    const reports = discovery?.reports ?? [];
    $('result-discoveries').hidden = !reports.length;
    $('result-discovery-summary').textContent = reports.map(({ discovery, first, recovered }) =>
      discovery.name + (recovered ? ' · file recovered' : first ? ' · discovered' : '')).join(' / ');
    $('result-best').textContent = meters(run.previousBest);
    localBest.textContent = meters(save.read().best);
    const record = !daily && run.previousBest > 0 && run.distance > run.previousBest;
    const celebrationKind = award.promotions.length ? 'promotion' : record ? 'record' : null;
    celebration = celebrationKind ? { kind: celebrationKind, elapsed: 0 } : null;
    celebrationCanvas.hidden = !celebration;
    $('results-title').textContent = daily ? (daily.cleared ? 'Daily objective complete' : 'Daily attempt complete')
      : record ? 'New personal best' : 'Run complete';
    const reason = crashReaction(run.crash)?.message ?? '';
    $('result-cause').textContent = reason;
    $('result-cause').hidden = !reason;
    const vehicles = VEHICLES.filter(({ id }) => run.vehicleStats[id]?.rides).map(({ name }) => name);
    const gadgets = [...run.gadgets.equipped].map(id => findGadget(id).name);
    $('result-loadout').textContent = 'Gear used · ' + [run.outfit.name, run.jetpack.name, ...gadgets, ...vehicles].join(', ');
    renderProgressionResults(award);
    showEquipmentUnlocks('workshop', JETPACKS, 'result-unlocks', 'jetpack');
    showEquipmentUnlocks('locker', OUTFITS, 'result-outfits', 'outfit');
    showEquipmentUnlocks('gadgets', GADGETS, 'result-gadget-unlocks', 'gadget');
    const dialog = panels.results.querySelector('.dialog');
    dialog.scrollTop = 0;
    dialog.toggleAttribute('data-record', record);
    transition('results', 'results-title');
    if (award.promotions.length) audio.accent('promotion');
    else if (award.trophies.length) audio.accent('achievement');
    else if (record) audio.play('record-finish');
    if (Object.values(equipmentUnlocks).some(Boolean)) audio.play('unlock');
    if (!settings.reducedMotion && !mediaMotion.matches) {
      dialog.animate([{ opacity: 0.45, transform: 'translateY(8px)' }, { opacity: 1, transform: 'none' }],
        { duration: 260, easing: 'ease-out' });
    }
  }

  function saveFlight(object) {
    const method = object.daily ? 'completeDaily' : 'complete';
    save.transact(() => save[method](object, earned => {
      if (object !== run) return;
      if (earned) award = earned;
      else discardStaleRun();
    }));
  }

  function gameplayEvent(event, object) {
    if (event === 'close-call' && $('notice').hidden) showNotice(`Close call · +${CLOSE_CALL_XP} XP`, 1.15);
    if (event === 'coin' || event === 'cache') view.burst(event, object.x, object.y);
    if (event === 'cache') showNotice(`Cache coin · +${GADGET_RULES.cacheValue} bonus coins`, 1.4);
    if (event === 'discovery') {
      showNotice(object.name, 2.4);
      flightAudio.discovery(run);
    }
    if (event === 'research-file') {
      showNotice(object.research === 'ultimate-prototype' ? 'Research file recovered · Prototype boost' : 'Research file recovered', 2);
      view.burst(event, object.x, object.y);
    }
    if (event === 'gadget') {
      view.burst(event, object.x, object.y + 0.8);
      showNotice(findGadget(object.id).name + ' activated', 1.5);
    }
    if (event === 'vehicle-mount') {
      const profile = object.vehicle.profile;
      const cue = profile.id + '-mount';
      save.transact(() => save.discoverVehicle(profile.id, undefined, object.saveGeneration));
      view.burst(cue, object.x, object.y + profile.coinCenter);
      showNotice(profile === ROBO_REX ? 'Press at the cyan floor marker to jump.' : profile === WRECKING_POD
        ? 'Press at the cyan floor marker to bounce.' : profile.toggle
        ? profile.control + '. Follow the cyan markers.' : 'Follow the cyan markers for vehicle clearance.', 2.6);
      flightAudio.mount(object);
      audio.play(cue);
      return;
    }
    if (event === 'titan-land' || event === 'titan-break' || event === 'robo-rex-land' || event === 'wrecking-pod-land') view.burst(event, object.x, object.y + 0.22);
    if (event === 'vehicle-reverse') {
      const { profile, direction } = object.vehicle;
      if (profile === GRAVITY_SUIT) view.burst('suit-flip', object.x, object.y + profile.height / 2);
      audio.play(profile.id + (direction > 0 ? '-up' : '-down'));
      return;
    }
    if (event === 'suit-contact') view.burst(event, object.x, object.vehicle.surface === 'ceiling' ? CEILING - 0.12 : 0.12);
    if (event === 'vehicle-eject') {
      const { profile, x, y } = object.wreck;
      const cue = profile.id + '-eject';
      view.burst(cue, x, y + profile.coinCenter);
      showNotice(profile.name + ' lost. Jetpack restored.', 1.85);
      audio.play(cue);
      return;
    }
    if (event === 'crash') {
      const cue = crashReaction(object.crash)?.sound ?? 'crash';
      view.burst(cue, object.x, object.y + 0.8);
      transition('crash');
      saveFlight(object);
      audio.play(cue);
      return;
    }
    audio.play(event);
  }

  function advanceCrash(dt) {
    crashTime += dt;
    if (crashTime < crashReaction(run.crash).duration || !award) return;
    if (run.daily) finish();
    else offerEscape();
  }

  function skipCrash() {
    if (state !== 'crash') return;
    crashTime = crashReaction(run.crash).duration;
    advanceCrash(0);
  }

  function fail(message) {
    cancelAnimationFrame(frameId);
    $('error-message').textContent = message;
    $('performance').hidden = true;
    transition('error', 'error-title');
  }

  function frame(timestamp) {
    const dt = lastTime === null ? 0 : (timestamp - lastTime) / 1000;
    lastTime = timestamp;
    const timeStep = Math.min(0.05, dt);
    if (state === 'opening') advanceOpening(timeStep);
    const wasPlaying = state === 'playing';
    if (wasPlaying) {
      const thrust = input.thrust;
      alpha = clock.advance(dt, () => {
        stepRun(run, thrust, gameplayEvent, undefined, input.takePresses());
        if (state === 'playing' && run.daily && dailyProgress(run) >= run.daily.target) {
          transition('daily-clear');
          audio.play('record');
          saveFlight(run);
        }
        return state === 'playing';
      });
      if (run) {
        const propulsion = run.vehicle?.profile.toggle ? run.vehicle.direction > 0 : thrust;
        audio.thrust(state === 'playing' && propulsion, run.vehicle?.profile.id, run.jetpack);
        updateHud();
      }
    }
    if (state === 'crash' && !wasPlaying) advanceCrash(timeStep);
    if (state === 'daily-clear' && award) finish();
    if (state === 'daily' && timestamp >= dailyTick) {
      dailyTick = timestamp + 200;
      dailyBoard.tick();
    }
    if (state === 'escaping' && !escapeSettling) {
      alpha = clock.advance(dt, () => {
        stepEmergencyEscape(escapeRound, input.thrust, onEscapeRing);
        return !escapeRound.done;
      });
      updateEscapeTime(escapeRound.time);
      if (escapeRound.done) settleEscape(escapeRound);
      else audio.thrust(input.thrust, undefined, EMERGENCY_PACK);
    }
    const menu = state === 'title' || ((state === 'settings' || state === 'save-data') && settingsFrom === 'title')
      || (state === 'profile' && profileFrom === 'title') || (state === 'gadgets' && gadgetLabFrom === 'title')
      || (state === 'files' && filesFrom === 'title') || (state === 'daily' && dailyFrom === 'title');
    const browser = equipment[state];
    const hangar = state === 'hangar';
    if (menu || browser || hangar) menuTime += timeStep;
    const celebrating = state === 'results' && celebration;
    const animateCelebration = celebrating && celebration.elapsed < CELEBRATION_DURATION && !settings.reducedMotion && !mediaMotion.matches;
    if (animateCelebration) celebration.elapsed = Math.min(CELEBRATION_DURATION, celebration.elapsed + timeStep);
    if (dirty || state === 'title' || state === 'playing' || state === 'crash' || state === 'escaping' || state === 'opening'
        || animateCelebration || ((browser || hangar) && !settings.reducedMotion && !mediaMotion.matches)) {
      const active = state === 'playing';
      try {
        if (celebrating) view.drawCelebration(celebrationCanvas, celebration, run.jetpack, run.outfit);
        if (browser) view.drawEquipment(state, browser.preview, menuTime);
        else if (hangar) view.drawHangar(inspection, menuTime, timeStep);
        else if (escapeRound) view.drawEmergency(escapeRound, alpha, state === 'escaping' && input.thrust, run.outfit, state === 'escaping' ? dt : 0);
        else view.draw({
          run, alpha, time: opening?.shot?.t ?? (menu ? menuTime : run.time + crashTime),
          dt: opening ? timeStep : active || state === 'crash' ? dt : 0,
          menu, active, thrust: opening?.shot?.ignite ?? (active && run.thrust), crashTime,
          opening: opening?.shot,
          jetpack: run?.jetpack ?? equippedJetpack, outfit: run?.outfit ?? equippedOutfit,
        });
      } catch (error) {
        console.error(error);
        fail('The browser could not draw the laboratory. Reload and try Low graphics if the issue continues.');
        return;
      }
      dirty = false;
    }
    diagnosticsTime += dt;
    if (settings.diagnostics && diagnosticsTime >= 0.5) {
      const stats = view.stats();
      const rate = stats.fps ? Math.round(stats.fps) + ' FPS' : 'FPS sampling';
      $('performance').textContent = rate + ' · ' + stats.quality + ' · ' + stats.ratio.toFixed(2)
        + '× · ' + stats.calls + ' draws · ' + number(stats.triangles) + ' tris · '
        + stats.geometries + ' geo · ' + stats.textures + ' tex';
      diagnosticsTime = 0;
    }
    frameId = requestAnimationFrame(frame);
  }

  $('retry').addEventListener('click', () => location.reload());
  try {
    view = createView(canvas);
  } catch (error) {
    console.error(error);
    fail('Jetpack Breakout needs WebGL. Try enabling hardware acceleration in your browser or opening the Arcade on another device.');
    return;
  }

  canvas.addEventListener('webglcontextlost', event => {
    event.preventDefault();
    fail('The 3D connection was interrupted. Reload the game to return to the laboratory.');
  });
  window.addEventListener('pagehide', event => {
    audio.setForeground(false);
    if (!event.persisted) {
      audio.dispose();
      view.dispose();
    }
  });
  const syncAudioFocus = () => audio.setForeground(!document.hidden && document.hasFocus());
  window.addEventListener('blur', syncAudioFocus);
  window.addEventListener('focus', syncAudioFocus);
  window.addEventListener('pageshow', syncAudioFocus);
  document.addEventListener('visibilitychange', syncAudioFocus);
  syncAudioFocus();
  new ResizeObserver(() => { dirty = true; }).observe(canvas);
  new ResizeObserver(() => { if (state === 'hangar') measureHangar(); }).observe(hangarDrag);
  window.addEventListener('storage', event => {
    if (event.key !== SAVE_KEY && event.key !== null) return;
    const data = save.read();
    if (run && (!award || state === 'crash' || escapeRound) && run.saveGeneration !== data.generation) discardStaleRun();
    equipment[state]?.refresh();
    if (state === 'gadgets') gadgetLab.render();
    if (state === 'files') renderFiles();
    if (state === 'daily') dailyBoard.render();
    if (state === 'hangar') renderHangar(inspection.profile);
    if (state === 'title') { refreshEquipped(); dirty = true; }
    if (state === 'save-data') saveManager.refresh();
    if (Object.keys(fields).some(key => settings[key] !== data.settings[key])) {
      refreshSettings();
      if (state === 'settings') syncSettingsFields();
    }
  });
  mediaMotion.addEventListener('change', refreshSettings);
  refreshSettings();

  root.addEventListener('click', event => {
    if (!event.isTrusted) return;
    audio.unlock();
    if (event.target.closest('button')) audio.play('ui-select');
  }, { capture: true });

  $('play').addEventListener('click', () => start());
  $('opening-skip').addEventListener('click', () => { if (state === 'opening') launchRun(); });
  $('crash-skip').addEventListener('click', skipCrash);
  $('again').addEventListener('click', replay);
  $('daily').addEventListener('click', showDaily);
  $('result-daily').addEventListener('click', showDaily);
  $('daily-back').addEventListener('click', closeDaily);
  $('daily-play').addEventListener('click', () => start(dailyChallenge()));
  $('pause').addEventListener('click', pause);
  $('resume').addEventListener('click', resume);
  $('escape-start').addEventListener('click', resumeEscape);
  $('escape-resume').addEventListener('click', resumeEscape);
  $('escape-pause').addEventListener('click', pauseEscape);
  for (const id of ['escape-skip', 'escape-skip-live', 'escape-skip-paused']) $(id).addEventListener('click', () => settleEscape(null));
  $('home').addEventListener('click', () => showMenu());
  $('pause-home').addEventListener('click', () => showMenu());
  $('profile').addEventListener('click', showProfile);
  $('result-profile').addEventListener('click', showProfile);
  $('profile-back').addEventListener('click', closeProfile);
  $('classified').addEventListener('click', showFiles);
  $('result-open-files').addEventListener('click', showFiles);
  $('files-back').addEventListener('click', closeFiles);
  $('hangar').addEventListener('click', showHangar);
  $('gadgets').addEventListener('click', showGadgets);
  $('result-open-gadgets').addEventListener('click', showGadgets);
  $('gadgets-back').addEventListener('click', closeGadgets);
  for (const [name, browser] of Object.entries(equipment)) {
    new ResizeObserver(() => { if (state === name) browser.measure(); }).observe($(name + '-preview'));
    $(name).addEventListener('click', () => showEquipment(name));
    $(resultEquipmentButtons[name]).addEventListener('click', () => showEquipment(name));
    $(name + '-back').addEventListener('click', () => closeEquipment(name));
  }
  $('hangar-back').addEventListener('click', () => showMenu('hangar'));
  hangarVehicle.addEventListener('change', () => renderHangar(VEHICLES.find(vehicle => vehicle.id === hangarVehicle.value)));
  for (const [id, direction] of [['hangar-left', -1], ['hangar-right', 1]]) {
    $(id).addEventListener('click', () => {
      inspection.rotation += direction * Math.PI / 4;
      dirty = true;
    });
  }
  let hangarPointer;
  hangarDrag.addEventListener('pointerdown', event => {
    if (event.button || hangarPointer) return;
    hangarPointer = { id: event.pointerId, x: event.clientX };
    hangarDrag.setPointerCapture(event.pointerId);
    hangarDrag.setAttribute('data-grabbing', '');
  });
  hangarDrag.addEventListener('pointermove', event => {
    if (hangarPointer?.id !== event.pointerId) return;
    inspection.rotation += (event.clientX - hangarPointer.x) * 0.012;
    hangarPointer.x = event.clientX;
    dirty = true;
  });
  hangarDrag.addEventListener('lostpointercapture', () => {
    hangarPointer = null;
    hangarDrag.removeAttribute('data-grabbing');
  });
  $('settings').addEventListener('click', event => showSettings('title', event.currentTarget));
  $('pause-settings').addEventListener('click', event => showSettings('paused', event.currentTarget));
  $('settings-back').addEventListener('click', closeSettings);
  $('manage-saves').addEventListener('click', showSaveManager);
  $('save-data-back').addEventListener('click', closeSaveManager);
  for (const [key, field] of Object.entries(fields)) {
    field.addEventListener('input', () => {
      const value = field.type === 'checkbox' ? field.checked : field.type === 'range' ? Number(field.value) / 100 : field.value;
      if (field.type === 'range') audio.unlock();
      save.transact(() => {
        save.updateSettings({ [key]: value });
        if (view) refreshSettings();
      });
    });
  }

  const fullscreen = $('fullscreen');
  if (document.fullscreenEnabled && root.requestFullscreen) {
    fullscreen.hidden = false;
    fullscreen.addEventListener('click', async () => {
      try {
        if (document.fullscreenElement) await document.exitFullscreen();
        else await root.requestFullscreen();
      } catch { /* The browser may prohibit fullscreen in embedded contexts. */ }
      if (state === 'playing' || state === 'escaping') canvas.focus({ preventScroll: true });
    });
    document.addEventListener('fullscreenchange', () => {
      fullscreen.setAttribute('aria-label', document.fullscreenElement ? 'Exit fullscreen' : 'Enter fullscreen');
      dirty = true;
    });
  }

  showMenu(null);
  frameId = requestAnimationFrame(frame);
}
