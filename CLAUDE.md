# Page vitrine de Baptiste Counil : consignes pour Claude Code

Site statique (HTML, CSS, JavaScript, sans framework ni étape de build) publié par GitHub Pages depuis le dossier
`docs/` de la branche `main`. Adresse : https://bcounil.github.io. C'est le lien mis sur LinkedIn.
Le propriétaire débute avec Git et GitHub : expliquer simplement, en français.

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

Autorisé par Baptiste (décembre 2026) pour la vitrine : le nom de l'employeur et de l'établissement tels qu'ils
figurent sur son CV, la mention d'un parc d'environ 1 000 postes répartis sur plusieurs sites, sa commune et son
département de résidence, son e-mail et son téléphone (assemblés en JavaScript, jamais écrits en clair dans le HTML),
et le CV en PDF.

### Vérification de confidentialité

1. **En début de session**, avant toute modification, demander à Baptiste la liste des termes interdits.
   Il la garde dans une note privée, hors du dépôt. Ne jamais écrire ces termes dans un fichier du dépôt,
   un message de commit, un nom de branche ou une page du site.
2. Avant chaque commit, chercher ces termes dans `docs/` et les fichiers de la racine
   (remplacer `terme1|terme2` par la liste reçue, avec `\b` autour des termes courts). La commande ne doit rien renvoyer :
   `grep -rniIE "terme1|terme2" --exclude-dir=.git --exclude-dir=TEMPO .`
3. Chercher aussi les adresses IP, numéros de téléphone français, adresses e-mail et adresses MAC.
   Seules les adresses d'exemple des fichiers tiers (`assets/vendor`, `count.js`) peuvent sortir :
   `grep -rnIE "\b([0-9]{1,3}\.){3}[0-9]{1,3}\b|(\+33 ?|\b0)[1-9]([ .-]?[0-9]{2}){4}\b|[A-Za-z0-9._%+-]+@[A-Za-z0-9-]+\.[A-Za-z.]{2,}|\b([0-9A-Fa-f]{2}[:-]){5}[0-9A-Fa-f]{2}\b" --exclude-dir=.git --exclude-dir=TEMPO .`

Si Baptiste ne donne pas la liste, faire seulement l'étape 3 et le lui signaler à la fin.

## Structure de la page (`docs/index.html`)

Accueil (statut, nom, titre, accroche, boutons, schéma réseau avec la photo, compteurs), parcours (frise),
compétences, projets (cartes et fenêtres `<dialog>`), formation et certifications, mobilité (carte SVG), contact.
Pages communes : `mentions-legales.html`, `donnees-personnelles.html`, `404.html` (chemins absolus, servie partout).
Le README détaille chaque fichier.

## Conventions de contenu
- Français, phrases simples, voix active, première personne pour ce que Baptiste a fait.
- Pas de tiret long, pas de point-virgule dans les textes, pas de « · » entre des éléments, pas de flèche « → » dans les liens.
- Le CV est la source de vérité pour les expériences, la formation et les compétences.
- Compétences : pas de jauge ni de pourcentage. Repères E (entreprise), F (formation), P (projet),
  avec le texte caché `visually-hidden` correspondant.
- Projets : étiquette « Perso » ou « BTS » sur chaque carte et dans sa fenêtre.
- Le lien LinkedIn est caché (`hidden`) tant que l'adresse du profil n'est pas renseignée.

## Conventions de style
- Direction « console d'exploitation » : fond graphite, accent cyan `--accent`, ambre `--signal` réservé aux voyants
  d'état et au domicile sur la carte. Couleurs dans `:root` en haut de `style.css`.
- Polices : IBM Plex Sans (texte, titres) et IBM Plex Mono (étiquettes, chiffres), hébergées dans `assets/fonts/`.
- Vérifier le rendu sur mobile (390 px de large), le contraste (AA) et la navigation au clavier.

## Animations
- anime.js **4.5.0**, syntaxe v4 (`animate`, `createTimeline`, `onScroll`, `splitText`, `scrambleText`,
  `createDrawable`, `createMotionPath`, `stagger`, `utils`). Ne pas passer à la version 5 sans réécrire le code.
- `early.js` pose la classe `motion` seulement si `prefers-reduced-motion` ne demande pas de réduire les animations.
  Sans cette classe, aucune animation n'est lancée et tout le contenu est visible.
- Les éléments `[data-hero]` sont cachés par le CSS au départ, avec un retour automatique à l'affichage au bout de 2,2 s
  si le script ne se charge pas. Le reste est caché par le JavaScript lui-même, juste avant d'être animé.
- Animations courtes, déclenchées au défilement avec `sync: 'play'` (elles vont jusqu'au bout).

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
coordonnées sont comptés grâce aux attributs `data-goatcounter-click`. Pour mettre le script à jour : télécharger
https://gc.zgo.at/count.js, remplacer le fichier, puis vérifier la console et l'arrivée de la visite dans GoatCounter.

## Avant de pousser
- Vérifier que tous les liens internes existent.
- Ouvrir la page en mode mobile et avec « réduire les animations » activé : rien ne doit rester caché.
- Lancer la vérification de confidentialité ci-dessus.
- Commits en français, courts et clairs.
