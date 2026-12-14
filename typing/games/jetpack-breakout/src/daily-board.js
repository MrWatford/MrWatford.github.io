import { dailyChallenge, dailyDate } from './daily-breakout.js';

const $ = id => document.getElementById(id);
const formatDate = new Intl.DateTimeFormat('en-US', { dateStyle: 'medium', timeZone: 'UTC' });
const dateLabel = day => formatDate.format(new Date(day + 'T00:00:00Z'));
const number = value => value.toLocaleString('en-US');

export function createDailyBoard(readSave) {
  let challenge;
  const countdown = $('daily-reset');
  function render(now = Date.now()) {
    challenge = dailyChallenge(dailyDate(now));
    const { day, description, coins, xp } = challenge;
    const { daily } = readSave();
    const record = daily.days[day];
    $('daily-date').textContent = dateLabel(day);
    $('daily-objective').textContent = description;
    $('daily-reward').textContent = record?.cleared ? 'First-clear reward claimed' : `First clear earns ${coins} coins and ${xp} XP`;
    $('daily-status').textContent = record?.cleared ? 'Cleared' : record ? 'In progress' : 'Ready';
    $('daily-best').textContent = record ? number(record.best) + ' m' : '—';
    $('daily-attempts').textContent = number(record?.attempts ?? 0);
    $('daily-completed').textContent = number(daily.completed);
    const dates = Object.keys(daily.days).sort().reverse();
    $('daily-history').replaceChildren(...dates.map(date => {
      const entry = daily.days[date];
      const row = document.createElement('li');
      const label = document.createElement('strong');
      const stats = document.createElement('span');
      const status = document.createElement('span');
      label.textContent = dateLabel(date);
      stats.textContent = `${number(entry.best)} m · ${number(entry.attempts)} ${entry.attempts === 1 ? 'attempt' : 'attempts'}`;
      status.textContent = entry.cleared ? 'Cleared' : 'Attempted';
      row.toggleAttribute('data-cleared', entry.cleared);
      row.append(label, stats, status);
      return row;
    }));
    $('daily-empty').hidden = dates.length > 0;
    tick(now);
  }

  function tick(now = Date.now()) {
    if (!challenge || challenge.day !== dailyDate(now)) { render(now); return; }
    const seconds = Math.ceil((challenge.reset - now) / 1000);
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor(seconds / 60) % 60;
    const label = [hours, minutes, seconds % 60].map(part => String(part).padStart(2, '0')).join(':');
    if (countdown.textContent !== label) countdown.textContent = label;
  }

  return { render, tick };
}
