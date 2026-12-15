import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { mkdir, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { AERO_APPROACH_SWITCHES, POD_APPROACH_SWITCHES } from './test-pilot.mjs';

const gameUrl = new URL('typing/games/jetpack-breakout/', process.env.GAME_ORIGIN || 'http://127.0.0.1:8779/').href;
const chrome = process.env.CHROME_BINARY;
if (!chrome) throw new Error('Set CHROME_BINARY to the Chrome executable.');
const folder = await mkdtemp(join(tmpdir(), 'jetpack-smoke-'));
const software = process.env.SOFTWARE_WEBGL !== '0';
const browser = spawn(chrome, [
  '--headless', '--no-first-run', '--no-default-browser-check', '--remote-debugging-pipe', '--mute-audio',
  '--user-data-dir=' + folder, '--disable-background-networking',
  ...(software ? ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] : []),
  'about:blank',
], { stdio: ['ignore', 'ignore', 'ignore', 'pipe', 'pipe'] });
const browserClosed = new Promise(resolve => browser.once('close', resolve));

const pending = new Map();
const errors = [];
let counter = 0;
let buffer = '';
let sessionId;
browser.stdio[4].setEncoding('utf8');
browser.stdio[4].on('data', chunk => {
  buffer += chunk;
  let end;
  while ((end = buffer.indexOf('\0')) >= 0) {
    const message = JSON.parse(buffer.slice(0, end));
    buffer = buffer.slice(end + 1);
    if (message.id) {
      const callback = pending.get(message.id);
      if (callback) {
        pending.delete(message.id);
        callback(message);
      }
    } else if (message.method === 'Runtime.exceptionThrown') {
      errors.push(message.params.exceptionDetails.exception?.description ?? message.params.exceptionDetails.text);
    } else if (message.method === 'Runtime.consoleAPICalled' && message.params.type === 'error') {
      errors.push(message.params.args.map(arg => arg.description || arg.value).join(' '));
    }
  }
});

function send(method, params = {}, session = sessionId) {
  return new Promise((resolve, reject) => {
    const id = ++counter;
    const timeout = setTimeout(() => {
      pending.delete(id);
      reject(new Error('Timed out: ' + method));
    }, 15000);
    pending.set(id, message => {
      clearTimeout(timeout);
      if (message.error) reject(new Error(method + ': ' + message.error.message));
      else resolve(message.result);
    });
    browser.stdio[3].write(JSON.stringify({ id, method, params, sessionId: session }) + '\0');
  });
}

async function evaluate(expression) {
  const response = await send('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true });
  if (response.exceptionDetails) throw new Error(response.exceptionDetails.exception?.description);
  return response.result.value;
}

const waitMs = ms => new Promise(resolve => setTimeout(resolve, ms));
async function until(expression, description, interval = 90) {
  const deadline = Date.now() + 12000;
  do {
    if (await evaluate(expression)) return;
    await waitMs(interval);
  } while (Date.now() < deadline);
  throw new Error('Timed out waiting for ' + description + '. State: ' + await evaluate('document.querySelector("#game")?.dataset.state') + '. Errors: ' + errors.join(', '));
}

const gameState = expected => until(`(() => {
  const state = document.querySelector('#game')?.dataset.state;
  if (${JSON.stringify(expected)} === 'results' && state === 'escape-ready') document.getElementById('escape-skip').click();
  if (${JSON.stringify(expected)} === 'playing' && state === 'opening') document.getElementById('opening-skip').click();
  return state === ${JSON.stringify(expected)};
})()`, expected);
const click = (id, keepOpening = false) => evaluate(`(() => {
  const id = ${JSON.stringify(id)};
  document.getElementById(id).click();
  if (!${keepOpening} && ['play', 'again'].includes(id) && document.getElementById('game').dataset.state === 'opening') {
    document.getElementById('opening-skip').click();
  }
})()`);
const metric = id => evaluate('parseInt(document.getElementById(' + JSON.stringify(id) + ').textContent.replaceAll(",", ""))');
const reachDistance = (distance, description, interval) =>
  until('parseInt(document.getElementById("distance").textContent.replaceAll(",", "")) >= ' + distance, description, interval);
const getSave = () => evaluate('JSON.parse(localStorage.getItem("mrwatford.jetpack-breakout"))');
const key = (type, code, autoRepeat = false) => send('Input.dispatchKeyEvent', {
  type, code, key: code === 'Space' ? ' ' : code, windowsVirtualKeyCode: code === 'Space' ? 32 : 27, autoRepeat,
});

async function flyToPrototype(switches, checkpoints, name) {
  let held = true;
  await key('keyDown', 'Space');
  for (const point of [...checkpoints, ...switches].sort((a, b) => a - b)) {
    await reachDistance(point, `the ${name} approach at ${point} m`, 20);
    if (switches.includes(point)) {
      held = !held;
      await key(held ? 'keyDown' : 'keyUp', 'Space');
    }
  }
}

async function screenshot(label) {
  if (!process.env.SCREENSHOT_DIR) return;
  const { data } = await send('Page.captureScreenshot', { format: 'png' });
  await writeFile(join(process.env.SCREENSHOT_DIR, 'jetpack-' + label + '.png'), Buffer.from(data, 'base64'));
}

const previewClip = id => evaluate(`(() => {
  const rect = document.getElementById(${JSON.stringify(id)}).getBoundingClientRect();
  return { x: rect.left, y: rect.top, width: rect.width, height: rect.height, scale: 1 };
})()`);

async function viewport(width, height, mobile = false) {
  await send('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: mobile ? 2 : 1, mobile });
}

async function setField(id, value) {
  await evaluate('(() => { const field = document.getElementById(' + JSON.stringify(id) + '); field[typeof '
    + JSON.stringify(value) + ' === "boolean" ? "checked" : "value"] = ' + JSON.stringify(value)
    + '; field.dispatchEvent(new Event("input", { bubbles: true }));'
    + ' return field.closest("#settings-panel") && navigator.locks?.request("mrwatford.jetpack-breakout", () => true); })()');
}

const select = (id, value) => evaluate(`(() => {
  const field = document.getElementById(${JSON.stringify(id)});
  field.value = ${JSON.stringify(value)};
  field.dispatchEvent(new Event('change', { bubbles: true }));
})()`);
const painted = () => evaluate('new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(() => resolve(true))))');

const selectVehicle = id => evaluate(`(() => { const select = document.getElementById('hangar-vehicle');
  select.value = ${JSON.stringify(id)}; select.dispatchEvent(new Event('change', { bubbles: true })); })()`);

async function startStreamTest(gameUrl) {
  const [physics, world, graphics, pilot] = await Promise.all([
    import(new URL('src/run.js', gameUrl)), import(new URL('src/sectors.js', gameUrl)),
    import(new URL('src/view.js', gameUrl)), import(new URL('tests/test-pilot.mjs', gameUrl)),
  ]);
  const canvas = document.createElement('canvas');
  Object.assign(canvas.style, { position: 'fixed', inset: '0', width: '100vw', height: '100vh', zIndex: '999' });
  document.body.append(canvas);
  const run = physics.createRun(1378);
  const route = run.course.sectorRoute;
  const view = graphics.createView(canvas);
  view.configure({ quality: 'low', reducedMotion: false, highContrast: false });
  const layouts = new Set();
  let jumps = 0;
  window.advanceJetpackStream = async end => {
    const sectors = new Set();
    let lastFrame = performance.now();
    const intervals = [];
    while (run.x < end) {
      const frame = await new Promise(resolve => requestAnimationFrame(resolve));
      intervals.push(frame - lastFrame);
      lastFrame = frame;
      const nextFrameX = Math.min(end, run.x + world.ROOM_SIZE / 2);
      while (run.x < nextFrameX) {
        const grounded = run.grounded;
        if (run.distance < 1590) physics.stepRun(run, run.distance < 1030 || (run.distance >= 1135 && run.distance < 1233)
          || (run.distance >= 1544 && run.distance < 1559));
        else pilot.stepClearance(run);
        if (run.vehicle?.profile.id === 'robo-rex' && grounded && !run.grounded) jumps++;
        if (run.crash) throw new Error('Stream test crashed at ' + run.distance + ' m');
      }
      const cell = world.roomCell(run.x);
      const sector = route.sectorForCell(cell);
      layouts.add(sector.id + '/' + route.roomLayoutAt(cell));
      sectors.add(sector.id);
      view.draw({ run, alpha: 1, time: run.time, dt: 0, menu: false, active: true, thrust: run.thrust, crashTime: 0 });
    }
    const { geometries, textures } = view.stats();
    intervals.sort((a, b) => a - b);
    return { distance: run.distance, vehicle: run.vehicle?.profile.id, layouts: layouts.size, order: [...sectors].join(' '), geometries, textures,
      jumps,
      p95FrameMs: Math.round(intervals[Math.floor(intervals.length * 0.95)]) };
  };
  window.stopJetpackStream = () => { view.dispose(); canvas.remove(); };
  return { firstLapEnd: world.FIRST_LAP_END, lapLength: 100 * world.ROOM_SIZE };
}

async function checkProgression() {
  await send('Page.navigate', { url: gameUrl });
  await gameState('title');
  await click('profile');
  await gameState('profile');
  assert.match(await evaluate('document.getElementById("profile-rank").textContent'), /Recruit · Level 1/);
  await click('profile-missions-tab');
  assert.equal(await evaluate('document.getElementById("mission-list").children.length'), 3);
  await click('profile-trophies-tab');
  assert.equal(await evaluate('document.getElementById("trophy-list").children.length'), 65);
  await key('keyDown', 'Escape');
  await key('keyUp', 'Escape');
  await gameState('title');
  assert.equal(await evaluate('document.activeElement.id'), 'profile');

  await evaluate(`localStorage.setItem('mrwatford.jetpack-breakout', JSON.stringify({
    version: 1, best: 62, coins: 38, runs: 2, settings: { quality: 'low' },
    progression: { xp: 1000, missions: [{ completed: 1, position: 1, progress: 350 }] },
  }))`);
  await click('play');
  await gameState('results');
  const saved = await getSave();
  assert.equal(saved.runs, 3);
  assert.ok(saved.progression.xp >= 1010);
  assert.equal(saved.coins, 74 + await metric('result-coins'));
  assert.equal(await metric('result-total-coins'), saved.coins - 38);
  assert.match(await evaluate('document.getElementById("result-promotion").textContent'), /Promoted to Cadet · \+30 coins/);
  assert.match(await evaluate('document.getElementById("result-awards-label").textContent'), /1 mission · 3 trophies/);
  await screenshot('promotion');
  assert.match(await evaluate('document.getElementById("result-unlocks").textContent'), /jetpacks available to buy/);
  await click('result-shop');
  await gameState('workshop');
  assert.equal(await evaluate('document.getElementById("workshop-pack").value'), 'falcon-drive');
  await click('workshop-back');
  await gameState('results');
  assert.equal(await evaluate('document.activeElement.id'), 'result-shop');
  assert.match(await evaluate('document.getElementById("result-outfits").textContent'), /outfits available to buy/);
  await click('result-open-locker');
  await gameState('locker');
  assert.equal(await evaluate('document.getElementById("locker-outfit").value'), 'black-ops-pilot');
  await click('locker-back');
  await gameState('results');
  assert.equal(await evaluate('document.activeElement.id'), 'result-open-locker');
  await click('result-open-gadgets');
  await gameState('gadgets');
  assert.equal(await evaluate('document.getElementById("gadgets-picker").value'), 'missile-scrambler');
  await click('gadgets-back');
  await gameState('results');
  await click('result-profile');
  await gameState('profile');
  assert.match(await evaluate('document.getElementById("profile-rank").textContent'), /Cadet · Level 6/);
  await click('profile-back');
  await gameState('results');
  assert.equal(await evaluate('document.activeElement.id'), 'result-profile');
  assert.deepEqual(await getSave(), saved);

  await send('Page.reload');
  await gameState('title');
  await click('profile');
  await gameState('profile');
  assert.equal(await metric('profile-distance'), saved.progression.distance);
  assert.equal(await metric('profile-coins'), saved.coins);
  await screenshot('pilot-profile');
  await click('profile-missions-tab');
  assert.match(await evaluate('document.getElementById("mission-status").textContent'), /2 completed/);
  assert.equal(await evaluate('document.querySelector("#mission-list strong").textContent'), 'Jetpack only');
  await screenshot('mission-control');
  await click('profile-trophies-tab');
  await setField('trophy-filter', 'Rank');
  await evaluate('document.getElementById("trophy-filter").dispatchEvent(new Event("change"))');
  assert.equal(await evaluate('document.getElementById("trophy-status").textContent'), '1 of 3 earned · 33%');
  assert.equal(await evaluate('document.querySelector("#trophy-list [data-earned] strong").textContent'), 'Cadet Wings');
  assert.ok(await evaluate('Boolean(document.querySelector("#trophy-list time[datetime]"))'));
  await viewport(390, 844, true);
  await waitMs(250);
  assert.ok(await evaluate('document.documentElement.scrollWidth <= innerWidth'));
  assert.ok(await evaluate('document.getElementById("profile-back").getBoundingClientRect().bottom < innerHeight'));
  await screenshot('trophy-room-mobile');
  await click('profile-back');
  await gameState('title');
  assert.deepEqual(await getSave(), saved);
  assert.deepEqual(errors, []);
  console.log('Chrome progression smoke passed: Classic XP, rank promotion and coin award, return focus, saved profile, missions and mobile Trophy Room.');
}

async function checkWorkshop() {
  await send('Page.navigate', { url: gameUrl });
  await gameState('title');
  await click('workshop');
  await gameState('workshop');
  assert.equal(await evaluate('document.getElementById("workshop-pack").options.length'), 40);
  assert.equal(await evaluate('document.getElementById("workshop-pack").value'), 'classic-rocket');
  await select('workshop-pack', 'diamond-engine');
  assert.match(await evaluate('document.getElementById("workshop-state").textContent'), /Unlocks at level 50/);
  assert.ok(await evaluate('document.getElementById("workshop-action").disabled'));
  await select('workshop-pack', 'twin-thruster');
  assert.match(await evaluate('document.getElementById("workshop-state").textContent'), /75 more coins needed/);
  await select('workshop-category', 'Seasonal');
  await click('workshop-owned');
  assert.ok(await evaluate('!document.getElementById("workshop-empty").hidden'));
  await painted();
  await click('workshop-back');
  await gameState('title');

  await evaluate(`localStorage.setItem('mrwatford.jetpack-breakout', JSON.stringify({
    version: 1, best: 318, coins: 220, runs: 2, settings: { quality: 'low', reducedMotion: true },
  }))`);
  await send('Page.reload');
  await gameState('title');
  await click('workshop');
  await gameState('workshop');
  const ids = await evaluate('Array.from(document.getElementById("workshop-pack").options, option => option.value)');
  for (const id of ids) {
    await select('workshop-pack', id);
    await click('workshop-test');
    await painted();
    await gameState('workshop');
  }
  await select('workshop-pack', 'golden-phoenix');
  await painted();
  await screenshot('workshop-desktop');
  const clip = await previewClip('workshop-drag');
  const before = (await send('Page.captureScreenshot', { format: 'png', clip })).data;
  await click('workshop-right');
  await painted();
  const after = (await send('Page.captureScreenshot', { format: 'png', clip })).data;
  assert.notEqual(after, before);

  await select('workshop-pack', 'twin-thruster');
  await evaluate(`const buy = document.getElementById('workshop-action'); buy.click(); buy.click()`);
  await until('document.getElementById("workshop-action").textContent === "Equip jetpack"', 'purchased Twin Thruster');
  assert.equal((await getSave()).coins, 145);
  assert.equal((await getSave()).progression.coins, 220);
  await click('workshop-action');
  await until('document.getElementById("workshop-state").textContent === "Equipped"', 'equipped Twin Thruster');
  const purchased = await getSave();
  assert.deepEqual(purchased.jetpacks, { owned: ['classic-rocket', 'twin-thruster'], equipped: 'twin-thruster' });
  await viewport(390, 844, true);
  await click('workshop-owned');
  await click('workshop-test');
  await painted();
  assert.equal(await evaluate('document.getElementById("workshop-pack").options.length'), 2);
  assert.ok(await evaluate('document.documentElement.scrollWidth <= innerWidth'));
  assert.ok(await evaluate('document.getElementById("workshop-back").getBoundingClientRect().bottom < innerHeight'));
  await screenshot('workshop-mobile');
  await key('keyDown', 'Escape');
  await key('keyUp', 'Escape');
  await gameState('title');
  assert.equal(await evaluate('document.activeElement.id'), 'workshop');
  assert.equal(await evaluate('document.getElementById("workshop-test").getAttribute("aria-pressed")'), 'false');
  await viewport(1280, 800);
  await send('Page.reload');
  await gameState('title');
  assert.deepEqual(await getSave(), purchased);
  assert.equal(await evaluate('document.getElementById("equipped-jetpack").textContent'), 'Twin Thruster');
  await click('play');
  await gameState('results');
  assert.match(await evaluate('document.getElementById("result-loadout").textContent'), /Twin Thruster/);
  assert.equal((await getSave()).runs, 3);
  const otherTab = await send('Target.createTarget', { url: 'about:blank', background: true });
  const other = await send('Target.attachToTarget', { targetId: otherTab.targetId, flatten: true });
  await send('Page.enable', {}, other.sessionId);
  await send('Page.navigate', { url: gameUrl }, other.sessionId);
  let ready = false;
  for (let attempt = 0; attempt < 40 && !ready; attempt++) {
    const response = await send('Runtime.evaluate', {
      expression: 'document.querySelector("#game")?.dataset.state === "title"', returnByValue: true,
    }, other.sessionId);
    ready = response.result.value;
    if (!ready) await waitMs(150);
  }
  assert.ok(ready, 'second Workshop tab loaded');
  const balanceBefore = (await getSave()).coins;
  const purchase = `import('./src/save.js').then(({ openSave }) => {
    const store = openSave(localStorage, navigator.locks);
    return store.transact(() => store.buyJetpack('military-prototype'));
  })`;
  const [mainPurchase, otherPurchase] = await Promise.all([
    evaluate(purchase), send('Runtime.evaluate', { expression: purchase, returnByValue: true, awaitPromise: true }, other.sessionId),
  ]);
  assert.deepEqual([mainPurchase, otherPurchase.result.value].sort(), ['owned', 'purchased']);
  assert.equal((await getSave()).coins, balanceBefore - 135);
  await send('Target.closeTarget', otherTab);
  assert.deepEqual(errors, []);
  console.log('Chrome Workshop smoke passed: all 40 previews, rank locks, coin validation, shared purchase lock, equipped Classic run and mobile layout.');
}

async function checkLocker() {
  await send('Page.navigate', { url: gameUrl });
  await gameState('title');
  await evaluate(`localStorage.setItem('mrwatford.jetpack-breakout', JSON.stringify({
    version: 1, coins: 250, best: 318, runs: 2, settings: { quality: 'low', reducedMotion: true },
    jetpacks: { owned: ['classic-rocket', 'twin-thruster'], equipped: 'twin-thruster' },
  }))`);
  await send('Page.reload');
  await gameState('title');
  await click('locker');
  await gameState('locker');
  assert.equal(await evaluate('document.getElementById("locker-outfit").value'), 'classic-daredevil');
  const ids = await evaluate('Array.from(document.getElementById("locker-outfit").options, option => option.value)');
  assert.equal(ids.length, 30);
  const clip = await previewClip('locker-drag');
  const before = (await send('Page.captureScreenshot', { format: 'png', clip })).data;
  for (const id of ids) {
    await select('locker-outfit', id);
    await painted();
    await click('locker-test');
    await painted();
    await gameState('locker');
  }
  await select('locker-outfit', 'astronaut');
  assert.match(await evaluate('document.getElementById("locker-state").textContent'), /Unlocks at level 11/);
  assert.ok(await evaluate('document.getElementById("locker-action").disabled'));
  await painted();
  await screenshot('locker-desktop');
  const standing = (await send('Page.captureScreenshot', { format: 'png', clip })).data;
  assert.notEqual(standing, before);
  await click('locker-right');
  await painted();
  const rotated = (await send('Page.captureScreenshot', { format: 'png', clip })).data;
  assert.notEqual(rotated, standing);
  await click('locker-test');
  await painted();
  assert.notEqual((await send('Page.captureScreenshot', { format: 'png', clip })).data, rotated);

  await select('locker-category', 'Seasonal');
  await click('locker-owned');
  assert.ok(await evaluate('!document.getElementById("locker-empty").hidden'));
  await painted();
  await click('locker-owned');
  await select('locker-category', 'all');
  await select('locker-outfit', 'mechanic');
  await evaluate(`document.getElementById('locker-action').click(); document.getElementById('locker-action').click()`);
  await until('document.getElementById("locker-action").textContent === "Equip outfit"', 'purchased Mechanic');
  assert.equal((await getSave()).coins, 185);
  await click('locker-action');
  await until('document.getElementById("locker-state").textContent === "Equipped"', 'equipped Mechanic outfit');
  const purchased = await getSave();
  assert.deepEqual(purchased.outfits, { owned: ['classic-daredevil', 'mechanic'], equipped: 'mechanic' });
  assert.equal(purchased.jetpacks.equipped, 'twin-thruster');
  assert.equal(purchased.progression.coins, 250);
  await viewport(390, 844, true);
  await click('locker-owned');
  await click('locker-test');
  await painted();
  assert.equal(await evaluate('document.getElementById("locker-outfit").options.length'), 2);
  assert.equal(await evaluate('document.documentElement.scrollWidth'), 390);
  await screenshot('locker-mobile');
  await key('keyDown', 'Escape');
  await key('keyUp', 'Escape');
  await gameState('title');
  assert.equal(await evaluate('document.activeElement.id'), 'locker');
  assert.equal(await evaluate('document.getElementById("locker-test").getAttribute("aria-pressed")'), 'false');
  await viewport(320, 700, true);
  await painted();
  assert.ok(await evaluate(`(() => {
    const stage = document.getElementById('stage').getBoundingClientRect();
    const contents = document.querySelector('#title .title-content').getBoundingClientRect();
    return contents.top >= stage.top && contents.bottom <= stage.bottom && document.documentElement.scrollWidth === 320;
  })()`));

  await click('workshop');
  await gameState('workshop');
  assert.equal(await metric('workshop-coins'), 185);
  assert.equal(await evaluate('document.getElementById("workshop-pack").value'), 'twin-thruster');
  await click('workshop-back');
  await gameState('title');
  await viewport(1280, 800);
  await send('Page.reload');
  await gameState('title');
  assert.deepEqual(await getSave(), purchased);
  assert.equal(await evaluate('document.getElementById("equipped-outfit").textContent'), 'Mechanic');
  await click('play');
  await gameState('results');
  assert.match(await evaluate('document.getElementById("result-loadout").textContent'), /Mechanic, Twin Thruster/);
  assert.equal((await getSave()).runs, 3);
  assert.deepEqual(errors, []);
  console.log('Chrome Locker smoke passed: all 30 outfits, standing and flight previews, rotation, shared coins, purchase and Classic loadout persistence.');
}

async function checkGadgets() {
  await send('Page.navigate', { url: gameUrl });
  await gameState('title');
  await evaluate(`localStorage.setItem('mrwatford.jetpack-breakout', JSON.stringify({
    version: 1, coins: 300, settings: { quality: 'low', reducedMotion: true },
  }))`);
  await send('Page.reload');
  await gameState('title');
  await click('gadgets');
  await gameState('gadgets');
  const ids = await evaluate('Array.from(document.getElementById("gadgets-picker").options, option => option.value)');
  assert.equal(ids.length, 15);
  const icons = new Set();
  for (const id of ids) {
    await select('gadgets-picker', id);
    icons.add(await evaluate('document.getElementById("gadgets-icon").toDataURL()'));
  }
  assert.equal(icons.size, 15);
  assert.match(await evaluate('document.getElementById("gadgets-availability").textContent'), /level 26/);
  assert.ok(await evaluate('document.getElementById("gadgets-buy").disabled'));
  await select('gadgets-picker', 'coin-magnet');
  assert.match(await evaluate('document.getElementById("gadgets-compatibility").textContent'), /Precision Collector/);
  await select('gadget-slot-1', 'coin-magnet');
  await until('document.getElementById("gadget-slot-1").value === "coin-magnet"', 'equipped Coin Magnet');
  assert.ok(await evaluate('document.querySelector("#gadget-slot-2 option[value=coin-magnet]").disabled'));
  await select('gadgets-picker', 'emergency-shield');
  await evaluate(`document.getElementById('gadgets-buy').click(); document.getElementById('gadgets-buy').click()`);
  await until('document.getElementById("gadgets-buy").hidden', 'purchased Emergency Shield');
  await select('gadget-slot-2', 'emergency-shield');
  await until('document.getElementById("gadget-slot-2").value === "emergency-shield"', 'equipped Emergency Shield');
  const saved = await getSave();
  assert.equal(saved.coins, 215);
  assert.deepEqual(saved.gadgets.equipped, ['coin-magnet', 'emergency-shield']);
  await screenshot('gadgets-desktop');

  await viewport(390, 844, true);
  await painted();
  assert.equal(await evaluate('document.documentElement.scrollWidth'), 390);
  assert.ok(await evaluate(`document.getElementById('gadget-slot-2').getBoundingClientRect().bottom
    <= document.querySelector('.gadget-dialog').getBoundingClientRect().bottom`));
  await screenshot('gadgets-mobile');
  await key('keyDown', 'Escape');
  await key('keyUp', 'Escape');
  await gameState('title');
  assert.equal(await evaluate('document.activeElement.id'), 'gadgets');
  await viewport(1280, 800);
  await send('Page.reload');
  await gameState('title');
  assert.deepEqual(await getSave(), saved);
  await evaluate('crypto.getRandomValues = values => { values[0] = 81; return values; }');
  await click('play');
  await gameState('playing');
  assert.match(await evaluate('document.getElementById("gadget-status").textContent'), /Shield ready/);
  await until('document.getElementById("notice").textContent === "Emergency Shield activated"', 'automatic shield activation');
  await screenshot('gadgets-shield');
  await gameState('results');
  assert.ok(await metric('result-distance') >= 140);
  assert.match(await evaluate('document.getElementById("result-loadout").textContent'), /Coin Magnet, Emergency Shield/);
  assert.equal((await getSave()).runs, 1);
  assert.deepEqual(errors, []);
  console.log('Chrome Gadget Lab smoke passed: 15 icons, locks, two-slot validation, saved purchases, phone layout and automatic shield activation.');
}

async function checkDiscoveries() {
  await send('Page.navigate', { url: gameUrl });
  await gameState('title');
  await click('classified');
  await gameState('files');
  assert.match(await evaluate('document.getElementById("files-completion").textContent'), /0 of 8 discovered/);
  assert.match(await evaluate('document.getElementById("files-name").textContent'), /Unidentified signal/);
  assert.equal(await evaluate('document.getElementById("files-excerpt").hidden'), true);
  await click('files-back');
  await click('settings');
  await setField('quality', 'low');
  await setField('motion', true);
  await click('settings-back');
  await evaluate('crypto.getRandomValues = values => { values[0] = 118; return values; }');
  await click('play');
  await key('keyDown', 'Space');
  await reachDistance(260, 'approach to Robotics');
  await reachDistance(510, 'interior of Robotics');
  await reachDistance(750, 'approach to Biological Research');
  await reachDistance(948, 'descent into the Golden Vault', 18);
  await key('keyUp', 'Space');
  await until('document.getElementById("notice").textContent === "The Golden Vault"', 'live classified encounter');
  await screenshot('golden-vault');
  await until('document.getElementById("notice").textContent === "Research file recovered"', 'live research file');
  await reachDistance(1260, 'continuing past the Vault');
  await gameState('results');
  const saved = await getSave();
  assert.equal(saved.discoveries['golden-vault'].encounters, 1);
  assert.ok(saved.discoveries['golden-vault'].first && saved.discoveries['golden-vault'].file);
  assert.match(await evaluate('document.getElementById("result-discovery-summary").textContent'), /The Golden Vault · file recovered/);
  assert.match(await evaluate('document.getElementById("result-awards-list").textContent'), /Golden Discovery/);
  assert.equal(await metric('result-total-coins'), saved.coins);
  await click('result-open-files');
  await gameState('files');
  assert.match(await evaluate('document.getElementById("files-completion").textContent'), /1 of 8 discovered/);
  assert.match(await evaluate('document.getElementById("files-research").textContent'), /Reserve ledger/);
  await viewport(390, 844, true);
  await painted();
  assert.equal(await evaluate('document.documentElement.scrollWidth'), 390);
  assert.ok(await evaluate(`(() => {
    const excerpt = document.getElementById('files-excerpt');
    return !excerpt.hidden && excerpt.textContent.includes('flight crews') &&
      excerpt.getBoundingClientRect().bottom <= excerpt.closest('.dialog').getBoundingClientRect().bottom;
  })()`));
  await screenshot('classified-files');
  await key('keyDown', 'Escape');
  await key('keyUp', 'Escape');
  await gameState('results');
  assert.equal(await evaluate('document.activeElement.id'), 'result-open-files');
  await send('Page.reload');
  await gameState('title');
  assert.deepEqual(await getSave(), saved);

  // Stream all eight room assets through the same production renderer without changing the test save.
  const models = await evaluate(`(async () => {
    const [world, physics, graphics] = await Promise.all([import('./src/discoveries.js'), import('./src/run.js'), import('./src/view.js')]);
    const canvas = document.createElement('canvas');
    Object.assign(canvas.style, { position: 'fixed', width: '300px', height: '240px' });
    document.body.append(canvas);
    const view = graphics.createView(canvas);
    const rendered = [];
    try {
      view.configure({ quality: 'low', reducedMotion: false });
      const run = physics.createRun(118);
      run.x = run.previousX = 37;
      for (const discovery of world.DISCOVERIES) {
        run.gates[0].encounter = { discovery, center: 45, start: 35 };
        view.draw({ run, alpha: 1, time: 1, dt: 0, menu: false, active: true, thrust: false, crashTime: 0 });
        rendered.push(discovery.id);
      }
    } finally {
      view.dispose();
      canvas.remove();
    }
    return rendered;
  })()`);
  assert.equal(new Set(models).size, 8);
  assert.deepEqual(errors, []);
  console.log('Chrome discoveries smoke passed: live Vault, research file, saved rewards, mobile Classified Files, and all eight room assets.');
}

async function checkEmergencyEscape() {
  await send('Page.navigate', { url: gameUrl });
  await gameState('title');
  await click('settings');
  await setField('quality', 'low');
  await setField('motion', true);
  await click('settings-back');
  const crash = async action => {
    await evaluate('crypto.getRandomValues = values => { values[0] = 8; return values; }');
    await click(action);
    await gameState('escape-ready');
    return getSave();
  };
  const timeAtMost = seconds => until(`parseFloat(document.getElementById('escape-time').textContent) <= ${seconds}`,
    `${seconds} seconds remaining in Emergency Escape`, 25);

  const skipped = await crash('play');
  assert.equal(skipped.runs, 1);
  await screenshot('escape-offer');
  await click('escape-skip');
  await gameState('results');
  assert.equal(await metric('result-mode-coins'), 0);
  assert.deepEqual(await getSave(), skipped);

  const base = await crash('again');
  const distance = await metric('distance');
  await viewport(390, 844, true);
  await send('Emulation.setTouchEmulationEnabled', { enabled: true, maxTouchPoints: 1 });
  await key('keyDown', 'Space');
  await key('keyUp', 'Space');
  await gameState('escaping');
  await click('escape-pause');
  await gameState('escape-paused');
  const timer = await evaluate('document.getElementById("escape-time").textContent');
  await waitMs(350);
  assert.equal(await evaluate('document.getElementById("escape-time").textContent'), timer);
  const point = await evaluate(`(() => {
    const stage = document.getElementById('world').getBoundingClientRect();
    return { x: Math.round(stage.x + stage.width / 2), y: Math.round(stage.y + stage.height * 0.62) };
  })()`);
  await click('escape-resume');
  await timeAtMost(11.2);
  await send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [point] });
  await timeAtMost(10.6);
  await send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
  await until('document.getElementById("escape-coins").textContent === "2"', 'first ring payout');
  assert.equal(await evaluate('document.documentElement.scrollWidth'), 390);
  await screenshot('escape-mobile');
  await timeAtMost(5);
  await gameState('results');
  const earned = await getSave();
  assert.equal(earned.escape.rounds, 1);
  assert.ok(earned.escape.coins > 0);
  assert.equal(await metric('result-mode-coins'), earned.escape.coins);
  assert.equal(await metric('result-distance'), distance);
  assert.equal(await metric('distance'), distance);
  assert.equal(earned.best, base.best);
  assert.equal(earned.runs, base.runs);
  assert.equal(earned.coins, base.coins + earned.escape.coins);
  assert.match(await evaluate('document.getElementById("result-escape-rating").textContent'), /Cadet · [1-3]\/9 rings/);
  await screenshot('escape-results');

  await send('Emulation.setTouchEmulationEnabled', { enabled: false });
  await viewport(1280, 800);
  await send('Page.reload');
  await gameState('title');
  assert.deepEqual(await getSave(), earned);
  const interrupted = await crash('play');
  await click('escape-start');
  await gameState('escaping');
  await timeAtMost(11.2);
  await key('keyDown', 'Space');
  await timeAtMost(10.6);
  await key('keyUp', 'Space');
  await until('document.getElementById("escape-coins").textContent === "2"', 'uncommitted ring reward');
  await send('Page.reload');
  await gameState('title');
  assert.deepEqual(await getSave(), interrupted);
  assert.deepEqual(errors, []);
  console.log('Chrome Emergency Escape smoke passed: skip, touch, pause and resume, frozen Classic distance, earned payout, and refresh during an escape.');
}

async function checkDailyBreakout() {
  const date = '2026-12-16';
  await send('Page.addScriptToEvaluateOnNewDocument', {
    source: `window.dailyClock = Date.parse('${date}T23:58:50Z'); Date.now = () => window.dailyClock;`,
  });
  await send('Page.navigate', { url: gameUrl });
  await gameState('title');
  await evaluate(`localStorage.setItem('mrwatford.jetpack-breakout', JSON.stringify({
    version: 1, best: 900, coins: 200, runs: 5, settings: { quality: 'low' },
    jetpacks: { owned: ['classic-rocket', 'twin-thruster'], equipped: 'twin-thruster' },
    outfits: { owned: ['classic-daredevil', 'mechanic'], equipped: 'mechanic' },
    gadgets: { owned: ['coin-magnet', 'emergency-shield'], equipped: ['coin-magnet', 'emergency-shield'] },
  }))`);
  await send('Page.reload');
  await gameState('title');
  const classic = await getSave();
  await viewport(320, 700, true);
  await painted();
  const titleFits = await evaluate(`(() => {
    const contents = document.querySelector('#title .title-content').getBoundingClientRect();
    const stage = document.getElementById('stage').getBoundingClientRect();
    return contents.top >= stage.top && contents.bottom <= stage.bottom && document.documentElement.scrollWidth === 320;
  })()`);
  assert.equal(titleFits, true, 'all main menu controls fit within the stage at 320 px');
  await viewport(1280, 800);
  await click('daily');
  await gameState('daily');
  const objective = await evaluate('document.getElementById("daily-objective").textContent');
  assert.equal(objective, 'Travel 350 m in a single run.');
  assert.equal(await evaluate('document.getElementById("daily-reset").textContent'), '00:01:10');
  await screenshot('daily-board');
  await click('daily-play');
  await gameState('playing');
  assert.equal(await evaluate('document.getElementById("game").dataset.mode'), 'daily');
  assert.equal(await evaluate('document.getElementById("hud-best-label").textContent'), 'Daily best');
  assert.equal(await metric('best'), 0);
  const result = () => until('document.getElementById("game").dataset.state === "results"', 'Daily results');
  await result();
  const missed = await getSave();
  assert.equal(missed.daily.days[date].attempts, 1);
  assert.equal(missed.daily.days[date].cleared, false);
  assert.equal(missed.coins, classic.coins);
  assert.equal(await metric('result-mode-coins'), 0);
  assert.equal(await evaluate('document.getElementById("result-loadout").textContent'), 'Gear used · Classic Daredevil, Classic Rocket');

  await click('again');
  await gameState('playing');
  await key('keyDown', 'Space');
  await reachDistance(220, 'Daily flight beyond Robotics entrance');
  await screenshot('daily-flight');
  await result();
  await key('keyUp', 'Space');
  const first = await getSave();
  assert.equal(await metric('result-distance'), 350);
  assert.match(await evaluate('document.getElementById("result-daily-objective").textContent'), /350 \/ 350 m · First clear/);
  assert.equal(first.daily.days[date].attempts, 2);
  assert.equal(first.daily.days[date].cleared, true);
  assert.equal(first.daily.days[date].best, 350);
  assert.equal(await metric('result-mode-coins'), 40);
  assert.equal(first.coins, classic.coins + await metric('result-total-coins'));
  assert.deepEqual([first.runs, first.best, first.progression.distance], [classic.runs, classic.best, classic.best]);
  await screenshot('daily-results');

  await send('Page.reload');
  await gameState('title');
  assert.deepEqual(await getSave(), first);
  await click('daily');
  await gameState('daily');
  assert.equal(await evaluate('document.getElementById("daily-objective").textContent'), objective);
  assert.match(await evaluate('document.getElementById("daily-history").textContent'), /350 m · 2 attemptsCleared/);
  await viewport(390, 844, true);
  await evaluate('document.querySelector(".daily-history").open = true');
  await painted();
  assert.equal(await evaluate('document.documentElement.scrollWidth'), 390);
  await screenshot('daily-mobile');
  await viewport(1280, 800);

  await click('daily-play');
  await gameState('playing');
  await key('keyDown', 'Space');
  await reachDistance(185, 'Daily repeat before UTC date change');
  await evaluate('window.dailyClock += 72000');
  await result();
  await key('keyUp', 'Space');
  const repeat = await getSave();
  assert.equal(repeat.daily.days[date].attempts, 3);
  assert.equal(repeat.daily.days['2026-12-17'], undefined);
  assert.equal(repeat.coins, first.coins);
  assert.equal(repeat.progression.xp, first.progression.xp);
  assert.equal(await metric('result-total-coins'), 0);
  await click('result-daily');
  await gameState('daily');
  assert.equal(await evaluate('document.getElementById("daily-objective").textContent'), 'Collect 12 coins in a single run.');
  assert.match(await evaluate('document.getElementById("daily-history").textContent'), /350 m · 3 attemptsCleared/);
  assert.equal(await evaluate('document.getElementById("daily-reset").textContent'), '23:59:58');
  await evaluate('window.dailyClock += 86399000');
  await until('document.getElementById("daily-date").textContent === "Dec 18, 2026"', 'open Daily board updating at midnight');
  await click('daily-back');
  await result();
  assert.equal(await evaluate('document.activeElement.id'), 'result-daily');
  assert.deepEqual(errors, []);
  console.log('Chrome Daily Breakout smoke passed: seeded objective, fixed loadout, separate records, first clear, replay after reload, and UTC rollover.');
}

async function checkEquipmentProgression() {
  await send('Page.navigate', { url: gameUrl });
  await gameState('title');
  await evaluate(`import('./src/progression.js').then(({ MISSIONS }) => {
    localStorage.setItem('mrwatford.jetpack-breakout', JSON.stringify({
      version: 1, coins: 300, settings: { quality: 'low', reducedMotion: true },
      outfits: { owned: ['mechanic'], equipped: 'mechanic' },
      gadgets: { owned: ['emergency-shield'], equipped: ['coin-magnet', 'emergency-shield'] },
      progression: { missions: [{}, { position: MISSIONS[1].findIndex(mission => mission.id === 'jetpacksOwned-2') },
        { position: MISSIONS[2].findIndex(mission => mission.id === 'shieldBlocks-1') }] },
    }));
  })`);
  await send('Page.reload');
  await gameState('title');
  await click('profile');
  await click('profile-missions-tab');
  assert.match(await evaluate('document.getElementById("mission-list").textContent'), /1 \/ 2 jetpacks/);
  await click('profile-back');
  await click('workshop');
  await select('workshop-pack', 'twin-thruster');
  await click('workshop-action');
  await until('document.getElementById("workshop-action").textContent === "Equip jetpack"', 'purchased alternate jetpack');
  await click('workshop-action');
  await until('document.getElementById("workshop-state").textContent === "Equipped"', 'equipped alternate jetpack');
  await click('workshop-back');
  await click('profile');
  await click('profile-missions-tab');
  assert.match(await evaluate('document.getElementById("mission-list").textContent'), /2 \/ 2 jetpacks/);
  assert.match(await evaluate('document.getElementById("mission-list").textContent'), /Ready to claim after a Classic run/);
  await painted();
  await screenshot('equipment-missions');
  await click('profile-back');

  await evaluate('crypto.getRandomValues = values => { values[0] = 81; return values; }');
  await click('play');
  await gameState('playing');
  await until('document.getElementById("notice").textContent === "Emergency Shield activated"', 'equipment mission shield block');
  await gameState('results');
  const awards = await evaluate('document.getElementById("result-awards-list").textContent');
  for (const name of ['Workshop collection', 'Shield test', 'First Upgrade', 'Fully Equipped']) assert.ok(awards.includes(name), name);
  const saved = await getSave();
  assert.deepEqual(saved.progression.ownershipMissions, ['jetpacksOwned-2']);
  assert.equal(saved.progression.loadoutRuns, 1);
  await click('result-profile');
  await click('profile-trophies-tab');
  await select('trophy-filter', 'Equipment');
  assert.equal(await evaluate('document.getElementById("trophy-status").textContent'), '2 of 7 earned · 28%');
  await viewport(390, 844, true);
  await painted();
  assert.equal(await evaluate('document.documentElement.scrollWidth'), 390);
  await screenshot('equipment-trophies');
  await send('Page.reload');
  await gameState('title');
  assert.deepEqual(await getSave(), saved);
  assert.deepEqual(errors, []);
  console.log('Chrome equipment progression smoke passed: live purchase progress, shield trial, loadout trophies and reload.');
}

async function checkBackup() {
  await send('Page.navigate', { url: gameUrl });
  await gameState('title');
  const contents = { version: 1, generation: 4, best: 4321, coins: 571, runs: 18,
    settings: { quality: 'low', effects: 0.2, highContrast: true, reducedMotion: true },
    progression: { xp: 8200, coins: 1200, distance: 8000,
      earned: { 'first-flight': 1710000000000 }, missions: [{ completed: 2, position: 2, progress: 70 }] },
    jetpacks: { owned: ['twin-thruster'], equipped: 'twin-thruster' },
    outfits: { owned: ['mechanic'], equipped: 'mechanic' },
    gadgets: { owned: ['emergency-shield'], equipped: ['coin-magnet', 'emergency-shield'] },
  };
  await evaluate(`localStorage.setItem('mrwatford.jetpack-breakout', ${JSON.stringify(JSON.stringify(contents))})`);
  await send('Page.reload');
  await gameState('title');
  await click('settings');
  await gameState('settings');
  await click('manage-saves');
  await gameState('save-data');
  assert.match(await evaluate('document.getElementById("save-current").textContent'), /4,321 m/);

  const downloads = join(folder, 'backups');
  await mkdir(downloads);
  await send('Page.setDownloadBehavior', { behavior: 'allow', downloadPath: downloads });
  await click('save-download');
  let exported;
  for (let attempt = 0; attempt < 40 && !exported; attempt++) {
    try { exported = await readFile(join(downloads, 'jetpack-breakout-save.json'), 'utf8'); }
    catch (error) {
      if (error.code !== 'ENOENT') throw error;
      await waitMs(100);
    }
  }
  assert.ok(exported);
  const backup = JSON.parse(exported);
  assert.equal(backup.format, 'jetpack-breakout-save');
  assert.equal(backup.save.best, contents.best);
  assert.deepEqual(backup.save.gadgets.equipped, contents.gadgets.equipped);
  assert.equal(backup.save.generation, undefined);

  const chooseFile = (name, raw) => evaluate(`(() => {
    const input = document.getElementById('save-file');
    const transfer = new DataTransfer();
    transfer.items.add(new File([${JSON.stringify(raw)}], ${JSON.stringify(name)}, { type: 'application/json' }));
    input.files = transfer.files;
    input.dispatchEvent(new Event('change'));
  })()`);
  await chooseFile('future.json', '{"version":20,"best":0,"coins":0}');
  await until('document.getElementById("save-feedback").textContent.includes("cannot restore")', 'unsupported save message');
  assert.deepEqual(await getSave(), contents);
  await click('save-reset');
  assert.equal(await evaluate('document.activeElement.id'), 'save-cancel');
  await key('keyDown', 'Escape');
  await key('keyUp', 'Escape');
  assert.ok(await evaluate('document.getElementById("save-review").hidden'));
  assert.deepEqual(await getSave(), contents);

  const otherTab = await send('Target.createTarget', { url: 'about:blank', background: true });
  const other = await send('Target.attachToTarget', { targetId: otherTab.targetId, flatten: true });
  await send('Page.enable', {}, other.sessionId);
  await send('Page.navigate', { url: gameUrl }, other.sessionId);
  let ready = false;
  for (let attempt = 0; attempt < 40 && !ready; attempt++) {
    const response = await send('Runtime.evaluate', {
      expression: 'document.querySelector("#game")?.dataset.state === "title"', returnByValue: true,
    }, other.sessionId);
    ready = response.result.value;
    if (!ready) await waitMs(150);
  }
  assert.ok(ready, 'backup test tab loaded');
  const throughOtherTab = expression => send('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true }, other.sessionId);

  await click('save-reset');
  await throughOtherTab(`import('./src/save.js').then(({ openSave }) => {
    const store = openSave(localStorage, navigator.locks);
    return store.transact(() => store.updateSettings({ effects: 0.61 }));
  })`);
  await click('save-confirm');
  await until('document.getElementById("save-feedback").textContent.includes("confirm again")', 'updated review after another tab writes');
  assert.equal((await getSave()).best, contents.best);
  await click('save-confirm');
  await until('document.getElementById("save-feedback").textContent.includes("Progress reset")', 'confirmed reset');
  const reset = await getSave();
  assert.equal(reset.best, 0);
  assert.equal(reset.coins, 0);
  assert.equal(reset.settings.effects, 0.61);
  assert.deepEqual(reset.gadgets.equipped, [null, null]);
  await click('save-data-back');
  await gameState('settings');
  assert.equal(await evaluate('document.activeElement.id'), 'manage-saves');
  await click('settings-back');
  await gameState('title');

  await click('play');
  await gameState('playing');
  await click('pause');
  await click('pause-settings');
  await click('manage-saves');
  await gameState('save-data');
  await chooseFile('jetpack-breakout-save.json', exported);
  await until('!document.getElementById("save-incoming").hidden', 'downloaded save review');
  assert.match(await evaluate('document.getElementById("save-incoming").textContent'), /4,321 m/);
  assert.ok(await evaluate('!document.getElementById("save-review-paused").hidden'));
  assert.deepEqual(await getSave(), reset);
  await click('save-cancel');
  await click('save-data-back');
  await click('settings-back');
  await gameState('paused');
  assert.deepEqual(await getSave(), reset);
  await click('pause-settings');
  await click('manage-saves');
  await chooseFile('jetpack-breakout-save.json', exported);
  await until('!document.getElementById("save-incoming").hidden', 'restore review re-opened from pause');
  await screenshot('save-review');
  await viewport(390, 844, true);
  await painted();
  assert.equal(await evaluate('document.documentElement.scrollWidth'), 390);
  await screenshot('save-review-mobile');
  assert.ok(await evaluate(`document.getElementById('save-confirm').getBoundingClientRect().bottom
    <= document.querySelector('.save-dialog').getBoundingClientRect().bottom`));
  await click('save-confirm');
  await until('document.getElementById("save-feedback").textContent === "Backup restored."', 'confirmed restore');
  assert.deepEqual(await getSave(), { ...backup.save, generation: 6 });
  await click('save-data-back');
  await gameState('settings');
  assert.equal(await evaluate('document.getElementById("effects").value'), '20');
  await click('settings-back');
  await gameState('title');
  assert.equal(await evaluate('document.getElementById("equipped-outfit").textContent'), 'Mechanic');
  await send('Page.reload');
  await gameState('title');
  assert.deepEqual(await getSave(), { ...backup.save, generation: 6 });

  await click('play');
  await gameState('playing');
  await click('pause');
  await gameState('paused');
  const replacement = await throughOtherTab(`import('./src/save.js').then(({ openSave }) => {
    const store = openSave(localStorage, navigator.locks);
    return store.transact(() => store.resetProgress());
  })`);
  assert.equal(replacement.result.value, 'saved');
  await gameState('title');
  assert.ok(await evaluate('!document.getElementById("save-run-ended").hidden'));
  assert.equal((await getSave()).runs, 0);
  await send('Target.closeTarget', otherTab);
  assert.deepEqual(errors, []);
  console.log('Chrome save smoke passed: actual download, rejected version, cancel, stale review, reset, restore from pause, reload, and cross-tab run cancellation.');
}

async function checkClassic() {
  await send('Page.navigate', { url: new URL('../../../arcade/index.html', gameUrl).href });
  const cabinet = 'document.querySelector(' + JSON.stringify('.ac-play[href$="jetpack-breakout/index.html"]') + ')';
  await until('Boolean(' + cabinet + ')', 'Arcade cabinet');
  assert.ok(await evaluate('(() => {const image = ' + cabinet + '.closest("article").querySelector("img"); image.loading = "eager"; return image.decode().then(() => image.naturalWidth === 960);})()'));
  await evaluate(cabinet + '.click()');
  await gameState('title');
  assert.equal(await evaluate('new URL(document.querySelector(".arcade-link").href).pathname'), new URL('../../../arcade/index.html', gameUrl).pathname);
  await screenshot('title');

  await click('settings');
  await gameState('settings');
  await setField('diagnostics', true);
  for (const preset of ['medium', 'high', 'ultra', 'auto']) {
    await setField('quality', preset);
    assert.equal((await getSave()).settings.quality, preset);
    const telemetry = preset === 'auto' ? '/ · (low|medium) · /' : '/ · ' + preset + ' · /';
    await until(telemetry + '.test(document.getElementById("performance").textContent)', preset + ' telemetry');
  }
  await setField('quality', 'low');
  await setField('effects', '20');
  await setField('motion', true);
  await setField('flashing', true);
  await setField('contrast', true);
  await click('settings-back');
  await gameState('title');

  await click('play');
  await gameState('playing');
  await key('keyDown', 'Space');
  await until('parseInt(document.getElementById("distance").textContent) >= 22', 'keyboard thrust');
  await key('keyUp', 'Space');
  await key('keyDown', 'Escape');
  await key('keyUp', 'Escape');
  await gameState('paused');
  const pausedDistance = await metric('distance');
  await waitMs(350);
  assert.equal(await metric('distance'), pausedDistance);
  await click('pause-settings');
  await gameState('settings');
  await click('settings-back');
  await gameState('paused');
  await key('keyDown', 'Escape');
  await key('keyUp', 'Escape');
  await gameState('playing');
  await evaluate('window.dispatchEvent(new Event("blur"))');
  await gameState('paused');
  await click('resume');
  await gameState('playing');
  await until('parseInt(document.getElementById("distance").textContent) >= 54', 'approach to first gate');
  await screenshot('run');
  await gameState('results');
  assert.ok(await metric('result-distance') >= 66);
  const firstSave = await getSave();
  assert.equal(firstSave.runs, 1);
  assert.equal(firstSave.best, await metric('result-distance'));
  assert.equal(firstSave.settings.quality, 'low');
  assert.equal(firstSave.settings.effects, 0.2);
  assert.equal(firstSave.settings.reducedMotion, true);
  assert.equal(firstSave.settings.reducedFlashing, true);
  console.log('Desktop graphics telemetry:', await evaluate('document.getElementById("performance").textContent'));
  await screenshot('results');

  await key('keyDown', 'Space');
  await key('keyUp', 'Space');
  await gameState('playing');
  await key('keyDown', 'Space');
  await until('parseInt(document.getElementById("distance").textContent) >= 77', 'keyboard flight beyond the initial gate');
  await key('keyUp', 'Space');
  await click('pause');
  await gameState('paused');
  await click('pause-home');
  await gameState('title');
  await click('play');
  // A sustained pointer should clear the first low gate. No sustained input crashes there.
  await send('Input.dispatchMouseEvent', { type: 'mousePressed', button: 'left', buttons: 1, clickCount: 1, x: 360, y: 410 });
  await until('parseInt(document.getElementById("distance").textContent) >= 77', 'mouse flight beyond the initial gate');
  await send('Input.dispatchMouseEvent', { type: 'mouseReleased', button: 'left', buttons: 0, clickCount: 1, x: 360, y: 410 });
  await click('pause');
  await gameState('paused');
  await click('pause-home');
  await gameState('title');

  await click('settings');
  await gameState('settings');
  await setField('motion', false);
  await click('settings-back');
  await evaluate('crypto.getRandomValues = values => { values[0] = 1378; return values; }');
  await click('play');
  await key('keyDown', 'Space');
  await until('document.getElementById("sector-index").textContent === "02"', 'Robotics Division entrance');
  assert.equal(await evaluate('document.getElementById("sector-title").textContent'), 'Robotics Division');
  assert.ok(await metric('distance') >= 202);
  await screenshot('robotics');
  await until('parseInt(document.getElementById("distance").textContent) >= 242', 'clearance beyond the rotating barrier');
  await until('parseInt(document.getElementById("distance").textContent) >= 268', 'approach to the patrol drone');
  await screenshot('drone');
  await until('parseInt(document.getElementById("distance").textContent) >= 312', 'clearance beyond the patrol drone');
  console.log('Robotics graphics telemetry:', await evaluate('document.getElementById("performance").textContent'));
  await until('parseInt(document.getElementById("distance").textContent) >= 486', 'second Robotics assembly section');
  await until('document.getElementById("sector-index").textContent === "03"', 'Biological Research entrance');
  assert.equal(await evaluate('document.getElementById("sector-title").textContent'), 'Biological Research');
  assert.ok(await metric('distance') >= 652);
  await reachDistance(680, 'approach through the greenhouse');
  await screenshot('greenhouse');
  await reachDistance(836, 'second greenhouse vent');
  console.log('Biological Research graphics telemetry:', await evaluate('document.getElementById("performance").textContent'));
  await reachDistance(1030, 'descent to the cryogenic lane');
  await key('keyUp', 'Space');
  await until('document.getElementById("sector-index").textContent === "04"', 'Cryogenic Laboratory entrance');
  assert.equal(await evaluate('document.getElementById("sector-title").textContent'), 'Cryogenic Laboratory');
  await reachDistance(1120, 'pilot below the first cryogenic emitter');
  await screenshot('cryogenic-lab');
  await reachDistance(1135, 'clearance past the first cryogenic emitter');
  await key('keyDown', 'Space');
  await reachDistance(1233, 'descent before the next emitter');
  await key('keyUp', 'Space');
  await reachDistance(1444, 'interior of the Cryogenic Laboratory');
  console.log('Cryogenic Laboratory graphics telemetry:', await evaluate('document.getElementById("performance").textContent'));
  await reachDistance(1544, 'clearance below the third emitter');
  await key('keyDown', 'Space');
  await until('document.getElementById("sector-index").textContent === "05"', 'Reactor Core entrance');
  assert.equal(await evaluate('document.getElementById("sector-title").textContent'), 'Reactor Core');
  await reachDistance(1820, 'pilot approaching the electrical surge');
  await screenshot('reactor-core');
  await reachDistance(1961, 'clearance beyond the last reactor gate');
  console.log('Reactor Core graphics telemetry:', await evaluate('document.getElementById("performance").textContent'));
  await key('keyUp', 'Space');
  await until('document.getElementById("sector-index").textContent === "06"', 'Maximum Security entrance');
  assert.equal(await evaluate('document.getElementById("sector-title").textContent'), 'Maximum Security');
  await reachDistance(2049, 'approach to the first blast door');
  await screenshot('maximum-security');
  await reachDistance(2069, 'clearance through the lower opening');
  console.log('Maximum Security graphics telemetry:', await evaluate('document.getElementById("performance").textContent'));
  await key('keyDown', 'Space');
  await reachDistance(2320, 'clearance through the upper blast door opening');
  await until('document.getElementById("sector-index").textContent === "07"', 'Aerospace Hangar entrance');
  assert.equal(await evaluate('document.getElementById("sector-title").textContent'), 'Aerospace Hangar');
  await reachDistance(2512, 'approach to the live laser');
  await screenshot('aerospace-hangar');
  await reachDistance(2543, 'clearance above the live laser');
  console.log('Aerospace Hangar graphics telemetry:', await evaluate('document.getElementById("performance").textContent'));
  await reachDistance(2652, 'descent toward the lower hangar route');
  await key('keyUp', 'Space');
  await reachDistance(2744, 'approach to the sweeping laser');
  await screenshot('laser-warning');
  await until('document.getElementById("sector-index").textContent === "08"', 'Underground Transit Network entrance');
  assert.equal(await evaluate('document.getElementById("sector-title").textContent'), 'Underground Transit Network');
  await reachDistance(2982, 'approach below the extended freight press');
  await screenshot('underground-transit');
  await reachDistance(3002, 'clearance below the extended freight press');
  console.log('Underground Transit Network graphics telemetry:', await evaluate('document.getElementById("performance").textContent'));
  await reachDistance(3120, 'clearance below the last transit barrier');
  await key('keyDown', 'Space');
  await reachDistance(3202, 'warning before the rising freight press');
  await screenshot('freight-press-warning');
  await reachDistance(3243, 'clearance above the rising freight press');
  await until('document.getElementById("sector-index").textContent === "09"', 'Experimental Defense Division entrance');
  assert.equal(await evaluate('document.getElementById("sector-title").textContent'), 'Experimental Defense Division');
  await reachDistance(3390, 'warning for the lower interceptor lane');
  assert.ok(await evaluate('!document.getElementById("incoming-alert").hidden && document.getElementById("incoming-alert").dataset.lane === "lower"'));
  await reachDistance(3444, 'approach of the lower interceptor');
  await screenshot('defense-division');
  await reachDistance(3490, 'clearance above the lower interceptor');
  assert.ok(await evaluate('document.getElementById("incoming-alert").hidden'));
  console.log('Experimental Defense Division graphics telemetry:', await evaluate('document.getElementById("performance").textContent'));
  await reachDistance(3510, 'descent before the high barrier');
  await key('keyUp', 'Space');
  await reachDistance(3606, 'clearance below the high barrier');
  await reachDistance(3642, 'warning for the upper interceptor lane');
  assert.ok(await evaluate('!document.getElementById("incoming-alert").hidden && document.getElementById("incoming-alert").dataset.lane === "upper"'));
  await reachDistance(3690, 'approach of the upper interceptor');
  await screenshot('interceptor-upper');
  await until('document.getElementById("sector-index").textContent === "10"', 'Classified Technology entrance');
  assert.equal(await evaluate('document.getElementById("sector-title").textContent'), 'Classified Technology');
  await reachDistance(3806, 'low gravity preview');
  assert.ok(await evaluate('!document.getElementById("gravity-alert").hidden && document.getElementById("gravity-alert").textContent.includes("ahead")'));
  await reachDistance(3824, 'active low-gravity field');
  assert.ok(await evaluate('document.getElementById("gravity-alert").textContent.includes("slower fall")'));
  await key('keyDown', 'Space');
  await reachDistance(3840, 'short flight through low gravity');
  await key('keyUp', 'Space');
  await screenshot('classified-technology');
  await reachDistance(3881, 'exit from the low-gravity field');
  assert.ok(await evaluate('document.getElementById("gravity-alert").hidden'));
  await reachDistance(3979, 'clearance below the middle barrier');
  await key('keyDown', 'Space');
  await reachDistance(4037, 'rotating portal chamber');
  await screenshot('classified-portal');
  await reachDistance(4065, 'active heavy-gravity field');
  assert.ok(await evaluate('!document.getElementById("gravity-alert").hidden && document.getElementById("gravity-alert").textContent.includes("faster fall")'));
  await screenshot('heavy-gravity');
  await reachDistance(4113, 'clearance above the heavy-gravity core');
  await key('keyUp', 'Space');
  console.log('Classified Technology graphics telemetry:', await evaluate('document.getElementById("performance").textContent'));
  await until('document.getElementById("sector-index").textContent === "01"', 'live loop back to the Prototype Laboratory');
  assert.equal(await evaluate('document.getElementById("sector-title").textContent'), 'Prototype Laboratory');
  assert.ok(await metric('distance') >= 4252);
  await screenshot('facility-loop');
  await gameState('crash');
  const loopDistance = await metric('distance');
  await gameState('results');
  assert.equal(await metric('result-distance'), loopDistance);
  assert.ok(loopDistance >= 4452 && loopDistance <= 4458);
  assert.match(await evaluate('document.getElementById("result-cause").textContent'), /energy zapper/);
  assert.equal((await getSave()).runs, 2);
  await click('home');
  await gameState('title');
  assert.equal(await evaluate('document.getElementById("sector-index").textContent'), '01');

  await viewport(390, 844, true);
  await send('Emulation.setTouchEmulationEnabled', { enabled: true, maxTouchPoints: 1 });
  const seedScript = await send('Page.addScriptToEvaluateOnNewDocument', {
    source: 'crypto.getRandomValues = values => { values[0] = 5; return values; };',
  });
  await send('Page.reload');
  await gameState('title');
  await screenshot('mobile-title');
  assert.equal(await evaluate('document.documentElement.scrollWidth'), 390);
  assert.equal((await getSave()).runs, 2);
  assert.equal((await getSave()).settings.highContrast, true);
  assert.equal((await getSave()).settings.reducedFlashing, true);
  await click('play');
  const stage = await evaluate('(() => { const r = document.querySelector("canvas").getBoundingClientRect(); return { x: r.x + r.width / 2, y: r.y + r.height / 2 }; })()');
  await send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [stage] });
  await until('parseInt(document.getElementById("distance").textContent) >= 75', 'touch flight beyond the initial gate');
  await send('Input.dispatchTouchEvent', { type: 'touchCancel', touchPoints: [] });
  await screenshot('mobile-run');
  await until('parseInt(document.getElementById("distance").textContent) >= 156', 'descent after touch cancellation');
  await click('pause');
  await gameState('paused');
  await viewport(1280, 800);
  await send('Emulation.setTouchEmulationEnabled', { enabled: false });
  await click('pause-home');
  await gameState('title');
  await click('hangar');
  await gameState('hangar');
  assert.equal(await evaluate('document.activeElement.id'), 'hangar-title');
  assert.match(await evaluate('document.getElementById("hangar-discovery").textContent'), /prototype crate/);
  await click('hangar-right');
  await screenshot('titan-hangar');
  await key('keyDown', 'Escape');
  await key('keyUp', 'Escape');
  await gameState('title');

  await evaluate('crypto.getRandomValues = values => { values[0] = 1378; return values; }');
  await click('play');
  await key('keyDown', 'Space');
  await reachDistance(153, 'clearance beyond the second low zapper');
  await key('keyUp', 'Space');
  const vehicleLabel = 'document.getElementById("vehicle-status")';
  assert.match(await evaluate(vehicleLabel + '.textContent'), /Titan Mech crate ahead/);
  await screenshot('titan-crate');
  await until('!' + vehicleLabel + '.hidden && ' + vehicleLabel + '.textContent.includes("Hold to boost")', 'Titan pickup');
  assert.ok((await getSave()).vehicles.titan.firstDiscovery > 0);
  await reachDistance(197, 'Titan landing and breakaway marker');
  await key('keyDown', 'Space');
  await reachDistance(204, 'Titan rocket jump');
  await screenshot('titan-boost');
  await until('!' + vehicleLabel + '.hidden && ' + vehicleLabel + '.textContent.includes("Recovery active")', 'Titan ejection');
  await screenshot('titan-ejection');
  await reachDistance(227, 'continuation after ejection');
  await key('keyUp', 'Space');
  await reachDistance(280, 'unprotected flight after recovery');
  assert.ok(await evaluate(vehicleLabel + '.hidden'));
  await gameState('results');
  const titanSave = await getSave();
  assert.equal(titanSave.runs, 3);
  assert.equal(titanSave.vehicles.titan.rides, 1);
  assert.ok(titanSave.vehicles.titan.distance > 27);
  await click('home');
  await click('hangar');
  await gameState('hangar');
  assert.equal(await metric('hangar-rides'), 1);
  assert.equal(await metric('hangar-longest'), titanSave.vehicles.titan.longest);
  assert.match(await evaluate('document.getElementById("hangar-discovery").textContent'), /First discovered/);
  await viewport(390, 844, true);
  await screenshot('titan-mobile-hangar');
  assert.equal(await evaluate('document.documentElement.scrollWidth'), 390);
  await viewport(1280, 800);
  await click('hangar-back');
  await gameState('title');

  await click('play');
  await key('keyDown', 'Space');
  await reachDistance(260, 'flight beyond the first Robotics rotor');
  await reachDistance(397, 'descent toward the Velocity prototype', 20);
  await key('keyUp', 'Space');
  assert.match(await evaluate(vehicleLabel + '.textContent'), /Velocity Bike crate ahead/);
  await screenshot('velocity-crate');
  await until('!' + vehicleLabel + '.hidden && ' + vehicleLabel + '.textContent.includes("Hold to climb")', 'Velocity Bike pickup', 25);
  assert.ok((await getSave()).vehicles.velocity.firstDiscovery > 0);
  await reachDistance(442, 'Velocity Bike gliding below the rotor', 20);
  await key('keyDown', 'Space');
  await reachDistance(453, 'Velocity Bike banking and boosting', 20);
  await screenshot('velocity-boost');
  await until('!' + vehicleLabel + '.hidden && ' + vehicleLabel + '.textContent.includes("Recovery active")', 'Velocity Bike ejection', 30);
  await screenshot('velocity-ejection');
  await key('keyUp', 'Space');
  await reachDistance(510, 'flight after Velocity ejection');
  assert.ok(await evaluate(vehicleLabel + '.hidden'));
  await gameState('results');
  const bikeSave = await getSave();
  assert.equal(bikeSave.runs, 4);
  assert.equal(bikeSave.vehicles.velocity.rides, 1);
  assert.ok(bikeSave.vehicles.velocity.distance > 37);
  assert.deepEqual(bikeSave.vehicles.titan, titanSave.vehicles.titan);
  await click('home');
  await click('hangar');
  await gameState('hangar');
  await selectVehicle('velocity');
  assert.equal(await evaluate('document.getElementById("hangar-title").textContent'), 'Velocity Bike');
  assert.equal(await metric('hangar-distance'), bikeSave.vehicles.velocity.distance);
  assert.match(await evaluate('document.getElementById("hangar-discovery").textContent'), /First discovered/);
  await screenshot('velocity-hangar');
  await viewport(390, 844, true);
  await screenshot('velocity-mobile-hangar');
  assert.equal(await evaluate('document.documentElement.scrollWidth'), 390);
  await viewport(1280, 800);
  await click('hangar-back');
  await gameState('title');

  await click('play');
  await key('keyDown', 'Space');
  await reachDistance(278, 'clearance past the early Robotics rotor');
  await reachDistance(547, 'approach to the final Robotics drone');
  await reachDistance(752, 'descent toward the Mecha Dragon prototype', 20);
  await key('keyUp', 'Space');
  assert.match(await evaluate(vehicleLabel + '.textContent'), /Mecha Dragon crate ahead/);
  await screenshot('dragon-crate');
  await until('!' + vehicleLabel + '.hidden && ' + vehicleLabel + '.textContent.includes("Hold to flap")', 'Mecha Dragon pickup', 30);
  assert.ok((await getSave()).vehicles.dragon.firstDiscovery > 0);
  await reachDistance(798, 'gliding out of the prototype pickup', 20);
  await key('keyDown', 'Space');
  await reachDistance(812, 'Mecha Dragon flapping through Biological Research', 20);
  await screenshot('dragon-flight');
  await until('!' + vehicleLabel + '.hidden && ' + vehicleLabel + '.textContent.includes("Recovery active")', 'Mecha Dragon ejection', 25);
  await screenshot('dragon-ejection');
  await reachDistance(845, 'recovery after Mecha Dragon ejection', 20);
  await key('keyUp', 'Space');
  await reachDistance(888, 'unprotected flight after recovery');
  assert.ok(await evaluate(vehicleLabel + '.hidden'));
  await gameState('results');
  const dragonSave = await getSave();
  assert.equal(dragonSave.runs, 5);
  assert.equal(dragonSave.vehicles.dragon.rides, 1);
  assert.ok(dragonSave.vehicles.dragon.distance >= 39);
  assert.deepEqual(dragonSave.vehicles.velocity, bikeSave.vehicles.velocity);
  assert.deepEqual(dragonSave.vehicles.titan, titanSave.vehicles.titan);
  await click('home');
  await click('hangar');
  await gameState('hangar');
  await selectVehicle('dragon');
  assert.equal(await evaluate('document.getElementById("hangar-title").textContent'), 'Mecha Dragon');
  assert.equal(await metric('hangar-distance'), dragonSave.vehicles.dragon.distance);
  await screenshot('dragon-hangar');
  await viewport(390, 844, true);
  await screenshot('dragon-mobile-hangar');
  assert.equal(await evaluate('document.documentElement.scrollWidth'), 390);
  await viewport(1280, 800);
  await click('hangar-back');
  await gameState('title');

  await click('play');
  await key('keyDown', 'Space');
  await reachDistance(278, 'first Robotics stretch before the saucer pickup');
  await reachDistance(547, 'second Robotics stretch before the saucer pickup');
  await reachDistance(792, 'Biological Research approach to the saucer pickup');
  await reachDistance(940, 'descent toward the Alien Prototype', 20);
  await key('keyUp', 'Space');
  assert.match(await evaluate(vehicleLabel + '.textContent'), /Alien Prototype crate ahead/);
  await screenshot('alien-crate');
  await until('!' + vehicleLabel + '.hidden && ' + vehicleLabel + '.textContent.includes("Rising")', 'Alien Prototype pickup', 20);
  assert.equal(await evaluate('document.getElementById("control-tip").innerText.trim()'), 'Press to reverse');
  await reachDistance(972, 'saucer climbing before the first reversal', 15);
  await key('keyDown', 'Space');
  const descending = vehicleLabel + '.textContent.includes("Descending")';
  const rising = vehicleLabel + '.textContent.includes("Rising")';
  await until(descending, 'Space toggles the Alien Prototype downward', 15);
  await key('keyDown', 'Space', true);
  await reachDistance(980, 'held Space and key repeat keep the down direction', 15);
  assert.ok(await evaluate(descending));
  await key('keyUp', 'Space');
  await reachDistance(983, 'Space release leaves the saucer descending', 15);
  assert.ok(await evaluate(descending));

  const mouseStage = { x: 360, y: 410, button: 'left', clickCount: 1 };
  await send('Input.dispatchMouseEvent', { ...mouseStage, type: 'mousePressed', buttons: 1 });
  await send('Input.dispatchMouseEvent', { ...mouseStage, type: 'mouseReleased', buttons: 0 });
  await until(rising, 'mouse press toggles the Alien Prototype upward', 15);
  await reachDistance(993, 'released mouse leaves the saucer rising', 15);
  assert.ok(await evaluate(rising));
  await send('Emulation.setTouchEmulationEnabled', { enabled: true, maxTouchPoints: 1 });
  await send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: 360, y: 410 }] });
  await send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
  await until(descending, 'a short touch tap reverses the Alien Prototype downward', 15);
  await send('Emulation.setTouchEmulationEnabled', { enabled: false });
  await screenshot('alien-flight');
  await until('!' + vehicleLabel + '.hidden && ' + vehicleLabel + '.textContent.includes("Recovery active")', 'Alien Prototype ejection', 25);
  await screenshot('alien-ejection');
  assert.match(await evaluate('document.getElementById("control-tip").innerText'), /Hold to rise/);
  await reachDistance(1074, 'unprotected flight after Alien Prototype ejection');
  assert.ok(await evaluate(vehicleLabel + '.hidden'));
  await gameState('results');
  const alienSave = await getSave();
  assert.equal(alienSave.runs, 6);
  assert.equal(alienSave.vehicles.alien.rides, 1);
  assert.ok(alienSave.vehicles.alien.distance >= 43);
  for (const id of ['titan', 'velocity', 'dragon']) assert.deepEqual(alienSave.vehicles[id], dragonSave.vehicles[id]);
  await click('home');
  await click('hangar');
  await gameState('hangar');
  await selectVehicle('alien');
  assert.equal(await evaluate('document.getElementById("hangar-title").textContent'), 'Alien Prototype');
  assert.equal(await metric('hangar-distance'), alienSave.vehicles.alien.distance);
  await screenshot('alien-hangar');
  await viewport(390, 844, true);
  await screenshot('alien-mobile-hangar');
  assert.equal(await evaluate('document.documentElement.scrollWidth'), 390);
  await viewport(1280, 800);
  await click('hangar-back');
  await gameState('title');

  await click('play');
  await key('keyDown', 'Space');
  await reachDistance(278, 'first Robotics stretch before the suit pickup');
  await reachDistance(547, 'second Robotics stretch before the suit pickup');
  await reachDistance(792, 'Biological Research before the suit pickup');
  await reachDistance(1030, 'descent to the first cryogenic emitter', 20);
  await key('keyUp', 'Space');
  await reachDistance(1140, 'clearance past the first cryogenic emitter', 10);
  await key('keyDown', 'Space');
  await reachDistance(1153, 'short lift to the Gravity Suit crate', 10);
  await key('keyUp', 'Space');
  assert.match(await evaluate(vehicleLabel + '.textContent'), /Gravity Suit crate ahead/);
  await screenshot('gravity-suit-crate');
  const floorRun = vehicleLabel + '.textContent.includes("Floor run")';
  const ceilingRun = vehicleLabel + '.textContent.includes("Ceiling run")';
  await until(floorRun, 'Gravity Suit pickup and floor landing', 20);
  assert.equal(await evaluate('document.getElementById("control-tip").innerText.trim()'), 'Press to flip gravity');
  await reachDistance(1191, 'floor approach before reversing gravity', 12);
  await key('keyDown', 'Space');
  await key('keyUp', 'Space');
  await reachDistance(1202, 'Gravity Suit mid-flip', 15);
  await screenshot('gravity-suit-flip');
  await until(ceilingRun, 'Gravity Suit lands on the ceiling', 20);
  await screenshot('gravity-suit-ceiling');
  await reachDistance(1234, 'ceiling clearance past the low zapper', 12);
  await send('Input.dispatchMouseEvent', { ...mouseStage, type: 'mousePressed', buttons: 1 });
  await send('Input.dispatchMouseEvent', { ...mouseStage, type: 'mouseReleased', buttons: 0 });
  await until(floorRun, 'Gravity Suit returns to the floor', 20);
  await screenshot('gravity-suit-floor');
  await reachDistance(1326, 'approach before the next ceiling run', 15);
  await key('keyDown', 'Space');
  await key('keyUp', 'Space');
  await until(ceilingRun, 'second Gravity Suit ceiling run', 20);
  await until('!' + vehicleLabel + '.hidden && ' + vehicleLabel + '.textContent.includes("Recovery active")', 'ejection from the ceiling', 20);
  await screenshot('gravity-suit-ejection');
  assert.match(await evaluate('document.getElementById("control-tip").innerText'), /Hold to rise/);
  await reachDistance(1510, 'jetpack flight after ceiling ejection');
  assert.ok(await evaluate(vehicleLabel + '.hidden'));
  await gameState('results');
  const suitSave = await getSave();
  assert.equal(suitSave.runs, 7);
  assert.equal(suitSave.vehicles['gravity-suit'].rides, 1);
  assert.ok(suitSave.vehicles['gravity-suit'].distance >= 275);
  for (const id of ['titan', 'velocity', 'dragon', 'alien']) assert.deepEqual(suitSave.vehicles[id], alienSave.vehicles[id]);
  await click('home');
  await click('hangar');
  await gameState('hangar');
  await selectVehicle('gravity-suit');
  assert.equal(await evaluate('document.getElementById("hangar-title").textContent'), 'Gravity Suit');
  assert.equal(await metric('hangar-distance'), suitSave.vehicles['gravity-suit'].distance);
  await screenshot('gravity-suit-hangar');
  await viewport(390, 844, true);
  await screenshot('gravity-suit-mobile-hangar');
  assert.equal(await evaluate('document.documentElement.scrollWidth'), 390);
  await viewport(1280, 800);
  await click('hangar-back');
  await gameState('title');

  await click('play');
  await key('keyDown', 'Space');
  await reachDistance(278, 'first Robotics stretch before the Rex pickup');
  await reachDistance(547, 'second Robotics stretch before the Rex pickup');
  await reachDistance(792, 'Biological Research before the Rex pickup');
  await reachDistance(1030, 'descent into Cryogenic Laboratory before Rex', 20);
  await key('keyUp', 'Space');
  await reachDistance(1135, 'clearance past the first cryogenic emitter before Rex', 20);
  await key('keyDown', 'Space');
  await reachDistance(1233, 'upper clearance over the second cryogenic gate', 20);
  await key('keyUp', 'Space');
  await reachDistance(1450, 'lower lane before the last cryogenic emitter');
  await reachDistance(1544, 'short lift toward the Robo-Rex crate', 10);
  await key('keyDown', 'Space');
  await reachDistance(1559, 'descent toward the Robo-Rex crate', 10);
  await key('keyUp', 'Space');
  assert.match(await evaluate(vehicleLabel + '.textContent'), /Robo-Rex crate ahead/);
  await screenshot('robo-rex-crate');
  await until(vehicleLabel + '.textContent.includes("Robo-Rex · Airborne")', 'Robo-Rex mounts in the air', 20);
  assert.equal(await evaluate('document.getElementById("control-tip").innerText.trim()'), 'Press to jump');
  await until(vehicleLabel + '.textContent.includes("Robo-Rex · Jump now")', 'Robo-Rex approaches the cyan jump marker', 20);
  await key('keyDown', 'Space');
  await until(vehicleLabel + '.textContent.includes("Robo-Rex · Airborne")', 'Robo-Rex leaps on a single press', 20);
  await key('keyDown', 'Space', true);
  await reachDistance(1631, 'Robo-Rex above the floor surge', 18);
  await screenshot('robo-rex-jump');
  await until(vehicleLabel + '.textContent.includes("Robo-Rex · Press to jump")', 'Robo-Rex lands with Space still held', 20);
  await screenshot('robo-rex-landing');
  await reachDistance(1680, 'Robo-Rex runs without a second jump from a held key', 18);
  assert.ok(await evaluate(vehicleLabel + '.textContent.includes("Press to jump")'));
  await key('keyUp', 'Space');
  await until('!' + vehicleLabel + '.hidden && ' + vehicleLabel + '.textContent.includes("Recovery active")', 'Robo-Rex ejection at a missed jump', 20);
  await screenshot('robo-rex-ejection');
  await reachDistance(1780, 'jetpack flight after Robo-Rex ejection');
  assert.ok(await evaluate(vehicleLabel + '.hidden'));
  await gameState('results');
  const rexSave = await getSave();
  assert.equal(rexSave.runs, 8);
  assert.equal(rexSave.vehicles['robo-rex'].rides, 1);
  assert.ok(rexSave.vehicles['robo-rex'].distance >= 145);
  for (const id of ['titan', 'velocity', 'dragon', 'alien', 'gravity-suit']) assert.deepEqual(rexSave.vehicles[id], suitSave.vehicles[id]);
  await click('home');
  await click('hangar');
  await gameState('hangar');
  await selectVehicle('robo-rex');
  assert.equal(await evaluate('document.getElementById("hangar-title").textContent'), 'Robo-Rex');
  assert.equal(await metric('hangar-distance'), rexSave.vehicles['robo-rex'].distance);
  await screenshot('robo-rex-hangar');
  await viewport(390, 844, true);
  await screenshot('robo-rex-mobile-hangar');
  assert.equal(await evaluate('document.documentElement.scrollWidth'), 390);
  await viewport(1280, 800);
  await click('hangar-back');
  await gameState('title');

  await click('play');
  await click('pause');
  await gameState('paused');

  const { firstLapEnd, lapLength } = await evaluate('(' + startStreamTest.toString() + ')(' + JSON.stringify(gameUrl) + ')');
  const laps = [];
  for (let lap = 0; lap <= 4; lap++) {
    const sample = await evaluate('advanceJetpackStream(' + (firstLapEnd + lapLength * lap) + ')');
    assert.equal(sample.order.split(' ').length, 10);
    assert.equal(sample.vehicle, 'robo-rex');
    assert.ok(sample.jumps > 0);
    laps.push(sample);
    console.log('WebGL stream lap ' + (lap + 1) + ':', sample);
  }
  assert.ok(laps.at(-1).distance >= 22252 && laps.at(-1).distance <= 22253);
  assert.equal(laps.at(-1).layouts, 80);
  assert.ok(new Set(laps.slice(1).map(lap => lap.order)).size > 1);
  for (const sample of laps.slice(3)) {
    assert.equal(sample.geometries, laps[2].geometries);
    assert.equal(sample.textures, laps[2].textures);
  }
  await screenshot('shuffled-lap');
  await evaluate('stopJetpackStream()');
  assert.deepEqual(errors, []);
  await send('Page.removeScriptToEvaluateOnNewDocument', seedScript);
  await send('Page.addScriptToEvaluateOnNewDocument', {
    source: 'const get = HTMLCanvasElement.prototype.getContext; HTMLCanvasElement.prototype.getContext = function (kind, ...args) { return kind.includes("webgl") ? null : get.call(this, kind, ...args); };',
  });
  await send('Page.reload');
  await gameState('error');
  assert.match(await evaluate('document.getElementById("error-message").textContent'), /needs WebGL/);
  console.log('Chrome smoke test passed: Arcade launch, input, graphics, the six original vehicles and Hangar records, Robo-Rex jumps and ejection, and five mounted facility laps with stable WebGL resources.');
}

async function checkCinematics() {
  await send('Page.navigate', { url: gameUrl });
  await gameState('title');
  await send('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: 'no-preference' }] });
  await click('settings');
  await setField('quality', 'low');
  await click('settings-back');
  await evaluate('crypto.getRandomValues = values => { values[0] = 8; return values; }');
  await click('play', true);
  await gameState('opening');
  const launchTime = Date.now();
  const beat = id => until(`document.getElementById('opening').dataset.beat === ${JSON.stringify(id)}`, id);
  const naturalHandoff = () => until('document.getElementById("game").dataset.state === "playing"', 'live input after the cinematic');
  assert.equal(await evaluate('document.getElementById("opening").dataset.length'), 'full');
  assert.equal((await getSave()).openingSeen, false);
  await beat('project');
  await painted();
  await screenshot('opening-overdrive');
  await beat('activation');
  await beat('lockdown');
  assert.match(await evaluate('document.getElementById("opening-line").textContent'), /Unauthorized prototype activation/);
  await waitMs(1120);
  await screenshot('opening-lockdown');
  assert.equal(await metric('distance'), 0);
  await beat('breach');
  await waitMs(760);
  await screenshot('opening-breach');
  await naturalHandoff();
  assert.ok(Date.now() - launchTime >= 16100);
  await until('JSON.parse(localStorage.getItem("mrwatford.jetpack-breakout")).openingSeen === true', 'saved cinematic preference');
  assert.ok(await metric('distance') < 10);

  await gameState('crash');
  const collision = await metric('distance');
  await waitMs(180);
  assert.equal(await metric('distance'), collision);
  await screenshot('cinematic-zapper');
  await click('crash-skip');
  await gameState('escape-ready');
  await click('escape-skip');
  await gameState('results');
  assert.equal(await metric('result-distance'), collision);
  assert.equal((await getSave()).runs, 1);

  const repeatTime = Date.now();
  await click('again', true);
  await gameState('opening');
  assert.equal(await evaluate('document.getElementById("opening").dataset.length'), 'short');
  await naturalHandoff();
  assert.ok(Date.now() - repeatTime <= 2300);
  await click('pause');
  await click('pause-home');
  await send('Page.reload');
  await gameState('title');
  await viewport(390, 844, true);
  await click('play', true);
  await gameState('opening');
  assert.equal(await evaluate('document.getElementById("opening").dataset.length'), 'short');
  await key('keyDown', 'Space');
  await naturalHandoff();
  await reachDistance(73, 'first zapper cleared by holding the skip input');
  await key('keyUp', 'Space');
  await click('pause');
  await click('pause-home');
  await click('settings');
  await setField('motion', true);
  await click('settings-back');
  await click('play', true);
  await naturalHandoff();
  assert.equal(await evaluate('document.getElementById("opening").hidden'), true);
  assert.equal(await evaluate('document.documentElement.scrollWidth'), 390);
  assert.equal((await getSave()).runs, 1);
  assert.deepEqual(errors, []);
  console.log('Chrome cinematic smoke passed: full and repeat intros, persisted skip, held thrust handoff, frozen crash score, and reduced motion.');
}

async function checkSoundtrack() {
  await send('Page.addScriptToEvaluateOnNewDocument', { source: `
    const connect = AudioNode.prototype.connect;
    const buses = [];
    AudioNode.prototype.connect = function(destination, ...ports) {
      const result = connect.call(this, destination, ...ports);
      if (this instanceof GainNode && this.context instanceof AudioContext && destination === this.context.destination) {
        const analyser = this.context.createAnalyser();
        connect.call(this, analyser);
        buses.push(analyser);
      }
      return result;
    };
    window.soundLevels = () => buses.map(analyser => {
      const samples = new Float32Array(analyser.fftSize);
      analyser.getFloatTimeDomainData(samples);
      return Math.sqrt(samples.reduce((sum, sample) => sum + sample * sample, 0) / samples.length);
    });
  ` });
  await send('Page.navigate', { url: gameUrl });
  await gameState('title');
  assert.deepEqual(await evaluate('soundLevels()'), []);
  const clickPoint = await evaluate(`(() => {
    const bounds = document.getElementById('settings').getBoundingClientRect();
    return { x: bounds.x + bounds.width / 2, y: bounds.y + bounds.height / 2, button: 'left', clickCount: 1 };
  })()`);
  await send('Input.dispatchMouseEvent', { type: 'mousePressed', ...clickPoint, buttons: 1 });
  await send('Input.dispatchMouseEvent', { type: 'mouseReleased', ...clickPoint });
  await gameState('settings');
  await until('soundLevels()[1] > 0.003', 'menu music after player input');
  await setField('quality', 'low');
  await setField('motion', true);
  await setField('music', 0);
  await waitMs(350);
  assert.ok(await evaluate('soundLevels()[1] < 0.0002'));
  await evaluate('crypto.getRandomValues = values => { values[0] = 1378; return values; }');
  await click('settings-back');
  await click('play');
  await until('soundLevels()[0] > 0.003', 'jetpack effects with music muted', 18);
  assert.ok(await evaluate('soundLevels()[1] < 0.0002'));
  await click('pause');
  await click('pause-settings');
  await setField('music', 61);
  await setField('effects', 0);
  await click('settings-back');
  await gameState('paused');
  await waitMs(420);
  assert.ok(await evaluate('soundLevels().every(level => level < 0.0002)'));
  await click('pause-home');
  await viewport(390, 844, true);
  await click('play');
  await key('keyDown', 'Space');
  await reachDistance(153, 'approach to the Titan crate', 18);
  await key('keyUp', 'Space');
  await until('document.getElementById("security-caption").textContent === "Experimental vehicle missing." && !document.getElementById("security-caption").hidden', 'Titan security caption');
  await until('soundLevels()[1] > 0.003', 'vehicle soundtrack with effects muted');
  assert.ok(await evaluate('soundLevels()[0] < 0.0002'));
  assert.equal(await evaluate('document.getElementById("control-tip").hidden'), false);
  await screenshot('security-caption');
  await key('keyDown', 'Escape');
  await key('keyUp', 'Escape');
  await gameState('paused');
  assert.equal(await evaluate('document.getElementById("security-caption").hidden'), true);
  await waitMs(420);
  assert.ok(await evaluate('soundLevels().every(level => level < 0.0002)'));
  await send('Page.reload');
  await gameState('title');
  await click('settings');
  assert.equal(await evaluate('document.getElementById("music").value'), '61');
  assert.equal(await evaluate('document.getElementById("effects").value'), '0');
  assert.deepEqual(await evaluate('soundLevels()'), []);

  const preview = await evaluate(`(async () => {
    const {createScoreVoices} = await import('./src/soundtrack.js');
    const names = ['menu', 'opening', 'flight', 'pursuit', 'vehicle', 'classified', 'escape', 'results'];
    const rate = 22050;
    const context = new OfflineAudioContext(1, rate * 51, rate);
    const master = context.createGain();
    master.gain.value = 0.65;
    master.connect(context.destination);
    const voices = createScoreVoices(context);
    const ranges = [];
    let time = 0.035;
    for (const name of names) {
      const start = time;
      for (let step = 0; step < 32; step++) time += voices.step(name, step, time, master);
      ranges.push([start, time]);
      time += 0.34;
    }
    const clip = await context.startRendering();
    const samples = clip.getChannelData(0);
    const stats = ranges.map(([start, end]) => {
      let peak = 0, total = 0, count = 0;
      for (let i = Math.ceil(start * rate); i < Math.floor(end * rate); i++) {
        peak = Math.max(peak, Math.abs(samples[i]));
        total += samples[i] ** 2;
        count++;
      }
      return [peak, Math.sqrt(total / count)];
    });
    if (!${Boolean(process.env.SCREENSHOT_DIR)}) return { stats };
    const length = Math.ceil(time * rate);
    const wav = new ArrayBuffer(44 + length * 2);
    const view = new DataView(wav);
    for (const [offset, word] of [[0, 'RIFF'], [8, 'WAVE'], [12, 'fmt '], [36, 'data']]) {
      for (let i = 0; i < 4; i++) view.setUint8(offset + i, word.charCodeAt(i));
    }
    view.setUint32(4, 36 + length * 2, true);
    view.setUint32(16, 16, true);
    view.setUint16(20, 1, true);
    view.setUint16(22, 1, true);
    view.setUint32(24, rate, true);
    view.setUint32(28, rate * 2, true);
    view.setUint16(32, 2, true);
    view.setUint16(34, 16, true);
    view.setUint32(40, length * 2, true);
    for (let i = 0; i < length; i++) view.setInt16(44 + i * 2, Math.round(samples[i] * 32767), true);
    const bytes = new Uint8Array(wav);
    let raw = '';
    for (let offset = 0; offset < bytes.length; offset += 16384) raw += String.fromCharCode(...bytes.subarray(offset, offset + 16384));
    return { stats, wav: btoa(raw) };
  })()`);
  assert.equal(preview.stats.length, 8);
  assert.ok(preview.stats.every(([peak, rms]) => peak > 0.04 && peak < 0.85 && rms > 0.009),
    `each arrangement has audible signal and headroom, measured peak and RMS ${JSON.stringify(preview.stats)}`);
  assert.equal(new Set(preview.stats.map(([, rms]) => rms.toFixed(5))).size, 8);
  if (preview.wav) await writeFile(join(process.env.SCREENSHOT_DIR, 'jetpack-soundtrack-preview.wav'), Buffer.from(preview.wav, 'base64'));
  assert.deepEqual(errors, []);
  console.log('Chrome soundtrack smoke passed: eight arrangements, gesture start, independent buses, quiet pause, saved levels, and captioned vehicle pickup.');
}

async function checkHangarAndCelebrations() {
  await send('Page.navigate', { url: gameUrl });
  await gameState('title');
  await click('settings');
  await setField('quality', 'low');
  await setField('motion', true);
  await click('settings-back');
  await click('hangar');
  await gameState('hangar');
  const bayClip = await evaluate(`(() => {
    const panel = document.getElementById('hangar-drag').getBoundingClientRect();
    return { x: panel.left + 5, y: panel.top + 5, width: panel.width - 10, height: panel.height - 10, scale: 1 };
  })()`);
  const captureBay = async () => (await send('Page.captureScreenshot', { format: 'png', clip: bayClip })).data;
  const vehicles = ['titan', 'velocity', 'dragon', 'alien', 'gravity-suit', 'robo-rex', 'aero-armor', 'wrecking-pod'];
  const views = new Set();
  for (const id of vehicles) {
    await selectVehicle(id);
    await painted();
    const shot = await captureBay();
    assert.ok(shot.length > 17000, `${id} fills the preview`);
    views.add(shot);
    if (id === 'titan' || id === 'dragon') await screenshot(`new-hangar-${id}`);
  }
  assert.equal(views.size, vehicles.length);
  const before = await captureBay();
  await click('hangar-left');
  await painted();
  const afterButton = await captureBay();
  assert.notEqual(afterButton, before);
  const pointer = { x: bayClip.x + bayClip.width / 2, y: bayClip.y + bayClip.height / 2 };
  await send('Input.dispatchMouseEvent', { ...pointer, type: 'mousePressed', button: 'left', buttons: 1, clickCount: 1 });
  await send('Input.dispatchMouseEvent', { ...pointer, x: pointer.x + 130, type: 'mouseMoved', button: 'left', buttons: 1 });
  await send('Input.dispatchMouseEvent', { ...pointer, x: pointer.x + 130, type: 'mouseReleased', button: 'left', clickCount: 1 });
  await painted();
  assert.notEqual(await captureBay(), afterButton);

  await viewport(320, 700, true);
  await selectVehicle('alien');
  await painted();
  const mobile = await evaluate(`(() => {
    const stage = document.getElementById('stage').getBoundingClientRect();
    const labels = ['hangar-back', 'hangar-left', 'hangar-right', 'hangar-vehicle'];
    return { width: document.documentElement.scrollWidth, fits: labels.every(id => {
      const rect = document.getElementById(id).getBoundingClientRect();
      return rect.width >= 44 && rect.left >= stage.left && rect.right <= stage.right && rect.bottom <= stage.bottom;
    }) };
  })()`);
  assert.deepEqual(mobile, { width: 320, fits: true });
  await screenshot('new-hangar-mobile');
  await send('Emulation.setTouchEmulationEnabled', { enabled: true, maxTouchPoints: 1 });
  const touch = await evaluate(`(() => {
    const preview = document.getElementById('hangar-drag').getBoundingClientRect();
    return { x: Math.round(preview.left + preview.width / 3), y: Math.round(preview.top + preview.height / 2) };
  })()`);
  const beforeTouch = (await send('Page.captureScreenshot', { format: 'png' })).data;
  await send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [touch] });
  await send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ ...touch, x: touch.x + 85 }] });
  await send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
  await painted();
  assert.notEqual((await send('Page.captureScreenshot', { format: 'png' })).data, beforeTouch);
  await send('Emulation.setTouchEmulationEnabled', { enabled: false });
  await key('keyDown', 'Escape');
  await key('keyUp', 'Escape');
  await gameState('title');
  assert.equal(await evaluate('document.activeElement.id'), 'hangar');
  await viewport(1280, 800);

  async function result(xp, reducedMotion) {
    await evaluate(`localStorage.setItem('mrwatford.jetpack-breakout', JSON.stringify({ version: 1, best: 62, coins: 38, runs: 2,
      openingSeen: true, settings: { quality: 'low', reducedMotion: ${reducedMotion} }, progression: { xp: ${xp} } }))`);
    await send('Page.reload');
    await gameState('title');
    await evaluate('crypto.getRandomValues = values => { values[0] = 8; return values; }');
    await click('play');
    await gameState('results');
    await painted();
  }
  const portrait = 'document.getElementById("result-celebration")';
  await result(12, false);
  assert.match(await evaluate('document.getElementById("results-title").textContent'), /New personal best/);
  assert.equal(await evaluate(`${portrait}.hidden`), false);
  const early = await evaluate(`${portrait}.toDataURL()`);
  await waitMs(690);
  const pump = await evaluate(`${portrait}.toDataURL()`);
  assert.notEqual(early, pump);
  assert.ok(pump.length > 9100);
  await screenshot('new-record-celebration');
  assert.equal((await getSave()).runs, 3);
  assert.equal((await getSave()).best, 67);

  await result(1000, true);
  assert.match(await evaluate('document.getElementById("result-promotion").textContent'), /Promoted to Cadet/);
  assert.equal(await evaluate(`${portrait}.hidden`), false);
  const salute = await evaluate(`${portrait}.toDataURL()`);
  assert.notEqual(salute, pump);
  await waitMs(450);
  assert.equal(await evaluate(`${portrait}.toDataURL()`), salute);
  await screenshot('new-promotion-celebration');
  assert.deepEqual(errors, []);
  console.log('Chrome hangar and celebration smoke passed: eight previews, drag, rotation buttons, phone layout, record, promotion, and reduced motion.');
}

async function checkFlightGear() {
  await send('Page.navigate', { url: gameUrl });
  await gameState('title');
  await click('settings');
  await setField('quality', 'low');
  await setField('motion', true);
  await click('settings-back');
  await painted();
  await screenshot('jett-title');
  await click('locker');
  await select('locker-outfit', 'classic-daredevil');
  await painted();
  await screenshot('jett-flight-jacket');
  const capture = async clip => (await send('Page.captureScreenshot', { format: 'png', clip })).data;
  const lockerClip = await previewClip('locker-drag');
  const standing = await capture(lockerClip);
  await click('locker-test');
  await painted();
  assert.notEqual(await capture(lockerClip), standing);
  await screenshot('jett-flight-pose');
  await select('locker-outfit', 'astronaut');
  await painted();
  assert.equal(await evaluate('document.getElementById("locker-outfit").value'), 'astronaut');
  await click('locker-back');
  await click('workshop');
  assert.equal(await evaluate('document.getElementById("workshop-pack").value'), 'classic-rocket');
  await painted();
  await screenshot('overdrive-chassis');
  const workshopClip = await previewClip('workshop-drag');
  const cold = await capture(workshopClip);
  await click('workshop-test');
  await painted();
  assert.notEqual(await capture(workshopClip), cold);
  await screenshot('overdrive-thrust');
  await click('workshop-back');

  await viewport(390, 844, true);
  await send('Emulation.setTouchEmulationEnabled', { enabled: true, maxTouchPoints: 1 });
  await evaluate('crypto.getRandomValues = values => { values[0] = 8; return values; }');
  await click('play');
  const touch = await evaluate(`(() => {
    const stage = document.getElementById('stage').getBoundingClientRect();
    return { x: stage.x + stage.width / 2, y: stage.y + stage.height / 2 };
  })()`);
  await send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [touch] });
  await reachDistance(85, 'pilot clears the first zapper at gameplay scale');
  await screenshot('overdrive-mobile-flight');
  await send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
  await click('pause');
  await gameState('paused');
  assert.equal(await evaluate('document.documentElement.scrollWidth'), 390);
  assert.deepEqual(errors, []);
  console.log('Chrome flight gear smoke passed: new title model, Locker poses, Overdrive ignition, and live mobile flight.');
}

async function checkCloseCalls() {
  const { identifier } = await send('Page.addScriptToEvaluateOnNewDocument', { source: `(() => {
    const requestFrame = window.requestAnimationFrame.bind(window);
    let lastFrame;
    let time = 0;
    window.requestAnimationFrame = callback => requestFrame(frame => {
      if (frame !== lastFrame) {
        time += 1000 / 120;
        lastFrame = frame;
      }
      callback(time);
    });
    crypto.getRandomValues = values => { values[0] = 1; return values; };
  })()` });
  await send('Page.navigate', { url: gameUrl });
  await gameState('title');
  await evaluate(`(async () => {
    const { MISSIONS } = await import('./src/progression.js');
    const position = MISSIONS[2].findIndex(mission => mission.metric === 'closeCalls');
    localStorage.setItem('mrwatford.jetpack-breakout', JSON.stringify({ version: 1, best: 180, coins: 0,
      runs: 1, openingSeen: true, settings: { quality: 'low', reducedMotion: true },
      progression: { missions: [{}, {}, { position }], earned: { 'first-flight': 1 } } }));
  })()`);
  await send('Page.reload');
  await gameState('title');
  await evaluate(`(() => {
    const distance = document.getElementById('distance');
    const observe = new MutationObserver(() => {
      const meters = Number.parseInt(distance.textContent);
      if (meters === 44) window.dispatchEvent(new KeyboardEvent('keydown', { code: 'Space' }));
      if (meters === 54) {
        window.dispatchEvent(new KeyboardEvent('keyup', { code: 'Space' }));
        observe.disconnect();
      }
    });
    observe.observe(distance, { childList: true });
  })()`);
  await click('play');
  await until(`!document.getElementById('notice').hidden && document.getElementById('notice').textContent === 'Close call · +5 XP'`, 'live close call notice');
  await screenshot('close-call');
  await gameState('results');
  assert.equal(await evaluate('document.getElementById("result-close-calls").textContent'), '1 close call · +5 XP');
  assert.equal(await evaluate('document.getElementById("result-close-calls").hidden'), false);
  const saved = await getSave();
  assert.equal(saved.progression.closeCalls, 1);
  assert.ok(saved.progression.earned['close-call']);
  assert.equal(saved.progression.missions[2].progress, 1);
  await screenshot('close-call-results');
  await send('Page.removeScriptToEvaluateOnNewDocument', { identifier });
  await send('Page.reload');
  await gameState('title');
  await click('profile');
  assert.equal(await evaluate('document.getElementById("profile-close-calls").textContent'), '1');
  assert.deepEqual(errors, []);
  console.log('Chrome close call smoke passed: live feedback, XP, mission and trophy, and the profile total after reload.');
}

async function checkAeroArmor() {
  await send('Page.navigate', { url: gameUrl });
  await gameState('title');
  await click('settings');
  await setField('quality', 'low');
  await setField('flashing', true);
  await click('settings-back');
  await click('hangar');
  await gameState('hangar');
  await selectVehicle('aero-armor');
  await painted();
  assert.equal(await evaluate('document.getElementById("hangar-title").textContent'), 'Aero Armor');
  assert.match(await evaluate('document.getElementById("hangar-discovery").textContent'), /prototype crate/);
  await screenshot('aero-armor-hangar');
  const clip = await previewClip('hangar-drag');
  const angle = (await send('Page.captureScreenshot', { format: 'png', clip })).data;
  await click('hangar-right');
  await painted();
  assert.notEqual((await send('Page.captureScreenshot', { format: 'png', clip })).data, angle);
  await click('hangar-back');

  await evaluate('crypto.getRandomValues = values => { values[0] = 1378; return values; }');
  await click('play');
  await gameState('playing');
  await flyToPrototype(AERO_APPROACH_SWITCHES, [240, 510, 790, 1375, 1790, 2260], 'Aero Armor');

  const vehicleLabel = 'document.getElementById("vehicle-status")';
  await until(`${vehicleLabel}.textContent.includes('Aero Armor crate ahead')`, 'Aero Armor crate', 16);
  await screenshot('aero-armor-crate');
  await until(`${vehicleLabel}.textContent.includes('Aero Armor · Controlled descent')`, 'Aero Armor pickup', 16);
  await key('keyDown', 'Space');
  await until(`${vehicleLabel}.textContent.includes('Aero Armor · Thrusters on')`, 'powered Aero Armor flight', 16);
  await reachDistance(2490, 'full armor deployment');
  await screenshot('aero-armor-flight');
  await key('keyUp', 'Space');
  await click('pause');
  await gameState('paused');
  await viewport(390, 844, true);
  await send('Emulation.setTouchEmulationEnabled', { enabled: true, maxTouchPoints: 1 });
  const touch = await evaluate(`(() => {
    const stage = document.getElementById('stage').getBoundingClientRect();
    return { x: stage.x + stage.width / 2, y: stage.y + stage.height / 2 };
  })()`);
  await click('resume');
  await send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [touch] });
  await until(`${vehicleLabel}.textContent.includes('Aero Armor · Thrusters on')`, 'touch thrust at phone size', 16);
  await reachDistance(2500, 'Aero Armor release point', 20);
  await send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
  await until(`${vehicleLabel}.textContent.includes('Aero Armor · Controlled descent')`, 'controlled descent after touch release', 16);
  await until(`${vehicleLabel}.textContent.includes('Ejected · Recovery active')`, 'Aero Armor ejection', 16);
  await screenshot('aero-armor-ejection');
  await reachDistance(2740, 'jetpack flight after ejection');
  await gameState('results');
  const saved = await getSave();
  const record = saved.vehicles['aero-armor'];
  assert.ok(record.firstDiscovery && record.distance >= 150 && record.longest === record.distance);
  assert.equal(record.rides, 1);
  assert.ok(saved.progression.earned['aero-armor-pilot']);

  await send('Page.reload');
  await gameState('title');
  await click('hangar');
  await selectVehicle('aero-armor');
  assert.equal(await metric('hangar-distance'), record.distance);
  assert.equal(await metric('hangar-rides'), 1);
  await viewport(390, 844, true);
  await painted();
  assert.equal(await evaluate('document.documentElement.scrollWidth'), 390);
  await screenshot('aero-armor-hangar-mobile');
  assert.deepEqual(errors, []);
  console.log('Chrome Aero Armor smoke passed: Hangar preview, seeded pickup, keyboard and touch thrust, controlled descent, ejection, first-ride trophy, and mobile Hangar record after reload.');
}

async function checkWreckingPod() {
  await send('Page.navigate', { url: gameUrl });
  await gameState('title');
  await click('settings');
  await setField('quality', 'low');
  await click('settings-back');
  await click('hangar');
  await gameState('hangar');
  await selectVehicle('wrecking-pod');
  await painted();
  assert.match(await evaluate('document.getElementById("hangar-description").textContent'), /glass cockpit/);
  assert.equal(await metric('hangar-rides'), 0);
  await screenshot('wrecking-pod-hangar');
  await click('hangar-back');

  await evaluate('crypto.getRandomValues = values => { values[0] = 1378; return values; }');
  await click('play');
  await gameState('playing');
  await flyToPrototype(POD_APPROACH_SWITCHES, [230, 500, 780, 1390, 1800, 2310, 2520, 2860], 'Wrecking Pod');

  const vehicleLabel = 'document.getElementById("vehicle-status")';
  await until(`${vehicleLabel}.textContent.includes('Wrecking Pod crate ahead')`, 'Wrecking Pod crate', 16);
  await screenshot('wrecking-pod-crate');
  await until(`${vehicleLabel}.textContent.includes('Wrecking Pod · Airborne')`, 'Wrecking Pod pickup', 16);
  await key('keyUp', 'Space');
  await until(`${vehicleLabel}.textContent.includes('Wrecking Pod · Press to bounce')`, 'pod lands and rolls', 16);
  await screenshot('wrecking-pod-rolling');
  await reachDistance(3344, 'first bounce marker', 16);
  await until(`${vehicleLabel}.textContent.includes('Bounce now')`, 'bounce cue at the floor marker', 16);
  await key('keyDown', 'Space');
  await until(`${vehicleLabel}.textContent.includes('Wrecking Pod · Airborne')`, 'single keyboard bounce', 16);
  await reachDistance(3375, 'the pod clears the interceptor');
  await screenshot('wrecking-pod-bounce');
  await reachDistance(3432, 'the pod is rolling again with Space still held');
  assert.match(await evaluate(vehicleLabel + '.textContent'), /Wrecking Pod · Press to bounce/);
  await key('keyUp', 'Space');
  await click('pause');
  await gameState('paused');
  await viewport(390, 844, true);
  await send('Emulation.setTouchEmulationEnabled', { enabled: true, maxTouchPoints: 1 });
  const touch = await evaluate(`(() => {
    const stage = document.getElementById('stage').getBoundingClientRect();
    return { x: stage.x + stage.width / 2, y: stage.y + stage.height / 2 };
  })()`);
  await click('resume');
  await send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [touch] });
  await send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
  await until(`${vehicleLabel}.textContent.includes('Wrecking Pod · Airborne')`, 'a short touch starts a bounce', 16);
  await reachDistance(3670, 'the pod rolls through the Defense Division');
  await until(`${vehicleLabel}.textContent.includes('Ejected · Recovery active')`, 'Wrecking Pod ejection', 20);
  await screenshot('wrecking-pod-ejection');
  await reachDistance(4060, 'jetpack recovery after the pod breaks apart');
  await gameState('results');
  const saved = await getSave();
  const record = saved.vehicles['wrecking-pod'];
  assert.equal(record.rides, 1);
  assert.ok(record.firstDiscovery && record.distance > 900 && record.longest === record.distance);
  assert.ok(saved.progression.earned['wrecking-pod-pilot']);
  await send('Page.reload');
  await gameState('title');
  await click('hangar');
  await selectVehicle('wrecking-pod');
  assert.equal(await metric('hangar-distance'), record.distance);
  assert.equal(await metric('hangar-rides'), 1);
  await painted();
  await screenshot('wrecking-pod-hangar-mobile');
  assert.deepEqual(errors, []);
  console.log('Chrome Wrecking Pod smoke passed: Hangar, live crate, keyboard and touch bounces, holding cannot repeat a bounce, ejection, Rolling Debut, and saved ride stats.');
}

try {
  const { targetId } = await send('Target.createTarget', { url: 'about:blank' });
  ({ sessionId } = await send('Target.attachToTarget', { targetId, flatten: true }));
  await send('Runtime.enable');
  await send('Page.enable');
  await send('Emulation.setFocusEmulationEnabled', { enabled: true });
  await viewport(1280, 800);
  if (process.argv.includes('--wrecking-pod')) await checkWreckingPod();
  else if (process.argv.includes('--aero-armor')) await checkAeroArmor();
  else if (process.argv.includes('--close-calls')) await checkCloseCalls();
  else if (process.argv.includes('--flight-gear')) await checkFlightGear();
  else if (process.argv.includes('--hangar')) await checkHangarAndCelebrations();
  else if (process.argv.includes('--soundtrack')) await checkSoundtrack();
  else if (process.argv.includes('--cinematics')) await checkCinematics();
  else if (process.argv.includes('--daily')) await checkDailyBreakout();
  else if (process.argv.includes('--emergency-escape')) await checkEmergencyEscape();
  else if (process.argv.includes('--discoveries')) await checkDiscoveries();
  else if (process.argv.includes('--equipment-progression')) await checkEquipmentProgression();
  else if (process.argv.includes('--backup')) await checkBackup();
  else if (process.argv.includes('--gadgets')) await checkGadgets();
  else if (process.argv.includes('--locker')) await checkLocker();
  else if (process.argv.includes('--workshop')) await checkWorkshop();
  else if (process.argv.includes('--progression')) await checkProgression();
  else await checkClassic();
} finally {
  browser.kill();
  await browserClosed;
  await rm(folder, { recursive: true, force: true, maxRetries: 4 });
}
