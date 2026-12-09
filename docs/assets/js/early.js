// Exécuté tout de suite, avant l'affichage de la page.
// - « js » : JavaScript fonctionne.
// - « motion » : l'utilisateur n'a pas demandé à réduire les animations.
// - « is-first » : premier passage dans cet onglet, on joue l'écran « Bonjour ».
// - « is-entering » : on arrive d'une autre page du site, le rideau couvre déjà la page.
// - Statistiques : si le navigateur envoie Global Privacy Control ou « Do Not Track »,
//   GoatCounter (count.js, chargé après ce fichier) ne compte ni la visite ni les clics.
(function () {
  var root = document.documentElement;
  root.classList.add('js');
  var nav = window.navigator || {};
  if (nav.globalPrivacyControl === true || nav.doNotTrack === '1' || window.doNotTrack === '1') {
    window.goatcounter = window.goatcounter || {};
    window.goatcounter.no_onload = true;
  }
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduce) {
    root.classList.add('no-motion');
    return;
  }
  root.classList.add('motion');
  try {
    var store = window.sessionStorage;
    if (store.getItem('bc-nav')) {
      root.classList.add('is-entering');
    } else if (!store.getItem('bc-visited')) {
      root.classList.add('is-first');
    }
  } catch (e) {
    // Mémoire de session indisponible : pas d'écran d'accueil ni de rideau
  }
})();
