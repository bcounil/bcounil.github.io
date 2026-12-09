// Page Projets : filtres Tous, Perso, BTS (gardés dans l'adresse, donc partageables)
// et aperçu qui suit la souris au survol d'un projet.

import { t } from './i18n.js';

const { gsap } = window;

export function initFilters(motion) {
  const filters = [...document.querySelectorAll('.filter[data-filter]')];
  const items = [...document.querySelectorAll('.projects-list > li[data-type]')];
  const status = document.querySelector('[data-filter-status]');
  if (!filters.length || !items.length) return;

  function apply(type, animate) {
    const valid = ['perso', 'bts'].includes(type) ? type : 'tous';
    filters.forEach((f) => f.setAttribute('aria-current', String(f.dataset.filter === valid)));
    const shown = [];
    items.forEach((li) => {
      const visible = valid === 'tous' || li.dataset.type === valid;
      li.hidden = !visible;
      if (visible) shown.push(li);
    });
    if (status) status.textContent = t('projectsShown')(shown.length);
    if (animate && motion) {
      gsap.fromTo(shown, { opacity: 0, y: 16 }, { opacity: 1, y: 0, duration: 0.6, ease: 'power3.out', stagger: 0.05 });
    }
  }

  apply(new URLSearchParams(location.search).get('type'), false);

  filters.forEach((f) => {
    f.addEventListener('click', (e) => {
      e.preventDefault();
      const type = f.dataset.filter;
      const url = type === 'tous' ? location.pathname : `${location.pathname}?type=${type}`;
      history.replaceState(null, '', url);
      apply(type, true);
    });
  });
}

// Aperçu de l'illustration du projet survolé, qui suit la souris
export function initPreview() {
  const list = document.querySelector('.projects-list');
  const preview = document.querySelector('.preview');
  const cursor = document.querySelector('.preview-cursor');
  if (!list || !preview || !window.matchMedia('(hover: hover) and (pointer: fine) and (min-width: 56rem)').matches) return;

  const track = preview.querySelector('.preview-track');
  const count = track.children.length;
  const px = gsap.quickTo(preview, 'x', { duration: 0.7, ease: 'power3' });
  const py = gsap.quickTo(preview, 'y', { duration: 0.7, ease: 'power3' });
  const cx = gsap.quickTo(cursor, 'x', { duration: 0.35, ease: 'power3' });
  const cy = gsap.quickTo(cursor, 'y', { duration: 0.35, ease: 'power3' });
  gsap.set([preview, cursor], { xPercent: -50, yPercent: -50, scale: 0 });

  window.addEventListener('pointermove', (e) => {
    px(e.clientX); py(e.clientY);
    cx(e.clientX); cy(e.clientY);
  });

  list.querySelectorAll('.project-row').forEach((row) => {
    row.addEventListener('pointerenter', () => {
      const index = Number(row.dataset.index);
      gsap.to(track, { yPercent: (-100 / count) * index, duration: 0.6, ease: 'power3.out' });
      gsap.to([preview, cursor], { scale: 1, duration: 0.45, ease: 'power3.out' });
    });
  });
  list.addEventListener('pointerleave', () => {
    gsap.to([preview, cursor], { scale: 0, duration: 0.4, ease: 'power3.out' });
  });
}
