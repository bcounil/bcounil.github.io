// Interface commune : défilement fluide (Lenis), menu, bouton rond « Menu »,
// boutons magnétiques et heure locale du pied de page.

const { gsap, ScrollTrigger, Lenis } = window;
const canHover = () => window.matchMedia('(hover: hover) and (pointer: fine)').matches;

// ---------- Défilement fluide, seulement à la souris et au trackpad ----------
// Au doigt, le défilement du téléphone est conservé. Le clavier fonctionne normalement.
export function initSmoothScroll() {
  if (!Lenis || !canHover()) return null;
  const lenis = new Lenis({ anchors: true, autoRaf: false });
  lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.add((time) => lenis.raf(time * 1000));
  gsap.ticker.lagSmoothing(0);
  return lenis;
}

// ---------- Menu plein écran (<dialog>) ----------
// Les boutons utilisent « command » et « commandfor ». Pour les navigateurs qui ne les
// connaissent pas encore, on fait la même chose en JavaScript.
export function initDialogs(lenis) {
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
  document.querySelectorAll('dialog').forEach((dialog) => {
    if (!('closedBy' in HTMLDialogElement.prototype)) {
      dialog.addEventListener('click', (e) => { if (e.target === dialog) dialog.close(); });
    }
    // Le défilement de la page est suspendu tant que le menu est ouvert
    new MutationObserver(() => {
      if (!lenis) return;
      if (dialog.open) lenis.stop(); else lenis.start();
    }).observe(dialog, { attributes: true, attributeFilter: ['open'] });
    // Un lien du menu ferme le menu
    dialog.addEventListener('click', (e) => { if (e.target.closest('a')) dialog.close(); });
  });
}

// ---------- Bouton rond « Menu » qui apparaît quand l'en-tête a défilé ----------
export function initMenuButton(motion) {
  const fab = document.querySelector('.menu-fab');
  if (!fab) return;
  let shown = false;
  const update = () => {
    const show = window.scrollY > window.innerHeight * 0.35;
    if (show === shown) return;
    shown = show;
    if (motion) {
      if (show) fab.classList.add('is-visible');
      gsap.to(fab, {
        scale: show ? 1 : 0, duration: show ? 0.5 : 0.3, ease: show ? 'back.out(1.7)' : 'power2.in',
        onComplete: () => { if (!show) fab.classList.remove('is-visible'); },
      });
    } else {
      fab.classList.toggle('is-visible', show);
    }
  };
  update();
  window.addEventListener('scroll', update, { passive: true });
}

// ---------- Boutons magnétiques (souris uniquement) ----------
export function initMagnetic() {
  if (!canHover()) return;
  document.querySelectorAll('[data-magnetic]').forEach((el) => {
    const x = gsap.quickTo(el, 'x', { duration: 0.5, ease: 'power3.out' });
    const y = gsap.quickTo(el, 'y', { duration: 0.5, ease: 'power3.out' });
    const strength = el.classList.contains('btn-round') ? 0.35 : 0.25;
    el.addEventListener('pointermove', (e) => {
      const r = el.getBoundingClientRect();
      x((e.clientX - r.left - r.width / 2) * strength);
      y((e.clientY - r.top - r.height / 2) * strength);
    });
    el.addEventListener('pointerleave', () => {
      gsap.to(el, { x: 0, y: 0, duration: 0.9, ease: 'elastic.out(1, 0.35)' });
    });
  });
}

// ---------- Heure locale à Orléans, dans le pied de page ----------
export function initClock() {
  const clocks = document.querySelectorAll('[data-clock]');
  if (!clocks.length) return;
  const format = new Intl.DateTimeFormat('fr-FR', { hour: '2-digit', minute: '2-digit', timeZone: 'Europe/Paris' });
  const tick = () => {
    const now = format.format(new Date());
    clocks.forEach((el) => {
      el.textContent = now;
      el.setAttribute('datetime', now);
    });
  };
  tick();
  window.setInterval(tick, 15000);
}
