// Point d'entrée de la page d'accueil.

import { initContact } from './contact.js';
import { initMap } from './map.js';
import { initMotion } from './motion.js';

const root = document.documentElement;
const motion = root.classList.contains('motion');
// Si le script arrive tard (connexion lente), le contenu de l'accueil est déjà
// réapparu tout seul : on ne rejoue pas l'animation d'arrivée.
const intro = performance.now() < 1900;

// ---------- En-tête : bordure au défilement, menu sur téléphone, section en cours ----------
function initHeader() {
  const header = document.querySelector('.site-header');
  const toggle = document.querySelector('.nav-toggle');
  const nav = document.getElementById('site-nav');

  const onScroll = () => header.classList.toggle('is-scrolled', window.scrollY > 8);
  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });

  const setOpen = (open) => {
    toggle.setAttribute('aria-expanded', String(open));
    nav.classList.toggle('is-open', open);
  };
  toggle.addEventListener('click', () => setOpen(toggle.getAttribute('aria-expanded') !== 'true'));
  nav.addEventListener('click', (e) => { if (e.target.closest('a')) setOpen(false); });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && nav.classList.contains('is-open')) {
      setOpen(false);
      toggle.focus();
    }
  });

  // Souligne dans le menu la section affichée à l'écran
  const links = new Map([...nav.querySelectorAll('a[href^="#"]')].map((a) => [a.getAttribute('href').slice(1), a]));
  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        const link = links.get(entry.target.id);
        if (!link) continue;
        if (entry.isIntersecting) {
          links.forEach((a) => { a.classList.remove('is-current'); a.removeAttribute('aria-current'); });
          link.classList.add('is-current');
          link.setAttribute('aria-current', 'true');
        }
      }
    }, { rootMargin: '-45% 0px -50% 0px' });
    links.forEach((_, id) => {
      const section = document.getElementById(id);
      if (section) observer.observe(section);
    });
  }
}

// ---------- Fenêtres de détail des projets ----------
// Les boutons utilisent les attributs « command » et « commandfor » du HTML.
// Pour les navigateurs qui ne les connaissent pas encore, on fait la même chose en JavaScript.
function initDialogs() {
  if (!('command' in HTMLButtonElement.prototype)) {
    document.querySelectorAll('button[commandfor]').forEach((button) => {
      button.addEventListener('click', () => {
        const dialog = document.getElementById(button.getAttribute('commandfor'));
        if (!dialog) return;
        const command = button.getAttribute('command');
        if (command === 'show-modal') dialog.showModal();
        if (command === 'close') dialog.close();
      });
    });
  }
  // Fermeture en touchant le fond, si « closedby » n'est pas géré
  if (!('closedBy' in HTMLDialogElement.prototype)) {
    document.querySelectorAll('dialog.project-dialog').forEach((dialog) => {
      dialog.addEventListener('click', (e) => { if (e.target === dialog) dialog.close(); });
    });
  }
}

initContact();
initHeader();
initDialogs();

if (motion) {
  root.classList.add('anim-ready');
  if (!intro) {
    // Contenu de l'accueil déjà visible : on le laisse tel quel
    document.querySelectorAll('[data-hero]').forEach((el) => { el.style.opacity = '1'; });
  }
  initMotion({ intro });
}

initMap({ motion });
