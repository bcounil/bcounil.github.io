// Exécuté tout de suite, avant l'affichage de la page.
// - « js » : JavaScript fonctionne (menu repliable sur téléphone, etc.)
// - « motion » : l'utilisateur n'a pas demandé à réduire les animations,
//   on peut donc cacher les éléments qui vont apparaître en animation.
(function () {
  var root = document.documentElement;
  root.classList.add('js');
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (!reduce) {
    root.classList.add('motion');
  }
})();
