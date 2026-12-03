// Anchor navigation remains usable without JavaScript.
const links = [...document.querySelectorAll('.section-nav a')];
const sections = [...document.querySelectorAll('main > section[id]')];
let queued = false;
function updateNavigation() {
  queued = false;
  const threshold = document.querySelector('.section-nav').offsetHeight + 30;
  let current = sections[0];
  for (const section of sections) {
    if (section.getBoundingClientRect().top <= threshold) current = section;
  }
  if (window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 2) current = sections.at(-1);
  for (const link of links) {
    if (link.hash === `#${current.id}`) link.setAttribute('aria-current', 'true');
    else link.removeAttribute('aria-current');
  }
}
function queueNavigation() {
  if (queued) return;
  queued = true;
  requestAnimationFrame(updateNavigation);
}
addEventListener('scroll', queueNavigation, {passive: true});
addEventListener('resize', queueNavigation);
addEventListener('load', queueNavigation);
updateNavigation();

// Keep the current section when switching languages, including back/forward navigation.
function updateLanguageLinks() {
  document.querySelectorAll('.language-nav a').forEach(link => {
    const url = new URL(link.href);
    url.hash = location.hash;
    link.href = url.href;
  });
}
addEventListener('hashchange', updateLanguageLinks);
updateLanguageLinks();

// Existing approved film: arrival once, then the continuous idle clip.
(() => {
  const stage = document.querySelector('.guide-poster');
  const arrival = document.getElementById('guide-arrival');
  const idle = document.getElementById('guide-idle');
  const control = document.querySelector('.film-toggle');
  if (!stage || !arrival || !idle || !control) return;
  let active = arrival;
  let wantsPlayback = true;
  let idleRequested = false;
  let failed = false;
  const rect = stage.getBoundingClientRect();
  let inView = rect.bottom > 0 && rect.top < innerHeight;
  for (const video of [arrival, idle]) {
    video.muted = true;
    video.defaultMuted = true;
    video.playsInline = true;
  }
  function labels() {
    const playing = !active.paused && !active.ended;
    control.classList.toggle('is-playing', playing);
    control.setAttribute('aria-label', playing ? control.dataset.pause : control.dataset.play);
  }
  function showFallback() {
    failed = true;
    arrival.pause();
    idle.pause();
    stage.classList.add('film-error');
    control.hidden = true;
  }
  function syncPlayback() {
    if (failed) return;
    if (active.error || active.dataset.failed) { showFallback(); return; }
    if (!wantsPlayback || !inView || document.hidden) {
      active.pause();
      labels();
      return;
    }
    if (active.paused) active.play().catch(labels);
  }
  function requestIdle() {
    if (idleRequested) return;
    idleRequested = true;
    idle.preload = 'auto';
    idle.load();
  }
  arrival.addEventListener('playing', requestIdle, {once: true});
  arrival.addEventListener('ended', () => {
    requestIdle();
    active = idle;
    syncPlayback();
  });
  idle.addEventListener('playing', () => {
    // Hold the arrival's final frame until an idle frame is ready to display.
    const reveal = () => {
      idle.classList.add('is-active');
      arrival.classList.remove('is-active');
    };
    if (idle.requestVideoFrameCallback) idle.requestVideoFrameCallback(reveal);
    else reveal();
  });
  control.addEventListener('click', () => {
    wantsPlayback = active.paused;
    syncPlayback();
  });
  for (const video of [arrival, idle]) {
    video.addEventListener('play', labels);
    video.addEventListener('pause', labels);
    const onError = () => {
      video.dataset.failed = 'true';
      if (video === active) showFallback();
    };
    video.addEventListener('error', onError);
    video.querySelectorAll('source').forEach(source => source.addEventListener('error', onError));
  }
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(entries => {
      inView = entries[0].isIntersecting;
      syncPlayback();
    }, {threshold: 0.08}).observe(stage);
  }
  document.addEventListener('visibilitychange', syncPlayback);
  labels();
  syncPlayback();
})();
