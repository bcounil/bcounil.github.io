// Carte de mobilité : contour de la France, domicile et villes.
// La vue part de la France entière, zoome sur mon secteur (domicile, Orléans,
// Châteaudun sont à quelques kilomètres l'un de l'autre), puis recule
// pendant que les liaisons partent vers Bourges, Limoges et Strasbourg.

import { createTimeline, createDrawable, onScroll, stagger, utils } from '../vendor/anime.esm.min.js';

// Cadrages de la carte, en unités du SVG
const FULL = { x: 26, y: 33, w: 560, h: 534 };
const ZOOM_W = 66;
const ZOOM = { x: 264.3 - ZOOM_W / 2, y: 209.7 - (ZOOM_W * FULL.h / FULL.w) / 2, w: ZOOM_W, h: ZOOM_W * FULL.h / FULL.w };
const NEAR = ['orleans', 'chateaudun'];
const FAR = ['bourges', 'limoges', 'strasbourg'];

// Tailles voulues à l'écran, en pixels, quel que soit le zoom
const SIZE = { dot: 5.5, home: 7, ring: 2, link: 1.8, outline: 1.1, font: 14, halo: 4, gap: 11 };

export function initMap({ motion }) {
  const svg = document.querySelector('.map-svg');
  if (!svg) return;

  const france = svg.querySelector('.france');
  const links = new Map([...svg.querySelectorAll('.map-link')].map((el) => [el.dataset.to, el]));
  const cities = [...svg.querySelectorAll('.city')].map((g) => ({
    id: g.dataset.city,
    g,
    x: Number(g.dataset.x),
    y: Number(g.dataset.y),
    side: g.dataset.side,
    dot: g.querySelector('.city-dot'),
    pulse: g.querySelector('.city-pulse'),
    label: g.querySelector('.city-label'),
  }));
  const byId = Object.fromEntries(cities.map((c) => [c.id, c]));
  const view = { ...FULL };

  // Recalcule le cadrage et garde des tailles constantes à l'écran
  function applyView() {
    svg.setAttribute('viewBox', `${view.x} ${view.y} ${view.w} ${view.h}`);
    const width = svg.getBoundingClientRect().width || FULL.w;
    const u = view.w / width; // unités SVG par pixel écran
    france.style.strokeWidth = SIZE.outline * u;
    links.forEach((el) => { el.style.strokeWidth = SIZE.link * u; });
    for (const c of cities) {
      const r = (c.id === 'home' ? SIZE.home : SIZE.dot) * u;
      c.dot.setAttribute('r', r);
      c.dot.style.strokeWidth = SIZE.ring * u;
      c.pulse.setAttribute('r', r);
      c.pulse.style.strokeWidth = 1.5 * u;
      const gap = SIZE.gap * u;
      const lx = c.side === 'right' ? c.x + gap : c.side === 'left' ? c.x - gap : c.x;
      const ly = c.side === 'top' ? c.y - gap * 1.2 : c.y + SIZE.font * 0.35 * u;
      c.label.setAttribute('x', lx);
      c.label.setAttribute('y', ly);
      c.label.style.fontSize = `${SIZE.font * u}px`;
      c.label.style.strokeWidth = `${SIZE.halo * u}px`;
    }
  }

  applyView();
  if ('ResizeObserver' in window) {
    new ResizeObserver(applyView).observe(svg);
  }

  initInteractions(svg, cities, byId);

  if (motion) playIntro({ svg, france, links, byId, view, applyView });
}

// Survol, toucher et liste des villes.
// Le domicile, Orléans et Châteaudun sont très proches sur la carte : on retient
// toujours la ville la plus proche du doigt ou de la souris.
function initInteractions(svg, cities, byId) {
  const buttons = [...document.querySelectorAll('.city-btn')];
  let pinned = null;

  function show(id) {
    for (const c of cities) c.g.classList.toggle('is-active', c.id === id);
    for (const b of buttons) b.classList.toggle('is-active', b.dataset.city === id);
  }
  const reset = () => show(pinned);

  // Ville la plus proche d'un point de l'écran, à moins de « maxPx » pixels
  function nearest(clientX, clientY, maxPx) {
    const ctm = svg.getScreenCTM();
    if (!ctm) return null;
    const pt = new DOMPoint(clientX, clientY).matrixTransform(ctm.inverse());
    const pxPerUnit = ctm.a;
    let best = null;
    let bestDist = Infinity;
    for (const c of cities) {
      const d = Math.hypot(c.x - pt.x, c.y - pt.y) * pxPerUnit;
      if (d < bestDist) { best = c; bestDist = d; }
    }
    return bestDist <= maxPx ? best : null;
  }

  svg.addEventListener('pointermove', (e) => {
    if (e.pointerType !== 'mouse') return;
    const c = nearest(e.clientX, e.clientY, 22);
    if (c) show(c.id); else reset();
  });
  svg.addEventListener('pointerleave', reset);
  svg.addEventListener('click', (e) => {
    const c = nearest(e.clientX, e.clientY, 32);
    pinned = c && pinned !== c.id ? c.id : null;
    show(pinned);
  });

  for (const b of buttons) {
    const id = b.dataset.city;
    if (!byId[id]) continue;
    b.setAttribute('aria-pressed', 'false');
    b.addEventListener('mouseenter', () => show(id));
    b.addEventListener('mouseleave', reset);
    b.addEventListener('focus', () => show(id));
    b.addEventListener('blur', reset);
    b.addEventListener('click', () => {
      pinned = pinned === id ? null : id;
      for (const other of buttons) other.setAttribute('aria-pressed', String(other.dataset.city === pinned));
      show(pinned ?? id);
    });
  }

  // Un toucher en dehors de la carte et de la liste efface la ville épinglée
  document.addEventListener('click', (e) => {
    if (pinned && !svg.contains(e.target) && !e.target.closest('.city-btn')) {
      pinned = null;
      buttons.forEach((b) => b.setAttribute('aria-pressed', 'false'));
      show(null);
    }
  });
}

// Animation d'arrivée sur la carte, lancée quand elle entre à l'écran
function playIntro({ svg, france, links, byId, view, applyView }) {
  const [outline] = createDrawable(france);
  const near = NEAR.map((id) => byId[id]);
  const far = FAR.map((id) => byId[id]);
  const home = byId.home;
  const drawNear = NEAR.map((id) => createDrawable(links.get(id))[0]);
  const drawFar = FAR.map((id) => createDrawable(links.get(id))[0]);
  const allDots = [home, ...near, ...far].map((c) => c.dot);

  utils.set(france, { fillOpacity: 0 });
  utils.set(allDots, { scale: 0 });

  const pulses = (list) => list.map((c) => c.pulse);

  const tl = createTimeline({
    autoplay: onScroll({ target: svg, enter: 'bottom-=15% top', repeat: false, sync: 'play' }),
    defaults: { ease: 'outQuad' },
  });

  tl.add(outline, { draw: ['0 0', '0 1'], duration: 1100, ease: 'inOutSine' })
    .add(france, { fillOpacity: [0, 1], duration: 500 }, '-=450')
    // Zoom sur mon secteur
    .add(view, { ...pickView(ZOOM), duration: 700, ease: 'inOutCubic', onUpdate: applyView }, '-=200')
    .add(home.dot, { scale: [0, 1], duration: 380, ease: 'outBack' })
    .add(pulses([home]), { scale: [1, 3.2], opacity: [0.9, 0], duration: 750 }, '<<')
    .add(drawNear, { draw: ['0 0', '0 1'], duration: 450, delay: stagger(140) }, '-=350')
    .add(near.map((c) => c.dot), { scale: [0, 1], duration: 320, ease: 'outBack', delay: stagger(140) }, '-=200')
    .add(pulses(near), { scale: [1, 3.2], opacity: [0.9, 0], duration: 750, delay: stagger(140) }, '<<')
    // Pendant le zoom, les trois noms s'affichent un instant
    .call(() => [home, ...near].forEach((c) => c.g.classList.add('is-intro')), '<<')
    .call(() => [home, ...near].forEach((c) => c.g.classList.remove('is-intro')), '+=350')
    // Recul vers la France entière
    .add(view, { ...pickView(FULL), duration: 900, ease: 'inOutCubic', onUpdate: applyView }, '-=150')
    .add(drawFar, { draw: ['0 0', '0 1'], duration: 750, ease: 'inOutSine', delay: stagger(170) }, '-=300')
    .add(far.map((c) => c.dot), { scale: [0, 1], duration: 340, ease: 'outBack', delay: stagger(170) }, '-=420')
    .add(pulses(far), { scale: [1, 3.2], opacity: [0.9, 0], duration: 800, delay: stagger(170) }, '<<')
    .call(() => {
      // La pulsation continue du domicile passe ensuite par le CSS
      home.pulse.style.removeProperty('transform');
      home.pulse.style.removeProperty('opacity');
      home.g.classList.add('is-live');
    });
}

function pickView(v) {
  return { x: v.x, y: v.y, w: v.w, h: v.h };
}
