export function bindInput(field, actions) {
  let keyHeld = false;
  let pointerId = null;
  let pendingPresses = 0;
  const isInteractive = target => Boolean(target?.closest?.('button, a, input, select, textarea, [contenteditable]'));

  function clear() {
    keyHeld = false;
    pointerId = null;
    pendingPresses = 0;
  }

  window.addEventListener('keydown', event => {
    if (event.code === 'Escape' && !event.repeat) {
      if (actions.escape()) event.preventDefault();
      return;
    }
    if (event.code !== 'Space' || event.altKey || event.ctrlKey || event.metaKey) return;
    if (actions.playing()) {
      if (!event.repeat && isInteractive(event.target)) return;
      event.preventDefault();
      if (!event.repeat && !keyHeld) {
        keyHeld = true;
        pendingPresses++;
      }
    } else if (!event.repeat && !isInteractive(event.target)) {
      const action = actions.restart();
      if (action) event.preventDefault();
      if (action === 'hold') keyHeld = true;
    }
  });

  window.addEventListener('keyup', event => {
    if (event.code !== 'Space') return;
    if (keyHeld && actions.playing()) event.preventDefault();
    keyHeld = false;
  });

  field.addEventListener('pointerdown', event => {
    if (!actions.playing() || event.button !== 0 || pointerId !== null) return;
    event.preventDefault();
    pointerId = event.pointerId;
    pendingPresses++;
    field.setPointerCapture(event.pointerId);
  });

  function release(event) {
    if (pointerId === event.pointerId) pointerId = null;
  }

  window.addEventListener('pointerup', release);
  window.addEventListener('pointercancel', release);
  field.addEventListener('lostpointercapture', release);
  window.addEventListener('blur', () => {
    clear();
    actions.suspend();
  });
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      clear();
      actions.suspend();
    }
  });
  return {
    clear,
    get thrust() { return keyHeld || pointerId !== null; },
    takePresses() {
      const presses = pendingPresses;
      pendingPresses = 0;
      return presses;
    },
  };
}
