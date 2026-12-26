// Lecture en ligne sur PC : la page prend toute la largeur de l'écran, texte agrandi. (Téléphone et APK : rien ne change.)
// La page du juz est mise dans un cadre agrandi ; la barre du haut garde sa taille (réglage --z de l'appli : outerWidth / innerWidth).
(function () {
  var pc = !window.Capacitor && !matchMedia("(pointer: coarse)").matches, index = !/juz_\d+\.html$/.test(location.pathname);
  if (index) { if (self !== top) { try { top.location.replace(location.href); } catch (e) {} } return; }
  if (self !== top) {
    document.documentElement.classList.add("cadre-pc");
    try { if (!localStorage.getItem("cs-pc-taille")) { localStorage.setItem("cs-fr", "10"); localStorage.setItem("cs-pc-taille", "1"); } } catch (e) {} // PC : traduction en taille 5 (10 px) au départ, ensuite on garde le choix du lecteur
    var suivre = function () { try { top.history.replaceState(top.history.state, "", location.href); top.document.title = document.title; } catch (e) {} };
    addEventListener("load", suivre); addEventListener("hashchange", suivre);
    return;
  }
  if (!pc || innerWidth < 760) return;
  window.stop();
  document.documentElement.innerHTML = '<head><title>Mafhum</title><link rel="icon" href="../img/logo.svg"><style>html,body{margin:0;height:100%;overflow:hidden;background:#fffdf8}iframe{border:0;position:absolute;left:0;top:0;transform-origin:0 0}</style></head><body><iframe title="Mafhum"></iframe></body>';
  var f = document.querySelector("iframe");
  function taille() { /* mots serrés comme sur téléphone (page de 640 px), environ 6 lignes visibles ; Ctrl + agrandit encore */ var s = Math.max(1, Math.min(outerWidth / 640, outerHeight / 400)); f.style.width = innerWidth / s + "px"; f.style.height = innerHeight / s + "px"; f.style.transform = "scale(" + s + ")"; }
  taille(); addEventListener("resize", taille);
  addEventListener("hashchange", function () { f.contentWindow.location.hash = location.hash; });
  f.src = location.href; f.focus();
})();
