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
