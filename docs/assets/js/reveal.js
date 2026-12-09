// Révélations au défilement (GSAP, ScrollTrigger et SplitText).
//   data-hero              : contenu du haut de page, animé à l'arrivée
//   data-reveal="words"    : titre révélé mot par mot
//   data-reveal="lines"    : grande phrase révélée ligne par ligne
//   data-reveal="fade"     : bloc qui apparaît en fondu
//   data-reveal="stagger"  : liste dont les éléments apparaissent l'un après l'autre
//   data-reveal="image"    : image qui se découvre
//   data-reveal-item       : cartes et lignes, révélées par petits groupes
//   data-count             : nombre qui défile jusqu'à sa valeur

import { locale } from './i18n.js';

const { gsap, ScrollTrigger, SplitText } = window;
const START = 'top 88%';

// Découpe un texte, puis rend le HTML d'origine une fois l'animation finie
function splitAnim(el, type, vars) {
  const split = SplitText.create(el, {
    type: type === 'chars' ? 'lines,chars' : type,
    mask: type === 'chars' ? 'lines' : type,
    linesClass: 'split-mask-line',
  });
  const targets = split[type];
  gsap.set(el, { opacity: 1 });
  return gsap.from(targets, {
    yPercent: 115,
    duration: 1,
    ease: 'power4.out',
    stagger: type === 'chars' ? 0.025 : type === 'words' ? 0.05 : 0.09,
    ...vars,
    onComplete: () => split.revert(),
  });
}

// Animation du haut de page, jouée quand le rideau se lève
export function buildIntro() {
  const tl = gsap.timeline({ paused: true });
  gsap.utils.toArray('[data-hero]').forEach((el, i) => {
    const position = i === 0 ? 0 : '<0.09';
    if (el.classList.contains('hero-name')) {
      tl.add(splitAnim(el, 'chars', { duration: 1.15 }), position);
    } else if (el.dataset.reveal === 'words') {
      tl.add(splitAnim(el, 'words', {}), position);
    } else {
      tl.fromTo(el, { opacity: 0, y: 24 }, { opacity: 1, y: 0, duration: 0.9, ease: 'power3.out' }, position);
    }
  });
  return tl;
}

export function initReveals() {
  gsap.utils.toArray('[data-reveal="words"]:not([data-hero]), [data-reveal="lines"]:not([data-hero])').forEach((el) => {
    const type = el.dataset.reveal;
    const anim = splitAnim(el, type, { paused: true });
    ScrollTrigger.create({ trigger: el, start: START, once: true, onEnter: () => anim.play() });
  });

  gsap.utils.toArray('[data-reveal="fade"]').forEach((el) => {
    gsap.from(el, {
      opacity: 0, y: 24, duration: 0.9, ease: 'power3.out',
      scrollTrigger: { trigger: el, start: START, once: true },
    });
  });

  gsap.utils.toArray('[data-reveal="stagger"]').forEach((list) => {
    gsap.from(list.children, {
      opacity: 0, y: 24, duration: 0.8, ease: 'power3.out', stagger: 0.07,
      scrollTrigger: { trigger: list, start: START, once: true },
    });
  });

  gsap.utils.toArray('[data-reveal="image"]').forEach((fig) => {
    const box = fig.querySelector('.media') || fig;
    const img = fig.querySelector('img');
    gsap.timeline({ scrollTrigger: { trigger: fig, start: 'top 92%', once: true } })
      .from(box, { clipPath: 'inset(12% 6% 12% 6% round 14px)', duration: 1.3, ease: 'power4.out' })
      .from(img, { scale: 1.15, duration: 1.6, ease: 'power3.out' }, 0);
  });

  const items = gsap.utils.toArray('[data-reveal-item]');
  if (items.length) {
    gsap.set(items, { opacity: 0, y: 40 });
    ScrollTrigger.batch(items, {
      start: 'top 92%',
      once: true,
      onEnter: (batch) => gsap.to(batch, { opacity: 1, y: 0, duration: 1, ease: 'power3.out', stagger: 0.1 }),
    });
  }

  initCounters();
  initParallax();
}

// Nombres qui défilent de 0 à leur valeur
function initCounters() {
  gsap.utils.toArray('[data-count]').forEach((el) => {
    const target = Number(el.dataset.count);
    const prefix = el.dataset.prefix || '';
    const state = { value: 0 };
    const render = () => { el.textContent = prefix + Math.round(state.value).toLocaleString(locale); };
    render();
    gsap.to(state, {
      value: target, duration: 1.8, ease: 'power3.out', onUpdate: render,
      scrollTrigger: { trigger: el, start: 'top 92%', once: true },
    });
  });
}

// Léger effet de profondeur sur le nom de l'accueil et les images de projets
function initParallax() {
  const name = document.querySelector('.hero-name');
  if (name) {
    gsap.to(name, {
      yPercent: 18, ease: 'none',
      scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true },
    });
  }
  gsap.utils.toArray('.work-card .media img').forEach((img) => {
    gsap.fromTo(img, { yPercent: -3, scale: 1.07 }, {
      yPercent: 3, ease: 'none',
      scrollTrigger: { trigger: img, start: 'top bottom', end: 'bottom top', scrub: true },
    });
  });
}
