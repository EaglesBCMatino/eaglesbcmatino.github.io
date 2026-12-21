/* =========================================================
   EAGLES B.C. MATINO — script del sito
   Parti comuni (menu, animazioni, footer) + funzioni per ogni pagina.
   Normalmente NON serve modificare questo file: i contenuti
   stanno nella cartella /data.
   ========================================================= */
(function () {
  "use strict";

  var CFG = window.EAGLES_CONFIG || {};
  var NEWS = (window.EAGLES_NEWS || []).slice().sort(function (a, b) { return a.data < b.data ? 1 : -1; });
  var PLAYERS = window.EAGLES_GIOCATORI || [];
  var SEASONS = (window.EAGLES_STAGIONI || []).slice().sort(function (a, b) { return b.anno - a.anno; });
  var SPONSORS = window.EAGLES_SPONSOR || [];
  var TIERS = [["main", "Main sponsor"], ["gold", "Gold sponsor"], ["partner", "Partner"]];
  function tierOf(sp) { return ["main", "gold", "partner"].indexOf(sp.livello) > -1 ? sp.livello : "partner"; }
  var MAIN_SPONSORS = SPONSORS.filter(function (x) { return tierOf(x) === "main"; });
  var MEDIA = window.EAGLES_MEDIA || { album: [], video: [] };
  // staff (manager, coach): hanno la figurina ma non entrano in statistiche e leader
  var ATHLETES = PLAYERS.filter(function (p) { return !p.staff; });
  var GREG = [];                      // registro di tutte le partite (per tabellino e .ics)
  function byDate(a, b) {   // le partite senza data ("da definire") vanno in fondo
    if (!a.data !== !b.data) return a.data ? -1 : 1;
    var x = (a.data || "") + (a.ora || ""), y = (b.data || "") + (b.ora || "");
    return x === y ? 0 : x > y ? 1 : -1;   // a parit\u00e0 resta l'ordine scritto nel file
  }
  SEASONS.forEach(function (st) {
    (st.campionati || []).forEach(function (c) {
      (c.partite || []).forEach(function (m) { m.tipo = c.nome; m._id = GREG.length; GREG.push(m); });
    });
  });
  function seasonGames(st) {
    var out = []; ((st && st.campionati) || []).forEach(function (c) { out = out.concat(c.partite || []); });
    return out.sort(byDate);
  }
  var CURRENT = SEASONS.filter(function (s) { return s.anno === CFG.stagione; })[0] || SEASONS[0];
  var GAMES = seasonGames(CURRENT);
  function record(list) {
    var pl = list.filter(function (x) { return x.risultato; });
    return {
      G: pl.length,
      W: pl.filter(function (x) { return x.risultato.noi > x.risultato.loro; }).length,
      L: pl.filter(function (x) { return x.risultato.noi < x.risultato.loro; }).length,
      RS: pl.reduce(function (t, x) { return t + x.risultato.noi; }, 0),
      RA: pl.reduce(function (t, x) { return t + x.risultato.loro; }, 0)
    };
  }
  var REDUCED = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var PAGE = document.body.getAttribute("data-page") || "";
  var IS_APP = (window.matchMedia && matchMedia("(display-mode: standalone)").matches) || navigator.standalone === true;
  var BALL = "assets/img/ball.svg";

  /* ---------- utilità ---------- */
  function $(s, r) { return (r || document).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function store(k, v) { try { if (v === undefined) return localStorage.getItem(k); localStorage.setItem(k, v); } catch (e) { return null; } }
  var MESI = ["gen", "feb", "mar", "apr", "mag", "giu", "lug", "ago", "set", "ott", "nov", "dic"];
  var MESI_L = ["gennaio", "febbraio", "marzo", "aprile", "maggio", "giugno", "luglio", "agosto", "settembre", "ottobre", "novembre", "dicembre"];
  var GIORNI = ["dom", "lun", "mar", "mer", "gio", "ven", "sab"];
  function parseDate(d, t) { var p = d.split("-"), h = (t || "00:00").split(":"); return new Date(+p[0], +p[1] - 1, +p[2], +h[0], +h[1]); }
  function fmtDate(d) {
    var p = String(d).split("-");
    if (p.length === 2) return MESI_L[+p[1] - 1] + " " + p[0];
    var x = parseDate(d); return x.getDate() + " " + MESI_L[x.getMonth()] + " " + x.getFullYear();
  }
  function rich(text) { // paragrafi + **grassetto**
    return String(text || "").trim().split(/\n\s*\n/).map(function (p) {
      return "<p>" + esc(p.trim()).replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>").replace(/\n/g, "<br>") + "</p>";
    }).join("");
  }
  function ipToOuts(ip) { var w = Math.floor(ip), f = Math.round((ip - w) * 10); return w * 3 + f; }
  function fmt3(x) { if (!isFinite(x)) return "-"; var s = x.toFixed(3); return x < 1 ? s.replace(/^0/, "") : s; }

  /* numero di maglia facoltativo: se manca non si mostra "#" */
  function hasNum(p) { return p.numero !== null && p.numero !== undefined && p.numero !== ""; }
  function numTag(p) { return hasNum(p) ? "#" + p.numero + " " : ""; }
  function byNumber(a, b) {
    if (hasNum(a) !== hasNum(b)) return hasNum(a) ? -1 : 1;           // prima chi ha il numero
    return hasNum(a) ? a.numero - b.numero : String(a.nome).localeCompare(b.nome);
  }

  /* statistiche calcolate */
  function bat(p) {
    var b = p.battuta || {}, AB = b.AB || 0, H = b.H || 0, BB = b.BB || 0;
    var TB = H + (b["2B"] || 0) + 2 * (b["3B"] || 0) + 3 * (b.HR || 0);
    return {
      G: b.G || 0, AB: AB, R: b.R || 0, H: H, "2B": b["2B"] || 0, "3B": b["3B"] || 0, HR: b.HR || 0, RBI: b.RBI || 0,
      BB: BB, SO: b.SO || 0, SB: b.SB || 0,
      AVG: AB ? H / AB : 0, OBP: (AB + BB) ? (H + BB) / (AB + BB) : 0, SLG: AB ? TB / AB : 0
    };
  }
  function pit(p) {
    var l = p.lancio; if (!l) return null;
    var outs = ipToOuts(l.IP || 0), ip = outs / 3;
    return {
      G: l.G || 0, IP: l.IP || 0, W: l.W || 0, L: l.L || 0, SV: l.SV || 0, H: l.H || 0, ER: l.ER || 0, BB: l.BB || 0, SO: l.SO || 0,
      ERA: ip ? (l.ER || 0) * (CFG.inningRegolamentari || 9) / ip : 0,
      WHIP: ip ? ((l.H || 0) + (l.BB || 0)) / ip : 0
    };
  }

  /* ---------- header & footer comuni ---------- */
  var LINKS = [
    { href: "index.html", label: "Home", key: ["home"] },
    { href: "news.html", label: "News", key: ["news", "articolo"] },
    { href: "squadra.html", label: "Squadra", key: ["squadra"] },
    { label: "Stagioni", key: ["calendario", "stagioni"], sub: [
      { href: "calendario.html", label: "Calendario " + (CFG.stagione || ""), key: ["calendario"] },
      { href: "stagioni.html", label: "Archivio stagioni", key: ["stagioni"] } ] },
    { href: "media.html", label: "Media", key: ["media"] },
    { href: "storia.html", label: "Storia", key: ["storia"] },
    { label: "Contatti", key: ["contatti", "sponsor", "safeguarding"], sub: [
      { href: "contatti.html", label: "Contatti", key: ["contatti"] },
      { href: "sponsor.html", label: "Sponsor", key: ["sponsor"] },
      { href: "safeguarding.html", label: "Safeguarding", key: ["safeguarding"] } ] }
  ];
  function isActive(l) { return l.key.indexOf(PAGE) > -1; }
  function navLink(l, cls) {
    return '<a href="' + l.href + '" class="' + (cls || "") + (isActive(l) ? " active" : "") + '"' + (isActive(l) ? ' aria-current="page"' : "") + ">" + esc(l.label) + "</a>";
  }
  function renderHeader() {
    var el = $("#site-header"); if (!el) return;
    el.outerHTML =
      '<div class="basepath" aria-hidden="true"><div class="basepath__fill"></div><img class="basepath__ball" src="' + BALL + '" alt=""></div>' +
      '<header class="site-header"><div class="container">' +
      '<a class="brand" href="index.html"><img src="assets/img/logo-240.png" alt="Logo Eagles B.C. Matino" width="52" height="52">' +
      '<span class="brand__name">Eagles<small>B.C. MATINO</small></span></a>' +
      '<button class="menu-btn" aria-label="Apri il menu" aria-expanded="false"><span></span><span></span><span></span></button>' +
      '<nav class="nav" aria-label="Menu principale">' +
      LINKS.map(function (l, i) {
        if (!l.sub) return navLink(l, "nav-link");
        return '<div class="nav-group' + (isActive(l) ? " current" : "") + '">' +
          '<button class="nav-parent' + (isActive(l) ? " active" : "") + '" aria-expanded="false" aria-controls="sub-' + i + '">' + esc(l.label) + ' <i aria-hidden="true"></i></button>' +
          '<div class="subnav" id="sub-' + i + '">' + l.sub.map(function (x) { return navLink(x, "sub-link"); }).join("") + "</div></div>";
      }).join("") +
      '<button class="install-link nav-install" hidden><span aria-hidden="true">\ud83d\udcf2</span> Installa l\u2019app</button>' +
      "</nav></div></header>";
  }
  var ICONS = {
    facebook: '<svg viewBox="0 0 24 24"><path d="M14 8V6c0-.9.2-1.4 1.6-1.4H18V1h-3.4C10.9 1 10 3 10 6v2H7v3.6h3V23h4V11.6h3.4L18 8z"/></svg>',
    instagram: '<svg viewBox="0 0 24 24"><path d="M12 7a5 5 0 1 0 0 10 5 5 0 0 0 0-10zm0 8.2a3.2 3.2 0 1 1 0-6.4 3.2 3.2 0 0 1 0 6.4zM17.3 5.5a1.2 1.2 0 1 0 0 2.4 1.2 1.2 0 0 0 0-2.4zM12 2.5c2.6 0 2.9 0 3.9.1 2.6.1 3.9 1.4 4 4 .1 1 .1 1.3.1 3.9s0 2.9-.1 3.9c-.1 2.6-1.4 3.9-4 4-1 .1-1.3.1-3.9.1s-2.9 0-3.9-.1c-2.6-.1-3.9-1.4-4-4-.1-1-.1-1.3-.1-3.9s0-2.9.1-3.9c.1-2.6 1.4-3.9 4-4 1-.1 1.3-.1 3.9-.1zM12 .7C9.3.7 9 .7 7.9.8 4.3.9 2.3 2.9 2.1 6.5 2 7.6 2 7.9 2 10.6v2.8c0 2.7 0 3 .1 4.1.2 3.6 2.2 5.6 5.8 5.8 1.1.1 1.4.1 4.1.1s3 0 4.1-.1c3.6-.2 5.6-2.2 5.8-5.8.1-1.1.1-1.4.1-4.1v-2.8c0-2.7 0-3-.1-4.1C21.7 2.9 19.7.9 16.1.8 15 .7 14.7.7 12 .7z"/></svg>',
    youtube: '<svg viewBox="0 0 24 24"><path d="M23 7.2s-.2-1.6-.9-2.3c-.9-.9-1.9-.9-2.3-1C16.5 3.6 12 3.6 12 3.6s-4.5 0-7.8.3c-.5.1-1.5.1-2.3 1-.7.7-.9 2.3-.9 2.3S.8 9 .8 10.9v1.8c0 1.9.2 3.7.2 3.7s.2 1.6.9 2.3c.9.9 2 .9 2.5 1 1.8.2 7.6.2 7.6.2s4.5 0 7.8-.3c.5-.1 1.5-.1 2.3-1 .7-.7.9-2.3.9-2.3s.2-1.9.2-3.7v-1.8C23.2 9 23 7.2 23 7.2zM9.7 14.8V8.4l6 3.2-6 3.2z"/></svg>',
    tiktok: '<svg viewBox="0 0 24 24"><path d="M19.6 6.7a4.8 4.8 0 0 1-3.8-4.2V2h-3.4v13.7a2.9 2.9 0 1 1-2-2.7V9.5a6.3 6.3 0 1 0 5.4 6.2V8.8a8.2 8.2 0 0 0 3.8 1.2V6.7z"/></svg>'
  };
  function socialsHTML() {
    var s = CFG.social || {};
    return Object.keys(ICONS).filter(function (k) { return s[k]; }).map(function (k) {
      return '<a href="' + esc(s[k]) + '" target="_blank" rel="noopener" aria-label="' + k + '">' + ICONS[k] + "</a>";
    }).join("");
  }
  /* pulsanti social grandi, con nome e @account (fascia "Seguici" e pagina Contatti) */
  var SOC_NOMI = { facebook: "Facebook", instagram: "Instagram", tiktok: "TikTok", youtube: "YouTube" };
  function socialHandle(k, u) {
    var m;
    if (k === "instagram" && (m = /instagram\.com\/([^\/?#]+)/.exec(u))) return "@" + m[1];
    if ((k === "tiktok" || k === "youtube") && (m = /\/(@[^\/?#]+)/.exec(u))) return m[1];
    return CFG.societa ? "Eagles B.C. Matino" : "";
  }
  function socialPills() {
    var s = CFG.social || {};
    return Object.keys(ICONS).filter(function (k) { return s[k]; }).map(function (k) {
      return '<a class="social-pill social-pill--' + k + '" href="' + esc(s[k]) + '" target="_blank" rel="noopener">' +
        '<span class="social-pill__ico">' + ICONS[k] + "</span><span><strong>" + SOC_NOMI[k] + "</strong><small>" + esc(socialHandle(k, s[k])) + "</small></span></a>";
    }).join("");
  }
  function socialBand() {
    var p = socialPills(); if (!p || PAGE === "contatti") return "";
    return '<section class="social-band"><div class="container"><div class="social-band__head"><div class="eyebrow">Resta aggiornato</div><h2>Seguici sui social</h2></div>' +
      '<div class="social-pills">' + p + "</div></div></section>";
  }
  /* logo sponsor: con link se c'\u00e8 il sito */
  function sponsorLogo(sp, cls) {
    var img = '<img src="' + esc(sp.logo) + '" alt="' + esc(sp.nome) + '" loading="lazy">';
    return sp.sito
      ? '<a class="' + cls + '" href="' + esc(sp.sito) + '" target="_blank" rel="noopener sponsored" title="' + esc(sp.nome) + '">' + img + "</a>"
      : '<span class="' + cls + '" title="' + esc(sp.nome) + '">' + img + "</span>";
  }
  /* fascia sponsor in fondo a ogni pagina (scorre da sola quando sono 4 o pi\u00f9) */
  function sponsorBand() {
    if (!SPONSORS.length || PAGE === "sponsor") return "";
    var ordered = SPONSORS.slice().sort(function (a, b) { return ["main", "gold", "partner"].indexOf(tierOf(a)) - ["main", "gold", "partner"].indexOf(tierOf(b)); });
    var items = ordered.map(function (sp) { return '<div class="sp-item sp-' + tierOf(sp) + '">' + sponsorLogo(sp, "sp-logo") + "<small>" + esc(TIERS.filter(function (t) { return t[0] === tierOf(sp); })[0][1]) + "</small></div>"; }).join("");
    var marquee = ordered.length >= 4;
    return '<section class="sponsor-band"><div class="container">' +
      '<div class="sponsor-band__head"><div class="eyebrow">Grazie a chi ci sostiene</div><h2>I nostri sponsor</h2></div>' +
      (marquee ? '<div class="sp-marquee"><div class="sp-track">' + items + items + "</div></div>" : '<div class="sp-row">' + items + "</div>") +
      '<p class="sponsor-band__cta"><a class="link-more" href="sponsor.html">Diventa sponsor degli Eagles <span>\u2192</span></a></p>' +
      "</div></section>";
  }
  function renderFooter() {
    var el = $("#site-footer"); if (!el) return;
    var c = CFG.contatti || {}, soc = socialsHTML();
    el.outerHTML = socialBand() + sponsorBand() +
      '<footer class="site-footer"><div class="container"><div class="footer-grid">' +
      '<div><div class="footer-brand"><img src="assets/img/logo-240.png" alt=""><div><strong>' + esc(CFG.societa) + "</strong><br><small>" + esc(CFG.motto) + "</small></div></div>" +
      "<p>Il baseball a Matino dal 1977. Campo “Delle Castelle”.</p>" + (soc ? '<div class="socials">' + soc + "</div>" : "") +
      (MAIN_SPONSORS.length ? '<div class="footer-main"><small>Main sponsor</small><div>' + MAIN_SPONSORS.map(function (sp) { return sponsorLogo(sp, "footer-main__logo"); }).join("") + "</div></div>" : "") + "</div>" +
      "<div><h4>Il sito</h4><ul>" + LINKS.reduce(function (acc, l) { return acc.concat(l.sub || [l]); }, []).map(function (l) { return '<li><a href="' + l.href + '">' + esc(l.label) + "</a></li>"; }).join("") + "</ul></div>" +
      "<div><h4>Contatti</h4><ul>" +
      (c.email ? '<li><a href="mailto:' + esc(c.email) + '">' + esc(c.email) + "</a></li>" : "") +
      (c.pec ? '<li>PEC: <a href="mailto:' + esc(c.pec) + '">' + esc(c.pec) + "</a></li>" : "") +
      (c.telefono ? '<li><a href="tel:' + esc(c.telefono.replace(/\s/g, "")) + '">' + esc(c.telefono) + "</a></li>" : "") +
      "<li>" + esc(c.indirizzoCampo) + "</li>" +
      '<li><a class="footer-sg" href="safeguarding.html">\ud83d\udee1 Safeguarding e tutela dei tesserati</a></li></ul></div>' +
      '</div><div class="copy"><span>© ' + new Date().getFullYear() + " " + esc(CFG.societa) + (CFG.codiceFiscale ? " · C.F. " + esc(CFG.codiceFiscale) : "") +
      '<br><small class="credits">Sito sviluppato da Francesco Giuri</small>' +
      '</span><span><a href="privacy.html">Privacy e cookie</a> · Affiliata FIBS</span></div></div></footer>' +
      '<button class="to-top" aria-label="Torna su"><img src="' + BALL + '" alt=""></button>' + floatSocial();
  }
  /* social piccoli sopra la pallina "torna su" (compaiono insieme a lei) */
  function floatSocial() {
    var s = CFG.social || {}, ks = Object.keys(ICONS).filter(function (k) { return s[k]; });
    if (!ks.length) return "";
    return '<div class="float-social">' + ks.map(function (k, i) {
      return '<a class="float-social__btn social-pill--' + k + '" style="--i:' + (ks.length - 1 - i) + '" href="' + esc(s[k]) + '" target="_blank" rel="noopener" aria-label="' + SOC_NOMI[k] + '" title="' + SOC_NOMI[k] + '">' + ICONS[k] + "</a>";
    }).join("") + "</div>";
  }

  /* ---------- loader e transizioni ---------- */
  /* app installata: continua lo splash di Android con il logo che brilla e "si apre" sul sito */
  function initSplash() {
    var root = document.documentElement;
    if (!root.classList.contains("show-splash")) return;
    var el = document.createElement("div"); el.className = "app-splash"; el.setAttribute("aria-hidden", "true");
    el.innerHTML = '<div class="app-splash__logo"><span class="app-splash__ring"></span><img src="assets/img/logo-tondo.png" alt=""><span class="app-splash__shine"></span></div>';
    document.body.appendChild(el); document.body.classList.add("no-scroll");
    setTimeout(function () { el.classList.add("out"); root.classList.remove("show-splash"); document.body.classList.remove("no-scroll"); }, 1250);
    setTimeout(function () { el.remove(); }, 2000);
  }

  function initLoader() {
    var root = document.documentElement, loader = $(".loader"), wipe = $(".wipe");
    try { sessionStorage.setItem("eagles-seen", "1"); } catch (e) {}
    if (root.classList.contains("show-loader") && loader) {
      document.body.classList.add("no-scroll");
      var started = Date.now();
      var finished = false;
      var finish = function () {
        if (finished) return; finished = true;
        var wait = Math.max(0, 1500 - (Date.now() - started));
        setTimeout(function () {
          loader.classList.add("hit");
          setTimeout(function () { loader.classList.add("done"); document.body.classList.remove("no-scroll"); }, 420);
          setTimeout(function () { root.classList.remove("show-loader"); }, 1400);
        }, wait);
      };
      if (document.readyState === "complete") finish(); else window.addEventListener("load", finish);
      setTimeout(finish, 4000); // sicurezza
    }
    if (root.classList.contains("show-wipe") && wipe) {
      try { sessionStorage.removeItem("eagles-wipe"); } catch (e) {}
      wipe.classList.add("cover");
      requestAnimationFrame(function () { requestAnimationFrame(function () {
        root.classList.remove("show-wipe"); wipe.classList.remove("cover"); wipe.classList.add("out");
        setTimeout(function () { wipe.classList.remove("out"); }, 600);
      }); });
    }
    // link interni → la tendina con la palla che rotola
    document.addEventListener("click", function (e) {
      var a = e.target.closest && e.target.closest("a"); if (!a || !wipe || REDUCED) return;
      var href = a.getAttribute("href");
      if (!href || href.charAt(0) === "#" || a.target === "_blank" || a.hasAttribute("download") || e.ctrlKey || e.metaKey || e.shiftKey || e.button !== 0) return;
      if (/^(mailto|tel|https?):/i.test(href) && a.host !== location.host) return;
      if (/^[a-z][a-z0-9+.-]*:/i.test(href)) return;                          // link con protocollo (http, mailto, tel...)
      var path = href.split(/[?#]/)[0];
      if (/\.[a-z0-9]+$/i.test(path) && !/\.html$/i.test(path)) return;      // file (pdf, immagini...): nessuna tendina
      e.preventDefault();
      try { sessionStorage.setItem("eagles-wipe", "1"); } catch (err) {}
      document.body.classList.remove("menu-open");
      wipe.classList.remove("out"); wipe.classList.add("in");
      setTimeout(function () { goTo(href); }, 430);
    });
    // tornando indietro col browser la pagina può arrivare dalla cache: togli la tendina
    window.addEventListener("pageshow", function (ev) { if (ev.persisted && wipe) { wipe.classList.remove("in", "cover"); document.documentElement.classList.remove("show-wipe"); } });
  }

  function initChrome() {
    var header = $(".site-header"), fill = $(".basepath__fill"), ball = $(".basepath__ball"), top = $(".to-top"), fsoc = $(".float-social");
    var btn = $(".menu-btn");
    if (btn) btn.addEventListener("click", function () {
      var open = document.body.classList.toggle("menu-open");
      btn.setAttribute("aria-expanded", open ? "true" : "false");
    });
    // sottomenu: apri/chiudi al click (funziona anche col touch), chiudi cliccando fuori o con Esc
    $$(".nav-parent").forEach(function (b) {
      b.addEventListener("click", function (e) {
        e.stopPropagation();
        var g = b.parentNode, open = !g.classList.contains("open");
        $$(".nav-group.open").forEach(function (x) { x.classList.remove("open"); x.firstChild.setAttribute("aria-expanded", "false"); });
        g.classList.toggle("open", open); b.setAttribute("aria-expanded", open ? "true" : "false");
      });
    });
    document.addEventListener("click", function () { $$(".nav-group.open").forEach(function (x) { x.classList.remove("open"); x.firstChild.setAttribute("aria-expanded", "false"); }); });
    document.addEventListener("keydown", function (e) { if (e.key === "Escape") { $$(".nav-group.open").forEach(function (x) { x.classList.remove("open"); }); document.body.classList.remove("menu-open"); } });
    var onScroll = function () {
      var h = document.documentElement.scrollHeight - innerHeight, y = scrollY, p = h > 0 ? Math.min(1, y / h) : 0;
      if (fill) fill.style.width = (p * 100) + "%";
      if (ball) { ball.style.left = (p * 100) + "%"; ball.style.transform = "rotate(" + (y * .6) + "deg)"; ball.style.opacity = y > 10 ? 1 : 0; }
      if (header) header.classList.toggle("scrolled", y > 10);
      if (top) top.classList.toggle("show", y > 600);
      if (fsoc) fsoc.classList.toggle("show", y > 600);
    };
    addEventListener("scroll", onScroll, { passive: true }); onScroll();
    if (top) top.addEventListener("click", function () {
      top.classList.add("fly"); scrollTo({ top: 0, behavior: REDUCED ? "auto" : "smooth" });
      setTimeout(function () { top.classList.remove("fly"); }, 850);
    });
    // palline che saltano fuori dai bottoni
    document.addEventListener("click", function (e) {
      var b = e.target.closest && e.target.closest(".btn, .chip"); if (!b || REDUCED) return;
      for (var i = 0; i < 3; i++) {
        var img = document.createElement("img"); img.src = BALL; img.className = "pop-ball"; img.alt = "";
        img.style.left = (e.clientX - 9) + "px"; img.style.top = (e.clientY - 9) + "px";
        img.style.setProperty("--dx", (Math.random() * 160 - 80) + "px"); img.style.setProperty("--dy", (-60 - Math.random() * 90) + "px");
        document.body.appendChild(img); setTimeout(function (n) { return function () { n.remove(); }; }(img), 750);
      }
    });
  }

  function initReveal() {
    var els = $$(".reveal, .reveal-stagger");
    if (!("IntersectionObserver" in window) || REDUCED) { els.forEach(function (el) { el.classList.add("visible"); }); return; }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add("visible"); io.unobserve(en.target); } });
    }, { threshold: .12, rootMargin: "0px 0px -40px 0px" });
    els.forEach(function (el) { io.observe(el); });
  }

  /* numeri che salgono come sul tabellone */
  function countUp(root) {
    $$("[data-count]", root).forEach(function (el) {
      var target = parseFloat(el.getAttribute("data-count")), dec = +(el.getAttribute("data-dec") || 0), strip = el.hasAttribute("data-strip");
      var show = function (v) { var s = v.toFixed(dec); el.textContent = strip && v < 1 ? s.replace(/^0/, "") : s; };
      if (REDUCED || !("IntersectionObserver" in window)) { show(target); return; }
      show(0);
      var io = new IntersectionObserver(function (en) {
        if (!en[0].isIntersecting) return; io.disconnect();
        var t0 = performance.now(), dur = 1200;
        (function step(t) { var k = Math.min(1, (t - t0) / dur); show(target * (1 - Math.pow(1 - k, 3))); if (k < 1) requestAnimationFrame(step); })(t0);
      }); io.observe(el);
    });
  }

  function demoNote(where) {
    if (!CFG.datiDiEsempio || !where) return;
    where.insertAdjacentHTML("afterbegin", '<div class="demo-note">⚾ Dati di esempio: modifica i file nella cartella <strong>data/</strong> e imposta <code>datiDiEsempio: false</code> in <strong>data/config.js</strong>.</div>');
  }

  /* ---------- componenti riutilizzati ---------- */
  // ogni articolo ha la sua pagina articoli/<id>.html (creata da GitHub Actions)
  // con il titolo vero: serve per le anteprime quando si condivide il link
  function articleHref(n) {
    return /^[a-z0-9-]+$/i.test(n.id || "") ? "articoli/" + n.id + ".html" : "articolo.html?id=" + encodeURIComponent(n.id);
  }
  function newsCard(n) {
    var cover = n.immagine
      ? '<img src="' + esc(n.immagine) + '" alt="" loading="lazy">'
      : '<div class="cover-auto"><img class="ball" src="' + BALL + '" alt=""><strong>' + esc(n.categoria || "News") + "</strong></div>";
    return '<a class="news-card" href="' + esc(articleHref(n)) + '">' +
      '<div class="news-cover">' + cover + "</div>" +
      '<div class="news-body"><div class="news-meta"><span class="tag">' + esc(n.categoria) + "</span><span>" + fmtDate(n.data) + "</span></div>" +
      "<h3>" + esc(n.titolo) + "</h3><p>" + esc(n.sommario) + '</p><span class="link-more">Leggi <span>→</span></span></div></a>';
  }

  function leadersHTML() {
    var bats = ATHLETES.map(function (p) { return { p: p, s: bat(p) }; });
    var qual = bats.filter(function (x) { return x.s.AB >= 10; });
    var pits = ATHLETES.map(function (p) { return { p: p, s: pit(p) }; }).filter(function (x) { return x.s && ipToOuts(x.s.IP) >= 15; });
    function best(list, key, low) { return list.slice().sort(function (a, b) { return low ? a.s[key] - b.s[key] : b.s[key] - a.s[key]; })[0]; }
    var items = [
      ["AVG", "Media battuta", best(qual, "AVG"), 3, true],
      ["H", "Valide", best(bats, "H"), 0],
      ["RBI", "Punti battuti a casa", best(bats, "RBI"), 0],
      ["SB", "Basi rubate", best(bats, "SB"), 0],
      ["ERA", "Media PGL", best(pits, "ERA", true), 2],
      ["SO", "Strikeout lanciatore", best(pits, "SO"), 0]
    ].filter(function (i) { return i[2] && (i[0] === "ERA" || i[2].s[i[0]] > 0); });
    if (!items.length) return '<p class="empty">Statistiche in arrivo.</p>';
    return items.map(function (i) {
      return '<div class="leader"><div class="lbl">' + i[0] + " · " + i[1] + '</div><div class="stat" data-count="' + i[2].s[i[0]] + '" data-dec="' + i[3] + '"' + (i[4] ? " data-strip" : "") + ">0</div>" +
        '<div class="who">' + esc(numTag(i[2].p) + i[2].p.nome) + "</div></div>";
    }).join("");
  }

  function nextGame() {
    var now = new Date();
    return GAMES.filter(function (g) { return !g.risultato && g.data && parseDate(g.data, g.ora) >= now; })[0] || null;
  }

  function scoreboardHTML(g) {
    if (!g) return '<div class="scoreboard"><div class="sb-label">Prossima partita</div><p class="match-meta" style="margin:1.5rem 0">Girone e calendario in arrivo: li pubblicheremo appena la FIBS li comunicherà.</p></div>';
    var d = parseDate(g.data, g.ora);
    var us = '<div class="team"><img src="assets/img/logo-240.png" alt="">Eagles</div>';
    var them = '<div class="team"><div class="team-badge">' + esc(g.avversario.charAt(0)) + "</div>" + esc(g.avversario) + "</div>";
    return '<div class="scoreboard"><div class="sb-label">Prossima partita · ' + esc(g.tipo) + "</div>" +
      '<div class="next-match">' + (g.casa ? us + '<div class="vs">VS</div>' + them : them + '<div class="vs">VS</div>' + us) + "</div>" +
      '<div class="match-meta">' + GIORNI[d.getDay()].toUpperCase() + " " + d.getDate() + " " + MESI_L[d.getMonth()] + " · ore " + esc(g.ora) + " · " + esc(g.campo) + "</div>" +
      '<div class="countdown" data-target="' + d.getTime() + '"><div><span class="led" data-u="d">00</span><small>Giorni</small></div><div><span class="led" data-u="h">00</span><small>Ore</small></div><div><span class="led" data-u="m">00</span><small>Min</small></div><div><span class="led" data-u="s">00</span><small>Sec</small></div></div></div>';
  }
  function initCountdown() {
    var el = $(".countdown"); if (!el) return;
    var target = +el.getAttribute("data-target");
    var tick = function () {
      var s = Math.max(0, Math.floor((target - Date.now()) / 1000));
      var v = { d: Math.floor(s / 86400), h: Math.floor(s % 86400 / 3600), m: Math.floor(s % 3600 / 60), s: s % 60 };
      Object.keys(v).forEach(function (k) { var n = $('[data-u="' + k + '"]', el); if (n) n.textContent = String(v[k]).padStart(2, "0"); });
    };
    tick(); setInterval(tick, 1000);
  }

  /* ---------- mini-gioco: prova la battuta ----------
     Regole semplici: si preme "Gioca", poi i lanci arrivano da soli.
     Si batte UNA volta per lancio. Il giudizio si basa sul TEMPO
     (non sui pixel), quindi funziona uguale su telefono e computer.
       - palla nel riquadro  -> VALIDA (centro perfetto = FUORICAMPO)
       - poco prima/dopo     -> FOUL (conta strike solo fino a 2)
       - troppo presto/tardi o nessuno swing -> STRIKE
     3 strike = eliminato. Il record resta salvato nel browser. */
  function initBatting() {
    var box = $(".batting"); if (!box) return;
    var lane = $(".batting__lane", box), ball = $(".batting__ball", box), bat = $(".batting__bat", box);
    var zone = $(".batting__zone", box), msg = $(".batting__msg", box), mound = $(".batting__mound", box);
    var btn = $(".batting__btn", box), dots = $$(".strikes i", box), hitsEl = $("[data-hits]", box), bestEl = $("[data-best]", box);

    var START = .90, END = .02;            // posizione della palla (frazione della larghezza)
    var GOOD = [.78, .92], PERFECT = [.83, .87], FOUL = [.68, 1];   // finestre di tempo (0 = lancio, 1 = palla sul piatto)
    var state = "idle", strikes = 0, hits = 0, best = +(store("eagles-best-hits") || 0);
    var t0 = 0, dur = 1100, swung = false, raf = 0, timer = 0;
    bestEl.textContent = best;

    function posAt(p) { return START + (END - START) * p; }      // frazione della larghezza
    function placeZone() {                                         // il riquadro corrisponde a GOOD
      var W = lane.clientWidth, bw = ball.offsetWidth || 24;
      var x1 = posAt(GOOD[1]) * W, x2 = posAt(GOOD[0]) * W + bw;
      zone.style.left = x1 + "px"; zone.style.width = (x2 - x1) + "px";
    }
    function say(text, stay) {
      msg.textContent = text; msg.classList.remove("show", "stay"); void msg.offsetWidth;
      msg.classList.add(stay ? "stay" : "show");
    }
    function flash(cls) { zone.classList.remove("good", "bad"); void zone.offsetWidth; zone.classList.add(cls); setTimeout(function () { zone.classList.remove(cls); }, 350); }
    function setStrikes() { dots.forEach(function (d, i) { d.classList.toggle("on", i < strikes); }); }
    function setBall(p, rot) { ball.style.transform = "translateX(" + (posAt(p) * lane.clientWidth) + "px) rotate(" + rot + "deg)"; }

    function start() {
      strikes = 0; hits = 0; hitsEl.textContent = 0; setStrikes();
      msg.classList.remove("stay"); btn.textContent = "Batti!"; state = "wait"; nextPitch(600);
    }
    function nextPitch(delay) {
      clearTimeout(timer); state = "wait"; swung = false;
      timer = setTimeout(function () {
        mound.classList.remove("windup"); void mound.offsetWidth; mound.classList.add("windup");
        timer = setTimeout(throwBall, 450 + Math.random() * 500);  // pausa variabile: niente ritmo da memorizzare
      }, delay);
    }
    function throwBall() {
      state = "pitch"; dur = Math.max(700, 1150 - hits * 30);        // pi\u00f9 valide = lanci pi\u00f9 veloci
      t0 = performance.now(); ball.style.opacity = 1;
      cancelAnimationFrame(raf);
      (function step() {
        var p = (performance.now() - t0) / dur;
        if (state !== "pitch") return;
        if (p >= 1.08) { ball.style.opacity = 0; if (!swung) result("strike", "Strike!"); return; }
        setBall(Math.min(p, 1.08), p * 900);
        raf = requestAnimationFrame(step);
      })();
    }
    function swing() {
      if (state === "idle" || state === "over") { start(); return; }
      if (swung) return;
      bat.classList.add("swing"); setTimeout(function () { bat.classList.remove("swing"); }, 160);
      if (state !== "pitch") return;                                  // swing a vuoto prima del lancio: nessuna penalit\u00e0
      swung = true;
      var p = (performance.now() - t0) / dur;
      if (p >= PERFECT[0] && p <= PERFECT[1]) return hit(p, true);
      if (p >= GOOD[0] && p <= GOOD[1]) return hit(p, false);
      if (p >= FOUL[0] && p <= FOUL[1]) return foul(p);
      result("strike", p < FOUL[0] ? "Troppo presto!" : "Troppo tardi!");
    }
    function fly(p, dx, dy) {
      state = "fly"; cancelAnimationFrame(raf);
      var x = posAt(Math.min(p, 1)) * lane.clientWidth;
      var a = ball.animate([{ transform: "translate(" + x + "px,0)" }, { transform: "translate(" + (x + dx) + "px," + dy + "px) rotate(720deg) scale(.4)", opacity: 0 }],
        { duration: 650, easing: "cubic-bezier(.2,.7,.3,1)" });
      a.onfinish = function () { ball.style.opacity = 0; };
    }
    function hit(p, perfect) {
      flash("good"); fly(p, perfect ? lane.clientWidth : lane.clientWidth * .6, perfect ? -240 : -90);
      hits++; hitsEl.textContent = hits;
      if (hits > best) { best = hits; bestEl.textContent = best; store("eagles-best-hits", best); }
      say(perfect ? "FUORICAMPO!" : "Valida!"); nextPitch(1100);
    }
    function foul(p) {
      flash("bad"); fly(p, -lane.clientWidth * .3, -120);
      if (strikes < 2) { strikes++; setStrikes(); }
      say("Foul!"); nextPitch(1100);
    }
    function result(kind, text) {
      cancelAnimationFrame(raf); ball.style.opacity = 0; flash("bad");
      strikes++; setStrikes();
      if (strikes >= 3) {
        state = "over"; clearTimeout(timer);
        say("Eliminato! " + hits + (hits === 1 ? " valida" : " valide"), true);
        btn.textContent = "Gioca ancora";
      } else { say(text); nextPitch(1100); }
    }

    btn.addEventListener("click", swing);
    lane.addEventListener("pointerdown", function (e) { e.preventDefault(); if (state === "pitch" || state === "wait" || state === "fly") swing(); });
    box.addEventListener("keydown", function (e) { if (e.code === "Space" && e.target !== btn) { e.preventDefault(); swing(); } });
    addEventListener("resize", placeZone); placeZone();
    // se la sezione esce dallo schermo mettiamo in pausa (nessuno strike "fantasma")
    if ("IntersectionObserver" in window) new IntersectionObserver(function (en) {
      if (!en[0].isIntersecting && (state === "pitch" || state === "wait" || state === "fly")) {
        clearTimeout(timer); cancelAnimationFrame(raf); ball.style.opacity = 0;
        state = "idle"; btn.textContent = "Riprendi"; msg.classList.remove("show", "stay");
      }
    }).observe(box);
    // riprendere dopo la pausa mantiene il punteggio
    var origStart = start;
    start = function () { if (btn.textContent === "Riprendi") { btn.textContent = "Batti!"; nextPitch(400); } else origStart(); };
  }

  /* =========================================================
     PAGINE
     ========================================================= */
  var pages = {};

  /* dati strutturati per Google: chi siamo, dove giochiamo e i profili social (presi da config.js) */
  function initSchema() {
    if (PAGE !== "home" || document.getElementById("schema-org")) return;
    var base = location.protocol === "file:" ? "https://eaglesbcmatino.github.io/" : location.origin + "/";
    var s = CFG.social || {}, c = CFG.contatti || {};
    var org = {
      "@context": "https://schema.org",
      "@type": "SportsOrganization",
      name: CFG.societa || "A.S.D. Eagles B.C. Matino",
      alternateName: ["Eagles Matino", "Eagles B.C. Matino", "Baseball Matino"],
      sport: "Baseball",
      url: base,
      logo: base + "assets/img/logo.png",
      foundingDate: "1977",
      email: (CFG.contatti && CFG.contatti.email) || undefined,
      address: { "@type": "PostalAddress", addressLocality: "Matino", addressRegion: "LE", postalCode: "73046", addressCountry: "IT" },
      location: c.lat ? { "@type": "SportsActivityLocation", name: c.mappaNome || "Campo da baseball Delle Castelle", geo: { "@type": "GeoCoordinates", latitude: c.lat, longitude: c.lon } } : undefined,
      sameAs: Object.keys(s).map(function (k) { return s[k]; }).filter(Boolean)
    };
    var el = document.createElement("script");
    el.type = "application/ld+json"; el.id = "schema-org";
    el.textContent = JSON.stringify(org);
    document.head.appendChild(el);
  }

  pages.home = function () {
    initSchema();
    var g = $("#next-game"); if (g) g.innerHTML = scoreboardHTML(nextGame()); initCountdown();
    var l = $("#leaders"); if (l) l.innerHTML = leadersHTML();
    countUp(document);
    var n = $("#latest-news"); if (n) n.innerHTML = NEWS.slice(0, 3).map(newsCard).join("") || '<p class="empty">Nessuna news per ora.</p>';
    var r = $("#last-result");
    if (r) {
      var played = GAMES.filter(function (x) { return x.risultato; }), last = played[played.length - 1];
      if (last) r.innerHTML = "Ultimo risultato: <strong>" + (last.casa
        ? "Eagles " + last.risultato.noi + " – " + last.risultato.loro + " " + esc(last.avversario)
        : esc(last.avversario) + " " + last.risultato.loro + " – " + last.risultato.noi + " Eagles") + "</strong>";
    }
    var logo = $(".hero__logo img");
    if (logo) logo.addEventListener("click", function () { logo.classList.remove("spin"); void logo.offsetWidth; logo.classList.add("spin"); });
    initBatting();
    homeSafeguarding();
    var hs = $("#hero-sponsor");
    if (hs && MAIN_SPONSORS.length) hs.innerHTML = '<small>Main sponsor</small>' + MAIN_SPONSORS.map(function (sp) { return sponsorLogo(sp, "hero-sponsor__logo"); }).join("");
  };

  pages.news = function () {
    var grid = $("#news-grid"), filters = $("#news-filters"); if (!grid) return;
    var cats = ["Tutte"].concat(NEWS.map(function (n) { return n.categoria; }).filter(function (c, i, a) { return c && a.indexOf(c) === i; }));
    var cur = "Tutte";
    function draw() {
      var list = NEWS.filter(function (n) { return cur === "Tutte" || n.categoria === cur; });
      grid.classList.remove("visible"); grid.innerHTML = list.map(newsCard).join("") || '<p class="empty">Nessun articolo in questa categoria.</p>';
      requestAnimationFrame(function () { grid.classList.add("visible"); });
    }
    filters.innerHTML = cats.map(function (c) { return '<button class="chip' + (c === cur ? " active" : "") + '">' + esc(c) + "</button>"; }).join("");
    filters.addEventListener("click", function (e) {
      var b = e.target.closest(".chip"); if (!b) return; cur = b.textContent;
      $$(".chip", filters).forEach(function (x) { x.classList.toggle("active", x === b); }); draw();
    });
    draw();
  };

  pages.articolo = function (retried) {
    // l'id si prende (in ordine) dalla pagina, dall'indirizzo /articoli/<id> o da ?id=<id>
    var fromPath = /\/articoli\/([\w-]+?)(?:\.html)?\/?$/.exec(location.pathname);
    var id = document.body.getAttribute("data-id") || (fromPath && fromPath[1]) || new URLSearchParams(location.search).get("id");
    var i = NEWS.findIndex(function (n) { return n.id === id; }), n = NEWS[i];
    // articolo appena pubblicato ma il telefono aveva una copia vecchia delle news:
    // riscarica news.js una volta, ignorando le copie salvate, e riprova
    if (!n && id && !retried) {
      $("#art-title").textContent = "Caricamento\u2026";
      var sc = document.createElement("script");
      sc.src = "data/news.js?v=" + Date.now();
      sc.onload = function () {
        NEWS = (window.EAGLES_NEWS || []).slice().sort(function (a, b) { return a.data < b.data ? 1 : -1; });
        pages.articolo(true);
      };
      sc.onerror = function () { pages.articolo(true); };
      document.body.appendChild(sc);
      return;
    }
    var box = $("#article");
    if (!n) { $("#art-title").textContent = "Articolo non trovato"; box.innerHTML = '<p class="empty">L’articolo che cerchi non esiste più. <a href="news.html">Torna alle news</a>.</p>'; return; }
    document.title = n.titolo + " – Eagles B.C. Matino";
    // aperto come articolo.html?id=...: se esiste la pagina dedicata, l'indirizzo diventa
    // articoli/<id> (quello giusto da condividere), senza ricaricare la pagina
    if (!document.body.getAttribute("data-id") && !fromPath && /^[a-z0-9-]+$/i.test(id) && /^https?:$/.test(location.protocol)) {
      var dedicated = new URL(articleHref(n), document.baseURI);
      fetch(dedicated.href, { method: "HEAD", cache: "no-cache" }).then(function (r) {
        if (!r.ok) return;
        var clean = PRETTY ? dedicated.pathname.replace(/\.html$/, "") : dedicated.pathname;
        try { history.replaceState(history.state, "", clean + location.hash); } catch (e) {}
      }).catch(function () {});
    }
    $("#art-title").textContent = n.titolo;
    $("#art-meta").innerHTML = '<span class="tag">' + esc(n.categoria) + "</span> " + fmtDate(n.data) + (n.autore ? " · " + esc(n.autore) : "");
    var cover = n.immagine ? '<div class="news-cover"><img src="' + esc(n.immagine) + '" alt=""></div>' : '<div class="news-cover"><div class="cover-auto"><img class="ball" src="' + BALL + '" alt=""><strong>' + esc(n.categoria) + "</strong></div></div>";
    // link da condividere: sempre la pagina dell'articolo con il titolo vero
    var url = new URL(articleHref(n), document.baseURI).href;
    if (PRETTY) url = url.replace(/\.html(?=$|[?#])/, "");
    var prev = NEWS[i + 1], next = NEWS[i - 1];
    box.innerHTML = cover + '<div class="article-body">' + rich(n.testo) + "</div>" +
      '<div class="share"><a class="btn btn--navy" target="_blank" rel="noopener" href="https://wa.me/?text=' + encodeURIComponent(n.titolo + " " + url) + '">Condividi su WhatsApp</a>' +
      '<a class="btn btn--navy" target="_blank" rel="noopener" href="https://www.facebook.com/sharer/sharer.php?u=' + encodeURIComponent(url) + '">Facebook</a>' +
      '<button class="btn" id="copy-link">Copia link</button></div>' +
      '<div class="section-title">' + (prev ? '<a class="link-more" href="' + esc(articleHref(prev)) + '">← ' + esc(prev.titolo) + "</a>" : "<span></span>") +
      (next ? '<a class="link-more" href="' + esc(articleHref(next)) + '">' + esc(next.titolo) + " <span>→</span></a>" : "") + "</div>";
    var c = $("#copy-link");
    if (c) c.addEventListener("click", function () {
      (navigator.clipboard ? navigator.clipboard.writeText(url) : Promise.reject()).then(function () { c.textContent = "Copiato!"; }, function () { c.textContent = url; });
    });
  };

  pages.storia = function () {
    var tl = $(".timeline"); if (!tl) return;
    var fill = $(".timeline__fill", tl), ball = $(".timeline__ball", tl), items = $$(".tl-item", tl);
    var onScroll = function () {
      var r = tl.getBoundingClientRect(), mid = innerHeight * .55;
      var p = Math.max(0, Math.min(1, (mid - r.top) / r.height));
      fill.style.height = (p * 100) + "%";
      ball.style.top = "calc(" + (p * 100) + "% - 15px)";
      ball.style.transform = "rotate(" + (p * 1440) + "deg)";
      items.forEach(function (it) { it.classList.toggle("reached", it.getBoundingClientRect().top + 14 < mid); });
    };
    addEventListener("scroll", onScroll, { passive: true }); addEventListener("resize", onScroll); onScroll();
    countUp(document);
  };

  pages.squadra = function () {
    var grid = $("#roster"), filters = $("#roster-filters");
    var roles = ["Tutti", "Lanciatore", "Ricevitore", "Interno", "Esterno"].concat(PLAYERS.some(function (p) { return p.staff; }) ? ["Staff"] : []), cur = "Tutti";
    function card(p) {
      var b = bat(p), l = pit(p);
      var rows = p.staff
        ? [["Ruolo", esc(p.ruolo || "Staff")], ["Stagione", esc(CFG.stagione)]]
        : l
        ? [["ERA", l.ERA.toFixed(2)], ["W-L", l.W + "-" + l.L], ["IP", l.IP], ["SO", l.SO], ["WHIP", l.WHIP.toFixed(2)], ["AVG", fmt3(b.AVG)]]
        : [["AVG", fmt3(b.AVG)], ["OBP", fmt3(b.OBP)], ["HR", b.HR], ["RBI", b.RBI], ["H", b.H], ["SB", b.SB]];
      var photo = p.foto ? '<img class="ph" src="' + esc(p.foto) + '" alt="' + esc(p.nome) + '" loading="lazy">' : '<span class="bignum">' + (hasNum(p) ? esc(p.numero) : "") + "</span>";
      return '<button class="pcard" aria-label="' + esc(p.nome) + ', mostra statistiche"><div class="pcard__inner">' +
        '<div class="pcard__face pcard__front"><div class="frame"><div class="photo">' + photo + '<img class="mini-logo" src="assets/img/logo-240.png" alt=""></div>' +
        '<div class="plate">' + (p.posizione ? '<div class="pos"' + (p.posizione.length > 2 ? ' style="font-size:.72rem"' : "") + ">" + esc(p.posizione) + "</div>" : "") + "<strong>" + esc(p.nome) + "</strong><span>" + esc(p.ruolo) + "</span></div></div></div>" +
        '<div class="pcard__face pcard__back"><div class="frame"><h4>' + esc(numTag(p) + p.nome) + '</h4><div class="bio">' + [p.ruolo, p.batte ? "Batte " + p.batte : "", p.lancia ? "Lancia " + p.lancia : ""].filter(Boolean).map(esc).join(" · ") + "</div>" +
        "<table>" + rows.map(function (r) { return "<tr><td>" + r[0] + "</td><td>" + r[1] + "</td></tr>"; }).join("") + "</table>" +
        '<div class="flip-hint">Stagione ' + esc(CFG.stagione) + "</div></div></div></div></button>";
    }
    function draw() {
      var list = PLAYERS.filter(function (p) { return cur === "Tutti" || (cur === "Staff" ? p.staff : !p.staff && p.ruolo === cur); }).sort(byNumber);
      grid.classList.remove("visible"); grid.innerHTML = list.map(card).join("") || '<p class="empty">Nessun giocatore in questo ruolo.</p>';
      requestAnimationFrame(function () { grid.classList.add("visible"); });
    }
    filters.innerHTML = roles.map(function (r) { return '<button class="chip' + (r === cur ? " active" : "") + '">' + r + "</button>"; }).join("");
    filters.addEventListener("click", function (e) {
      var b = e.target.closest(".chip"); if (!b) return; cur = b.textContent;
      $$(".chip", filters).forEach(function (x) { x.classList.toggle("active", x === b); }); draw();
    });
    grid.addEventListener("click", function (e) { var c = e.target.closest(".pcard"); if (c) c.classList.toggle("flipped"); });
    draw();

    var l = $("#leaders"); if (l) { l.innerHTML = leadersHTML(); countUp(l); }

    // tabelle ordinabili
    var BCOLS = [["Giocatore", "nome"], ["G"], ["AB"], ["R"], ["H"], ["2B"], ["3B"], ["HR"], ["RBI"], ["BB"], ["SO"], ["SB"], ["AVG", 0, 3], ["OBP", 0, 3], ["SLG", 0, 3]];
    var PCOLS = [["Lanciatore", "nome"], ["G"], ["IP"], ["W"], ["L"], ["SV"], ["H"], ["ER"], ["BB"], ["SO"], ["ERA", 0, 2], ["WHIP", 0, 2]];
    var tabs = $("#stat-tabs"), wrap = $("#stat-table"), mode = "bat", sortKey = "AVG", asc = false;
    function rowsFor() {
      return ATHLETES.map(function (p) { var s = mode === "bat" ? bat(p) : pit(p); if (!s) return null; s.nome = numTag(p) + p.nome; return s; }).filter(Boolean);
    }
    function drawTable() {
      var cols = mode === "bat" ? BCOLS : PCOLS, rows = rowsFor();
      rows.sort(function (a, b) {
        var k = sortKey, x = a[k], y = b[k];
        if (k === "IP") { x = ipToOuts(x); y = ipToOuts(y); }
        if (typeof x === "string") return asc ? x.localeCompare(y) : y.localeCompare(x);
        return asc ? x - y : y - x;
      });
      wrap.innerHTML = '<table class="stats"><thead><tr>' + cols.map(function (c) {
        var k = c[1] || c[0]; return '<th data-k="' + k + '" class="' + (k === sortKey ? "sorted" + (asc ? " asc" : "") : "") + '">' + c[0] + "</th>";
      }).join("") + "</tr></thead><tbody>" + rows.map(function (r) {
        return "<tr>" + cols.map(function (c) {
          var k = c[1] || c[0], v = r[k];
          if (c[2] === 3) v = fmt3(v); else if (c[2] === 2) v = v.toFixed(2);
          return '<td class="' + (k === sortKey && k !== "nome" ? "hl" : "") + '">' + esc(v) + "</td>";
        }).join("") + "</tr>";
      }).join("") + "</tbody></table>";
    }
    wrap.addEventListener("click", function (e) {
      var th = e.target.closest("th"); if (!th) return; var k = th.getAttribute("data-k");
      if (k === sortKey) asc = !asc; else { sortKey = k; asc = (k === "nome" || k === "ERA" || k === "WHIP" || k === "L"); }
      drawTable();
    });
    tabs.addEventListener("click", function (e) {
      var b = e.target.closest("button"); if (!b) return; mode = b.getAttribute("data-mode");
      sortKey = mode === "bat" ? "AVG" : "ERA"; asc = mode !== "bat";
      $$("button", tabs).forEach(function (x) { x.classList.toggle("active", x === b); }); drawTable();
    });
    drawTable();
  };

  function ticket(m) {
    var idx = m._id;
    var d = m.data ? parseDate(m.data, m.ora) : null, res = "";
    if (m.risultato) {
      var o = m.risultato.noi > m.risultato.loro ? "W" : m.risultato.noi < m.risultato.loro ? "L" : "T";
      res = '<div class="result"><span class="wl ' + o + '">' + (o === "W" ? "V" : o === "L" ? "P" : "P") + "</span>" +
        (m.casa ? m.risultato.noi + "–" + m.risultato.loro : m.risultato.loro + "–" + m.risultato.noi) + "</div>" +
        (m.inning ? '<button class="linescore-toggle" data-ls="' + idx + '">Tabellino ▾</button>' : "");
    } else {
      res = d ? '<button class="ics" data-ics="' + idx + '">+ Calendario</button>' : '<span class="badge">Data da definire</span>';
    }
    var title = m.casa ? "Eagles vs " + esc(m.avversario) : esc(m.avversario) + " vs Eagles";
    var ls = "";
    if (m.inning) {
      var n = Math.max(m.inning.noi.length, m.inning.loro.length), head = "", r1 = "", r2 = "";
      for (var i = 0; i < n; i++) { head += "<th>" + (i + 1) + "</th>"; r1 += "<td>" + (m.inning.noi[i] != null ? m.inning.noi[i] : "x") + "</td>"; r2 += "<td>" + (m.inning.loro[i] != null ? m.inning.loro[i] : "x") + "</td>"; }
      var rowUs = "<tr><td>Eagles</td>" + r1 + '<td class="tot">' + m.risultato.noi + "</td></tr>", rowThem = "<tr><td>" + esc(m.avversario) + "</td>" + r2 + '<td class="tot">' + m.risultato.loro + "</td></tr>";
      ls = '<div class="linescore" id="ls-' + idx + '"><table><tr><th></th>' + head + "<th>R</th></tr>" + (m.casa ? rowThem + rowUs : rowUs + rowThem) + "</table></div>";
    }
    var dateBox = d
      ? '<span class="w">' + GIORNI[d.getDay()] + '</span><span class="d">' + d.getDate() + '</span><span class="m">' + MESI[d.getMonth()] + " " + d.getFullYear() + "</span>"
      : '<span class="w">Data</span><span class="d">?</span><span class="m">da definire</span>';
    return '<article class="ticket"><div class="ticket__date">' + dateBox + "</div>" +
      '<div class="ticket__body"><span class="badge' + (m.casa ? " home" : "") + '">' + (m.casa ? "In casa" : "Trasferta") + '</span> <span class="badge">' + esc(m.tipo) + "</span>" +
      "<h3>" + title + '</h3><div class="meta"><span>⏰ ' + esc(m.ora || "Orario da definire") + "</span><span>📍 " + esc(m.campo || "Campo da definire") + "</span></div></div>" +
      '<div class="ticket__side">' + res + "</div>" + ls + "</article>";
  }
  // tabellino e "aggiungi al calendario" valgono in tutte le pagine
  document.addEventListener("click", function (e) {
    var t = e.target.closest && e.target.closest("[data-ls]"); if (t) { var ls = $("#ls-" + t.getAttribute("data-ls")); if (ls) ls.classList.toggle("open"); return; }
    var c = e.target.closest && e.target.closest("[data-ics]"); if (c) downloadICS(GREG[+c.getAttribute("data-ics")]);
  });

  pages.calendario = function () {
    demoNote($("#games-section .container"));
    var g = $("#next-game"); if (g) g.innerHTML = scoreboardHTML(nextGame()); initCountdown();
    var R = record(GAMES), W = R.W, L = R.L, RS = R.RS, RA = R.RA;
    var rec = $("#record");
    if (rec) {
      rec.innerHTML = [["Vinte", W], ["Perse", L], ["Punti fatti", RS], ["Punti subiti", RA]].map(function (x) {
        return '<div><span class="led" data-count="' + x[1] + '">0</span><small>' + x[0] + "</small></div>";
      }).join(""); countUp(rec);
    }
    var list = $("#games"), filters = $("#game-filters"), cur = "Tutte";
    function draw() {
      var items = GAMES.map(function (m, i) { return [m, i]; }).filter(function (x) {
        return cur === "Tutte" || (cur === "Da giocare" ? !x[0].risultato : cur === "Risultati" ? !!x[0].risultato : (cur === "In casa" ? x[0].casa : !x[0].casa));
      });
      if (cur === "Risultati") items.reverse();
      list.classList.remove("visible");
      list.innerHTML = items.map(function (x) { return ticket(x[0]); }).join("") || (GAMES.length ? '<p class="empty">Nessuna partita.</p>' :
        '<p class="empty">Il girone non è ancora stato definito: il calendario arriverà appena la FIBS pubblicherà i gironi. Attiva le notifiche per saperlo per primo!</p>');
      requestAnimationFrame(function () { list.classList.add("visible"); });
    }
    filters.innerHTML = ["Tutte", "Da giocare", "Risultati", "In casa", "Trasferta"].map(function (c) { return '<button class="chip' + (c === cur ? " active" : "") + '">' + c + "</button>"; }).join("");
    filters.addEventListener("click", function (e) {
      var b = e.target.closest(".chip"); if (!b) return; cur = b.textContent;
      $$(".chip", filters).forEach(function (x) { x.classList.toggle("active", x === b); }); draw();
    });
    draw();
  };

  function downloadICS(m) {
    var d = parseDate(m.data, m.ora), e = new Date(d.getTime() + 3 * 3600 * 1000);
    var f = function (x) { return x.getFullYear() + String(x.getMonth() + 1).padStart(2, "0") + String(x.getDate()).padStart(2, "0") + "T" + String(x.getHours()).padStart(2, "0") + String(x.getMinutes()).padStart(2, "0") + "00"; };
    var title = m.casa ? "Eagles vs " + m.avversario : m.avversario + " vs Eagles";
    var ics = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Eagles BC Matino//IT", "BEGIN:VEVENT", "UID:" + m.data + "-" + Date.now() + "@eaglesmatino",
      "DTSTAMP:" + f(new Date()), "DTSTART:" + f(d), "DTEND:" + f(e), "SUMMARY:⚾ " + title, "LOCATION:" + m.campo, "DESCRIPTION:" + m.tipo, "END:VEVENT", "END:VCALENDAR"].join("\r\n");
    var a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([ics], { type: "text/calendar" })); a.download = "eagles-" + m.data + ".ics";
    document.body.appendChild(a); a.click(); a.remove();
  }

  pages.contatti = function () {
    var c = CFG.contatti || {};
    var info = $("#info");
    if (info) {
      info.innerHTML =
        (c.email ? '<div class="info-item"><div class="ico">✉</div><div><h4>Email</h4><p><a href="mailto:' + esc(c.email) + '">' + esc(c.email) + "</a></p></div></div>" : "") +
        (c.pec ? '<div class="info-item"><div class="ico">✉</div><div><h4>PEC</h4><p><a href="mailto:' + esc(c.pec) + '">' + esc(c.pec) + "</a></p></div></div>" : "") +
        (c.telefono ? '<div class="info-item"><div class="ico">☎</div><div><h4>Telefono</h4><p><a href="tel:' + esc(c.telefono.replace(/\s/g, "")) + '">' + esc(c.telefono) + "</a></p></div></div>" : "");
    }
    var cs = $("#contact-social");
    if (cs) { var sp = socialPills(); if (sp) cs.innerHTML = sp; else $("#contact-social-wrap").remove(); }
    var map = $("#map");
    // Google Maps: si carica solo al tocco (prima nessun dato inviato a Google)
    var gq = encodeURIComponent(c.mappaNome || (c.lat + "," + c.lon));
    var gOpen = "https://www.google.com/maps/search/?api=1&query=" + gq + (c.mappaPlaceId ? "&query_place_id=" + encodeURIComponent(c.mappaPlaceId) : "");
    var gDir = "https://www.google.com/maps/dir/?api=1&destination=" + gq + (c.mappaPlaceId ? "&destination_place_id=" + encodeURIComponent(c.mappaPlaceId) : "");
    if (map && (c.mappaNome || c.lat)) {
      var src = "https://www.google.com/maps?q=" + gq + "&z=16&output=embed";
      map.innerHTML = '<button class="map-load"><img src="' + BALL + '" alt=""><strong>Mostra la mappa</strong><small>Viene caricata da Google Maps (vedi informativa privacy)</small></button>';
      map.addEventListener("click", function (e) {
        if (!e.target.closest(".map-load")) return;
        map.innerHTML = '<iframe title="Mappa del campo" src="' + src + '" loading="lazy" referrerpolicy="no-referrer-when-downgrade" allowfullscreen></iframe>';
      });
    }
    var staff = $("#staff");
    if (staff) staff.innerHTML = (CFG.organigramma || []).map(function (s) { return "<div><small>" + esc(s.ruolo) + "</small><strong>" + esc(s.nome) + "</strong></div>"; }).join("");

    // argomenti: ognuno apre l'app di posta con l'oggetto già compilato
    var topics = $("#topics");
    if (topics && c.email) {
      var T = [["⚾", "Voglio giocare", "Allenamenti, prove e tesseramento"], ["🤝", "Sponsorizzazioni", "Sostieni gli Eagles"], ["ℹ️", "Informazioni", "Partite, eventi e società"], ["📸", "Foto e ricordi", "Materiale sulla storia del baseball a Matino"]];
      topics.innerHTML = T.map(function (t) {
        return '<a class="topic" href="mailto:' + esc(c.email) + "?subject=" + encodeURIComponent("[Sito Eagles] " + t[1]) + '"><span class="topic__ico">' + t[0] + "</span><span><strong>" + t[1] + "</strong><small>" + t[2] + '</small></span><span class="topic__go" aria-hidden="true">→</span></a>';
      }).join("");
    }
    // Sul computer il link mailto apre il programma di posta di Windows/Mac (spesso Outlook):
    // mostriamo una scelta tra app di posta, Gmail, Outlook.com e "copia indirizzo".
    // Sul telefono il link funziona già bene e resta diretto.
    var desktop = !(window.matchMedia && matchMedia("(pointer: coarse)").matches);
    if (desktop && c.email) document.addEventListener("click", function (e) {
      var l = e.target.closest && e.target.closest('#main a[href^="mailto:"]'); if (!l) return;
      e.preventDefault();
      var subj = decodeURIComponent((l.getAttribute("href").split("subject=")[1] || "").split("&")[0]);
      var to = encodeURIComponent(c.email), su = encodeURIComponent(subj);
      var m = document.createElement("div"); m.className = "install-modal mail-modal"; m.setAttribute("role", "dialog"); m.setAttribute("aria-modal", "true");
      m.innerHTML = '<div class="install-modal__box"><button class="install-modal__x" aria-label="Chiudi">\u00d7</button>' +
        "<h3>Come vuoi scriverci?</h3>" + (subj ? '<p class="mail-subj">Oggetto: <strong>' + esc(subj) + "</strong></p>" : "") +
        '<div class="mail-opts">' +
        '<a class="mail-opt" target="_blank" rel="noopener" href="https://mail.google.com/mail/?view=cm&fs=1&to=' + to + "&su=" + su + '"><b>Gmail</b><small>Si apre nel browser</small></a>' +
        '<a class="mail-opt" target="_blank" rel="noopener" href="https://outlook.live.com/mail/0/deeplink/compose?to=' + to + "&subject=" + su + '"><b>Outlook.com / Hotmail</b><small>Si apre nel browser</small></a>' +
        '<a class="mail-opt" href="' + esc(l.getAttribute("href")) + '"><b>App di posta del computer</b><small>Outlook, Mail, Thunderbird\u2026</small></a>' +
        '<button class="mail-opt mail-copy"><b>Copia l\u2019indirizzo</b><small>' + esc(c.email) + "</small></button></div></div>";
      document.body.appendChild(m); requestAnimationFrame(function () { m.classList.add("open"); });
      var close = function () { m.classList.remove("open"); setTimeout(function () { m.remove(); }, 300); };
      m.addEventListener("click", function (ev) {
        if (ev.target === m || ev.target.closest(".install-modal__x")) { close(); return; }
        var cp = ev.target.closest(".mail-copy");
        if (cp) {
          var ok = function () { cp.querySelector("b").textContent = "Copiato! \u2714"; setTimeout(close, 900); };
          if (navigator.clipboard) navigator.clipboard.writeText(c.email).then(ok, function () { cp.querySelector("small").textContent = "Seleziona e copia: " + c.email; });
          else cp.querySelector("small").textContent = "Seleziona e copia: " + c.email;
          return;
        }
        if (ev.target.closest(".mail-opt")) setTimeout(close, 200);
      });
      document.addEventListener("keydown", function esc1(ev) { if (ev.key === "Escape") { close(); document.removeEventListener("keydown", esc1); } });
    });
    var fa = $("#field-address");
    if (fa) fa.innerHTML = "\ud83d\udccd " + esc(c.indirizzoCampo || "") + ' \u00b7 <a target="_blank" rel="noopener" href="' + gOpen + '">Apri in Google Maps</a>' +
      '<br><a class="btn btn--navy map-go" target="_blank" rel="noopener" href="' + gDir + '">\ud83e\udded Portami al campo</a>';
  };


  /* ---------- ARCHIVIO STAGIONI ---------- */
  pages.stagioni = function () {
    demoNote($("#seasons-section .container"));
    var tabs = $("#season-tabs"), box = $("#season-content");
    if (!SEASONS.length) { box.innerHTML = '<p class="empty">Nessuna stagione inserita.</p>'; return; }
    var cur = CURRENT;
    tabs.innerHTML = SEASONS.map(function (st) { return '<button class="chip' + (st === cur ? " active" : "") + '" data-y="' + st.anno + '">' + st.anno + "</button>"; }).join("");

    function standings(c) {
      if (!c.classifica || !c.classifica.length) return "";
      var rows = c.classifica.slice().sort(function (a, b) {
        var pa = a.G ? a.V / a.G : 0, pb = b.G ? b.V / b.G : 0; return pb - pa || b.V - a.V;
      });
      return '<div class="table-wrap standings"><table class="stats"><thead><tr><th>Squadra</th><th>G</th><th>V</th><th>P</th><th>PCT</th></tr></thead><tbody>' +
        rows.map(function (r, i) {
          var me = /eagles/i.test(r.squadra);
          return '<tr class="' + (me ? "me" : "") + '"><td>' + (i + 1) + ". " + esc(r.squadra) + "</td><td>" + (r.G || 0) + "</td><td>" + (r.V || 0) + "</td><td>" + (r.P || 0) + "</td><td>" + fmt3(r.G ? r.V / r.G : 0) + "</td></tr>";
        }).join("") + "</tbody></table></div>";
    }
    function champ(c, i) {
      var list = (c.partite || []).slice().sort(byDate), R = record(list), toPlay = list.length - R.G;
      return '<details class="champ"' + (i === 0 ? " open" : "") + '><summary>' +
        '<div class="champ__head"><div><span class="eyebrow">' + esc(c.girone || "Campionato") + "</span><h3>" + esc(c.nome) + "</h3></div>" +
        '<div class="champ__rec"><span><b>' + R.W + "</b>V</span><span><b>" + R.L + "</b>P</span>" + (toPlay ? "<span><b>" + toPlay + "</b>da giocare</span>" : "") +
        (c.piazzamento ? '<span class="place">🏆 ' + esc(c.piazzamento) + "</span>" : "") + "</div>" +
        '<span class="champ__toggle" aria-hidden="true"></span></div></summary>' +
        '<div class="champ__body">' + (c.note ? '<p class="champ__note">' + esc(c.note) + "</p>" : "") +
        standings(c) + '<div class="matches">' + list.map(ticket).join("") + "</div></div></details>";
    }
    function draw() {
      var all = seasonGames(cur), R = record(all);
      box.classList.remove("visible");
      box.innerHTML =
        '<div class="season-sum">' + [["Partite giocate", R.G], ["Vinte", R.W], ["Perse", R.L], ["Punti fatti", R.RS], ["Punti subiti", R.RA]].map(function (x) {
          return '<div class="leader"><div class="lbl">' + x[0] + '</div><div class="stat" data-count="' + x[1] + '">0</div></div>';
        }).join("") + "</div>" +
        (cur.campionati || []).map(champ).join("");
      countUp(box);
      requestAnimationFrame(function () { box.classList.add("visible"); });
    }
    tabs.addEventListener("click", function (e) {
      var b = e.target.closest(".chip"); if (!b) return;
      cur = SEASONS.filter(function (x) { return String(x.anno) === b.getAttribute("data-y"); })[0];
      $$(".chip", tabs).forEach(function (x) { x.classList.toggle("active", x === b); }); draw();
    });
    draw();
  };

  /* ---------- MEDIA ---------- */
  pages.media = function () {
    var tabs = $("#media-tabs"), box = $("#media-content"), mode = (location.hash || "#foto").slice(1);
    if (["foto", "video"].indexOf(mode) < 0) mode = "foto";
    var photos = [];  // elenco piatto per la lightbox
    (MEDIA.album || []).forEach(function (al) { (al.foto || []).forEach(function (f) { photos.push({ src: f.src, cap: f.didascalia || "", album: al.titolo }); }); });

    function fotoHTML() {
      var k = 0;
      if (!photos.length) return '<p class="empty">Le prime foto arriveranno con l’inizio della stagione.</p>';
      return (MEDIA.album || []).slice().sort(function (a, b) { return a.data < b.data ? 1 : -1; }).map(function (al) {
        return '<div class="album"><div class="album__head"><h3>' + esc(al.titolo) + "</h3><span>" + (al.data ? fmtDate(al.data) : "") + " · " + (al.foto || []).length + ' foto</span></div><div class="gallery">' +
          (al.foto || []).map(function (f) {
            var i = photos.findIndex(function (p) { return p.src === f.src; });
            return '<button class="thumb" data-i="' + i + '" style="--d:' + ((k++ % 8) * 0.05) + 's"><img src="' + esc(f.src) + '" alt="' + esc(f.didascalia || "") + '" loading="lazy"><span>' + esc(f.didascalia || "") + "</span></button>";
          }).join("") + "</div></div>";
      }).join("");
    }
    function ytId(val) {   // accetta sia l'ID sia il link completo di YouTube
      val = String(val || "").trim();
      var m = /(?:youtu\.be\/|[?&]v=|\/embed\/|\/shorts\/)([A-Za-z0-9_-]{6,20})/.exec(val);
      if (m) return m[1];
      return /^[A-Za-z0-9_-]{6,20}$/.test(val) ? val : "";
    }
    function videoHTML() {
      var v = (MEDIA.video || []).filter(function (x) { return ytId(x.youtube); });
      if (!v.length) return '<p class="empty">Nessun video per ora. Gli highlights delle partite arriveranno qui.</p>';
      return '<div class="videos">' + v.map(function (x) {
        var id = ytId(x.youtube);
        return '<div class="video"><button class="video__play" data-yt="' + id + '" aria-label="Guarda ' + esc(x.titolo) + '" style="background-image:url(https://i.ytimg.com/vi/' + id + '/hqdefault.jpg)"><img src="' + BALL + '" alt=""></button>' +
          "<h3>" + esc(x.titolo) + "</h3><span>" + (x.data ? fmtDate(x.data) : "") + "</span></div>";
      }).join("") + "</div>";
    }
    function draw() {
      $$("button", tabs).forEach(function (b) { b.classList.toggle("active", b.getAttribute("data-m") === mode); });
      box.classList.remove("visible");
      box.innerHTML = mode === "video" ? videoHTML() : fotoHTML();
      requestAnimationFrame(function () { box.classList.add("visible"); });
    }
    tabs.addEventListener("click", function (e) {
      var b = e.target.closest("button"); if (!b) return; mode = b.getAttribute("data-m");
      try { history.replaceState(history.state, "", "#" + mode); } catch (err) {}
      draw();
    });

    // video: il player YouTube si carica solo al click (sito più leggero e niente cookie prima)
    box.addEventListener("click", function (e) {
      var v = e.target.closest("[data-yt]");
      if (v) {
        // l'ID di YouTube è solo lettere, numeri, - e _ (11 caratteri): tutto il resto viene scartato
        var id = (v.getAttribute("data-yt") || "").trim();
        if (!/^[A-Za-z0-9_-]{6,20}$/.test(id)) return;
        var fr = document.createElement("iframe");
        fr.className = "video__frame";
        fr.src = "https://www.youtube-nocookie.com/embed/" + encodeURIComponent(id) + "?autoplay=1";
        fr.title = "Video";
        fr.setAttribute("allow", "autoplay; encrypted-media; picture-in-picture");
        fr.allowFullscreen = true;
        v.replaceWith(fr);
        return;
      }
      var t = e.target.closest(".thumb"); if (t) openBox(+t.getAttribute("data-i"));
    });

    // lightbox
    var lb = document.createElement("div"); lb.className = "lightbox"; lb.setAttribute("role", "dialog"); lb.setAttribute("aria-modal", "true"); lb.setAttribute("aria-label", "Galleria foto");
    lb.innerHTML = '<button class="lb-close" aria-label="Chiudi">×</button><button class="lb-nav prev" aria-label="Foto precedente">‹</button>' +
      '<figure><img alt=""><figcaption></figcaption></figure><button class="lb-nav next" aria-label="Foto successiva">›</button>';
    document.body.appendChild(lb);
    var li = 0, img = $("img", lb), cap = $("figcaption", lb), x0 = null;
    function show(i) {
      li = (i + photos.length) % photos.length;
      img.classList.remove("in"); void img.offsetWidth;
      img.src = photos[li].src; img.alt = photos[li].cap; img.classList.add("in");
      cap.textContent = photos[li].cap + "  ·  " + (li + 1) + "/" + photos.length;
    }
    function openBox(i) { show(i); lb.classList.add("open"); document.body.classList.add("no-scroll"); $(".lb-close", lb).focus(); }
    function closeBox() { lb.classList.remove("open"); document.body.classList.remove("no-scroll"); }
    lb.addEventListener("click", function (e) {
      if (e.target.closest(".prev")) show(li - 1); else if (e.target.closest(".next")) show(li + 1);
      else if (e.target === lb || e.target.closest(".lb-close")) closeBox();
    });
    document.addEventListener("keydown", function (e) {
      if (!lb.classList.contains("open")) return;
      if (e.key === "Escape") closeBox(); else if (e.key === "ArrowLeft") show(li - 1); else if (e.key === "ArrowRight") show(li + 1);
    });
    lb.addEventListener("touchstart", function (e) { x0 = e.touches[0].clientX; }, { passive: true });
    lb.addEventListener("touchend", function (e) { if (x0 === null) return; var dx = e.changedTouches[0].clientX - x0; if (Math.abs(dx) > 50) show(li + (dx < 0 ? 1 : -1)); x0 = null; });
    draw();
  };

  /* ---------- foto ingrandibili (pagina storia) ---------- */
  document.addEventListener("click", function (e) {
    var nb = e.target.closest("[data-album]");
    if (nb) { var al = $(".album"); if (al) al.scrollBy({ left: +nb.getAttribute("data-album") * al.clientWidth * .8, behavior: "smooth" }); return; }
    var im = e.target.closest("img[data-zoom]"); if (!im) return;
    var box = $(".zoom-box");
    if (!box) {
      box = document.createElement("div"); box.className = "zoom-box"; box.setAttribute("role", "dialog"); box.setAttribute("aria-modal", "true");
      box.innerHTML = '<figure><img alt=""><figcaption></figcaption></figure>'; document.body.appendChild(box);
      box.addEventListener("click", function () { box.classList.remove("open"); document.body.classList.remove("no-scroll"); });
      document.addEventListener("keydown", function (k) { if (k.key === "Escape" && box.classList.contains("open")) box.click(); });
    }
    var cap = im.closest("figure") && im.closest("figure").querySelector("figcaption");
    $("img", box).src = im.src; $("img", box).alt = im.alt; $("figcaption", box).textContent = cap ? cap.textContent : "";
    box.classList.add("open"); document.body.classList.add("no-scroll");
  });

  /* ---------- SAFEGUARDING ---------- */
  function sgDocs() {
    var sg = CFG.safeguarding || {};
    var doc = function (url, name) {
      return url
        ? '<a class="sg-doc" href="' + esc(url) + '" target="_blank" rel="noopener"><span class="sg-doc__ico">PDF</span><span><strong>' + name + "</strong><small>Scarica il documento</small></span></a>"
        : '<div class="sg-doc pending"><span class="sg-doc__ico">⏳</span><span><strong>' + name + "</strong><small>In fase di adozione</small></span></div>";
    };
    return doc(sg.modello, "Modello organizzativo e di controllo") + doc(sg.codice, "Codice di condotta");
  }
  function sgContact() {
    var sg = CFG.safeguarding || {};
    return '<div class="sg-person"><small>Responsabile contro abusi, violenze e discriminazioni</small><strong>' + esc(sg.responsabile || "Da nominare") + "</strong>" +
      (sg.email ? '<a href="mailto:' + esc(sg.email) + '">' + esc(sg.email) + "</a>" : "") +
      (sg.telefono ? '<a href="tel:' + esc(sg.telefono.replace(/\s/g, "")) + '">' + esc(sg.telefono) + "</a>" : "") +
      (sg.dataAdozione ? "<small>Modello adottato il " + fmtDate(sg.dataAdozione) + "</small>" : "") + "</div>";
  }
  pages.safeguarding = function () {
    var a = $("#sg-contact"); if (a) a.innerHTML = sgContact();
    var d = $("#sg-docs"); if (d) d.innerHTML = sgDocs();
  };
  function homeSafeguarding() {
    var el = $("#sg-strip"); if (!el) return;
    var sg = CFG.safeguarding || {};
    el.innerHTML = '<div class="sg-strip"><div class="sg-strip__ico">🛡</div><div><h3>Safeguarding: sport sicuro per tutti</h3>' +
      "<p>Responsabile contro abusi, violenze e discriminazioni: <strong>" + esc(sg.responsabile || "Da nominare") + "</strong>" +
      (sg.email ? ' · <a href="mailto:' + esc(sg.email) + '">' + esc(sg.email) + "</a>" : "") + "</p></div>" +
      '<div class="sg-strip__docs">' + sgDocs() + '</div><a class="btn btn--navy" href="safeguarding.html">Scopri di più</a></div>';
  }

  /* ---------- PRIVACY ---------- */
  pages.privacy = function () {
    var mail = CFG.emailPrivacy || (CFG.contatti || {}).email || "";
    $$("[data-cfg]").forEach(function (el) { el.textContent = CFG[el.getAttribute("data-cfg")] || "in corso di attribuzione"; });
    $$("[data-cfg-row]").forEach(function (el) { if (!CFG[el.getAttribute("data-cfg-row")]) el.hidden = true; });
    $$("[data-cfg-mail]").forEach(function (el) { el.textContent = mail; el.href = "mailto:" + mail; });
    var show = { onesignal: !!CFG.onesignalAppId };
    $$("[data-if]").forEach(function (el) { if (!show[el.getAttribute("data-if")]) el.hidden = true; });
  };

  /* ---------- SPONSOR ---------- */
  pages.sponsor = function () {
    var box = $("#sponsor-tiers"); if (!box) return;
    box.innerHTML = TIERS.map(function (t) {
      var list = SPONSORS.filter(function (sp) { return tierOf(sp) === t[0]; });
      if (!list.length) return "";
      return '<div class="tier tier--' + t[0] + '"><div class="tier__label"><span>' + t[1] + '</span></div><div class="tier__grid">' +
        list.map(function (sp) {
          return '<article class="sp-card reveal">' + sponsorLogo(sp, "sp-card__logo") +
            "<h3>" + esc(sp.nome) + "</h3>" + (sp.descrizione ? "<p>" + esc(sp.descrizione) + "</p>" : "") +
            (sp.sito ? '<a class="link-more" href="' + esc(sp.sito) + '" target="_blank" rel="noopener sponsored">Visita il sito <span>\u2192</span></a>' : "") + "</article>";
        }).join("") + "</div></div>";
    }).join("") || '<p class="empty">Il primo sponsor potresti essere tu.</p>';
  };

  /* ---------- NOTIFICHE PUSH (solo nell'app installata) ----------
     Il codice di OneSignal viene caricato SOLO quando il sito è aperto
     dall'icona dell'app (schermo intero). Nel browser normale non esiste
     nessuna campanella e nessuna richiesta di permesso.
     Argomenti (tag OneSignal, valore "1" = attivo):
       news, risultati, statistiche, foto                                  */
  var TOPICS = [
    ["news", "📰", "Nuovi articoli"],
    ["risultati", "⚾", "Risultati e calendario"],
    ["statistiche", "📊", "Statistiche aggiornate"],
    ["foto", "📸", "Nuove foto e video"]
  ];
  var BELL_SVG = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 22a2.5 2.5 0 0 0 2.45-2h-4.9A2.5 2.5 0 0 0 12 22zm7-6V11a7 7 0 0 0-5.5-6.84V3.5a1.5 1.5 0 0 0-3 0v.66A7 7 0 0 0 5 11v5l-2 2v1h18v-1l-2-2z"/></svg><i></i>';
  function initPush() {
    if (!CFG.onesignalAppId) { console.warn("[Eagles] Notifiche: onesignalAppId vuoto in data/config.js"); return; }
    var header = $(".site-header .container"); if (!header) return;
    // la campanella compare SUBITO; se OneSignal non parte, toccandola si legge il motivo
    var bell = document.createElement("button");
    bell.className = "bell loading"; bell.setAttribute("aria-label", "Notifiche"); bell.innerHTML = BELL_SVG;
    header.insertBefore(bell, $(".menu-btn", header));
    var failed = null;
    function fail(msg) {
      if (failed) return; failed = msg;
      console.error("[Eagles] Notifiche non disponibili:", msg);
      bell.classList.remove("loading"); bell.classList.add("err");
      bell.onclick = function () { pushInfo("Notifiche non disponibili", msg); };
    }
    var timer = setTimeout(function () { fail("OneSignal non risponde. Controlla la connessione, chiudi e riapri l’app."); }, 15000);
    var scope = new URL("./", location.href).pathname;
    window.OneSignalDeferred = window.OneSignalDeferred || [];
    var sc = document.createElement("script");
    sc.src = "https://cdn.onesignal.com/sdks/web/v16/OneSignalSDK.page.js"; sc.defer = true;
    sc.onerror = function () { clearTimeout(timer); fail("Impossibile caricare OneSignal: connessione assente o bloccata da un blocco pubblicità/VPN."); };
    document.head.appendChild(sc);
    window.OneSignalDeferred.push(function (OneSignal) {
      return OneSignal.init({
        appId: CFG.onesignalAppId,
        serviceWorkerPath: "sw.js",              // stesso service worker dell'app
        serviceWorkerParam: { scope: scope },
        allowLocalhostAsSecureOrigin: true
      }).then(function () {
        clearTimeout(timer); if (failed) return;
        if (!OneSignal.Notifications.isPushSupported()) {
          fail("Questo browser non supporta le notifiche. Su iPhone servono iOS 16.4 o successivo e l’app aperta dall’icona sulla schermata Home.");
          return;
        }
        bell.classList.remove("loading");
        pushReady(OneSignal, bell);
      }).catch(function (e) {
        clearTimeout(timer);
        var m = (e && e.message) || String(e);
        fail(/can only be used on|origin|site url/i.test(m)
          ? "L’indirizzo del sito non corrisponde al “Site URL” impostato su OneSignal (" + location.origin + "). Correggilo in OneSignal → Settings → Push → Web."
          : "Errore di OneSignal: " + m);
      });
    });
  }
  function pushInfo(title, text) {
    var m = document.createElement("div"); m.className = "install-modal"; m.setAttribute("role", "dialog"); m.setAttribute("aria-modal", "true");
    m.innerHTML = '<div class="install-modal__box"><button class="install-modal__x" aria-label="Chiudi">×</button><h3>' + esc(title) + "</h3><p>" + esc(text) + "</p></div>";
    document.body.appendChild(m); requestAnimationFrame(function () { m.classList.add("open"); });
    m.addEventListener("click", function (e) { if (e.target === m || e.target.closest(".install-modal__x")) { m.classList.remove("open"); setTimeout(function () { m.remove(); }, 300); } });
  }

  function pushReady(OneSignal, bell) {
    function isOn() { try { return OneSignal.User.PushSubscription.optedIn === true; } catch (e) { return false; } }
    function denied() { try { return typeof Notification !== "undefined" && Notification.permission === "denied"; } catch (e) { return false; } }
    function prefs() {
      var t = {}; try { t = OneSignal.User.getTags() || {}; } catch (e) {}
      if (!Object.keys(t).length) { try { t = JSON.parse(store("eagles-push-topics") || "{}"); } catch (e) { t = {}; } }
      var out = {}; TOPICS.forEach(function (x) { out[x[0]] = t[x[0]] !== "0"; }); return out;
    }
    function savePrefs(p) {
      var tags = {}; TOPICS.forEach(function (x) { tags[x[0]] = p[x[0]] ? "1" : "0"; });
      store("eagles-push-topics", JSON.stringify(tags));
      try { OneSignal.User.addTags(tags); } catch (e) {}
    }
    function paint() { bell.classList.toggle("on", isOn()); }

    function activate() {
      // va chiamato da un tocco dell'utente (obbligatorio su iPhone)
      return OneSignal.Notifications.requestPermission().then(function () {
        if (isOn()) savePrefs(prefs());          // tutti gli argomenti attivi alla prima iscrizione
        paint(); hideAsk(); if (panel) render();
      });
    }

    // pannello
    var panel = null;
    function render() {
      var on = isOn(), p = prefs();
      panel.querySelector(".push-panel__body").innerHTML = on
        ? '<p class="push-ok">✅ Notifiche attive. Scegli cosa ricevere:</p>' +
          TOPICS.map(function (t) {
            return '<label class="push-topic"><span>' + t[1] + " " + t[2] + '</span><input type="checkbox" data-t="' + t[0] + '"' + (p[t[0]] ? " checked" : "") + '><i></i></label>';
          }).join("") +
          '<button class="push-off">Disattiva tutte le notifiche</button>'
        : denied()
          ? '<p>Le notifiche sono bloccate. Per attivarle apri le <strong>Impostazioni</strong> del telefono → <strong>Notifiche</strong> → <strong>Eagles</strong> e consentile.</p>'
          : '<p>Ricevi un avviso quando escono nuovi articoli, risultati, statistiche e foto. Potrai scegliere cosa ricevere.</p><button class="btn push-on">🔔 Attiva le notifiche</button>';
    }
    function openPanel() {
      if (!panel) {
        panel = document.createElement("div"); panel.className = "install-modal push-modal"; panel.setAttribute("role", "dialog"); panel.setAttribute("aria-modal", "true");
        panel.innerHTML = '<div class="install-modal__box"><button class="install-modal__x" aria-label="Chiudi">×</button><h3>🔔 Notifiche</h3><div class="push-panel__body"></div></div>';
        document.body.appendChild(panel);
        panel.addEventListener("click", function (e) {
          if (e.target === panel || e.target.closest(".install-modal__x")) { panel.classList.remove("open"); return; }
          if (e.target.closest(".push-on")) { activate(); return; }
          if (e.target.closest(".push-off")) { try { OneSignal.User.PushSubscription.optOut(); } catch (err) {} setTimeout(function () { paint(); render(); }, 300); }
        });
        panel.addEventListener("change", function (e) {
          var cb = e.target.closest("[data-t]"); if (!cb) return;
          var p = prefs(); p[cb.getAttribute("data-t")] = cb.checked; savePrefs(p);
        });
      }
      render(); requestAnimationFrame(function () { panel.classList.add("open"); });
    }
    bell.addEventListener("click", openPanel);

    // invito discreto alla prima apertura dell'app (una sola volta)
    var ask = null;
    function hideAsk() { if (ask) { ask.classList.remove("show"); var a = ask; setTimeout(function () { a.remove(); }, 400); ask = null; document.body.classList.remove("has-install-bar"); } }
    if (!isOn() && !denied() && !store("eagles-push-asked")) {
      setTimeout(function () {
        ask = document.createElement("div"); ask.className = "install-bar";
        ask.innerHTML = '<img src="assets/img/icon-192.png" alt=""><div><strong>Notifiche Eagles</strong><small>Risultati e novità appena escono</small></div>' +
          '<button class="btn install-bar__go">Attiva</button><button class="install-bar__x" aria-label="Non ora">×</button>';
        document.body.appendChild(ask); document.body.classList.add("has-install-bar");
        requestAnimationFrame(function () { ask.classList.add("show"); });
        $(".install-bar__go", ask).addEventListener("click", function () { store("eagles-push-asked", "1"); activate(); });
        $(".install-bar__x", ask).addEventListener("click", function () { store("eagles-push-asked", "1"); hideAsk(); });
      }, 2500);
    }
    try { OneSignal.User.PushSubscription.addEventListener("change", paint); } catch (e) {}
    paint();
  }

  /* ---------- APP INSTALLABILE (PWA) ----------
     - registra il service worker (sw.js): app più veloce e consultabile offline
     - Android/Chrome/Edge: pulsante "Installa" che apre la finestra di installazione
     - iPhone/iPad: Apple non permette l'installazione automatica, mostriamo le istruzioni */
  /* solo nell'app: il tasto "indietro" da qualsiasi pagina chiede subito "Vuoi uscire?".
     Nell'app si cambia pagina senza accumulare cronologia, cos\u00ec "S\u00ec, esci" pu\u00f2 chiudere l'app. */
  function goTo(href) { if (IS_APP) location.replace(href); else location.href = href; }
  function initExitGuard() {
    // link interni: sostituiscono la pagina invece di aggiungerla alla cronologia
    document.addEventListener("click", function (e) {
      if (e.defaultPrevented) return;
      var a = e.target.closest && e.target.closest("a"); if (!a) return;
      var href = a.getAttribute("href");
      if (!href || href.charAt(0) === "#" || a.target === "_blank" || a.hasAttribute("download") || e.ctrlKey || e.metaKey || e.shiftKey || e.button !== 0) return;
      if (a.origin !== location.origin || /^[a-z][a-z0-9+.-]*:/i.test(href)) return;
      e.preventDefault(); location.replace(a.href);
    });

    var modal = null, watcher = null, legacy = !("CloseWatcher" in window);
    function closeModal() { if (!modal) return; var m = modal; modal = null; m.classList.remove("open"); setTimeout(function () { m.remove(); }, 300); }
    function onBack() {
      var lb = $(".lightbox.open"), other = $(".install-modal.open:not(.exit-modal)");
      var zb = $(".zoom-box.open");
      if (lb) { var x = $(".lb-close", lb); if (x) x.click(); }                 // prima chiude foto aperte o finestre
      else if (zb) zb.click();
      else if (other) other.click();
      else if (document.body.classList.contains("menu-open")) document.body.classList.remove("menu-open");
      else if (modal) closeModal();
      else ask();
    }
    function arm() {
      if (legacy) { try { history.pushState({ eaglesExit: "top" }, "", location.href); } catch (e) {} return; }
      try { watcher = new CloseWatcher(); watcher.onclose = function () { watcher = null; onBack(); arm(); }; } catch (e) {}
    }
    function disarm() { if (watcher) { watcher.onclose = null; watcher.destroy(); watcher = null; } }
    function ask() {
      modal = document.createElement("div"); modal.className = "install-modal exit-modal"; modal.setAttribute("role", "dialog"); modal.setAttribute("aria-modal", "true");
      modal.innerHTML = '<div class="install-modal__box"><img src="assets/img/icon-192.png" alt=""><h3>Vuoi uscire?</h3>' +
        '<p class="exit-hint" hidden>Premi di nuovo <b>indietro</b> per chiudere l\u2019app.</p>' +
        '<div class="exit-btns"><button class="btn btn--ghost exit-no">No</button><button class="btn exit-yes">S\u00ec, esci</button></div></div>';
      document.body.appendChild(modal);
      var m = modal; requestAnimationFrame(function () { m.classList.add("open"); });
      m.addEventListener("click", function (e) {
        if (e.target === m || e.target.closest(".exit-no")) {
          closeModal();
          if (!watcher && !legacy) arm();
          return;
        }
        if (e.target.closest(".exit-yes")) {
          try { window.close(); } catch (err) {}
          // se il telefono non lascia chiudere l'app (es. aperta da una notifica), basta un altro "indietro"
          setTimeout(function () {
            if (modal !== m) return;
            disarm();
            if (legacy) m.querySelector(".exit-hint").innerHTML = "Chiudi l\u2019app dalle <b>app recenti</b>.";
            m.querySelector(".exit-hint").hidden = false;
            m.querySelector(".exit-btns").innerHTML = '<button class="btn btn--ghost exit-no">Resta</button>';
          }, 300);
        }
      });
    }
    if (legacy) {
      // telefoni vecchi: una voce "finta" nella cronologia intercetta il tasto indietro
      try { if (!(history.state && history.state.eaglesExit === "top")) { history.replaceState(Object.assign({}, history.state, { eaglesExit: "base" }), "", location.href); arm(); } } catch (e) {}
      window.addEventListener("popstate", function (e) {
        if (e.state && e.state.eaglesExit === "base") { onBack(); arm(); }
      });
    } else arm();
  }

  function initApp() {
    if ("serviceWorker" in navigator && /^https?:$/.test(location.protocol)) {
      // con il "Play ball" in corso si aspetta: il primo download per l'offline non deve rubare fluidit\u00e0
      setTimeout(function () { navigator.serviceWorker.register("sw.js").catch(function () {}); },
        /show-(loader|splash)/.test(document.documentElement.className) ? 2400 : 0);
    }
    var standalone = (window.matchMedia && matchMedia("(display-mode: standalone)").matches) || navigator.standalone === true;
    if (standalone) { setTimeout(initPush, /show-(loader|splash)/.test(document.documentElement.className) ? 2600 : 0); initExitGuard(); return; }       // già aperto come app: solo qui le notifiche
    var ua = navigator.userAgent;
    var isIOS = /iphone|ipad|ipod/i.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1);
    var mobile = window.matchMedia && matchMedia("(max-width: 900px), (pointer: coarse)").matches;
    var deferred = null, bar = null;
    var links = $$(".install-link");

    function install() {
      if (deferred) {
        deferred.prompt();
        deferred.userChoice.then(function () { deferred = null; hideBar(); });
      } else if (isIOS) iosHelp();
      else androidHelp();
    }
    // quando il browser non offre il pulsante automatico (es. app gi\u00e0 installata, Samsung Internet, Firefox)
    function androidHelp() {
      var m = document.createElement("div"); m.className = "install-modal"; m.setAttribute("role", "dialog"); m.setAttribute("aria-modal", "true");
      m.innerHTML = '<div class="install-modal__box"><button class="install-modal__x" aria-label="Chiudi">\u00d7</button>' +
        '<img src="assets/img/icon-192.png" alt=""><h3>Installa l\u2019app Eagles</h3><ol>' +
        '<li>Apri il menu del browser: i <b>tre puntini \u22ee</b> in alto a destra (su Samsung Internet le <b>tre lineette</b> in basso)</li>' +
        '<li>Scegli <b>\u201cInstalla app\u201d</b> oppure <b>\u201cAggiungi a schermata Home\u201d</b></li>' +
        '<li>Conferma: l\u2019icona degli Eagles comparir\u00e0 tra le tue app</li></ol>' +
        '<small>Se vedi \u201cApri nell\u2019app\u201d, \u00e8 gi\u00e0 installata: cercala tra le app.</small></div>';
      document.body.appendChild(m);
      requestAnimationFrame(function () { m.classList.add("open"); });
      m.addEventListener("click", function (e) { if (e.target === m || e.target.closest(".install-modal__x")) { m.classList.remove("open"); setTimeout(function () { m.remove(); }, 300); } });
    }
    function iosHelp() {
      var m = document.createElement("div"); m.className = "install-modal"; m.setAttribute("role", "dialog"); m.setAttribute("aria-modal", "true");
      m.innerHTML = '<div class="install-modal__box"><button class="install-modal__x" aria-label="Chiudi">×</button>' +
        '<img src="assets/img/icon-192.png" alt=""><h3>Installa l’app Eagles</h3><ol>' +
        '<li>Tocca il pulsante <b>Condividi</b> <span class="ios-share" aria-hidden="true"></span> in basso (o in alto su iPad)</li>' +
        '<li>Scorri e scegli <b>“Aggiungi alla schermata Home”</b></li>' +
        '<li>Tocca <b>“Aggiungi”</b>: l’icona degli Eagles comparirà tra le tue app</li></ol>' +
        '<small>Funziona con Safari.</small></div>';
      document.body.appendChild(m);
      requestAnimationFrame(function () { m.classList.add("open"); });
      m.addEventListener("click", function (e) { if (e.target === m || e.target.closest(".install-modal__x")) { m.classList.remove("open"); setTimeout(function () { m.remove(); }, 300); } });
    }
    function showOptions() {
      links.forEach(function (l) { l.hidden = false; });
      if (!mobile || store("eagles-install-no") || bar) return;
      setTimeout(function () {
        bar = document.createElement("div"); bar.className = "install-bar";
        bar.innerHTML = '<img src="assets/img/icon-192.png" alt=""><div><strong>App Eagles</strong><small>Calendario e risultati a portata di tocco</small></div>' +
          '<button class="btn install-bar__go">Installa</button><button class="install-bar__x" aria-label="Non ora">×</button>';
        document.body.appendChild(bar); document.body.classList.add("has-install-bar");
        requestAnimationFrame(function () { bar.classList.add("show"); });
        $(".install-bar__go", bar).addEventListener("click", install);
        $(".install-bar__x", bar).addEventListener("click", function () { store("eagles-install-no", "1"); hideBar(); });
      }, 3500);
    }
    function hideBar() {
      document.body.classList.remove("has-install-bar");
      if (bar) { bar.classList.remove("show"); var b = bar; setTimeout(function () { b.remove(); }, 400); bar = null; }
    }
    links.forEach(function (l) { l.addEventListener("click", install); });
    window.addEventListener("beforeinstallprompt", function (e) { e.preventDefault(); deferred = e; showOptions(); });
    window.addEventListener("appinstalled", function () { hideBar(); links.forEach(function (l) { l.hidden = true; }); });
    if (isIOS && /Safari/.test(ua) && !/CriOS|FxiOS|EdgiOS/.test(ua)) showOptions();
    else if (mobile) links.forEach(function (l) { l.hidden = false; });   // nel menu c'\u00e8 sempre, con le istruzioni se serve
  }

  /* ---------- URL SENZA ".html" ----------
     Online (GitHub Pages o dominio indicato in config.js) i link diventano
     ".../calendario" invece di ".../calendario.html": GitHub Pages apre lo
     stesso file. In locale restano con ".html", perch\u00e9 l\u00ec servono.      */
  var PRETTY = /\.github\.io$/i.test(location.hostname) ||
    (!!CFG.dominio && location.hostname.replace(/^www\./, "") === String(CFG.dominio).replace(/^www\./, ""));
  function prettyHref(h) {
    var m = /^(?:\.\/)?([\w-]+(?:\/[\w-]+)*)\.html([?#].*)?$/.exec(h || "");
    if (!m) return h;
    return (m[1] === "index" ? "./" : m[1]) + (m[2] || "");
  }
  function prettyLinks(root) {
    $$("a[href]", root).forEach(function (a) { var h = a.getAttribute("href"), n = prettyHref(h); if (n !== h) a.setAttribute("href", n); });
  }
  function initPretty() {
    if (!PRETTY) return;
    var p = location.pathname;
    if (/\.html$/i.test(p)) {                    // pulisce anche l'indirizzo della pagina aperta
      var clean = /\/index\.html$/i.test(p) ? p.replace(/index\.html$/i, "") : p.replace(/\.html$/i, "");
      try { history.replaceState(history.state, "", clean + location.search + location.hash); } catch (e) {}
    }
    prettyLinks(document);
    new MutationObserver(function (ms) {
      ms.forEach(function (m) { m.addedNodes.forEach(function (n) { if (n.nodeType === 1) { if (n.matches && n.matches("a[href]")) prettyLinks(n.parentNode || n); else prettyLinks(n); } }); });
    }).observe(document.body, { childList: true, subtree: true });
  }

  /* ---------- avvio ---------- */
  renderHeader();
  renderFooter();
  initSplash();
  initLoader();
  initChrome();
  if (pages[PAGE]) pages[PAGE]();
  initReveal();
  initApp();
  initPretty();
})();
