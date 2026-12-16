(() => {
  const notice = document.getElementById('science-fair-notice');
  if (!notice) return;
  const header = document.querySelector('.site-header');
  const close = notice.querySelector('.science-fair-close');
  const expiry = Date.parse('2027-03-10T06:00:00Z'); // Midnight after March 9 in America/Chicago.
  const key = 'watford-science-fair-2027-dismissed';

  function refresh() {
    let dismissed = notice.dataset.dismissed === 'true';
    try { dismissed ||= sessionStorage.getItem(key) === 'true'; } catch {}
    notice.hidden = dismissed || Date.now() >= expiry;
  }
  function dismiss() {
    notice.dataset.dismissed = 'true';
    try { sessionStorage.setItem(key, 'true'); } catch {}
    const hadFocus = notice.contains(document.activeElement);
    refresh();
    if (hadFocus) header?.querySelector('.brand')?.focus({ preventScroll: true });
  }
  if (header) {
    const placeBelowNavigation = () => {
      notice.style.setProperty('--science-fair-header-height', header.offsetHeight + 'px');
    };
    placeBelowNavigation();
    if ('ResizeObserver' in window) new ResizeObserver(placeBelowNavigation).observe(header);
    else window.addEventListener('resize', placeBelowNavigation);
  }
  close.addEventListener('click', dismiss);
  notice.addEventListener('keydown', (event) => {
    if (event.key !== 'Escape') return;
    event.preventDefault();
    event.stopPropagation();
    dismiss();
  });
  window.addEventListener('pageshow', refresh);
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible') refresh();
  });
  refresh();
})();
