# Eagles B.C. Matino — sito ufficiale

Sito statico (HTML + CSS + JavaScript, nessun database) pensato per **GitHub Pages**: gratis, veloce e sicuro.

## Pubblicarlo su GitHub Pages (una volta sola)

1. Crea un account su <https://github.com> (meglio un'**organizzazione** gratuita, es. `eaglesmatino`, così il sito non dipende da una sola persona).
2. Crea un nuovo repository **pubblico**:
   - se lo chiami `eaglesmatino.github.io` il sito sarà su `https://eaglesmatino.github.io`
   - con un altro nome (es. `sito`) sarà su `https://eaglesmatino.github.io/sito/`
3. Carica **tutto il contenuto** di questa cartella (anche il file `.nojekyll`): *Add file → Upload files*, trascina i file, *Commit changes*.
4. Vai su **Settings → Pages → Build and deployment**, scegli *Deploy from a branch*, branch `main`, cartella `/ (root)`, *Save*.
5. Dopo 1–2 minuti il sito è online. Spunta anche **Enforce HTTPS**.

Dominio personalizzato (facoltativo, è l'unica cosa a pagamento, qualche euro l'anno): *Settings → Pages → Custom domain*.

## Aggiornare i contenuti

Tutto quello che cambia sta nella cartella **`data/`**. Su GitHub apri il file, clicca la matita ✏️, modifica e *Commit changes*: il sito si aggiorna in un minuto.

| File | Cosa contiene |
|---|---|
| `data/config.js` | email, telefono, social, organigramma, stagione corrente, **safeguarding**, avviso dati di esempio |
| `data/news.js` | articoli del blog (il più recente in cima) |
| `data/giocatori.js` | roster e statistiche (media, ERA ecc. si calcolano da sole) |
| `data/stagioni.js` | stagioni → campionati → partite, classifiche (`risultato: null` finché non si gioca) |
| `data/media.js` | album foto e video YouTube |
| `data/sponsor.js` | sponsor (logo, livello Main/Gold/Partner, sito) |

Ogni file ha in testa le istruzioni. Attenzione a virgole e virgolette: se una pagina resta vuota dopo una modifica, di solito manca una virgola tra due blocchi `{ ... }`.

**Foto:** caricale in `assets/img/` (es. `assets/img/news/torneo.jpg`, `assets/img/giocatori/12.jpg`) e scrivi il percorso nel campo `immagine` o `foto`. Usa JPG ridimensionati (max ~1600 px) per tenere il sito veloce. Per i minori serve il consenso dei genitori.

**Quando avrete roster e calendario veri**, sostituite i dati di esempio e mettete `datiDiEsempio: false` in `config.js`.

## Safeguarding (obbligatorio)

Per le norme sul safeguarding (D.Lgs. 39/2021 e 36/2021) la società deve nominare il **Responsabile contro abusi, violenze e discriminazioni** e pubblicare **Modello organizzativo** e **Codice di condotta** in home page. Il sito è già predisposto:
- carica i due PDF in `assets/docs/`;
- in `config.js` → `safeguarding` scrivi nome e contatti del responsabile, la data di adozione e i percorsi dei PDF.

Compariranno nella pagina *Contatti → Safeguarding*, in un riquadro della home page e nel footer di tutte le pagine.

## Nuova stagione

In `data/stagioni.js` aggiungi un blocco `{ anno: 2028, campionati: [...] }` e in `config.js` cambia `stagione: 2028`. Le stagioni passate restano consultabili in *Stagioni → Archivio stagioni*.

## Notifiche push (solo app installata)

Le notifiche esistono solo per chi apre il sito dall'icona dell'app installata. Si inviano da sole quando su GitHub cambiano `data/news.js`, `data/stagioni.js`, `data/giocatori.js` o `data/media.js` (script in `.github/`). Configurazione: `onesignalAppId` in `config.js` e il secret `ONESIGNAL_REST_API_KEY` nel repository. Notifiche scritte a mano: pannello di OneSignal → Messages → New Push.

## Caratteri (font) ospitati sul sito

I caratteri (Graduate, Barlow, Barlow Condensed) sono nella cartella `assets/fonts/`: il sito non contatta Google per mostrarli.

## Struttura

```
index.html        Home (prossima partita, mini-gioco battuta, news, leader)
news.html         Elenco articoli con filtri
articolo.html     Pagina del singolo articolo (?id=...)
squadra.html      Figurine dei giocatori + statistiche ordinabili
calendario.html   Calendario della stagione corrente, tabellino, "aggiungi al calendario"
stagioni.html     Archivio stagioni: campionati, classifiche, partite
media.html        Foto (con galleria a schermo intero), video
sponsor.html      Sponsor divisi per livello + "diventa sponsor"
privacy.html      Informativa privacy e cookie
safeguarding.html Tutela dei tesserati, responsabile, documenti, numeri utili
storia.html       Storia del baseball a Matino (1977–2027)
contatti.html     Contatti via email per argomento, mappa, organigramma
404.html          Pagina "palla persa"
assets/           CSS, JavaScript, logo e immagini
data/             I CONTENUTI da modificare
```

Per provarlo sul computer basta aprire `index.html` nel browser.
