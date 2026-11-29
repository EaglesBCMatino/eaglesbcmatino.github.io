/* =========================================================
   MEDIA: foto e video
   FOTO: carica le immagini in assets/img/media/ (JPG, lato lungo max ~1600 px)
   e crea un album:
     { titolo: "Amichevole vs ...", data: "2027-03-14",
       foto: [ { src: "assets/img/media/amichevole-1.jpg", didascalia: "..." }, ... ] }
   Per foto con minori serve il consenso scritto dei genitori.

   VIDEO: solo YouTube. Copia l'ID dal link: per
   https://www.youtube.com/watch?v=AbCdEf12345 l'ID è "AbCdEf12345".
     { titolo: "Highlights ...", data: "2027-04-11", youtube: "AbCdEf12345" }

   ========================================================= */
window.EAGLES_MEDIA = {
  album: [
    // { titolo: "Amichevole contro ...", data: "2027-03-14",
    //   foto: [ { src: "assets/img/media/amichevole-1.jpg", didascalia: "..." } ] }
  ],

  video: [
    // { titolo: "Highlights Eagles vs ...", data: "2027-04-11", youtube: "AbCdEf12345" }
  ]
};
