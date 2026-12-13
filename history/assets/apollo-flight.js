(() => {
  'use strict';
  const root = document.querySelector('[data-apollo-flight]');
  if (!root) return;
  const q = s => root.querySelector(s), scenes = [...root.querySelectorAll('[data-af-scene]')];
  const picks = [...root.querySelectorAll('[data-af-pick]')];
  const feedback = q('[data-af-feedback]'), prompt = q('[data-af-prompt]');
  const review = q('[data-af-review]'), prev = q('[data-af-prev]'), next = q('[data-af-next]');
  const buttons = root.querySelector('.af-buttons');
  let phase = 0, shown = 0;
  function show(i, animate = false) {
    shown = i;
    scenes.forEach((scene, n) => {
      scene.hidden = n !== i;
      scene.classList.toggle('af-enter', n === i && animate);
    });
    prev.disabled = i === 0;
    next.disabled = i === scenes.length - 1;
  }
  function progress() {
    q('progress').value = phase;
    q('[data-af-count]').textContent = phase + ' of ' + scenes.length + ' phases recorded';
  }
  picks.forEach(button => button.addEventListener('click', () => {
    if (phase >= scenes.length || button.getAttribute('aria-disabled') === 'true') return;
    if (scenes[phase].dataset.afScene !== button.dataset.afPick) {
      feedback.textContent = 'Not yet. Think about where the crew is and what has to happen before the next event.';
      return;
    }
    button.setAttribute('aria-disabled', 'true');
    show(phase, true);
    phase++;
    progress();
    if (phase === scenes.length) {
      buttons.hidden = true;
      prompt.textContent = 'Flight sequence complete';
      feedback.textContent = 'All five events recorded. Use Previous scene or Next scene to review.';
      review.hidden = false;
      prev.focus();
      document.dispatchEvent(new CustomEvent('history:apollo-11-checkpoint', {detail:'flight'}));
    } else {
      prompt.textContent = 'What happened next?';
      feedback.textContent = scenes[shown].querySelector('h3').textContent + ' recorded. Choose the next event.';
      const following = picks.find(b=>b.getAttribute('aria-disabled')!=='true');
      following.focus();
    }
  }));
  prev.addEventListener('click', () => {
    if (phase !== scenes.length || shown === 0) return;
    show(shown - 1);
    if (prev.disabled) next.focus();
  });
  next.addEventListener('click', () => {
    if (phase !== scenes.length || shown === scenes.length - 1) return;
    show(shown + 1);
    if (next.disabled) prev.focus();
  });
  q('[data-af-reset]').addEventListener('click', () => {
    phase = 0;
    picks.forEach(b => b.removeAttribute('aria-disabled'));
    buttons.hidden = false;
    review.hidden = true;
    prompt.textContent = 'What happened first?';
    feedback.textContent = 'Flight sequence reset.';
    show(0);
    progress();
    picks[0].focus();
  });
  q('[data-af-controls]').hidden = false;
  show(0);
  progress();
})();
