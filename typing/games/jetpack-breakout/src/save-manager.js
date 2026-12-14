import { BACKUP_LIMIT, readBackup } from './save.js';
import { pilotStatus } from './progression.js';

const $ = id => document.getElementById(id);
const number = value => value.toLocaleString('en-US');
const errors = {
  empty: 'This backup is empty.',
  size: 'Choose a Jetpack Breakout backup up to 256 KB.',
  json: 'This file does not contain valid JSON.',
  format: 'Choose a Jetpack Breakout save file.',
  version: 'This backup uses a save version this build cannot restore.',
  data: 'This backup has invalid save records.',
};

function renderSummary(prefix, data) {
  const { rank, level } = pilotStatus(data.progression.xp);
  const stats = [
    ['Personal best', number(data.best) + ' m'], ['Coins', number(data.coins)],
    ['Completed runs', number(data.runs)], ['Pilot', `${rank} · L${level}`],
  ];
  $(prefix).replaceChildren(...stats.map(([label, value]) => {
    const row = document.createElement('div');
    const dt = document.createElement('dt');
    const dd = document.createElement('dd');
    dt.textContent = label;
    dd.textContent = value;
    row.append(dt, dd);
    return row;
  }));
  const owned = [[data.jetpacks, 'jetpack'], [data.outfits, 'outfit'], [data.gadgets, 'gadget']];
  $(prefix + '-equipment').textContent = 'Owned · ' + owned.map(([item, name]) =>
    `${item.owned.length} ${name}${item.owned.length === 1 ? '' : 's'}`).join(' · ');
}

export function createSaveManager(save, { hasPausedRun, onSaved }) {
  const panel = $('save-data-panel');
  const fileInput = $('save-file');
  const feedback = $('save-feedback');
  const confirm = $('save-confirm');
  const cancel = $('save-cancel');
  const back = $('save-data-back');
  const download = $('save-download');
  const choose = $('save-choose');
  const reset = $('save-reset');
  let review;
  let pending = false;
  let fileRequest = 0;

  function report(message, error = false) {
    feedback.textContent = message;
    feedback.toggleAttribute('data-error', error);
  }

  function refresh() {
    renderSummary('save-current', save.read());
    $('save-location').textContent = save.available
      ? 'Your save is stored in this browser. Keep a backup before clearing browser data or switching devices.'
      : 'Browser storage is unavailable. Download a backup to keep progress from this session.';
    $('save-review-paused').hidden = !hasPausedRun();
  }

  function clearReview() {
    review = null;
    delete panel.dataset.review;
    $('save-file-actions').hidden = false;
    $('save-review').hidden = true;
  }

  function showReview(next) {
    review = { ...next, expected: save.snapshot() };
    refresh();
    const restoring = next.kind === 'restore';
    $('save-review-title').textContent = restoring ? 'Restore this backup?' : 'Reset progress?';
    $('save-review-file').hidden = !restoring;
    $('save-review-file').textContent = restoring ? next.name : '';
    $('save-incoming').hidden = $('save-incoming-equipment').hidden = !restoring;
    if (restoring) renderSummary('save-incoming', next.data);
    $('save-review-description').textContent = restoring
      ? 'This backup replaces your current progress, equipment, and settings.'
      : 'This erases records, coins, XP, trophies, missions, and purchased equipment. Your settings are kept.';
    confirm.textContent = restoring ? 'Replace current save' : 'Erase progress';
    $('save-file-actions').hidden = true;
    $('save-review').hidden = false;
    panel.dataset.review = next.kind;
    panel.querySelector('.dialog').scrollTop = 0;
    cancel.focus({ preventScroll: true });
  }

  function cancelReview() {
    if (!review || pending) return;
    const focus = review.kind === 'restore' ? choose : reset;
    clearReview();
    report('');
    focus.focus();
  }

  download.addEventListener('click', () => {
    const archive = new Blob([save.exportBackup()], { type: 'application/json' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(archive);
    link.download = 'jetpack-breakout-save.json';
    document.body.append(link);
    link.click();
    link.remove();
    const url = link.href;
    setTimeout(() => URL.revokeObjectURL(url), 30000);
    report('Backup sent to your browser’s downloads.');
  });

  choose.addEventListener('click', () => fileInput.click());
  fileInput.addEventListener('change', async () => {
    const [file] = fileInput.files;
    fileInput.value = '';
    if (!file) return;
    const request = ++fileRequest;
    if (file.size > BACKUP_LIMIT) {
      report(errors.size, true);
      return;
    }
    try {
      const raw = await file.text();
      if (request !== fileRequest) return;
      const backup = readBackup(raw);
      if (backup.error) {
        report(errors[backup.error], true);
        return;
      }
      report('');
      showReview({ kind: 'restore', name: file.name, raw, data: backup.data });
    } catch {
      if (request === fileRequest) report('The file could not be read. Choose the backup again.', true);
    }
  });

  reset.addEventListener('click', () => {
    fileRequest++;
    report('');
    showReview({ kind: 'reset' });
  });

  cancel.addEventListener('click', cancelReview);
  confirm.addEventListener('click', async () => {
    if (!review || pending) return;
    const next = review;
    pending = back.disabled = confirm.disabled = cancel.disabled = true;
    try {
      const restoring = next.kind === 'restore';
      const status = await save.transact(() => restoring
        ? save.restoreBackup(next.raw, next.expected) : save.resetProgress(next.expected));
      if (status === 'saved' || status === 'session') {
        clearReview();
        onSaved();
        refresh();
        report((restoring ? 'Backup restored.' : 'Progress reset. Your settings were kept.')
          + (status === 'session' ? ' This change applies to this session.' : ''));
        download.focus();
      } else if (status === 'changed') {
        showReview(next);
        report('The current save changed. Review the updated records and confirm again.', true);
      } else {
        report(errors[status] ?? 'The browser could not write the save. Your current records are still active.', true);
      }
    } finally {
      pending = back.disabled = confirm.disabled = cancel.disabled = false;
      if (review && document.activeElement === document.body) cancel.focus();
    }
  });

  return {
    open() { clearReview(); report(''); refresh(); },
    refresh,
    handleBack() {
      if (pending) return true;
      if (review) { cancelReview(); return true; }
      fileRequest++;
      return false;
    },
  };
}
