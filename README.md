# Eagles B.C. Matino ⚾

Questo è il sito dell'**A.S.D. Eagles B.C. Matino**, la squadra di baseball di Matino (LE).

Il baseball qui ha una storia lunga: tutto è partito nell'autunno del 1977 e nel 2027 arriviamo a cinquant'anni. Volevamo un posto dove raccontarla e dove seguire la squadra di oggi, con le news, il calendario, i giocatori e le foto. Questo è quel posto.

👉 **https://eaglesbcmatino.github.io**

## Cosa trovi sul sito

- **News**, con le novità della società e delle partite
- **Squadra**, con le figurine dei giocatori (girale per vedere le statistiche) e le classifiche interne
- **Calendario** con risultati e tabellini, più l'archivio di tutte le stagioni
- **Storia** del baseball a Matino, dal 1977 a oggi
- **Media**, cioè foto e video
- **Sponsor**, chi ci sostiene
- **Contatti**, **Safeguarding** e **Privacy**

In home c'è anche un piccolo gioco: prova a battere un fuoricampo.

Dal telefono il sito si può **installare come app**. Chi la installa può attivare le **notifiche** e scegliere di cosa essere avvisato: nuovi articoli, risultati, statistiche e foto.

## Come si aggiorna

I contenuti stanno tutti nella cartella `data/`, in file semplici da modificare anche direttamente da GitHub: apri il file, premi la matita, cambi quello che serve e salvi. In un paio di minuti il sito è aggiornato.

| File | Cosa contiene |
|---|---|
| `news.js` | gli articoli (il più recente va in cima) |
| `giocatori.js` | roster, numeri e statistiche |
| `stagioni.js` | campionati, partite e risultati |
| `media.js` | album fotografici e video |
| `sponsor.js` | gli sponsor |
| `config.js` | contatti, social, organigramma e dati della società |

In cima a ogni file ci sono due righe che spiegano come compilarlo. L'unica cosa a cui stare attenti sono le virgole tra un blocco e l'altro: se dopo una modifica una pagina resta vuota, quasi sempre ne manca una.

Le foto vanno in `assets/img/`, meglio se ridimensionate. Per pubblicare foto di ragazzi minorenni serve il consenso dei genitori.

Quando si pubblica un articolo, un risultato o un nuovo album, le notifiche partono da sole. Ci pensano gli script nella cartella `.github`, e chi ha l'app le riceve dopo un paio di minuti.

## Per chi ci mette le mani

È un sito statico: HTML, CSS e JavaScript, senza database né framework. È ospitato gratis su GitHub Pages. Per provarlo in locale basta aprire `index.html` nel browser, oppure lanciare `python -m http.server` nella cartella.

Qualche dettaglio tecnico:

- le pagine in `articoli/` le crea GitHub Actions a ogni modifica di `news.js`. Servono per avere il titolo giusto quando si condivide un articolo su WhatsApp o Facebook;
- le notifiche passano da OneSignal (piano gratuito);
- i caratteri sono dentro il sito, quindi non si contatta nessun server esterno per mostrarli;
- se cambi molto la grafica, aumenta il numero di versione in `sw.js` (`eagles-vN`), così anche chi ha l'app installata riceve subito la versione nuova.

---

A.S.D. Eagles B.C. Matino · Campo "Delle Castelle", Matino (LE) · eaglesbcmatino@gmail.com

*Ali spiegate, mazza alta.*
