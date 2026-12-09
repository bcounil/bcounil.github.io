// Écran « Bonjour » (premier passage) et rideau de transition entre les pages.
// Ce sont de vrais changements de page : le rideau couvre l'écran avant le départ,
// puis se lève sur la nouvelle page en affichant son nom.

import { t, pageName } from './i18n.js';

const { gsap } = window;
const root = document.documentElement;

function store(action, key, value) {
  try {
    if (action === 'set') sessionStorage.setItem(key, value);
    if (action === 'remove') sessionStorage.removeItem(key);
  } catch {
    // Mémoire de session indisponible
  }
}

// Lève le rideau à l'arrivée. Appelle « reveal » au moment où la page apparaît.
export function playEntrance(reveal) {
  const curtain = document.querySelector('.curtain');
  const text = curtain?.querySelector('.curtain-text');
  const first = root.classList.contains('is-first');
  const entering = root.classList.contains('is-entering');
  store('remove', 'bc-nav');
  store('set', 'bc-visited', '1');

  if (!curtain || (!first && !entering)) {
    if (curtain) gsap.set(curtain, { y: 0, yPercent: 100 });
    reveal(0);
    return;
  }

  gsap.set(curtain, { y: 0, yPercent: 0 });
  const tl = gsap.timeline({
    onComplete: () => root.classList.remove('is-first', 'is-entering'),
  });

  if (first) {
    // Les salutations défilent, puis le rideau se lève (moins de 2 secondes)
    const words = t('greetings');
    text.textContent = words[0];
    tl.fromTo(text, { opacity: 0, y: 12 }, { opacity: 1, y: 0, duration: 0.35, ease: 'power2.out' });
    words.slice(1).forEach((word) => {
      tl.call(() => { text.textContent = word; }, null, '+=0.14');
    });
    tl.to({}, { duration: 0.2 });
  } else {
    text.textContent = pageName(location.pathname);
    gsap.set(text, { opacity: 1, y: 0 });
    tl.to({}, { duration: 0.25 });
  }

  tl.to(text, { opacity: 0, y: -16, duration: 0.3, ease: 'power2.in' })
    .to(curtain, { yPercent: -100, duration: 0.9, ease: 'power4.inOut' }, '-=0.1')
    .call(() => reveal(0), null, '-=0.45');
}

// Intercepte les liens internes pour jouer le rideau avant de changer de page
export function initLeave() {
  const curtain = document.querySelector('.curtain');
  const text = curtain?.querySelector('.curtain-text');
  if (!curtain) return;

  document.addEventListener('click', (event) => {
    if (event.defaultPrevented || event.button !== 0) return;
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    const link = event.target.closest('a[href]');
    if (!link || link.target || link.hasAttribute('download')) return;
    const url = new URL(link.href, location.href);
    if (url.origin !== location.origin) return;
    if (/\.(pdf|png|jpe?g|svg|webp)$/i.test(url.pathname)) return;
    const samePage = url.pathname === location.pathname;
    if (samePage && (url.hash || url.search === location.search)) return;
    if (samePage) return; // filtres de la page Projets : pas de rideau

    event.preventDefault();
    store('set', 'bc-nav', '1');
    text.textContent = pageName(url.pathname);
    const go = () => { window.location.href = url.href; };
    const fallback = window.setTimeout(go, 1200);
    gsap.timeline({ onComplete: () => { window.clearTimeout(fallback); go(); } })
      .set(curtain, { y: 0, yPercent: 100 })
      .set(text, { opacity: 0, y: 16 })
      .to(curtain, { yPercent: 0, duration: 0.7, ease: 'power3.inOut' })
      .to(text, { opacity: 1, y: 0, duration: 0.3, ease: 'power2.out' }, '-=0.25');
  });

  // Retour arrière depuis le cache du navigateur : on range le rideau
  window.addEventListener('pageshow', (event) => {
    if (event.persisted) {
      store('remove', 'bc-nav');
      gsap.set(curtain, { y: 0, yPercent: 100 });
    }
  });
}
