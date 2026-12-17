# Mapa animado

Una skill para Claude Code que convierte una historia en un video vertical de un mapa animado, con estilo de collage en papel: la cámara viaja por el mapa, se dibujan rutas, se pintan países y aparecen tarjetas, etiquetas y recortes. Todo se dibuja con código, sin programas de edición.

Hecha por Luis Saturno ([@lsaturno](https://www.instagram.com/lsaturno)). Guía paso a paso: [luissaturno.com/mapa](https://luissaturno.com/mapa).

## Instalarla
Abre Claude Code (la pestaña Code de la app de Claude) y pega esto:

```
Instala la skill de mapas animados de https://github.com/lsaturno/mapa-animado en mi carpeta de skills de Claude Code (copia la carpeta skills/mapa-animado). Antes de usarla, revisa que tenga Node 22 o más nuevo y ffmpeg; si falta alguno, dime cómo instalarlo y espera mi OK.
```

Después, en una sesión nueva:

```
/mapa-animado Hazme un mapa animado de 20 segundos sobre ___ (la historia y los lugares por los que pasa)
```

## Qué necesita
- Claude Code (plan Pro o Max).
- Node 22 o más nuevo y ffmpeg. Los dos son gratis.

## Qué trae
- `skills/mapa-animado/SKILL.md`: las instrucciones que sigue Claude.
- `skills/mapa-animado/plantilla/`: el proyecto base. `motor.js` dibuja cada cuadro; `historia.js` es lo único que cambia de un video a otro.

Probada en Windows 11 con Node 22. El video sale sin sonido.

## Créditos y licencias
- Código de esta skill: licencia MIT (ver `LICENSE`).
- Render: [HyperFrames](https://github.com/heygen-com/hyperframes). Mapa: [world-atlas](https://github.com/topojson/world-atlas) con datos de Natural Earth (dominio público). Proyección: [d3-geo](https://github.com/d3/d3-geo). Animación: [GSAP](https://gsap.com). Se bajan al instalar; no van copiadas aquí.
- Letras incluidas: Inter Tight, JetBrains Mono e Indie Flower, las tres con licencia SIL Open Font License 1.1.
