// Crea una pagina per ogni articolo (articoli/<id>.html) con titolo, descrizione
// e immagine VERI già scritti dentro: così WhatsApp, Facebook, Telegram ecc.
// mostrano l'anteprima giusta quando si condivide il link.
// Lo esegue GitHub Actions (vedi .github/workflows/articoli.yml): non serve toccarlo.
// Si può anche lanciare a mano:  SITO_URL=https://eaglesbcmatino.github.io/ node .github/scripts/articoli.mjs
import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";

const ROOT = process.cwd();
function leggi(file) {
  const sandbox = { window: {} };
  vm.runInNewContext(fs.readFileSync(path.join(ROOT, file), "utf8"), sandbox, { timeout: 1000 });
  return sandbox.window;
}

// indirizzo pubblico del sito (serve per le immagini delle anteprime)
function sitoUrl() {
  if (process.env.SITO_URL) return process.env.SITO_URL.replace(/\/?$/, "/");
  const [owner, repo] = (process.env.REPO || "").split("/");
  if (!repo) return "";
  return repo.toLowerCase() === `${owner.toLowerCase()}.github.io` ? `https://${repo}/` : `https://${owner}.github.io/${repo}/`;
}
const SITO = sitoUrl();

const esc = (s) => String(s == null ? "" : s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const assoluto = (u) => (/^https?:\/\//i.test(u) ? u : SITO + String(u).replace(/^\.?\//, ""));

const news = leggi("data/news.js").EAGLES_NEWS || [];
const tpl = fs.readFileSync(path.join(ROOT, "articolo.html"), "utf8");
const dir = path.join(ROOT, "articoli");
fs.mkdirSync(dir, { recursive: true });

const fatti = new Set();
for (const n of news) {
  if (!n || !/^[a-z0-9-]+$/i.test(n.id || "")) { console.log("Salto (id non valido):", n && n.id); continue; }
  const titolo = `${n.titolo} – Eagles B.C. Matino`;
  const descr = n.sommario || "Notizie dagli Eagles B.C. Matino";
  const img = assoluto(n.immagine || "assets/img/logo.png");
  const url = SITO ? `${SITO}articoli/${n.id}` : "";
  let html = tpl
    .replace(/<meta charset="utf-8">/, '<meta charset="utf-8">\n<base href="../">')
    .replace(/<title>[^<]*<\/title>/, `<title>${esc(titolo)}</title>`)
    .replace(/<meta name="description" content="[^"]*">/, `<meta name="description" content="${esc(descr)}">`)
    .replace(/<meta property="og:title" content="[^"]*">/, `<meta property="og:title" content="${esc(n.titolo)}">`)
    .replace(/<meta property="og:description" content="[^"]*">/, `<meta property="og:description" content="${esc(descr)}">`)
    .replace(/<meta property="og:image" content="[^"]*">/,
      `<meta property="og:image" content="${esc(img)}">\n<meta property="og:type" content="article">\n<meta property="og:site_name" content="Eagles B.C. Matino">` +
      (url ? `\n<meta property="og:url" content="${esc(url)}">\n<link rel="canonical" href="${esc(url)}">` : "") +
      `\n<meta name="twitter:card" content="summary_large_image">`)
    .replace(/<body data-page="articolo">/, `<body data-page="articolo" data-id="${esc(n.id)}">`)
    .replace(/<h1 id="art-title"([^>]*)>[^<]*<\/h1>/, `<h1 id="art-title"$1>${esc(n.titolo)}</h1>`);
  const file = path.join(dir, `${n.id}.html`);
  if (!fs.existsSync(file) || fs.readFileSync(file, "utf8") !== html) { fs.writeFileSync(file, html); console.log("Scritto:", `articoli/${n.id}.html`); }
  fatti.add(`${n.id}.html`);
}
// toglie le pagine degli articoli cancellati
for (const f of fs.readdirSync(dir)) {
  if (f.endsWith(".html") && !fatti.has(f)) { fs.unlinkSync(path.join(dir, f)); console.log("Rimosso:", `articoli/${f}`); }
}
