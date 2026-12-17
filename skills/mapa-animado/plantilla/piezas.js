// Piezas propias de esta historia: recortes de papel dibujados con código.
// Cada pieza es una función que recibe las herramientas del motor y devuelve un lienzo.
//   lona(ancho, alto)  crea un lienzo
//   tramar(lienzo)     le pone trama de periódico (dibuja antes en grises)
//   recortar(lienzo,b) le pone borde blanco de tijera de b pixeles y sombra; sigue la silueta de lo dibujado, así que el fondo debe quedar transparente
//   TINTA, CREMA, ACENTO, tinta(opacidad)  los colores del mapa
// Se usan en historia.js con { pieza: "nombre", ... } dentro de recortes.
window.PIEZAS = {
  contenedor({ lona, tramar, recortar, ACENTO }) {
    const w = 300, h = 150, c = lona(w, h), g = c.getContext("2d");
    g.fillStyle = "#3a3a3a"; g.fillRect(0, 0, w, h);
    g.fillStyle = "#6a6a6a"; for (let i = 0; i < 11; i++) g.fillRect(14 + i * 26, 12, 9, h - 24);
    g.fillStyle = "#1c1c1c"; g.fillRect(0, 0, w, 10); g.fillRect(0, h - 10, w, 10);
    tramar(c);
    g.fillStyle = ACENTO; g.fillRect(w - 78, 44, 56, 62);
    return recortar(c, 6);
  },
};
