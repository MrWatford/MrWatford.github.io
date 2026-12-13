(() => {
  'use strict';
  const root = document.querySelector('[data-ww1-desk]');
  if (!root) return;
  const q = selector => root.querySelector(selector);
  const rounds = [...root.querySelectorAll('[data-wwd-round]')];
  const next = q('[data-wwd-next]'), status = q('[data-wwd-status]');
  let index = 0, total = 0, filed = false;
  function meter() {
    q('progress').value = total;
    q('[data-wwd-count]').textContent = total + ' of ' + rounds.length + ' filed';
  }
  function show(focus = false) {
    rounds.forEach((round, i) => {
      round.hidden = i !== index;
      round.querySelectorAll('button').forEach(b => b.removeAttribute('aria-disabled'));
    });
    filed = false;
    status.textContent = '';
    next.hidden = true;
    if (focus) rounds[index].querySelector('h3').focus();
  }
  rounds.forEach((round, i) => round.querySelectorAll('button').forEach(button =>
    button.addEventListener('click', () => {
      if (i !== index || filed) return;
      if (button.dataset.wwdAnswer !== round.dataset.wwdRound) {
        status.textContent = 'Try again. Read the captions and look for what the record actually shows or says.';
        return;
      }
      filed = true;
      total += 1;
      meter();
      round.querySelectorAll('button').forEach(b => b.setAttribute('aria-disabled', 'true'));
      status.textContent = round.querySelector('template').content.textContent;
      if (total === rounds.length) {
        status.textContent += ' Evidence desk complete.';
        document.dispatchEvent(new CustomEvent('history:world-war-i-checkpoint', {detail: 'records'}));
      } else {
        next.hidden = false;
      }
    })
  ));
  next.addEventListener('click', () => {
    if (!filed || index >= rounds.length - 1) return;
    index += 1;
    show(true);
  });
  q('[data-wwd-reset]').addEventListener('click', () => {
    index = total = 0;
    meter();
    show(true);
  });
  show();
  meter();
  q('[data-wwd-game]').hidden = false;
})();
