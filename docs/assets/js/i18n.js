// Textes produits par le JavaScript, rangés par langue.
// Pour la future version anglaise : remplir le bloc « en » puis créer docs/en/index.html
// avec <html lang="en">. Le bon bloc est choisi automatiquement selon la langue de la page.

const strings = {
  fr: {
    copy: 'Copier',
    copied: 'Copié',
    copyFailed: 'Échec',
    copyEmail: 'Copier mon adresse e-mail',
    copyPhone: 'Copier mon numéro de téléphone',
    menu: 'Menu',
    close: 'Fermer',
  },
  en: {
    copy: 'Copy',
    copied: 'Copied',
    copyFailed: 'Failed',
    copyEmail: 'Copy my email address',
    copyPhone: 'Copy my phone number',
    menu: 'Menu',
    close: 'Close',
  },
};

const lang = (document.documentElement.lang || 'fr').slice(0, 2);

export function t(key) {
  const table = strings[lang] || strings.fr;
  return table[key] ?? strings.fr[key] ?? key;
}

export const locale = lang === 'en' ? 'en-GB' : 'fr-FR';
