(() => {
  'use strict';
  const rows = [...document.querySelectorAll('.print-claims [data-row]')];
  if (!rows.length) return;
  const reset = document.getElementById('print-reset');
  const total = document.getElementById('print-result');
  function update() {
    const n = rows.filter(row => row.dataset.solved === 'yes').length;
    total.textContent = n === rows.length ? 'All three claims checked. Now write your museum label.' : n + ' of ' + rows.length + ' claims checked correctly.';
  }
  rows.forEach(row => {
    const f = row.querySelector('fieldset'), buttons = [...f.querySelectorAll('button')];
    row.querySelector('.claim-fallback').hidden = true;
    f.hidden = false;
    f.addEventListener('click', e => {
      const choice = e.target.closest('button[data-choice]');
      if (!choice || !f.contains(choice)) return;
      buttons.forEach(b => b.setAttribute('aria-pressed', String(b === choice)));
      const ok = choice.dataset.choice === f.dataset.answer;
      row.dataset.solved = ok ? 'yes' : 'no';
      f.querySelector('[aria-live]').textContent = ok ? 'Correct.' : 'Try again. Check the two source cards.';
      f.querySelector('.print-reason').hidden = !ok;
      update();
    });
  });
  reset.addEventListener('click', () => {
    rows.forEach(row => {
      row.dataset.solved = 'no';
      row.querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed','false'));
      row.querySelector('[aria-live]').textContent = '';
      row.querySelector('.print-reason').hidden = true;
    });
    update();
    rows[0].querySelector('button').focus();
  });
  reset.hidden = total.hidden = false;
  update();
})();
