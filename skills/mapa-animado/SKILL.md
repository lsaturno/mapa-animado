---
name: mapa-animado
description: Hace un video vertical (1080x1920) de un mapa animado con estilo de collage en papel, como los explicadores de noticias: la cámara viaja por un mapa plano, se dibujan rutas, se pintan países y aparecen tarjetas de texto, etiquetas, letras recortadas y recortes de papel. Úsala cuando pidan un mapa animado, una ruta entre países o ciudades, "cómo llegó X a Y", o un reel que cuente una historia sobre un mapa.
---

# Mapa animado

Convierte una historia con lugares en un video MP4 vertical. Todo se dibuja con código: no hace falta ningún programa de edición.

La carpeta de esta skill es el "Base directory" que Claude Code muestra al cargarla. Dentro está `plantilla/`, el proyecto que se copia para cada video.

## Qué necesita la computadora
- Node 22 o más nuevo (`node --version`).
- ffmpeg (`ffmpeg -version`).
- Internet la primera vez, para bajar las librerías y el mapa del mundo.

Si falta Node o ffmpeg, díselo a la persona con el enlace oficial para instalarlo y espera. No instales programas sin avisar.

## Pasos

1. **La historia.** Pide o confirma: de qué trata, los lugares por los que pasa y cuánto debe durar (entre 15 y 60 segundos funciona bien). Si la persona da un guion, úsalo tal cual.
2. **Los hechos.** Busca cada dato que vaya a salir en pantalla (cifras, nombres, fechas, lugares) y quédate con la fuente. Si no puedes confirmar algo, no lo pongas: dilo. Si la historia trata de una acusación o de algo no probado, escríbelo así ("según...", "alegado").
3. **El proyecto.** Copia `plantilla/` a una carpeta nueva dentro de la carpeta de trabajo de la persona, por ejemplo `mapas/<nombre-corto>/`. Ahí corre `npm install` y después `node preparar-mapa.mjs` (crea `assets/mundo.js` y `assets/lib/`).
4. **Escribe `historia.js`** (formato abajo). Es el único archivo que cambia de un video a otro, junto con `piezas.js` si la historia pide recortes propios. Pon el mismo número en `duracion` y en `index.html`, en `<div id="root" ... data-duration="14">`.
5. **Revisa antes de renderizar.** Corre `npx --yes hyperframes@0.8.145 lint` y saca capturas de los momentos clave:
   `npx --yes hyperframes@0.8.145 snapshot --at 1,5,9,13 --no-end`
   Elige tú los tiempos: uno justo después de que aparece cada pieza, uno medio segundo antes de que se va cada tarjeta y uno en `duracion - 0.3`. Cada ronda tarda entre 1 y 3 minutos: dale un tiempo límite de 5 minutos. Si la persona tiene `GEMINI_API_KEY` en su entorno, antepón `GEMINI_API_KEY=` al comando para que no mande las capturas a Gemini.
   Abre `snapshots/contact-sheet.jpg` (con muchas capturas salen varias hojas: `contact-sheet-1.jpg`, `-2.jpg`) y mírala de verdad. Corrige lo que choque: piezas encima de otras, texto tapado, un lugar fuera de cuadro, un país que no se pintó. Repite hasta que cada captura se lea sola.
6. **Renderiza.** `npx --yes hyperframes@0.8.145 render -o renders/<nombre>.mp4 --quiet`. Tarda entre 10 y 25 segundos por cada segundo de video, según la computadora (15 segundos de video pueden tardar 6 minutos). Córrelo en segundo plano o con un tiempo límite de 10 minutos o más.
7. **Entrega** la ruta del MP4 y di, en dos líneas, qué muestra y de dónde salieron los datos. El video sale sin sonido.

Usa siempre `hyperframes@0.8.145`: es la versión con la que se probó esta plantilla.

En Windows pueden salir líneas como `ERROR: The process with PID ... could not be terminated` o `Timed out closing browser`. Son del cierre del navegador: si el archivo se creó, ignóralas.

## Reglas de estilo
- Una idea por momento. Cada tarjeta dice una sola cosa, en una frase corta.
- El texto de la tarjeta aparece palabra por palabra. Deja entre `t` y `hasta` al menos (palabras / 3.4) + 1.5 segundos, o sube `ritmo` en esa tarjeta.
- El mapa manda: papel casi vacío, piezas pequeñas, línea fina. No lo llenes.
- Entre 6 y 12 momentos por minuto. Cada momento: la cámara llega, aparece una pieza, se lee la tarjeta.
- Pinta un país en color de acento solo cuando algo llega a él. El gris rayado es para "el país del que se habla".
- Si la lectura de coordenadas (abajo a la izquierda) cae sobre tierra o islas, pon `sinLectura: true`.
- La franja de abajo (del pixel 1540 hacia abajo) y la columna derecha las tapan los botones de Instagram y TikTok: nada importante ahí.

## Formato de `historia.js`
Tiempos en segundos. Coordenadas como `[longitud, latitud]` (oeste y sur en negativo). `px: [x, y]` es una posición fija en la pantalla de 1080x1920. `dx`, `dy`: desplazamiento en pixeles de pantalla desde el lugar, o desde la punta de la ruta en los recortes (derecha y abajo en positivo); la pieza queda centrada en ese punto. Un recorte no gira ni se voltea con la ruta: dibújalo mirando hacia donde viaja.

```js
window.HISTORIA = {
  duracion: 14,
  acento: "#FF4F00",          // color de acento
  meridiano: -160,            // longitud que queda en el centro del mapa plano; elige una que no corte la ruta
  lugares: { panama: { en: [-79.7, 9.1] } },   // nombres propios para usar en rutas, pines y etiquetas
  camara: [                   // puntos por los que pasa la cámara; entre dos puntos se mueve suave
    { t: 0, en: [-160, 24], k: 5.4 },          // k = pixeles por grado: 5 a 8 ve un océano entero, 20 a 40 una región, 200 una ciudad
  ],
  pintar: [{ id: "591", t: 6.8, dur: 0.5, tono: "acento" }],   // id = código ISO numérico de 3 cifras, como texto ("840" EE. UU., "156" China, "032" Argentina); tono "acento" o "gris"
  rutas: [{ de: "shanghai", a: "panama", t: 1.4, dur: 4.4, tipo: "solida", curva: 0.12 }],   // tipo "solida" (tinta) o "punteada" (acento); curva entre -0.3 y 0.3
  pines: [{ en: "panama", t: 5.9 }],
  tarjetas: [{ t: 0.3, hasta: 5.6, texto: "Texto corto con *lo importante resaltado.*" }],   // una a la vez, arriba; cada tarjeta acepta ritmo: palabras por segundo (3.4 si no se pone)
  etiquetas: [{ en: "panama", t: 6.9, hasta: 9.6, titulo: "CANAL DE PANAMÁ", dx: -40, dy: -170 }],   // cinta negra unida al lugar por una línea; también acepta px; duda: true la pone en acento
  notas: [{ en: "panama", t: 11.4, hasta: 14, texto: "letra a mano|en dos líneas", dx: -200, dy: 190, giro: -4 }],
  letras: [{ px: [540, 1400], t: 7.2, hasta: 9.6, texto: "ATAJO", caja: 80 }],   // letras recortadas de revista; pocas y cortas
  recortes: [{ pieza: "contenedor", ruta: 0, t: 1.4, hasta: 6.4, tam: 170, dx: 0, dy: -80 }],   // viaja en la punta de la ruta 0; o fijo con en: o px:; tam = ancho en pixeles; giro en radianes
  rotulos: [{ en: [-150, 5], texto: "OCÉANO|PACÍFICO", kmax: 12 }],   // nombres de mares y países, discretos; kmin y kmax dicen con qué acercamiento se ven
  // opcionales
  imagenes: { logo: { src: "assets/logo.png" } },   // una imagen propia como recorte; con corte: [[x,y],...] en fracciones recorta una foto con tijera
  velos: [{ t: 20, hasta: 30, a: 0.8 }],            // aclara el mapa para que resalten las piezas fijas
  leyenda: { t: 2, solida: "ruta legal", punteada: "ruta oculta" },
  cta: { t: 12, antes: "Comenta", palabra: "MAPA", nota: "y te mando el enlace", imagen: "" },   // cierre con una palabra clave
  sube: 190, tarjetaY: 150, ctaY: 640,              // sube toda la animación para dejar libre la parte de abajo (por ejemplo, para poner a una persona encima después)
  sinLectura: true,                                 // quita las coordenadas de abajo a la izquierda
};
```

Piezas que ya vienen: `chip`, `servidor`, `falso` (caja hueca), `onda`, `pelicula`, `camara`, `secadora`, `busto` (silueta de persona). Para cualquier otra cosa, dibújala en `piezas.js` siguiendo el ejemplo `contenedor`: formas simples en grises, `tramar`, un toque de acento y `recortar`.

## Si hay una voz grabada
Con el audio o el video de la persona: saca los tiempos de cada palabra (con Whisper o la herramienta que haya), pon cada `t` de tarjetas, piezas y cámara en el momento en que se dice, y al final une el audio al MP4 con ffmpeg. Mandan las palabras de la grabación, no las del guion escrito.

## Lo que no hace
- No pone voz ni música.
- No pone a una persona encima: eso es edición aparte.
- No usa fotos de personas ni logos por su cuenta. Solo los que la persona entregue y tenga derecho a usar.
