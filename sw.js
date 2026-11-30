/* =========================================================
   SERVICE WORKER — fa funzionare il sito come app e anche offline.
   - Pagine e file in data/ : prima la rete (contenuti sempre aggiornati),
     se manca la connessione usa la copia salvata.
   - CSS, JS, immagini, font: copia salvata subito (veloce) e
     aggiornamento in background.
   Se cambi molto la grafica e vuoi forzare l'aggiornamento per tutti,
   aumenta il numero di VERSIONE qui sotto.
   ========================================================= */
var VERSIONE = "eagles-v24";

/* Notifiche push (OneSignal): il codice di OneSignal vive dentro questo stesso
   service worker. Se la rete non c'è al momento dell'installazione, l'app
   funziona lo stesso e le notifiche si attivano al giro successivo. */
try { importScripts("https://cdn.onesignal.com/sdks/web/v16/OneSignalSDK.sw.js"); } catch (e) {}

var PRECARICA = [
  "./", "index.html", "news.html", "articolo.html", "squadra.html", "calendario.html", "stagioni.html",
  "media.html", "storia.html", "contatti.html", "sponsor.html", "safeguarding.html", "privacy.html", "404.html",
  "assets/css/fonts.css", "assets/css/style.css", "assets/js/main.js", "assets/img/logo.png", "assets/img/logo-240.png",
  "assets/img/ball.svg", "assets/img/favicon.png", "assets/img/favicon-96.png", "assets/img/icon-192.png",
  "assets/fonts/Graduate-Regular.woff", "assets/fonts/Barlow-Regular.woff", "assets/fonts/Barlow-Medium.woff", "assets/fonts/Barlow-SemiBold.woff",
  "assets/fonts/BarlowCondensed-Medium.woff", "assets/fonts/BarlowCondensed-SemiBold.woff", "assets/fonts/BarlowCondensed-Bold.woff",
  "data/config.js", "data/news.js", "data/giocatori.js", "data/stagioni.js", "data/media.js", "data/sponsor.js"
];

self.addEventListener("install", function (e) {
  e.waitUntil(caches.open(VERSIONE).then(function (c) {
    // un file mancante non deve bloccare l'installazione
    return Promise.all(PRECARICA.map(function (u) { return c.add(u).catch(function () {}); }));
  }).then(function () { return self.skipWaiting(); }));
});

self.addEventListener("activate", function (e) {
  e.waitUntil(caches.keys().then(function (keys) {
    return Promise.all(keys.filter(function (k) { return k !== VERSIONE; }).map(function (k) { return caches.delete(k); }));
  }).then(function () { return self.clients.claim(); }));
});

function salva(req, res) {
  if (res && (res.ok || res.type === "opaque")) {
    var copia = res.clone();
    caches.open(VERSIONE).then(function (c) { c.put(req, copia); });
  }
  return res;
}

self.addEventListener("fetch", function (e) {
  var req = e.request;
  if (req.method !== "GET") return;
  var url = new URL(req.url);
  var stessoSito = url.origin === self.location.origin;
  var font = /fonts\.(googleapis|gstatic)\.com$/.test(url.hostname);
  if (!stessoSito && !font) return;           // mappe, YouTube, Formspree: sempre dalla rete

  // pagine, dati, CSS e JS: sempre la versione più recente (copia salvata solo se offline)
  var paginaOdati = req.mode === "navigate" || /\.(html|js|css|webmanifest)$/.test(url.pathname) || /\/data\//.test(url.pathname) || url.pathname.endsWith("/");

  if (paginaOdati) {
    // prima la rete, poi la copia salvata
    e.respondWith(
      // cache: "no-cache" = chiede sempre al server se il file è cambiato
      // (GitHub Pages altrimenti lascia usare copie vecchie fino a 10 minuti)
      fetch(req, { cache: "no-cache" }).then(function (res) { return salva(req, res); }).catch(function () {
        return caches.match(req, { ignoreSearch: true })   // articolo.html?id=... usa la stessa pagina
          .then(function (r) {
            if (r) return r;
            // indirizzi senza ".html" (es. /calendario): cerca la copia salvata di calendario.html
            var p = url.pathname.endsWith("/") ? url.pathname + "index.html" : url.pathname + ".html";
            return caches.match(p, { ignoreSearch: true });
          })
          .then(function (r) { return r || caches.match("index.html"); });
      })
    );
  } else {
    // copia salvata subito + aggiornamento in background
    e.respondWith(
      caches.match(req).then(function (cached) {
        var rete = fetch(req).then(function (res) { return salva(req, res); }).catch(function () { return cached; });
        return cached || rete;
      })
    );
  }
});
