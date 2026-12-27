// Garde tout le Coran (dans la langue choisie) pour lire sans internet. Se fait seul, en arrière-plan ; reprend à la page suivante si on part avant la fin.
(function () {
  if (!("serviceWorker" in navigator) || window.Capacitor) return;
  var ICI = new URL("../", document.currentScript.src), liste = !/juz_\d+\.html$/.test(location.pathname), app = matchMedia("(display-mode: standalone)").matches || navigator.standalone;
  navigator.serviceWorker.register(new URL("sw.js", ICI).href, { scope: ICI.href, updateViaCache: "none" }).catch(function () {});
  if (self !== top) return; // cadre du PC : la page du dessus s'en charge
  var TXT = {"fr":["Préparation de la lecture sans internet…","✓ Vous pouvez lire sans internet","Laissez Mafhum ouvert jusqu’à 100 %","Il manque encore une partie. Ouvrez Mafhum avec internet pour finir."],"tr":["İnternetsiz okuma hazırlanıyor…","✓ İnternetsiz okuyabilirsiniz","%100 olana kadar Mafhum’u açık bırakın","Bir kısmı henüz eksik. Tamamlamak için Mafhum’u internet varken açın."],"en":["Preparing offline reading…","✓ You can read offline","Keep Mafhum open until 100%","Part of it is still missing. Open Mafhum with internet to finish."],"de":["Offline-Lesen wird vorbereitet…","✓ Sie können offline lesen","Lassen Sie Mafhum bis 100 % geöffnet","Ein Teil fehlt noch. Öffnen Sie Mafhum mit Internet, um den Vorgang abzuschließen."],"sq":["Po përgatitet leximi pa internet…","✓ Mund të lexoni pa internet","Mbajeni Mafhum hapur deri në 100 %","Ende mungon një pjesë. Hapeni Mafhum me internet për ta përfunduar."],"bs":["Priprema se čitanje bez interneta…","✓ Možete čitati bez interneta","Ostavite Mafhum otvoren do 100 %","Jedan dio još nedostaje. Otvorite Mafhum s internetom da završite."],"ro":["Se pregătește citirea fără internet…","✓ Puteți citi fără internet","Lăsați Mafhum deschis până la 100 %","Mai lipsește o parte. Deschideți Mafhum cu internet pentru a termina."],"bn":["ইন্টারনেট ছাড়া পড়ার প্রস্তুতি চলছে…","✓ ইন্টারনেট ছাড়াই পড়তে পারবেন","১০০% হওয়া পর্যন্ত Mafhum খোলা রাখুন","এখনও কিছু অংশ বাকি আছে। শেষ করতে ইন্টারনেট চালু রেখে Mafhum খুলুন।"],"ur":["انٹرنیٹ کے بغیر پڑھنے کی تیاری…","✓ آپ انٹرنیٹ کے بغیر پڑھ سکتے ہیں","100% ہونے تک Mafhum کھلا رکھیں","ابھی کچھ حصہ باقی ہے۔ مکمل کرنے کے لیے انٹرنیٹ کے ساتھ Mafhum کھولیں۔"],"es":["Preparando la lectura sin internet…","✓ Puede leer sin internet","Deje Mafhum abierto hasta el 100 %","Todavía falta una parte. Abra Mafhum con internet para terminar."],"id":["Menyiapkan bacaan tanpa internet…","✓ Anda bisa membaca tanpa internet","Biarkan Mafhum terbuka sampai 100%","Masih ada bagian yang kurang. Buka Mafhum dengan internet untuk menyelesaikannya."]}, enCours = false, bulle = null, essais = 0;
  function dire(i, plus) {
    if (!liste) return; var t = (TXT[document.documentElement.lang] || TXT.en)[i];
    if (!bulle) { bulle = document.createElement("div"); bulle.id = "horsligne"; bulle.dir = "auto"; bulle.style.cssText = "position:fixed;left:50%;bottom:calc(14px + env(safe-area-inset-bottom));transform:translateX(-50%);z-index:20;background:#1f4e5fee;color:#fff;border-radius:20px;padding:8px 16px;font-size:13px;line-height:1.6;text-align:center;width:max-content;max-width:calc(100vw - 60px);pointer-events:none"; document.body.appendChild(bulle); }
    bulle.textContent = t + (plus || "");
  }
  // ouvert depuis l'icône : une ligne toujours visible sous le titre dit où en est le téléchargement
  var ligne = null;
  function etat(i, pc) {
    if (!liste || !app) return; var h = document.querySelector("header"), T = TXT[document.documentElement.lang] || TXT.en; if (!h) return;
    if (!ligne) { ligne = document.createElement("div"); ligne.id = "etathl"; ligne.dir = "auto"; h.insertAdjacentElement("afterend", ligne); }
    var c = i === 1 ? "#e6f2ea;color:#17603a" : i === 3 ? "#fdeeda;color:#7a4208" : "#fdf4d8;color:#5c4600";
    ligne.style.cssText = "margin:10px 12px 4px;padding:" + (i === 1 ? "6px" : "11px") + " 14px;border-radius:12px;text-align:center;font-size:14px;line-height:1.5;font-weight:600;background:" + c;
    ligne.textContent = i === 2 ? T[2] : T[i];
    if (i === 2) { var b = document.createElement("div"); b.style.cssText = "height:8px;border-radius:4px;background:#0002;margin-top:8px;overflow:hidden"; b.innerHTML = '<div style="height:100%;border-radius:4px;background:#1f7a4d;width:' + pc + '%"></div>'; var n = document.createElement("div"); n.textContent = pc + " %"; ligne.appendChild(b); ligne.appendChild(n); }
  }
  function avance(f, t) { var pc = Math.floor(f / t * 100); if (app) etat(2, pc); else dire(0, " " + pc + " %"); }
  function taire() { if (bulle) { bulle.remove(); bulle = null; } }
  function manque(sw, l) { return new Promise(function (ok) { var m = new MessageChannel(); m.port1.onmessage = function (e) { ok(e.data); }; sw.postMessage({ quoi: "manque", langue: l }, [m.port2]); }); }
  async function garder() {
    if (enCours) return; enCours = true; var fini = false, su = false;
    try {
      await navigator.serviceWorker.ready;
      if (!navigator.serviceWorker.controller) await new Promise(function (ok) { navigator.serviceWorker.addEventListener("controllerchange", ok, { once: true }); setTimeout(ok, 4000); });
      var sw = navigator.serviceWorker.controller, l = null; if (!sw) return; try { l = localStorage.getItem("cs-langue"); } catch (e) {}
      if (!l) return; // langue pas encore choisie
      var m = await manque(sw, l), n = m.manque.length, faits = m.total - n; su = true; if (!n) { fini = true; etat(1); return; } if (!navigator.onLine) return;
      if (navigator.connection && navigator.connection.saveData && !app) return; // la personne économise ses données
      if (app && navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(function () {});
      var suite = m.manque.slice(), rate = false;
      var un = async function () { while (suite.length && !rate) { var p = suite.shift(); try { var r = await fetch(new URL(p, ICI).href); if (!r.ok) throw 0; await r.arrayBuffer(); faits++; avance(faits, m.total); } catch (e) { rate = true; } } };
      avance(faits, m.total); await Promise.all([un(), un(), un()]);
      await new Promise(function (ok) { setTimeout(ok, 400); });
      if (!rate && !(await manque(sw, l)).manque.length) { fini = true; if (app) etat(1); else { dire(1); setTimeout(taire, 6000); } } else taire();
    } catch (e) { taire(); } finally { enCours = false; if (!fini && su) { etat(3); if (essais++ < 20) setTimeout(garder, 8000); } } // coupé en route : on réessaie seul
  }
  setTimeout(garder, 2500); addEventListener("online", function () { essais = 0; setTimeout(garder, 1500); });
  document.addEventListener("visibilitychange", function () { if (!document.hidden) { essais = 0; setTimeout(garder, 1000); } });
})();
