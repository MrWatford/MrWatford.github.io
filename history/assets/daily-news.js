(() => {
  const panel = document.getElementById('daily-student-news');
  const mount = document.getElementById('daily-news-player');
  const control = panel?.querySelector('summary');
  if (!control || !mount) return;
  const preview = panel.querySelector('.news-preview');
  const image = preview.querySelector('img');
  const host = preview.querySelector('.news-host-badge');
  const showHost = () => {
    host.hidden = false;
    preview.classList.toggle('host-only', image.hidden);
  };
  host.querySelector('img').addEventListener('error', () => { host.hidden = true; });
  const videoId = /^[A-Za-z0-9_-]{11}$/;
  const stale = 7 * 24 * 60 * 60 * 1000;
  let current = preview.dataset.episode;
  let published = Date.parse(preview.dataset.published);
  let pending;
  function usePendingEpisode() {
    if (!pending) return;
    ({ id: current, date: published } = pending);
    pending = null;
    image.alt = 'YouTube thumbnail for the latest World from A to Z upload';
    image.src = 'https://i.ytimg.com/vi/' + current + '/mqdefault.jpg';
    image.hidden = false;
    showHost();
  }
  image.addEventListener('error', () => { image.hidden = true; showHost(); });
  if (image.complete && !image.naturalWidth) { image.hidden = true; showHost(); }
  const refreshed = new AbortController();
  const timer = setTimeout(() => refreshed.abort(), 5000);
  const url = 'https://raw.githubusercontent.com/MrWatford/MrWatford.github.io/history-news-data/episode.json';
  fetch(url, { credentials: 'omit', signal: refreshed.signal, referrerPolicy: 'no-referrer' })
    .then(r => {
      if (!r.ok) throw Error('News feed unavailable');
      return r.json();
    })
    .then(episode => {
      const date = Date.parse(episode.published);
      if (episode.channel !== 'UCVRaEwN-NRazng2d1-TKzQQ' || typeof episode.id !== 'string' ||
        !videoId.test(episode.id) || !Number.isFinite(date) || date < published || date > Date.now() + 600000) return;
      if (episode.id === current) return;
      if (Date.now() - date < stale) {
        pending = { id: episode.id, date };
        if (!panel.open) usePendingEpisode();
      }
    })
    .catch(() => {})
    .finally(() => clearTimeout(timer));
  if (Date.now() - published >= stale) { image.hidden = true; showHost(); }
  const launch = (playNow) => {
    if (mount.firstChild) return;
    if (!panel.open) usePendingEpisode();
    const player = document.createElement('iframe');
    // The broadcaster's official uploads playlist starts with its newest upload.
    const params = new URLSearchParams({
      listType: 'playlist', list: 'UUVRaEwN-NRazng2d1-TKzQQ',
      autoplay: playNow ? '1' : '0', rel: '0', playsinline: '1',
    });
    const displayEpisode = videoId.test(current) && Date.now() - published < stale;
    const target = displayEpisode ? current : 'videoseries';
    if (displayEpisode) { params.delete('list'); params.delete('listType'); }
    player.src = 'https://www.youtube-nocookie.com/embed/' + target + '?' + params;
    player.title = 'The World from A to Z with Carl Azuz, latest uploads';
    player.referrerPolicy = 'strict-origin-when-cross-origin';
    player.allow = (playNow ? 'autoplay; ' : '') + 'encrypted-media; picture-in-picture; fullscreen';
    player.allowFullscreen = true;
    mount.append(player);
  };
  control.addEventListener('click', (event) => {
    // A mouse, touch, or keyboard activation explicitly asks to play.
    if (event.isTrusted && !panel.open) launch(true);
  });
  panel.addEventListener('toggle', () => {
    control.setAttribute('aria-label', 'Daily Student News with Carl Azuz: ' + (panel.open ? 'Close player' : 'Play latest episode'));
    if (panel.open) launch(false);
    else {
      mount.replaceChildren();
      usePendingEpisode();
    }
  });
})();
