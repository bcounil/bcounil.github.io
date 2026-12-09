// Carte de mobilité : contour de la France, domicile et villes.
// La vue part de la France entière, zoome sur mon secteur (domicile, Orléans et
// Châteaudun sont à quelques kilomètres l'un de l'autre), puis recule pendant que
// les liaisons partent vers Bourges, Limoges et Strasbourg.

const { gsap, ScrollTrigger } = window;

// Cadrages de la carte, en unités du SVG
const FULL = { x: 26, y: 33, w: 560, h: 534 };
const ZOOM_W = 66;
const ZOOM = { x: 264.3 - ZOOM_W / 2, y: 209.7 - (ZOOM_W * FULL.h / FULL.w) / 2, w: ZOOM_W, h: ZOOM_W * FULL.h / FULL.w };
const NEAR = ['orleans', 'chateaudun'];
const FAR = ['bourges', 'limoges', 'strasbourg'];

// Tailles voulues à l'écran, en pixels, quel que soit le zoom
const SIZE = { dot: 5.5, home: 7, ring: 2, link: 1.8, outline: 1.1, font: 14, halo: 4, gap: 11 };

export function initMap(motion) {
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
    const u = view.w / width;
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
  if ('ResizeObserver' in window) new ResizeObserver(applyView).observe(svg);
  initInteractions(svg, cities, byId);
  if (motion && gsap && window.DrawSVGPlugin) playIntro({ svg, france, links, byId, view, applyView });
}

// Survol, toucher et liste des villes : on retient la ville la plus proche du doigt ou de la souris
function initInteractions(svg, cities, byId) {
  const buttons = [...document.querySelectorAll('.city-btn')];
  let pinned = null;

  function show(id) {
    for (const c of cities) c.g.classList.toggle('is-active', c.id === id);
    for (const b of buttons) b.classList.toggle('is-active', b.dataset.city === id);
  }
  const reset = () => show(pinned);

  function nearest(clientX, clientY, maxPx) {
    const ctm = svg.getScreenCTM();
    if (!ctm) return null;
    const pt = new DOMPoint(clientX, clientY).matrixTransform(ctm.inverse());
    let best = null;
    let bestDist = Infinity;
    for (const c of cities) {
      const d = Math.hypot(c.x - pt.x, c.y - pt.y) * ctm.a;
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

  document.addEventListener('click', (e) => {
    if (pinned && !svg.contains(e.target) && !e.target.closest('.city-btn')) {
      pinned = null;
      buttons.forEach((b) => b.setAttribute('aria-pressed', 'false'));
      show(null);
    }
  });
}

// Animation d'arrivée, lancée quand la carte entre à l'écran
function playIntro({ svg, france, links, byId, view, applyView }) {
  const home = byId.home;
  const near = NEAR.map((id) => byId[id]);
  const far = FAR.map((id) => byId[id]);
  const nearLinks = NEAR.map((id) => links.get(id));
  const farLinks = FAR.map((id) => links.get(id));
  const dots = (list) => list.map((c) => c.dot);
  const pulses = (list) => list.map((c) => c.pulse);

  gsap.set(france, { drawSVG: '0%', fillOpacity: 0 });
  gsap.set([...nearLinks, ...farLinks], { drawSVG: '0%' });
  gsap.set(dots([home, ...near, ...far]), { scale: 0 });

  const tl = gsap.timeline({ paused: true, defaults: { ease: 'power2.out' } });
  tl.to(france, { drawSVG: '100%', duration: 1.2, ease: 'power2.inOut' })
    .to(france, { fillOpacity: 1, duration: 0.6 }, '-=0.5')
    // Zoom sur mon secteur
    .to(view, { x: ZOOM.x, y: ZOOM.y, w: ZOOM.w, h: ZOOM.h, duration: 0.8, ease: 'power3.inOut', onUpdate: applyView }, '-=0.2')
    .to(home.dot, { scale: 1, duration: 0.4, ease: 'back.out(2)' })
    .fromTo(home.pulse, { scale: 1, opacity: 0.9 }, { scale: 3.2, opacity: 0, duration: 0.8 }, '<')
    .to(nearLinks, { drawSVG: '100%', duration: 0.5, stagger: 0.14 }, '-=0.35')
    .to(dots(near), { scale: 1, duration: 0.35, ease: 'back.out(2)', stagger: 0.14 }, '-=0.2')
    .fromTo(pulses(near), { scale: 1, opacity: 0.9 }, { scale: 3.2, opacity: 0, duration: 0.8, stagger: 0.14 }, '<')
    // Pendant le zoom, les trois noms s'affichent un instant
    .call(() => [home, ...near].forEach((c) => c.g.classList.add('is-intro')), null, '<')
    .call(() => [home, ...near].forEach((c) => c.g.classList.remove('is-intro')), null, '+=0.35')
    // Recul vers la France entière, puis liaisons lointaines
    .to(view, { x: FULL.x, y: FULL.y, w: FULL.w, h: FULL.h, duration: 1, ease: 'power3.inOut', onUpdate: applyView }, '-=0.15')
    .to(farLinks, { drawSVG: '100%', duration: 0.8, ease: 'power2.inOut', stagger: 0.18 }, '-=0.35')
    .to(dots(far), { scale: 1, duration: 0.35, ease: 'back.out(2)', stagger: 0.18 }, '-=0.45')
    .fromTo(pulses(far), { scale: 1, opacity: 0.9 }, { scale: 3.2, opacity: 0, duration: 0.8, stagger: 0.18 }, '<')
    .call(() => {
      // La pulsation continue du domicile passe ensuite par le CSS
      gsap.set(home.pulse, { clearProps: 'transform,opacity' });
      home.g.classList.add('is-live');
    });

  ScrollTrigger.create({ trigger: svg, start: 'top 80%', once: true, onEnter: () => tl.play() });
}
