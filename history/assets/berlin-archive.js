(() => {
  'use strict';
  const root = document.querySelector('[data-berlin-archive]');
  if (!root) return;
  const q = selector => root.querySelector(selector);
  const rounds = [...root.querySelectorAll('[data-bla-check]')];
  const next = q('[data-bla-next]'), feedback = q('[data-bla-feedback]');
  let index = 0, total = 0, answered = false;
  function meter() {
    q('progress').value = total;
    q('[data-bla-count]').textContent = total + ' of ' + rounds.length + ' checks';
  }
  function show(focus = false) {
    rounds.forEach((r, i) => {
      r.hidden = i !== index;
      r.querySelectorAll('button').forEach(button => button.removeAttribute('aria-disabled'));
    });
    feedback.textContent = '';
    answered = false;
    next.hidden = true;
    if (focus) rounds[index].querySelector('h3').focus();
  }
  rounds.forEach((round, i) => round.querySelectorAll('button').forEach(button => button.addEventListener('click', () => {
    if (i !== index || answered) return;
    if (button.dataset.blaAnswer !== round.dataset.blaCheck) {
      feedback.textContent = 'Try again. Check the date and purpose of each record. What could it have documented?';
      return;
    }
    answered = true;
    total++;
    meter();
    round.querySelectorAll('button').forEach(b => b.setAttribute('aria-disabled', 'true'));
    feedback.textContent = round.querySelector('template').content.textContent;
    if (total === rounds.length) {
      feedback.textContent += ' Berlin archive complete.';
      document.dispatchEvent(new CustomEvent('history:berlin-wall-checkpoint', {detail:'archive'}));
    } else {
      next.hidden = false;
    }
  })));
  next.addEventListener('click', () => {
    if (answered && index < rounds.length - 1) {
      index++;
      show(true);
    }
  });
  q('[data-bla-reset]').addEventListener('click', () => {
    index = total = 0;
    meter();
    show(true);
  });
  show();
  meter();
  q('[data-bla-console]').hidden = false;
})();
