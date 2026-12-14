import { activeMissions, pilotStatus, TROPHIES, trophyMetrics } from './progression.js';
import { SECTORS } from './sectors.js';
import { VEHICLES } from './vehicles.js';
import { DISCOVERIES } from './discoveries.js';
import { ESCAPE_RING_COUNT } from './emergency-escape.js';

const $ = id => document.getElementById(id);
const number = value => value.toLocaleString('en-US');
const date = new Intl.DateTimeFormat('en-US', { dateStyle: 'medium' });
const categories = ['All trophies', ...new Set(TROPHIES.map(({ category }) => category))];
const trophyGroups = new Map(categories.slice(1).map(category =>
  [category, TROPHIES.filter(trophy => trophy.category === category)]));

function text(tag, content, className) {
  const element = document.createElement(tag);
  element.textContent = content;
  if (className) element.className = className;
  return element;
}

function setRank(prefix, status, total) {
  const { level, rank, rankIndex, color, mastery, progress, target } = status;
  const insignia = $(prefix + '-insignia');
  insignia.dataset.rank = rankIndex;
  insignia.style.setProperty('--rank-color', color);
  $(prefix + '-rank').textContent = rank + ' · Level ' + level;
  $(prefix + '-xp').textContent = total;
  const bar = $(prefix + '-xp-bar');
  bar.max = target;
  bar.value = progress;
  const label = mastery === undefined ? 'to level ' + (level + 1) : 'toward mastery reward ' + number(mastery + 1);
  $(prefix + '-xp-target').textContent = `${number(progress)} / ${number(target)} XP ${label}`;
}

function progressText(value, target, unit) {
  return `${number(Math.min(value, target))} / ${number(target)} ${unit}`;
}

function rewardText({ xp, coins }) {
  return `+${number(xp)} XP` + (coins ? ` · +${number(coins)} coins` : '');
}

function missionCard(mission) {
  const card = document.createElement('li');
  const heading = text('div', '', 'progress-label');
  heading.append(text('strong', mission.name), text('span', rewardText(mission), 'card-reward'));
  const bar = document.createElement('progress');
  bar.max = mission.target;
  bar.value = mission.progress;
  bar.setAttribute('aria-label', mission.description);
  card.append(heading, text('p', mission.description), bar,
    text('span', progressText(mission.progress, mission.target, mission.unit), 'card-progress'));
  if (mission.mode === 'owned' && mission.progress >= mission.target) {
    card.append(text('span', 'Ready to claim after a Classic run', 'card-progress mission-ready'));
  }
  return card;
}

function trophyCard(trophy, value, unlocked, index) {
  const card = document.createElement('li');
  card.toggleAttribute('data-earned', Boolean(unlocked));
  const emblem = text('span', '', 'trophy-emblem');
  emblem.dataset.category = trophy.category.toLowerCase();
  if (trophy.category === 'Equipment') emblem.dataset.trophy = trophy.id;
  emblem.dataset.variant = index % 5;
  emblem.dataset.tier = Math.floor(index / 5);
  emblem.setAttribute('aria-hidden', 'true');
  const body = document.createElement('div');
  body.append(text('strong', trophy.name), text('p', trophy.description));
  if (unlocked) {
    const stamp = text('time', 'Earned ' + date.format(unlocked), 'card-progress');
    stamp.dateTime = new Date(unlocked).toISOString().split('T')[0];
    body.append(stamp);
  } else {
    body.append(text('span', progressText(value, trophy.target, trophy.unit), 'card-progress'));
    if (trophy.category === 'Equipment' && value >= trophy.target) {
      body.append(text('span', 'Ready to claim after a Classic run', 'card-progress mission-ready'));
    }
  }
  body.append(text('span', rewardText(trophy), 'card-reward'));
  card.append(emblem, body);
  return card;
}

export function createProfile(readSave) {
  const tabs = ['overview', 'missions', 'trophies'];
  const filter = $('trophy-filter');
  for (const category of categories) filter.add(new Option(category));

  function renderTrophies(data) {
    const metrics = trophyMetrics(data);
    const category = filter.value;
    const entries = trophyGroups.get(category) ?? TROPHIES;
    const earned = data.progression.earned;
    const count = entries.filter(({ id }) => earned[id]).length;
    $('trophy-status').textContent = `${count} of ${entries.length} earned · ${Math.floor(count / entries.length * 100)}%`;
    $('trophy-list').replaceChildren(...entries.map(trophy =>
      trophyCard(trophy, metrics[trophy.metric], earned[trophy.id], trophyGroups.get(trophy.category).indexOf(trophy))));
  }

  function show(page) {
    const data = readSave();
    for (const tab of tabs) {
      $('profile-' + tab + '-tab').setAttribute('aria-pressed', String(tab === page));
      $('profile-' + tab).hidden = tab !== page;
    }
    const { progression } = data;
    const completed = progression.missions.reduce((sum, slot) => sum + slot.completed, 0);
    if (page === 'overview') {
      const status = pilotStatus(progression.xp);
      setRank('profile', status, number(progression.xp) + ' total XP');
      $('profile-next-rank').textContent = status.nextRank
        ? `Next rank · ${status.nextRank} at level ${status.nextRankLevel}`
        : `Earn ${number(status.masteryReward)} coins for each mastery reward`;
      const metrics = trophyMetrics(data);
      const discovered = Object.values(data.vehicles).filter(record => record.firstDiscovery).length;
      const stats = {
        best: number(data.best) + ' m', distance: number(progression.distance) + ' m', runs: number(data.runs),
        collected: number(progression.coins), coins: number(data.coins), obstacles: number(progression.obstacles),
        'close-calls': number(progression.closeCalls),
        sectors: `${metrics.sectors} / ${SECTORS.length}`, vehicles: `${discovered} / ${VEHICLES.length}`,
        'mission-count': number(completed), 'trophy-count': `${Object.keys(progression.earned).length} / ${TROPHIES.length}`,
        'discovery-count': `${metrics.discoveredRooms} / ${DISCOVERIES.length}`,
        'escape-rings': `${metrics.escapeRings} / ${ESCAPE_RING_COUNT} rings`,
        'daily-clears': number(metrics.dailyCompletions),
      };
      for (const [name, value] of Object.entries(stats)) $('profile-' + name).textContent = value;
    } else if (page === 'missions') {
      $('mission-status').textContent = `${number(completed)} completed · Classic and Daily objectives`;
      $('mission-list').replaceChildren(...activeMissions(progression, data).map(missionCard));
    } else {
      renderTrophies(data);
    }
    $('profile-' + page).scrollTop = 0;
  }

  for (const tab of tabs) $('profile-' + tab + '-tab').addEventListener('click', () => show(tab));
  filter.addEventListener('change', () => renderTrophies(readSave()));
  return () => show('overview');
}

export function renderProgressionResults(award) {
  const { current, previous, xp, bonusCoins, promotions, promotionCoins, masteryCoins, missions, trophies } = award;
  setRank('result', current, `+${number(xp)} XP`);
  const result = $('result-pilot');
  result.classList.toggle('promoted', promotions.length > 0);
  const promotion = $('result-promotion');
  promotion.hidden = previous.level === current.level && !masteryCoins;
  const message = promotions.length ? `Promoted to ${current.rank} · +${number(promotionCoins)} coins`
    : `Level ${current.level} reached`;
  const mastery = `Mastery reward · +${number(masteryCoins)} coins`;
  promotion.textContent = [previous.level !== current.level && message, masteryCoins && mastery].filter(Boolean).join('  /  ');
  const details = $('result-awards');
  details.open = false;
  details.hidden = !missions.length && !trophies.length;
  const objectiveCoins = bonusCoins - promotionCoins - masteryCoins;
  $('result-awards-label').textContent = [missions.length && `${missions.length} ${missions.length === 1 ? 'mission' : 'missions'}`,
    trophies.length && `${trophies.length} ${trophies.length === 1 ? 'trophy' : 'trophies'}`,
    objectiveCoins > 0 && `+${number(objectiveCoins)} bonus coins`]
    .filter(Boolean).join(' · ');
  $('result-awards-list').replaceChildren(...[...missions, ...trophies].map(
    entry => text('li', `${entry.name} · ${rewardText(entry)}`)));
}
