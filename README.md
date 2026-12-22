# Site vitrine de Baptiste Counil

Site publié sur https://bcounil.github.io (GitHub Pages, branche `main`, dossier `docs/`).
C'est le lien mis sur LinkedIn.

## Ce qu'il y a dans le dépôt

- `docs/` : tout le site. C'est le seul dossier publié.
- `TEMPO/` : l'ancien site, rangé tel quel. Il n'est pas publié.
- `CLAUDE.md` : consignes pour modifier le site avec Claude Code (confidentialité, sécurité, style, animations).

## Les pages

| Adresse | Fichier | Contenu |
|---|---|---|
| `/` | `docs/index.html` | Accueil : nom, accroche, repères chiffrés, 4 projets, aperçu du parcours |
| `/parcours/` | `docs/parcours/index.html` | Expériences, formation, certifications |
| `/competences/` | `docs/competences/index.html` | Les 6 domaines avec les repères E, F, P |
| `/projets/` | `docs/projets/index.html` | Liste des projets, filtres Tous, Perso, BTS |
| `/projets/<nom>/` | `docs/projets/<nom>/index.html` | Une page par projet (7 pages) |
| `/contact/` | `docs/contact/index.html` | Coordonnées, CV, carte de mobilité |
| | `mentions-legales.html`, `donnees-personnelles.html`, `404.html` | Pages légales et page d'erreur |

Chaque page contient la même balise CSP, le même en-tête, le même menu et le même pied de page.
Une modification de l'un d'eux doit être reportée dans toutes les pages.
Les lignes `modulepreload` de l'en-tête annoncent au navigateur les fichiers JavaScript à charger : si un fichier de
`assets/js/` importé par `main.js` est ajouté, renommé ou supprimé, les mettre à jour dans toutes les pages.
La page d'accueil et la page Contact contiennent en plus un bloc `application/ld+json` (données lues par Google).
Les liens et les fichiers utilisent des chemins qui commencent par `/` (par exemple `/assets/css/style.css`).

## Les fichiers communs

| Fichier | Rôle |
|---|---|
| `assets/css/style.css` | Toute la mise en forme. Couleurs et tailles dans `:root`, en haut du fichier |
| `assets/js/early.js` | Lancé avant l'affichage : prépare les animations, l'écran « Bonjour » et le rideau |
| `assets/js/main.js` | Point d'entrée, lance tout le reste |
| `assets/js/transitions.js` | Écran « Bonjour » au premier passage et rideau entre les pages |
| `assets/js/reveal.js` | Révélations au défilement, compteurs, effets de profondeur |
| `assets/js/ui.js` | Défilement fluide (Lenis), menu, bouton rond « Menu », boutons magnétiques, heure locale |
| `assets/js/projects.js` | Filtres de la page Projets et aperçu qui suit la souris |
| `assets/js/map.js` | Carte de mobilité |
| `assets/js/contact.js` | E-mail et téléphone assemblés au chargement |
| `assets/js/i18n.js` | Textes du JavaScript, dont les noms de pages affichés sur le rideau |
| `assets/js/count.js` | Statistiques GoatCounter (copie du script officiel) |
| `assets/vendor/` | GSAP 3.15.1 (avec ScrollTrigger, SplitText, DrawSVG) et Lenis 1.3.30 |
| `assets/fonts/` | Inter Tight, Instrument Serif, IBM Plex Mono (licence OFL) |
| `favicon.ico`, `assets/img/favicon*`, `assets/img/icon-*.png` | Icône du site, en plusieurs tailles. Toutes viennent de `favicon.svg` : les refaire si le dessin change |
| `manifest.json` | Nom, couleurs et icônes du site pour les téléphones |
| `assets/img/projets/` | Une illustration SVG par projet |

## Modifications courantes

- **Remplacer le CV** : déposer le nouveau PDF sous le même nom, `docs/CV_Baptiste_Counil.pdf`.
- **Changer l'e-mail ou le téléphone** : dans `docs/assets/js/contact.js`, les morceaux sont écrits à l'envers.
- **Lien LinkedIn** : il apparaît dans le menu, le pied de page et la page Contact de chaque page HTML.
- **Ajouter un projet** :
  1. copier un dossier de `docs/projets/` et adapter sa page (titre, textes, illustration) ;
  2. ajouter sa ligne dans `docs/projets/index.html` (attribut `data-index` qui suit le dernier,
     et son image dans le bloc `preview-track`, dans le même ordre que les lignes) ;
  3. mettre à jour les compteurs : filtres de la page Projets et « projets techniques » de l'accueil ;
  4. ajouter son nom dans `docs/assets/js/i18n.js` (rubrique `pages`) et son adresse dans `sitemap.xml` ;
  5. corriger le lien « Projet suivant » de la page qui le précède.
- **Compétences** : chaque étiquette porte des repères E (entreprise), F (formation), P (projet),
  avec une phrase cachée pour les lecteurs d'écran à mettre à jour en même temps.

## Image d'aperçu LinkedIn

L'image `docs/assets/img/og-image.png` (1200 x 630) est générée à partir de `og-image.svg`.
Elle reprend le style de l'accueil et la carte de la page Contact. Les polices intégrées au SVG ne contiennent que
les lettres utilisées : pour changer un texte, il faut les régénérer. Après une modification du SVG, pour refaire le PNG
sous Windows avec Edge (PowerShell, dans le dossier `docs/assets/img`) :

```powershell
& "${env:ProgramFiles(x86)}\Microsoft\Edge\Application\msedge.exe" --headless --disable-gpu --hide-scrollbars --window-size=1200,630 --screenshot="$PWD\og-image.png" "$PWD\og-image.svg"
```

LinkedIn garde l'ancien aperçu en cache : passer l'adresse du site dans le Post Inspector de LinkedIn
(https://www.linkedin.com/post-inspector/) pour le rafraîchir.

## Version anglaise (plus tard)

1. Créer un dossier `docs/en/` avec les pages traduites (`<html lang="en">`).
2. Remplir le bloc `en` de `docs/assets/js/i18n.js`.
3. Ajouter les balises `hreflang` dans l'en-tête des pages (emplacement marqué en commentaire) et les pages
   anglaises dans `sitemap.xml`.

## Mettre à jour GSAP ou Lenis

Télécharger les paquets `gsap` et `lenis` sur npm, puis copier dans `docs/assets/vendor/` :
`dist/gsap.min.js`, `dist/ScrollTrigger.min.js`, `dist/SplitText.min.js`, `dist/DrawSVGPlugin.min.js`
(paquet `gsap`), et `dist/lenis.min.js` (paquet `lenis`).
Le contenu de `dist/lenis.css` est à recopier dans la rubrique « Lenis » en haut de `docs/assets/css/style.css`,
pour éviter au navigateur de télécharger un fichier de plus avant d'afficher la page.
Vérifier ensuite toutes les pages : console du navigateur sans erreur, animations et rideau qui fonctionnent.
GSAP 4 et Lenis 2 changent leur fonctionnement : ne pas les installer sans relire le code.
