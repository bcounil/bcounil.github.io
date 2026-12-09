# Page vitrine de Baptiste Counil

Site publié sur https://bcounil.github.io (GitHub Pages, branche `main`, dossier `docs/`).
C'est le lien à mettre sur LinkedIn.

## Ce qu'il y a dans le dépôt

- `docs/` : tout le site. C'est le seul dossier publié.
- `TEMPO/` : l'ancien site (vitrine et espace oral), rangé ici tel quel. Il n'est plus publié.
- `CLAUDE.md` : consignes pour modifier le site avec Claude Code (règles de confidentialité, sécurité, style).

### Dans `docs/`

| Fichier | Rôle |
|---|---|
| `index.html` | La page vitrine |
| `mentions-legales.html`, `donnees-personnelles.html`, `404.html` | Pages légales et page d'erreur |
| `CV_Baptiste_Counil.pdf` | Le CV proposé au téléchargement |
| `robots.txt`, `sitemap.xml`, `.nojekyll` | Référencement et réglage de GitHub Pages |
| `assets/css/style.css` | Toute la mise en forme (couleurs en haut du fichier) |
| `assets/js/early.js` | Prépare les animations avant l'affichage |
| `assets/js/main.js` | Point d'entrée : menu, fenêtres des projets, lancement du reste |
| `assets/js/motion.js` | Animations de la page (anime.js) |
| `assets/js/map.js` | Carte de mobilité |
| `assets/js/contact.js` | E-mail et téléphone assemblés au chargement |
| `assets/js/i18n.js` | Textes du JavaScript, par langue |
| `assets/js/count.js` | Script de statistiques GoatCounter (copie du script officiel) |
| `assets/vendor/anime.esm.min.js` | anime.js 4.5.0 (licence MIT) |
| `assets/fonts/` | Polices IBM Plex Sans et IBM Plex Mono (licence OFL) |
| `assets/img/` | Photo, favicon, image d'aperçu LinkedIn (`og-image.svg` et `og-image.png`) |

## Modifications courantes

- **Lien LinkedIn** : dans `docs/index.html`, chercher `A-COMPLETER`, mettre l'adresse de ton profil,
  puis supprimer l'attribut `hidden` de la ligne juste au-dessus.
- **Remplacer le CV** : déposer le nouveau PDF sous le même nom, `docs/CV_Baptiste_Counil.pdf`.
- **Changer l'e-mail ou le téléphone** : dans `docs/assets/js/contact.js`, les morceaux sont écrits à l'envers.
- **Ajouter un projet** : copier un bloc `<article class="card project">` et le `<dialog>` qui lui correspond,
  puis changer l'`id` (il doit être identique dans `commandfor` et dans `id`). Penser à mettre à jour le compteur
  « projets techniques » (`data-count`) en haut de la page.
- **Compétences** : chaque étiquette porte des repères E (entreprise), F (formation), P (projet),
  avec une phrase cachée pour les lecteurs d'écran à mettre à jour en même temps.

## Image d'aperçu LinkedIn

L'image `docs/assets/img/og-image.png` (1200 x 630) est générée à partir de `og-image.svg`, qui contient ses polices.
Après une modification du SVG, pour refaire le PNG sous Windows avec Edge (PowerShell, dans le dossier `docs/assets/img`) :

```powershell
& "${env:ProgramFiles(x86)}\Microsoft\Edge\Application\msedge.exe" --headless --disable-gpu --hide-scrollbars --window-size=1200,630 --screenshot="$PWD\og-image.png" "$PWD\og-image.svg"
```

LinkedIn garde l'ancien aperçu en cache : passer l'adresse du site dans le Post Inspector de LinkedIn
(https://www.linkedin.com/post-inspector/) pour le rafraîchir.

## Version anglaise (plus tard)

1. Créer `docs/en/index.html` (copie traduite de `index.html`, avec `<html lang="en">` et des chemins `../assets/...`).
2. Remplir le bloc `en` de `docs/assets/js/i18n.js`.
3. Décommenter les balises `hreflang` dans l'en-tête des deux pages, et ajouter la page anglaise dans `sitemap.xml`.

## Mettre à jour anime.js

Le site utilise anime.js 4.5.0, la dernière version 4. Pour une nouvelle version 4.x : télécharger le paquet
`animejs` sur npm, copier `dist/bundles/anime.esm.min.js` dans `docs/assets/vendor/`, puis vérifier la page
(console du navigateur sans erreur). La version 5 change la syntaxe : ne pas la mettre sans relire le code.
