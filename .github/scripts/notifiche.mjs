// Confronta i file in data/ prima e dopo la modifica e invia le notifiche giuste.
// Lo esegue GitHub Actions (vedi .github/workflows/notifiche.yml): non serve toccarlo.
import { execSync } from "node:child_process";
import vm from "node:vm";

const KEY = process.env.ONESIGNAL_REST_API_KEY;
const PRIMA = process.env.PRIMA;
const DOPO = process.env.DOPO || "HEAD";

// legge un file di data/ a una certa versione e restituisce il suo contenuto (window.EAGLES_...)
function leggi(rev, file) {
  let src;
  try { src = execSync(`git show ${rev}:${file}`, { encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] }); }
  catch { return null; }
  const sandbox = { window: {} };
  try { vm.runInNewContext(src, sandbox, { timeout: 1000 }); } catch (e) { console.log(`Errore leggendo ${file}@${rev}: ${e.message}`); return undefined; }
  return sandbox.window;
}

const cfg = (leggi(DOPO, "data/config.js") || {}).EAGLES_CONFIG || {};
const APP_ID = process.env.ONESIGNAL_APP_ID || cfg.onesignalAppId;

// indirizzo pubblico del sito: variabile SITO_URL oppure ricavato dal nome del repository
function sitoUrl() {
  if (process.env.SITO_URL) return process.env.SITO_URL.replace(/\/?$/, "/");
  const [owner, repo] = (process.env.REPO || "").split("/");
  return repo && repo.toLowerCase() === `${owner.toLowerCase()}.github.io`
    ? `https://${repo}/` : `https://${owner}.github.io/${repo}/`;
}
const SITO = sitoUrl();

if (!KEY || !APP_ID) { console.log("Notifiche non configurate (manca la REST API Key o l'App ID): esco."); process.exit(0); }
if (!PRIMA || /^0+$/.test(PRIMA)) { console.log("Primo caricamento del repository: nessuna notifica."); process.exit(0); }

const messaggi = [];   // { topic, titolo, testo, url }

/* ---------- NEWS: articoli nuovi ---------- */
{
  const a = (leggi(PRIMA, "data/news.js") || {}).EAGLES_NEWS || [];
  const b = (leggi(DOPO, "data/news.js") || {}).EAGLES_NEWS || [];
  const vecchi = new Set(a.map((n) => n.id));
  b.filter((n) => n.id && !vecchi.has(n.id)).slice(0, 3).forEach((n) => messaggi.push({
    topic: "news", titolo: "📰 " + n.titolo, testo: n.sommario || "Nuovo articolo sul sito degli Eagles",
    url: /^[a-z0-9-]+$/i.test(n.id) ? `${SITO}articoli/${n.id}` : `${SITO}articolo?id=${encodeURIComponent(n.id)}`
  }));
}

/* ---------- STAGIONI: risultati nuovi o calendario cambiato ---------- */
{
  const tutte = (w) => {
    const out = [];
    ((w || {}).EAGLES_STAGIONI || []).forEach((s) => (s.campionati || []).forEach((c) =>
      (c.partite || []).forEach((p, i) => out.push({ ...p, campionato: c.nome, chiave: `${s.anno}|${c.nome}|${p.avversario}|${p.casa}|${i}` }))));
    return out;
  };
  const a = tutte(leggi(PRIMA, "data/stagioni.js")), b = tutte(leggi(DOPO, "data/stagioni.js"));
  const prima = new Map(a.map((p) => [p.chiave, p]));
  let calendario = false;
  b.forEach((p) => {
    const old = prima.get(p.chiave);
    if (p.risultato && (!old || !old.risultato || old.risultato.noi !== p.risultato.noi || old.risultato.loro !== p.risultato.loro)) {
      const r = p.risultato, esito = r.noi > r.loro ? "Vittoria! " : r.noi < r.loro ? "" : "";
      const riga = p.casa ? `Eagles ${r.noi} – ${r.loro} ${p.avversario}` : `${p.avversario} ${r.loro} – ${r.noi} Eagles`;
      messaggi.push({ topic: "risultati", titolo: `⚾ ${esito}${riga}`, testo: `${p.campionato}: guarda il tabellino sul sito`, url: `${SITO}calendario` });
    } else if (!old || old.data !== p.data || old.ora !== p.ora || old.campo !== p.campo) {
      calendario = true;
    }
  });
  if (b.length !== a.length) calendario = true;
  if (calendario) messaggi.push({ topic: "risultati", titolo: "📅 Calendario aggiornato", testo: "Date e orari delle prossime partite degli Eagles", url: `${SITO}calendario` });
}

/* ---------- GIOCATORI: statistiche cambiate ---------- */
{
  const a = (leggi(PRIMA, "data/giocatori.js") || {}).EAGLES_GIOCATORI || [];
  const b = (leggi(DOPO, "data/giocatori.js") || {}).EAGLES_GIOCATORI || [];
  const stat = (l) => JSON.stringify(l.map((p) => [p.numero, p.battuta, p.lancio]));
  if (stat(a) !== stat(b)) messaggi.push({ topic: "statistiche", titolo: "📊 Statistiche aggiornate", testo: "Medie, valide e strikeout: scopri i leader della squadra", url: `${SITO}squadra` });
}

/* ---------- MEDIA: nuove foto o video ---------- */
{
  const a = (leggi(PRIMA, "data/media.js") || {}).EAGLES_MEDIA || {};
  const b = (leggi(DOPO, "data/media.js") || {}).EAGLES_MEDIA || {};
  const foto = new Set((a.album || []).flatMap((al) => (al.foto || []).map((f) => f.src)));
  const albumNuovi = (b.album || []).filter((al) => (al.foto || []).some((f) => !foto.has(f.src)));
  albumNuovi.slice(0, 2).forEach((al) => messaggi.push({ topic: "foto", titolo: "📸 Nuove foto: " + al.titolo, testo: "Sfoglia la galleria degli Eagles", url: `${SITO}media#foto` }));
  const video = new Set((a.video || []).map((v) => v.youtube));
  (b.video || []).filter((v) => !video.has(v.youtube)).slice(0, 2).forEach((v) => messaggi.push({ topic: "foto", titolo: "🎬 Nuovo video: " + v.titolo, testo: "Guardalo sul sito degli Eagles", url: `${SITO}media#video` }));
}

/* ---------- INVIO ---------- */
if (!messaggi.length) { console.log("Nessuna novità da notificare."); process.exit(0); }

for (const m of messaggi.slice(0, 5)) {
  const body = {
    app_id: APP_ID,
    headings: { en: m.titolo, it: m.titolo },
    contents: { en: m.testo, it: m.testo },
    url: m.url,
    chrome_web_icon: `${SITO}assets/img/icon-192.png`,
    filters: [{ field: "tag", key: m.topic, relation: "=", value: "1" }]
  };
  const res = await fetch("https://api.onesignal.com/notifications", {
    method: "POST",
    headers: { "Content-Type": "application/json", Authorization: `Key ${KEY}` },
    body: JSON.stringify(body)
  });
  const txt = await res.text();
  console.log(`[${m.topic}] ${m.titolo} → ${res.status} ${txt}`);
}
