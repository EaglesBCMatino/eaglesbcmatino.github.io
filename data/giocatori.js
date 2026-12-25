/* =========================================================
   ROSTER E STATISTICHE

   Campi (ruolo, posizione, batte e lancia sono facoltativi: lascia "" se non li sai;
   numero: scrivi null se il numero di maglia non è ancora assegnato):
   - numero, nome, ruolo ("Lanciatore", "Ricevitore", "Interno", "Esterno")
   - posizione: sigla (P, C, 1B, 2B, 3B, SS, LF, CF, RF, DH)
   - batte / lancia: "D" destro, "S" sinistro, "E" entrambi
   - foto: facoltativa, es. "assets/img/giocatori/12.jpg"
   - staff: true per manager e allenatori (figurina sì, statistiche no)
   - battuta: statistiche offensive (G partite, AB turni, H valide, 2B, 3B,
     HR fuoricampo, R punti, RBI punti battuti a casa, BB basi ball,
     SO strikeout, SB basi rubate). La media (AVG) e l'OBP si calcolano da sole.
   - lancio: solo per i lanciatori (G, IP inning, W vinte, L perse,
     SV salvezze, H, ER punti guadagnati, BB, SO). ERA e WHIP si calcolano da sole.
     IP: scrivi 12.1 per 12 inning e 1/3, 12.2 per 12 e 2/3.
   ========================================================= */
window.EAGLES_GIOCATORI = [
  { numero: 7, nome: "Giuri Francesco", ruolo: "Interno", posizione: "2B", batte: "", lancia: "", foto: "",
    battuta: { G: 0, AB: 0, H: 0, "2B": 0, "3B": 0, HR: 0, R: 0, RBI: 0, BB: 0, SO: 0, SB: 0 } },
  { numero: 6, nome: "Corsano Dario Salvatore", ruolo: "Interno", posizione: "SS", batte: "", lancia: "", foto: "",
    battuta: { G: 0, AB: 0, H: 0, "2B": 0, "3B": 0, HR: 0, R: 0, RBI: 0, BB: 0, SO: 0, SB: 0 } },
  { numero: 13, nome: "Scarlino Matteo", ruolo: "Interno", posizione: "SS", batte: "", lancia: "", foto: "",
    battuta: { G: 0, AB: 0, H: 0, "2B": 0, "3B": 0, HR: 0, R: 0, RBI: 0, BB: 0, SO: 0, SB: 0 } },
  { numero: 8, nome: "Scarlino Federico", ruolo: "Ricevitore", posizione: "C", batte: "", lancia: "", foto: "",
    battuta: { G: 0, AB: 0, H: 0, "2B": 0, "3B": 0, HR: 0, R: 0, RBI: 0, BB: 0, SO: 0, SB: 0 } },
  { numero: 99, nome: "Scarlino Aldo", ruolo: "Esterno", posizione: "CF", batte: "", lancia: "", foto: "",
    battuta: { G: 0, AB: 0, H: 0, "2B": 0, "3B": 0, HR: 0, R: 0, RBI: 0, BB: 0, SO: 0, SB: 0 } },
  { numero: 16, nome: "Calzolaro Rodolfo", ruolo: "Lanciatore", posizione: "P/1B", batte: "", lancia: "", foto: "",
    battuta: { G: 0, AB: 0, H: 0, "2B": 0, "3B": 0, HR: 0, R: 0, RBI: 0, BB: 0, SO: 0, SB: 0 },
    lancio:  { G: 0, IP: 0, W: 0, L: 0, SV: 0, H: 0, ER: 0, BB: 0, SO: 0 } },
  { numero: 22, nome: "Lezzi Daniele", ruolo: "Interno", posizione: "1B", batte: "", lancia: "", foto: "",
    battuta: { G: 0, AB: 0, H: 0, "2B": 0, "3B": 0, HR: 0, R: 0, RBI: 0, BB: 0, SO: 0, SB: 0 } },
  { numero: 58, nome: "Stefanelli Michele", ruolo: "Esterno", posizione: "RF", batte: "", lancia: "", foto: "",
    battuta: { G: 0, AB: 0, H: 0, "2B": 0, "3B": 0, HR: 0, R: 0, RBI: 0, BB: 0, SO: 0, SB: 0 } },
  { numero: 66, nome: "Strummiello Francesco", ruolo: "", posizione: "", batte: "", lancia: "", foto: "",
    battuta: { G: 0, AB: 0, H: 0, "2B": 0, "3B": 0, HR: 0, R: 0, RBI: 0, BB: 0, SO: 0, SB: 0 } },
  { numero: 3, nome: "Strummiello Simone", ruolo: "Interno", posizione: "3B", batte: "", lancia: "", foto: "",
    battuta: { G: 0, AB: 0, H: 0, "2B": 0, "3B": 0, HR: 0, R: 0, RBI: 0, BB: 0, SO: 0, SB: 0 } },
  { numero: 95, nome: "Raia Francesco", ruolo: "", posizione: "", batte: "", lancia: "", foto: "",
    battuta: { G: 0, AB: 0, H: 0, "2B": 0, "3B": 0, HR: 0, R: 0, RBI: 0, BB: 0, SO: 0, SB: 0 } },
  { numero: 29, nome: "Costa Luca", ruolo: "Ricevitore", posizione: "C", batte: "", lancia: "", foto: "",
    battuta: { G: 0, AB: 0, H: 0, "2B": 0, "3B": 0, HR: 0, R: 0, RBI: 0, BB: 0, SO: 0, SB: 0 } },
  { numero: 12, nome: "Nuzzaci Gianluca", ruolo: "", posizione: "", batte: "", lancia: "", foto: "",
    battuta: { G: 0, AB: 0, H: 0, "2B": 0, "3B": 0, HR: 0, R: 0, RBI: 0, BB: 0, SO: 0, SB: 0 } },
  { numero: 27, nome: "Pantaleo Luca", ruolo: "", posizione: "", batte: "", lancia: "", foto: "",
    battuta: { G: 0, AB: 0, H: 0, "2B": 0, "3B": 0, HR: 0, R: 0, RBI: 0, BB: 0, SO: 0, SB: 0 } },
  { numero: 32, nome: "Musio Gabriele", ruolo: "", posizione: "", batte: "", lancia: "", foto: "",
    battuta: { G: 0, AB: 0, H: 0, "2B": 0, "3B": 0, HR: 0, R: 0, RBI: 0, BB: 0, SO: 0, SB: 0 } },
  { numero: 30, nome: "Seidita Manuele", ruolo: "", posizione: "", batte: "", lancia: "", foto: "",
    battuta: { G: 0, AB: 0, H: 0, "2B": 0, "3B": 0, HR: 0, R: 0, RBI: 0, BB: 0, SO: 0, SB: 0 } },
  { numero: 23, nome: "Marsano Alessio", ruolo: "", posizione: "", batte: "", lancia: "", foto: "",
    battuta: { G: 0, AB: 0, H: 0, "2B": 0, "3B": 0, HR: 0, R: 0, RBI: 0, BB: 0, SO: 0, SB: 0 } },
  { numero: 77, nome: "Giuri Cosimo", ruolo: "Manager", posizione: "MGR", staff: true, foto: "" },
  { numero: null, nome: "Indino Michele", ruolo: "", posizione: "", staff: true, foto: "" },
  { numero: 2, nome: "Indino Sergio", ruolo: "", posizione: "", batte: "", lancia: "", foto: "",
    battuta: { G: 0, AB: 0, H: 0, "2B": 0, "3B": 0, HR: 0, R: 0, RBI: 0, BB: 0, SO: 0, SB: 0 } }
];
