// Affiche l'e-mail et le téléphone au chargement de la page.
// Ils ne sont écrits nulle part en clair dans le HTML : les robots qui
// collectent les adresses en lisant le code de la page ne les trouvent pas.
// Pour changer une coordonnée : modifier les morceaux ci-dessous (ils sont à l'envers).

import { t } from './i18n.js';

const reverse = (s) => s.split('').reverse().join('');

// E-mail : identifiant, puis domaine en deux morceaux
const EMAIL_PARTS = ['54linuocetsitpab', 'liamg', 'moc'];
// Téléphone : indicatif puis numéro, chaque morceau à l'envers
const PHONE_PARTS = ['33+', '6', '01', '96', '78', '70'];

function buildEmail() {
  const [user, domain, tld] = EMAIL_PARTS.map(reverse);
  return user + String.fromCharCode(64) + domain + '.' + tld;
}

function buildPhone() {
  const parts = PHONE_PARTS.map(reverse);
  return { international: parts.join(''), national: '0' + parts.slice(1).join(' ') };
}

// Remplace chaque emplacement par un vrai lien cliquable
function fill(selector, href, text, trackId) {
  document.querySelectorAll(selector).forEach((slot) => {
    const a = document.createElement('a');
    a.className = slot.className;
    a.href = href;
    a.textContent = text;
    a.dataset.goatcounterClick = trackId;
    // Titre fixe : sans lui, GoatCounter enverrait le texte du lien (l'adresse ou le numéro)
    a.dataset.goatcounterTitle = trackId;
    slot.replaceWith(a);
  });
}

async function copyText(button, value) {
  try {
    await navigator.clipboard.writeText(value);
    button.textContent = t('copied');
  } catch {
    button.textContent = t('copyFailed');
  }
  window.setTimeout(() => {
    button.textContent = t('copy');
  }, 1800);
}

export function initContact() {
  const email = buildEmail();
  const phone = buildPhone();
  fill('[data-contact="email"]', 'mailto:' + email, email, 'contact-email');
  fill('[data-contact="phone"]', 'tel:' + phone.international, phone.national, 'contact-telephone');

  const values = { email, phone: phone.national };
  const labels = { email: t('copyEmail'), phone: t('copyPhone') };
  if (navigator.clipboard && window.isSecureContext) {
    document.querySelectorAll('[data-copy]').forEach((button) => {
      const key = button.dataset.copy;
      button.hidden = false;
      button.textContent = t('copy');
      button.setAttribute('aria-label', labels[key]);
      button.addEventListener('click', () => copyText(button, values[key]));
    });
  }
}
