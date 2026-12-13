(() => {
  'use strict';
  const root = document.querySelector('[data-normandy-archive]');
  if (!root) return;
  const q = s => root.querySelector(s);
  const picks = [...root.querySelectorAll('[data-na-pick]')];
  const slots = [...root.querySelectorAll('[data-na-slot]')];
  const answers = [...root.querySelectorAll('[data-na-answer]')];
  const review = q('[data-na-review]'), status = q('[data-na-status]');
  const order = ['liberation', 'nurse', 'arrival'];
  const labels = ['7 June · Bayeux is liberated', '14 June · Nurse prepares supplies', '14 July · Families arrive from Caen'];
  const placeholders = slots.map(x => x.textContent);
  const reset = q('[data-na-reset]');
  let position = 0, finished = false;
  picks.forEach(button => {
    button.hidden = false;
    button.addEventListener('click', () => {
      if (position >= order.length || button.getAttribute('aria-disabled') === 'true') return;
      if (button.dataset.naPick !== order[position]) {
        status.textContent = 'Not yet. Compare the dates on the cards you haven’t filed.';
        return;
      }
      slots[position].textContent = labels[position];
      slots[position].classList.add('na-filed');
      position++;
      button.setAttribute('aria-disabled', 'true');
      status.textContent = position === order.length ? 'All three records are filed. Check what the film can tell you.' : position + ' of 3 records filed.';
      if (position === order.length) {
        review.hidden = false;
        review.querySelector('h3').focus();
      }
    });
  });
  answers.forEach(button => button.addEventListener('click', () => {
    if (finished || position !== order.length) return;
    if (button.dataset.naAnswer !== 'yes') {
      status.textContent = 'Look again. The catalogue describes their arrival, not when they went home.';
      return;
    }
    finished = true;
    status.textContent = 'Archive desk complete. The film documents one arrival, weeks after Bayeux was liberated.';
    answers.forEach(b => b.setAttribute('aria-disabled', 'true'));
    document.dispatchEvent(new CustomEvent('history:d-day-checkpoint', {detail: 'archive'}));
  }));
  reset.addEventListener('click', () => {
    position = 0;
    finished = false;
    review.hidden = true;
    [...picks, ...answers].forEach(b => b.removeAttribute('aria-disabled'));
    slots.forEach((slot, i) => {slot.textContent = placeholders[i];slot.classList.remove('na-filed');});
    status.textContent = 'Timeline tray cleared.';
    picks[0].focus();
  });
  q('[data-na-tray]').hidden = false;
  reset.hidden = false;
})();
