(() => {
  'use strict';
  const root = document.querySelector('[data-apollo-lab]');
  if (!root) return;
  const q = selector => root.querySelector(selector);
  const rounds = [...root.querySelectorAll('[data-aml-check]')];
  const next = q('[data-aml-next]'), feedback = q('[data-aml-feedback]');
  let index = 0, total = 0, answered = false;
  function meter() {
    q('progress').value = total;
    q('[data-aml-count]').textContent = total + ' of ' + rounds.length + ' checks';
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
    if (button.dataset.amlAnswer !== round.dataset.amlCheck) {
      feedback.textContent = 'Try again. Compare what you can see in the photos with what the catalogue tells you.';
      return;
    }
    answered = true;
    total++;
    meter();
    round.querySelectorAll('button').forEach(b => b.setAttribute('aria-disabled', 'true'));
    feedback.textContent = round.querySelector('template').content.textContent;
    if (total === rounds.length) {
      feedback.textContent += ' Sample lab complete.';
      document.dispatchEvent(new CustomEvent('history:apollo-11-checkpoint', {detail:'lab'}));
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
  q('[data-aml-reset]').addEventListener('click', () => {
    index = total = 0;
    meter();
    show(true);
  });
  show();
  meter();
  q('[data-aml-console]').hidden = false;
})();
