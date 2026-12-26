// Garde tout le Coran (dans la langue choisie) pour lire sans internet. Se fait seul, en arrière-plan ; reprend à la page suivante si on part avant la fin.
(function () {
  if (!("serviceWorker" in navigator) || window.Capacitor) return;
  var ICI = new URL("../", document.currentScript.src), liste = !/juz_\d+\.html$/.test(location.pathname), app = matchMedia("(display-mode: standalone)").matches || navigator.standalone;
  navigator.serviceWorker.register(new URL("sw.js", ICI).href, { scope: ICI.href, updateViaCache: "none" }).catch(function () {});
  if (self !== top) return; // cadre du PC : la page du dessus s'en charge
  var TXT = {"fr":["Préparation de la lecture sans internet…","✓ Vous pouvez lire sans internet"],"tr":["İnternetsiz okuma hazırlanıyor…","✓ İnternetsiz okuyabilirsiniz"],"en":["Preparing offline reading…","✓ You can read offline"],"de":["Offline-Lesen wird vorbereitet…","✓ Sie können offline lesen"],"sq":["Po përgatitet leximi pa internet…","✓ Mund të lexoni pa internet"],"bs":["Priprema se čitanje bez interneta…","✓ Možete čitati bez interneta"],"ro":["Se pregătește citirea fără internet…","✓ Puteți citi fără internet"],"bn":["ইন্টারনেট ছাড়া পড়ার প্রস্তুতি চলছে…","✓ ইন্টারনেট ছাড়াই পড়তে পারবেন"],"ur":["انٹرنیٹ کے بغیر پڑھنے کی تیاری…","✓ آپ انٹرنیٹ کے بغیر پڑھ سکتے ہیں"],"es":["Preparando la lectura sin internet…","✓ Puede leer sin internet"],"id":["Menyiapkan bacaan tanpa internet…","✓ Anda bisa membaca tanpa internet"]}, enCours = false, bulle = null;
  function dire(i, plus) {
    if (!liste) return; var t = (TXT[document.documentElement.lang] || TXT.en)[i];
    if (!bulle) { bulle = document.createElement("div"); bulle.id = "horsligne"; bulle.dir = "auto"; bulle.style.cssText = "position:fixed;left:50%;bottom:calc(14px + env(safe-area-inset-bottom));transform:translateX(-50%);z-index:20;background:#1f4e5fee;color:#fff;border-radius:20px;padding:8px 16px;font-size:13px;line-height:1.6;text-align:center;width:max-content;max-width:calc(100vw - 60px);pointer-events:none"; document.body.appendChild(bulle); }
    bulle.textContent = t + (plus || "");
  }
  function taire() { if (bulle) { bulle.remove(); bulle = null; } }
  function manque(sw, l) { return new Promise(function (ok) { var m = new MessageChannel(); m.port1.onmessage = function (e) { ok(e.data); }; sw.postMessage({ quoi: "manque", langue: l }, [m.port2]); }); }
  async function garder() {
    if (enCours || !navigator.onLine) return; enCours = true;
    try {
      await navigator.serviceWorker.ready;
      if (!navigator.serviceWorker.controller) await new Promise(function (ok) { navigator.serviceWorker.addEventListener("controllerchange", ok, { once: true }); setTimeout(ok, 4000); });
      var sw = navigator.serviceWorker.controller, l = null; if (!sw) return; try { l = localStorage.getItem("cs-langue"); } catch (e) {}
      if (!l) return; // langue pas encore choisie
      var m = await manque(sw, l), n = m.manque.length, faits = m.total - n; if (!n) return;
      if (navigator.connection && navigator.connection.saveData && !app) return; // la personne économise ses données
      if (app && navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(function () {});
      var suite = m.manque.slice(), rate = false;
      var un = async function () { while (suite.length && !rate) { var p = suite.shift(); try { var r = await fetch(new URL(p, ICI).href); if (!r.ok) throw 0; await r.arrayBuffer(); faits++; dire(0, " " + Math.floor(faits / m.total * 100) + " %"); } catch (e) { rate = true; } } };
      dire(0, " " + Math.floor(faits / m.total * 100) + " %"); await Promise.all([un(), un(), un()]);
      await new Promise(function (ok) { setTimeout(ok, 400); });
      if (!rate && !(await manque(sw, l)).manque.length) { dire(1); setTimeout(taire, 6000); } else taire();
    } catch (e) { taire(); } finally { enCours = false; }
  }
  setTimeout(garder, 2500); addEventListener("online", function () { setTimeout(garder, 1500); });
})();
