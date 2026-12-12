(() => {
  for (const panel of document.querySelectorAll('[data-theater-player]')) {
    const button = panel.querySelector('button');
    const mount = panel.querySelector('.cinema-mount');
    if (!button || !mount) continue;
    const source = panel.dataset.src;
    if (!/^https:\/\/www\.youtube-nocookie\.com\/embed\/[\w-]{11}$/.test(source)) continue;
    button.hidden = false;
    button.addEventListener('click', () => {
      if (mount.firstChild) {
        mount.replaceChildren();
        button.textContent = 'Load video player';
        return;
      }
      const player = document.createElement('iframe');
      player.src = source + '?autoplay=0&playsinline=1&rel=0';
      player.title = document.querySelector('h1').textContent + ' film player';
      player.referrerPolicy = 'strict-origin-when-cross-origin';
      player.allow = 'encrypted-media; picture-in-picture; fullscreen';
      player.allowFullscreen = true;
      mount.append(player);
      button.textContent = 'Close video player';
    });
  }
})();
