// La historia: lo único que cambia de un video a otro. El motor (motor.js) no se toca.
// Tiempos en segundos. Lugares en [longitud, latitud]. Ejemplo: un contenedor de Shanghái a Nueva York por el Canal de Panamá.
window.HISTORIA = {
  duracion: 14,
  acento: "#FF4F00",
  meridiano: -160, // longitud que queda en el centro del mapa plano
  lugares: {
    shanghai: { en: [121.5, 31.2] },
    panama: { en: [-79.7, 9.1] },
    nuevayork: { en: [-74.0, 40.7] },
  },
  camara: [
    { t: 0, en: [-160, 24], k: 5.4 },
    { t: 5.2, en: [-158, 24], k: 5.6 },
    { t: 6.6, en: [-80, 16], k: 26 },
    { t: 9.6, en: [-80, 16], k: 27 },
    { t: 11.0, en: [-150, 24], k: 5.6 },
    { t: 14, en: [-148, 24], k: 5.8 },
  ],
  pintar: [
    { id: "156", t: 0.6, dur: 0.6, tono: "gris" },
    { id: "591", t: 6.8, dur: 0.5, tono: "acento" },
  ],
  rutas: [
    { de: "shanghai", a: "panama", t: 1.4, dur: 4.4, tipo: "solida", curva: 0.12 },
    { de: "panama", a: "nuevayork", t: 8.0, dur: 1.6, tipo: "punteada", curva: -0.15 },
  ],
  pines: [
    { en: "shanghai", t: 0.5 },
    { en: "panama", t: 5.9 },
    { en: "nuevayork", t: 9.6 },
  ],
  letras: [{ px: [540, 1400], t: 7.2, hasta: 9.6, texto: "ATAJO", caja: 80 }],
  recortes: [
    { pieza: "contenedor", ruta: 0, t: 1.4, hasta: 6.4, tam: 170, dx: 0, dy: -80 },
    { pieza: "contenedor", ruta: 1, t: 8.0, hasta: 10.6, tam: 150, dx: 90, dy: 0 },
  ],
  rotulos: [
    { en: [-150, 5], texto: "OCÉANO|PACÍFICO", kmax: 12 },
    { en: [-76, 14.5], texto: "MAR|CARIBE", kmin: 15 },
  ],
  etiquetas: [
    { en: "shanghai", t: 0.9, hasta: 5.0, titulo: "SHANGHÁI", dx: 60, dy: -150 },
    { en: "panama", t: 6.9, hasta: 9.6, titulo: "CANAL DE PANAMÁ", dx: -40, dy: -170 },
    { en: "nuevayork", t: 11.2, hasta: 14, titulo: "NUEVA YORK", dx: -150, dy: -130 },
  ],
  notas: [{ en: "panama", t: 11.4, hasta: 14, texto: "sin rodear|Sudamérica", dx: -200, dy: 190, giro: -4 }],
  tarjetas: [
    { t: 0.3, hasta: 5.6, texto: "Un contenedor sale de Shanghái *rumbo a Nueva York.*" },
    { t: 5.8, hasta: 10.6, texto: "Cruza de un océano a otro por *el Canal de Panamá.*" },
    { t: 10.8, hasta: 14, texto: "Y este mapa lo dibujó Claude *con código.*" },
  ],
};
