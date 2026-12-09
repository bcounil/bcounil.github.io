// Point d'entrée de toutes les pages.

import { initContact } from './contact.js';
import { initFilters, initPreview } from './projects.js';
import { initMap } from './map.js';
import { initSmoothScroll, initDialogs, initMenuButton, initMagnetic, initClock } from './ui.js';
import { buildIntro, initReveals } from './reveal.js';
import { playEntrance, initLeave } from './transitions.js';

const root = document.documentElement;
const { gsap, ScrollTrigger, SplitText, DrawSVGPlugin } = window;
// Les animations ne tournent que si l'utilisateur ne demande pas à les réduire et si GSAP est chargé
const motion = root.classList.contains('motion') && Boolean(gsap && ScrollTrigger && SplitText);

function showEverything() {
  // Sans animation : tout le contenu est visible tout de suite
  root.classList.remove('motion', 'is-first', 'is-entering');
  root.classList.add('no-motion');
  document.querySelectorAll('[data-hero], [data-reveal], [data-reveal] > *, [data-reveal-item]').forEach((el) => {
    el.style.opacity = '';
    el.style.transform = '';
  });
}

// Attend les polices (pour découper les titres aux bons endroits), au plus 1,2 seconde
function fontsReady() {
  if (!document.fonts?.ready) return Promise.resolve();
  return Promise.race([document.fonts.ready, new Promise((resolve) => setTimeout(resolve, 1200))]);
}

function startStatic() {
  showEverything();
  initDialogs(null);
  initMenuButton(false);
  initClock();
  initFilters(false);
  initMap(false);
}

function startAnimated() {
  root.classList.add('anim-ready');
  gsap.registerPlugin(ScrollTrigger, SplitText);
  if (DrawSVGPlugin) gsap.registerPlugin(DrawSVGPlugin);

  const lenis = initSmoothScroll();
  initDialogs(lenis);
  initMenuButton(true);
  initMagnetic();
  initClock();
  initFilters(true);
  initPreview();
  initLeave();

  // Les animations sont préparées une fois les polices prêtes,
  // pendant que l'écran « Bonjour » ou le rideau est encore affiché.
  // Le résultat est rangé dans un objet : une animation GSAP a une méthode « then »,
  // et une promesse qui la renverrait directement attendrait la fin de l'animation.
  const ready = fontsReady().then(() => {
    const intro = buildIntro();
    initReveals();
    initMap(true);
    ScrollTrigger.refresh();
    return { intro };
  });
  ready.catch((error) => {
    console.error(error);
    showEverything();
  });
  playEntrance(() => ready.then(({ intro }) => intro.play()).catch(() => {}));
}

try {
  initContact();
  if (motion) startAnimated(); else startStatic();
} catch (error) {
  console.error(error);
  showEverything();
}
