// Textes produits par le JavaScript, rangés par langue.
// Pour la future version anglaise : remplir le bloc « en » (voir README).

const strings = {
  fr: {
    copy: 'Copier',
    copied: 'Copié',
    copyFailed: 'Échec',
    copyEmail: 'Copier mon adresse e-mail',
    copyPhone: 'Copier mon numéro de téléphone',
    greetings: ['Bonjour', 'Hello', 'Hola', 'Hallo', 'Ciao', 'Olá'],
    projectsShown: (n) => (n > 1 ? `${n} projets affichés` : `${n} projet affiché`),
    // Nom affiché sur le rideau quand on part vers chaque page
    pages: {
      '/': 'Accueil',
      '/parcours/': 'Parcours',
      '/competences/': 'Compétences',
      '/projets/': 'Projets',
      '/projets/automat/': 'AutoMat',
      '/projets/outils-support/': 'Outils de support',
      '/projets/reveil-pc/': 'Réveil à distance',
      '/projets/tri-mails-ia/': 'Tri des mails',
      '/projets/labs-packet-tracer/': 'Labs réseau',
      '/projets/pare-feu-nftables/': 'Pare-feu nftables',
      '/projets/ce-site/': 'Ce site',
      '/contact/': 'Contact',
      '/mentions-legales.html': 'Mentions légales',
      '/donnees-personnelles.html': 'Données personnelles',
    },
  },
  en: {},
};

const lang = (document.documentElement.lang || 'fr').slice(0, 2);

export function t(key) {
  const table = strings[lang] || strings.fr;
  return table[key] ?? strings.fr[key] ?? key;
}

export function pageName(pathname) {
  const pages = t('pages');
  const clean = pathname.replace(/index\.html$/, '');
  return pages[clean] || pages[clean + '/'] || 'Baptiste Counil';
}

export const locale = lang === 'en' ? 'en-GB' : 'fr-FR';
