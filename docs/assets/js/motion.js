// Animations de la page (anime.js v4).
// Elles ne sont lancées que si l'utilisateur n'a pas demandé à réduire les
// animations. Le contenu reste lisible même si ce fichier ne se charge pas.

import {
  animate,
  createTimeline,
  createDrawable,
  createMotionPath,
  onScroll,
  splitText,
  scrambleText,
  stagger,
  utils,
} from '../vendor/anime.esm.min.js';
import { locale } from './i18n.js';

const EASE = 'outExpo';
// Une animation démarre quand le haut de l'élément arrive à 88 % de la hauteur de l'écran.
// sync: 'play' : une fois lancée, elle va jusqu'au bout même si on fait défiler plus loin.
const ENTER = 'bottom-=12% top';

const whenVisible = (target) => onScroll({ target, enter: ENTER, repeat: false, sync: 'play' });

const formatNumber = (value, prefix = '') =>
  prefix + Math.round(value).toLocaleString(locale);

// ---------- Accueil ----------
function heroIntro() {
  const name = document.querySelector('.hero-name');
  const { chars } = splitText(name, { words: true, chars: true });
  utils.set(name, { opacity: 1 });
  utils.set(chars, { opacity: 0, y: '0.6em' });

  const tl = createTimeline({ defaults: { ease: EASE, duration: 800 } });
  tl.add('.status', { opacity: [0, 1], x: [-14, 0], duration: 600 })
    .add(chars, { opacity: [0, 1], y: ['0.6em', '0em'], duration: 750, delay: stagger(26) }, '-=420')
    .add('.hero-title', { opacity: [0, 1], y: [14, 0] }, '-=650')
    .add('.hero-pitch', { opacity: [0, 1], y: [14, 0] }, '-=680')
    .add('.hero-actions', { opacity: [0, 1], y: [14, 0] }, '-=680');

  topologyIntro(tl);
}

// Schéma réseau autour de la photo : liaisons tracées, équipements, puis trafic
function topologyIntro(tl) {
  const topo = document.querySelector('.topology');
  if (!topo) return;
  const core = [...topo.querySelectorAll('.topology-link.is-core')];
  const ring = [...topo.querySelectorAll('.topology-link:not(.is-core)')];
  const nodes = topo.querySelectorAll('.topology-node');
  const photo = topo.querySelector('.topology-photo img');
  const drawCore = core.flatMap((el) => createDrawable(el));
  const drawRing = ring.flatMap((el) => createDrawable(el));

  utils.set(topo, { opacity: 1 });
  utils.set(nodes, { opacity: 0, scale: 0.6 });
  utils.set(photo, { opacity: 0, scale: 0.85 });

  tl.add(photo, { opacity: [0, 1], scale: [0.85, 1], duration: 900 }, 250)
    .add(drawCore, { draw: ['0 0', '0 1'], duration: 650, ease: 'inOutSine', delay: stagger(70) }, 450)
    .add(nodes, { opacity: [0, 1], scale: [0.6, 1], duration: 600, delay: stagger(70) }, 750)
    .add(drawRing, { draw: ['0 0', '0 1'], duration: 600, ease: 'inOutSine', delay: stagger(90) }, 1100)
    .call(() => startPackets(topo, core), 1700);
}

// Petits paquets qui circulent sur les liaisons, seulement quand l'accueil est visible
function startPackets(topo, paths) {
  const packets = [...topo.querySelectorAll('.topology-packet')];
  const loops = packets.map((packet, i) => {
    const path = paths[(i * 2 + 1) % paths.length];
    const { translateX, translateY } = createMotionPath(path);
    return animate(packet, {
      translateX,
      translateY,
      opacity: [
        { to: 1, duration: 200 },
        { to: 1, duration: 900 },
        { to: 0, duration: 250 },
      ],
      duration: 1350,
      ease: 'inOutSine',
      delay: i * 650,
      loop: true,
      loopDelay: 900 + i * 300,
      reversed: i % 2 === 1,
    });
  });

  if ('IntersectionObserver' in window) {
    new IntersectionObserver(([entry]) => {
      loops.forEach((a) => (entry.isIntersecting ? a.play() : a.pause()));
    }).observe(topo);
  }
}

// ---------- Compteurs ----------
function metrics() {
  const list = document.querySelector('.metrics');
  if (!list) return;
  const items = list.querySelectorAll('.metric');
  animate(items, {
    opacity: [0, 1],
    y: [18, 0],
    duration: 700,
    ease: EASE,
    delay: stagger(90),
    autoplay: whenVisible(list),
  });
  list.querySelectorAll('[data-count]').forEach((el, i) => {
    counter(el, { delay: 120 + i * 90, autoplay: whenVisible(list) });
  });
}

// Fait défiler un nombre de 0 à sa valeur finale (écrite dans data-count)
function counter(el, { delay = 0, autoplay }) {
  const target = Number(el.dataset.count);
  const prefix = el.dataset.prefix || '';
  const state = { value: 0 };
  el.textContent = formatNumber(0, prefix);
  return animate(state, {
    value: target,
    duration: 1600,
    delay,
    ease: 'outExpo',
    autoplay,
    onUpdate: () => { el.textContent = formatNumber(state.value, prefix); },
  });
}

// ---------- Titres de section ----------
function sectionHeads() {
  document.querySelectorAll('[data-section-head]').forEach((head) => {
    const kicker = head.querySelector('.kicker');
    const title = head.querySelector('.section-title');
    const rest = [...head.children].filter((el) => el !== kicker && el !== title);
    const { words } = splitText(title, { words: true });

    utils.set(kicker, { opacity: 0 });
    utils.set(words, { opacity: 0, y: '0.5em' });
    if (rest.length) utils.set(rest, { opacity: 0, y: 14 });

    const tl = createTimeline({ autoplay: whenVisible(head), defaults: { ease: EASE } });
    tl.add(kicker, { opacity: [0, 1], duration: 250 })
      .add(kicker, { innerHTML: scrambleText({ chars: 'a-z0-9/' }), duration: 700 }, '<<')
      .add(words, { opacity: [0, 1], y: ['0.5em', '0em'], duration: 800, delay: stagger(70) }, '<<+=120');
    if (rest.length) {
      tl.add(rest, { opacity: [0, 1], y: [14, 0], duration: 800, delay: stagger(100) }, '-=650');
    }
  });
}

// ---------- Frise chronologique ----------
function timeline() {
  const wrap = document.querySelector('.timeline');
  if (!wrap) return;

  // La ligne se dessine au rythme du défilement
  const progress = wrap.querySelector('.timeline-progress');
  utils.set(progress, { scaleY: 0 });
  animate(progress, {
    scaleY: [0, 1],
    ease: 'linear',
    autoplay: onScroll({ target: wrap, enter: 'bottom-=20% top', leave: 'center bottom', sync: 0.4 }),
  });

  wrap.querySelectorAll('.timeline-item').forEach((item) => {
    const dot = item.querySelector('.timeline-dot');
    const card = item.querySelector('.card');
    const lines = item.querySelectorAll('.xp-list li');
    utils.set(dot, { scale: 0 });
    utils.set(card, { opacity: 0, x: -18 });
    utils.set(lines, { opacity: 0, x: -8 });

    createTimeline({ autoplay: whenVisible(item), defaults: { ease: EASE } })
      .add(dot, { scale: [0, 1], duration: 500, ease: 'outBack' })
      .add(card, { opacity: [0, 1], x: [-18, 0], duration: 800 }, '<<+=60')
      .add(lines, { opacity: [0, 1], x: [-8, 0], duration: 600, delay: stagger(60) }, '<<+=200');
  });
}

// ---------- Grilles de cartes (compétences, projets, formation, contact) ----------
// Chaque carte apparaît quand elle arrive à l'écran, avec un léger décalage par colonne.
function revealGrid(gridSelector, itemSelector, innerSelector) {
  document.querySelectorAll(gridSelector).forEach((grid) => {
    const items = [...grid.querySelectorAll(itemSelector)];
    const columns = () => getComputedStyle(grid).gridTemplateColumns.split(' ').filter(Boolean).length || 1;

    items.forEach((item, i) => {
      const inner = innerSelector ? item.querySelectorAll(innerSelector) : [];
      utils.set(item, { opacity: 0, y: 22 });
      if (inner.length) utils.set(inner, { opacity: 0, y: 8 });

      const tl = createTimeline({ autoplay: whenVisible(item), defaults: { ease: EASE } });
      tl.add(item, { opacity: [0, 1], y: [22, 0], duration: 850, delay: () => (i % columns()) * 110 });
      if (inner.length) {
        tl.add(inner, { opacity: [0, 1], y: [8, 0], duration: 500, delay: stagger(35) }, '<<+=250');
      }
    });
  });
}

// ---------- Certification Pix ----------
function pixScore() {
  const el = document.querySelector('.cert-score[data-count]');
  if (el) counter(el, { delay: 250, autoplay: whenVisible(el) });
}

// ---------- Mobilité : badge permis et liste des villes ----------
function mobility() {
  const licence = document.querySelector('.licence');
  const cities = document.querySelectorAll('.city-btn');
  if (!licence) return;
  utils.set([licence, ...cities], { opacity: 0, x: -14 });
  createTimeline({ autoplay: whenVisible(licence), defaults: { ease: EASE } })
    .add(licence, { opacity: [0, 1], x: [-14, 0], duration: 700 })
    .add(cities, { opacity: [0, 1], x: [-14, 0], duration: 650, delay: stagger(60) }, '<<+=150');
}

// Lance chaque bloc séparément : si l'un échoue, son contenu est réaffiché
function safely(fn, fallbackSelector) {
  try {
    fn();
  } catch (error) {
    console.error(error);
    if (fallbackSelector) {
      document.querySelectorAll(fallbackSelector).forEach((el) => {
        el.style.opacity = '';
        el.style.transform = '';
      });
    }
  }
}

export function initMotion({ intro }) {
  if (intro) {
    safely(heroIntro, '[data-hero]');
    safely(metrics, '.metric');
  }
  safely(sectionHeads, '[data-section-head], [data-section-head] *');
  safely(timeline, '.timeline *');
  safely(() => revealGrid('.skills-grid', '.skill-module', '.chip'), '.skill-module, .chip');
  safely(() => revealGrid('.projects-grid', '.project'), '.project');
  safely(() => revealGrid('.edu-list', '.edu-item'), '.edu-item');
  safely(() => revealGrid('.cert-list', '.cert'), '.cert');
  safely(() => revealGrid('.contact-list', '.contact-row'), '.contact-row');
  safely(pixScore);
  safely(mobility, '.licence, .city-btn');
}
