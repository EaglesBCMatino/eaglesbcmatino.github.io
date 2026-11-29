/* =========================================================
   STAGIONI, CAMPIONATI E PARTITE
   Struttura:  stagione → campionati → partite
   La stagione con lo stesso anno di "stagione" in config.js è quella
   CORRENTE: le sue partite compaiono in Home e nella pagina Calendario.
   Tutte le stagioni compaiono nella pagina "Archivio stagioni".

   Per ogni CAMPIONATO:
   - nome: "Serie C Federale", "Amichevoli", "Torneo ..."
   - girone (facoltativo), piazzamento (facoltativo, es. "2° posto")
   - note (facoltativo): una frase di commento
   - classifica (facoltativa): [{ squadra: "Eagles Matino", G: 10, V: 7, P: 3 }, ...]

   Per ogni PARTITA:
   - data: "AAAA-MM-GG", ora: "HH:MM"  (lascia "" finché non sono note:
     il sito mostra "da definire")
   - casa: true se giochiamo al "Delle Castelle", false in trasferta
   - avversario, campo (luogo della partita)
   - risultato: null finché non si gioca; poi { noi: 8, loro: 5 }
   - inning (facoltativo): { noi: [1,0,3,0,2,0,2], loro: [0,2,0,1,0,2,0] }
   ========================================================= */
window.EAGLES_STAGIONI = [
  {
    anno: 2027,
    campionati: [
      {
        nome: "Serie C Federale",
        girone: "",
        piazzamento: "",
        note: "La prima stagione ufficiale degli Eagles.",
        classifica: [
          { squadra: "Eagles B.C. Matino",                   G: 0, V: 0, P: 0 },
          { squadra: "Tritons Taranto",                      G: 0, V: 0, P: 0 },
          { squadra: "B.C. Bari Warriors",                   G: 0, V: 0, P: 0 },
          { squadra: "Astracomm Gas e Luce Fovea Baseball",  G: 0, V: 0, P: 0 }
        ],
        partite: [
          { data: "", ora: "", casa: true,  avversario: "Tritons Taranto",                     campo: "Delle Castelle, Matino", risultato: null },
          { data: "", ora: "", casa: false, avversario: "Tritons Taranto",                     campo: "", risultato: null },
          { data: "", ora: "", casa: true,  avversario: "B.C. Bari Warriors",                  campo: "Delle Castelle, Matino", risultato: null },
          { data: "", ora: "", casa: false, avversario: "B.C. Bari Warriors",                  campo: "", risultato: null },
          { data: "", ora: "", casa: true,  avversario: "Astracomm Gas e Luce Fovea Baseball", campo: "Delle Castelle, Matino", risultato: null },
          { data: "", ora: "", casa: false, avversario: "Astracomm Gas e Luce Fovea Baseball", campo: "", risultato: null }
        ]
      }
    ]
  }
  /* Nuova stagione: aggiungi qui sotto un blocco come quello sopra (togli /* e *\/)
  ,{
    anno: 2028,
    campionati: [ { nome: "Serie C Federale", partite: [ ... ] } ]
  }
  */
];
