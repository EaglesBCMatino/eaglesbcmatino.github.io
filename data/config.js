/* =========================================================
   CONFIGURAZIONE GENERALE DEL SITO
   Modifica qui contatti, social e impostazioni.
   ========================================================= */
window.EAGLES_CONFIG = {
  // Dati legali (usati nella pagina Privacy e nel footer)
  // Dominio personalizzato (es. "eaglesmatino.it"), se un giorno lo userete:
  // serve per avere gli indirizzi senza ".html" anche lì. Su *.github.io funziona già.
  dominio: "",

  sedeLegale: "Via Padova 24, 73046 Matino (LE)",
  codiceFiscale: "90063800750",
  emailPrivacy: "eaglesbcmatino@gmail.com",

  nomeSquadra: "Eagles B.C. Matino",
  nomeBreve: "Eagles B.C. Matino",
  societa: "A.S.D. Eagles B.C. Matino",
  motto: "Ali spiegate, mazza alta.",
  stagione: 2027,
  campionato: "Serie C Federale FIBS",
  inningRegolamentari: 9,   // usato per calcolare la ERA (metti 7 se le partite sono su 7 inning)

  // Metti false quando avrai inserito giocatori e partite reali:
  // nasconde l'avviso "dati di esempio" nelle pagine Squadra e Calendario.
  datiDiEsempio: false,

  contatti: {
    email: "eaglesbcmatino@gmail.com",
    pec: "eaglesbcmatino@pec.it",                 // ← PEC della società (lascia "" per non mostrarla)
    telefono: "334 846 3416",                            // ← lascia "" per non mostrarlo
    indirizzoCampo: "Campo da baseball “Delle Castelle”, Matino (LE)",
    lat: 40.0371817,
    lon: 18.1116103,
    // come si chiama il campo su Google Maps (serve per mappa e indicazioni)
    mappaNome: "Campo Di Baseball Delle Castelle Matino",
    mappaPlaceId: "ChIJc9RwyPYcRBMRtIIF28ls0j0"
  },

  // Lascia "" i social che non usate: non verranno mostrati.
  social: {
    facebook: "https://www.facebook.com/profile.php?id=61597700976730",
    instagram: "https://www.instagram.com/eagles_bc_matino/",
    youtube: "",
    tiktok: "https://www.tiktok.com/@eagles.bc.matino"
  },


  // NOTIFICHE (solo per chi ha installato l'app sul telefono).
  // Incolla qui l'"App ID" di OneSignal (Settings → Keys & IDs).
  // Se resta vuoto, la campanella delle notifiche non compare.
  onesignalAppId: "d831e3db-1ad5-4c2d-bf04-93c6d9cf5eb6",

  /* SAFEGUARDING (D.Lgs. 39/2021 e 36/2021)
     Le società affiliate devono nominare il Responsabile contro abusi,
     violenze e discriminazioni e pubblicare Modello organizzativo e
     Codice di condotta: il sito li mostra nella pagina Safeguarding
     e in un riquadro sempre visibile in home page.
     - modello / codice: carica i PDF in assets/docs/ e scrivi il percorso,
       es. "assets/docs/modello-organizzativo.pdf". Se vuoti compare
       "in fase di adozione". */
  safeguarding: {
    responsabile: "Cinzia Giorgia Domenica Coppola",
    email: "cinziacoppola55@gmail.com",        // ← email del responsabile (lascia "" per non mostrarla)
    telefono: "",
    dataAdozione: "2026-11-29",                // approvati dall'Assemblea dei soci del 29/11/2026
    modello: "assets/docs/modello-organizzativo.pdf",
    codice: "assets/docs/codice-di-condotta.pdf"
  },

  organigramma: [
    { ruolo: "Presidente", nome: "Cosimo Giuri" },
    { ruolo: "Vicepresidente", nome: "Michele Indino" },
    { ruolo: "Segretario", nome: "Francesco Giuri" }
  ]
};
