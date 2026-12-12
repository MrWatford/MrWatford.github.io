(() => {
  const print = document.getElementById('study-print');
  if (!print || typeof window.print !== 'function') return;
  print.hidden = false;
  print.addEventListener('click', () => window.print());
})();
