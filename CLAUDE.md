# Site vitrine de Baptiste Counil : consignes pour Claude Code

Site statique en plusieurs pages (HTML, CSS, JavaScript, sans framework ni étape de build) publié par
GitHub Pages depuis le dossier `docs/` de la branche `main`. Adresse : https://bcounil.github.io.
C'est le lien mis sur LinkedIn. Le propriétaire débute avec Git et GitHub : expliquer simplement, en français.

Seul `docs/` est publié. À la racine : `README.md`, `CLAUDE.md` et `TEMPO/` (ancien site rangé, non publié,
avec son propre `CLAUDE.md`). Ne rien ajouter d'autre à la racine.

Public visé : recruteurs pour une alternance Bac+3 en administration systèmes et réseaux (rentrée 2027),
et contacts professionnels. Ton professionnel, direct, à la première personne.

## Règle n°1 : confidentialité

Le dépôt, son historique Git et le site sont **publics**. Ce fichier aussi : il ne doit contenir aucun nom réel
d'outil, de service interne, de site, de ville ou de machine de l'employeur, même pour dire qu'il est interdit.

Ne jamais publier sans autorisation écrite de Baptiste :
- captures d'écran d'outils internes, numéros de tickets ou d'inventaire, noms d'agents ;
- noms des outils internes de l'employeur, nom exact des services internes, noms des sites distants ;
- chiffres internes (taille d'équipe, nombre de sites), délais de traitement ;
- détails techniques du labo du centre de formation : architecture, noms de domaine, de serveurs et de postes,
  plan d'adressage IP, nom du réseau WiFi, mots de passe ;
- adresse personnelle.

Autorisé par Baptiste (décembre 2026) : le nom de l'employeur et de l'établissement tels qu'ils figurent sur son CV,
la mention d'un parc d'environ 1 000 postes répartis sur plusieurs sites, sa commune et son département de résidence,
son e-mail et son téléphone (assemblés en JavaScript, jamais écrits en clair dans le HTML), le CV en PDF.

### Vérification de confidentialité

1. **En début de session**, avant toute modification, demander à Baptiste la liste des termes interdits.
   Il la garde dans une note privée, hors du dépôt. Ne jamais écrire ces termes dans un fichier du dépôt,
   un message de commit, un nom de branche ou une page du site.
2. Avant chaque commit, chercher ces termes (remplacer `terme1|terme2` par la liste reçue, avec `\b` autour des
   termes courts). La commande ne doit rien renvoyer, à part le texte des licences de polices (`OFL-*.txt`) :
   `grep -rniIE "terme1|terme2" --exclude-dir=.git .`
3. Chercher aussi les adresses IP, numéros de téléphone français, adresses e-mail et adresses MAC.
   Seule l'adresse de l'auteur de GSAP, dans l'en-tête de licence des fichiers `assets/vendor/*.min.js`, peut sortir :
   `grep -rnIE "\b([0-9]{1,3}\.){3}[0-9]{1,3}\b|(\+33 ?|\b0)[1-9]([ .-]?[0-9]{2}){4}\b|[A-Za-z0-9._%+-]+@[A-Za-z0-9-]+\.[A-Za-z.]{2,}|\b([0-9A-Fa-f]{2}[:-]){5}[0-9A-Fa-f]{2}\b" --exclude-dir=.git --exclude-dir=TEMPO .`

Si Baptiste ne donne pas la liste, faire seulement l'étape 3 et le lui signaler à la fin.

## Structure

Pages : `/` (accueil), `/parcours/`, `/competences/`, `/projets/` (liste), `/projets/<nom>/` (7 pages projet),
`/contact/`, `mentions-legales.html`, `donnees-personnelles.html`, `404.html`. Le README détaille chaque fichier.
- Chaque page reprend à l'identique la balise CSP, l'en-tête, le menu `<dialog id="menu">` et le pied de page.
  Une modification de l'un d'eux se fait dans toutes les pages.
- Chemins absolus partout (`/assets/...`, `/projets/...`), le site est servi à la racine du domaine.
- Les projets sont de vrais liens `<a href>`, jamais des boutons.
- Un seul `<h1>` par page.

## Conventions de contenu
- Français, phrases simples, voix active, première personne pour ce que Baptiste a fait.
- Pas de tiret long, pas de point-virgule dans les textes, pas de « · » entre des éléments, pas de flèche « → » dans les liens.
- Le CV est la source de vérité pour les expériences, la formation et les compétences.
- Compétences : pas de jauge ni de pourcentage. Repères E (entreprise), F (formation), P (projet),
  avec le texte caché `visually-hidden` correspondant.
- Projets : étiquette « Perso » ou « BTS » sur chaque projet, illustration SVG dessinée (pas d'image prise sur internet,
  pas de capture d'un outil du travail).

## Conventions de style
- Direction claire et éditoriale. Couleurs dans `:root` en haut de `style.css` :
  papier `--paper` #F2F0EB, encre `--ink` #141414, accent bleu `--accent` #1F4FE0,
  ambre `--signal` #E08A1E réservé au voyant « disponible » et au domicile sur la carte.
- Polices hébergées dans `assets/fonts/` : Inter Tight (titres et texte), Instrument Serif italique
  (un mot clé par grand titre, classe `serif`), IBM Plex Mono (étiquettes, dates, chiffres).
- Boutons en pilule, images à coins arrondis (14 px). Vérifier le rendu sur mobile (390 px), le contraste (AA)
  et la navigation au clavier.

## Animations
- GSAP **3.15.1** (ScrollTrigger, SplitText, DrawSVGPlugin) et Lenis **1.3.30**, chargés depuis `assets/vendor/`
  par des balises `<script defer>`, puis utilisés via `window.gsap`, `window.Lenis`. Ne pas passer à GSAP 4 ou Lenis 2
  sans relire le code.
- `early.js` pose `motion` seulement si `prefers-reduced-motion` ne demande pas de réduire les animations.
  Sans `motion` : aucune animation, pas de Lenis, pas de rideau, tout le contenu visible.
- Écran « Bonjour » au premier passage dans l'onglet (classe `is-first`), rideau avec le nom de la page à chaque
  navigation interne (classe `is-entering`). Repères `bc-visited` et `bc-nav` dans `sessionStorage`.
  Le nom affiché vient de `pages` dans `i18n.js`.
- Le rideau et les éléments `[data-hero]` ont un retour automatique à l'affichage par le CSS si les scripts
  ne se chargent pas.
- Attributs de révélation : `data-hero`, `data-reveal="words|lines|fade|stagger|image"`, `data-reveal-item`,
  `data-count`, `data-magnetic` (détail en tête de `reveal.js`).
- Lenis ne s'active qu'à la souris et au trackpad ; au doigt et au clavier, le défilement reste celui du navigateur.
- Piège connu : une animation GSAP a une méthode `then`. Ne jamais la renvoyer telle quelle depuis une promesse
  (la promesse attendrait la fin de l'animation) : la ranger dans un objet.

## Politique de sécurité du contenu (CSP)
Chaque page a, juste après la balise `viewport`, la même balise `<meta http-equiv="Content-Security-Policy" ...>`.
Une nouvelle page doit la reprendre à l'identique. Le navigateur bloque tout ce qu'elle n'autorise pas :
- pas d'attribut `style="..."`, de balise `<style>`, de script écrit dans la page ni d'attribut `onclick` :
  utiliser des classes de `style.css` (le JavaScript peut modifier `element.style`, c'est autorisé) ;
- seuls les fichiers du site sont chargés, y compris le script GoatCounter (`assets/js/count.js`) ;
  seul l'envoi du comptage sort du site, vers `bcounil.goatcounter.com` ;
- ajouter un service externe oblige à modifier la CSP dans toutes les pages, puis à vérifier qu'aucune erreur CSP
  n'apparaît dans la console du navigateur.

`frame-ancestors` ne fonctionne pas dans une balise meta et GitHub Pages ne permet pas d'ajouter d'en-têtes HTTP :
cette protection n'est pas possible ici.

## Statistiques GoatCounter
`assets/js/count.js` est une copie du script officiel (licence ISC : garder l'en-tête). Les clics sur le CV et les
coordonnées sont comptés grâce aux attributs `data-goatcounter-click`.
- Sans `data-goatcounter-title`, GoatCounter envoie le texte du lien : `contact.js` pose un titre fixe sur les liens
  e-mail et téléphone pour ne jamais envoyer les coordonnées. Faire de même pour tout lien dont le texte est une donnée personnelle.
- `early.js` désactive le comptage (`no_onload`) si le navigateur envoie Global Privacy Control ou « Do Not Track ».
- La page `donnees-personnelles.html` décrit exactement ce qui est collecté. Tout nouveau service, nouvelle donnée
  envoyée, nouveau stockage dans le navigateur ou changement des réglages GoatCounter oblige à la mettre à jour. Pour mettre le script à jour : télécharger
https://gc.zgo.at/count.js, remplacer le fichier, puis vérifier la console et l'arrivée de la visite dans GoatCounter.

## Avant de pousser
- Vérifier que tous les liens internes existent.
- Ouvrir les pages en mode mobile et avec « réduire les animations » activé : rien ne doit rester caché.
- Tester une navigation entre deux pages (rideau) et le bouton Retour du navigateur.
- Lancer la vérification de confidentialité ci-dessus.
- Commits en français, courts et clairs.
