// Motor del mapa animado. Hoja plana de atlas en papel, línea fina, mucho aire.
// dibujar(t) es una función pura del tiempo. La historia vive en historia.js.
(function () {
  const W = 1080, Hh = 1920, CX = 540;
  // sube: pixeles que toda la animación se corre hacia arriba, para dejar libre la parte de abajo (por ejemplo, para una persona)
  const SUBE = (window.HISTORIA && window.HISTORIA.sube) || 0, CY = 1010 - SUBE;
  if (SUBE) for (const k of ["recortes", "letras", "etiquetas", "notas"]) (window.HISTORIA[k] || []).forEach((o) => { if (o.px) o.px = [o.px[0], o.px[1] - SUBE]; });
  const HIS = window.HISTORIA, MUNDO = window.MUNDO, TIERRA = window.TIERRA;
  const TINTA = "#2B2233", PAPEL = "#EFEAE0", CREMA = "#FFFCF6", ACENTO = HIS.acento || "#FF4F00";
  const tinta = (a) => `rgba(43,34,51,${a})`;

  const lienzo = document.getElementById("mapa"), ctx = lienzo.getContext("2d");
  // Mercator con 1 unidad = 1 grado: la cámara solo mueve y escala, así las formas se calculan una vez.
  const proy = d3.geoMercator().rotate([-(HIS.meridiano || 0), 0]).scale(180 / Math.PI).translate([0, 0]).precision(0.05);
  const forma = (geo) => { const p = new Path2D(); d3.geoPath(proy, p)(geo); return p; };
  const porId = Object.fromEntries(MUNDO.features.map((f) => [f.id, f]));

  const lim = (x) => Math.max(0, Math.min(1, x));
  const suave = (x) => { x = lim(x); return x * x * (3 - 2 * x); };
  const golpe = (x) => { x = lim(x); return x < 0.55 ? 1.1 * (x / 0.55) : x < 0.8 ? 1.1 - 0.12 * ((x - 0.55) / 0.25) : 0.98 + 0.02 * ((x - 0.8) / 0.2); };
  const lugar = (x) => (typeof x === "string" ? HIS.lugares[x].en : x);
  function azar(s) { return () => { s |= 0; s = (s + 0x6d2b79f5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
  const ruido = (a, b) => azar(a * 7919 + b * 104729 + 13)();
  const lona = (w, h) => { const c = document.createElement("canvas"); c.width = w; c.height = h; return c; };

  // ---------- formas, calculadas una sola vez
  const polis = (TIERRA.type === "Polygon" ? [TIERRA.coordinates] : TIERRA.coordinates).filter((p) => p[0].some((c) => c[1] > -60));
  const F_TIERRA = forma({ type: "MultiPolygon", coordinates: polis });
  const F_COSTA = forma({ type: "MultiPolygon", coordinates: polis.filter((p) => d3.geoArea({ type: "Polygon", coordinates: p }) > 0.0006) });
  const F_PAISES = forma({ type: "FeatureCollection", features: MUNDO.features.filter((f) => f.id !== "010") });
  const F_RED = forma(d3.geoGraticule().step([10, 10]).extent([[-180, -70], [180, 80.01]])());
  const medir = d3.geoPath(proy);
  HIS.pintar.forEach((p) => { const f = porId[p.id]; if (f) { p.forma = forma(f); p.caja = medir.bounds(f); } });

  // ---------- texturas
  const textura = lona(W, Hh), raya = lona(W, Hh), cruz = lona(W, Hh), polvo = [];
  (function () {
    const g = textura.getContext("2d"), img = g.createImageData(W, Hh), r2 = azar(21);
    for (let y = 0, i = 0; y < Hh; y++) for (let x = 0; x < W; x++, i += 4) {
      const dx = (x - W / 2) / (W * 0.8), dy = (y - Hh / 2) / (Hh * 0.74), vi = Math.max(0, dx * dx + dy * dy - 0.3) * 30;
      const v = 247 + Math.floor(r2() * 8) - vi; img.data[i] = v; img.data[i + 1] = v; img.data[i + 2] = v - 2; img.data[i + 3] = 255;
    }
    g.putImageData(img, 0, 0);
    const r = azar(7);
    for (let i = 0; i < 40; i++) { const x = r() * W, y = r() * Hh, q = 160 + r() * 360, gr = g.createRadialGradient(x, y, 0, x, y, q);
      gr.addColorStop(0, `rgba(120,105,90,${0.02 + r() * 0.03})`); gr.addColorStop(1, "rgba(120,105,90,0)"); g.fillStyle = gr; g.fillRect(x - q, y - q, q * 2, q * 2); }
    for (let i = 0; i < 2200; i++) { g.strokeStyle = `rgba(90,75,70,${0.02 + r() * 0.05})`; g.lineWidth = 0.5 + r() * 0.8;
      const x = r() * W, y = r() * Hh, a = r() * Math.PI, l = 8 + r() * 30; g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l); g.stroke(); }
    for (const y of [640, 1280]) { g.strokeStyle = "rgba(60,45,50,0.07)"; g.lineWidth = 2; g.beginPath(); g.moveTo(0, y); g.lineTo(W, y + 6); g.stroke();
      g.strokeStyle = "rgba(255,255,255,0.5)"; g.beginPath(); g.moveTo(0, y + 2.5); g.lineTo(W, y + 8.5); g.stroke(); }
    const d1 = raya.getContext("2d"); d1.strokeStyle = tinta(0.34); d1.lineWidth = 1; d1.beginPath();
    for (let x = -Hh; x < W; x += 7) { d1.moveTo(x, Hh); d1.lineTo(x + Hh, 0); } d1.stroke();
    const d2 = cruz.getContext("2d"); d2.strokeStyle = tinta(0.3); d2.lineWidth = 1; d2.beginPath();
    for (let x = -Hh; x < W; x += 7) { d2.moveTo(x, Hh); d2.lineTo(x + Hh, 0); d2.moveTo(x, 0); d2.lineTo(x + Hh, Hh); } d2.stroke();
    for (let k = 0; k < 4; k++) { const c = lona(W, Hh), q = c.getContext("2d"), rr = azar(300 + k);
      for (let i = 0; i < 26; i++) { q.fillStyle = tinta(0.1 + rr() * 0.2); q.beginPath(); q.arc(rr() * W, rr() * Hh, 0.5 + rr() * 1.3, 0, 7); q.fill(); } polvo.push(c); }
  })();

  // ---------- recortes con trama de periódico, en tinta sobre crema
  function tramar(c) {
    const g = c.getContext("2d"), im = g.getImageData(0, 0, c.width, c.height), d = im.data, celda = 5;
    for (let y = 0, i = 0; y < c.height; y++) for (let x = 0; x < c.width; x++, i += 4) {
      if (!d[i + 3]) continue;
      const l = (d[i] + d[i + 1] + d[i + 2]) / 765, u = (x + y) * 0.7071, v = (x - y) * 0.7071;
      const cu = (((u % celda) + celda) % celda) - celda / 2, cv = (((v % celda) + celda) % celda) - celda / 2;
      const punto = Math.hypot(cu, cv) < (1 - l) * celda * 0.74 ? 0 : 1, o = lim((l * 0.6 + punto * 0.4 - 0.5) * 1.3 + 0.5);
      d[i] = 43 + (255 - 43) * o; d[i + 1] = 34 + (252 - 34) * o; d[i + 2] = 51 + (246 - 51) * o;
    }
    g.putImageData(im, 0, 0);
  }
  function recortar(c, borde) {
    const tinte = (col) => { const m = lona(c.width, c.height), q = m.getContext("2d"); q.drawImage(c, 0, 0); q.globalCompositeOperation = "source-in"; q.fillStyle = col; q.fillRect(0, 0, m.width, m.height); return m; };
    const m = tinte("#FFFFFF"), s = tinte(tinta(0.22)), P = borde + 14, out = lona(c.width + P * 2, c.height + P * 2), g = out.getContext("2d");
    for (let a = 0; a < 20; a++) g.drawImage(s, P + 5 + Math.cos(a * 0.314) * borde, P + 8 + Math.sin(a * 0.314) * borde);
    for (let a = 0; a < 24; a++) { const w = borde * (0.86 + 0.14 * ruido(a, 5)); g.drawImage(m, P + Math.cos(a * 0.2618) * w, P + Math.sin(a * 0.2618) * w); }
    g.drawImage(c, P, P); return out;
  }
  function hacerChip() {
    const s = 210, c = lona(s, s), g = c.getContext("2d");
    g.fillStyle = "#8a8a8a"; for (let i = 0; i < 7; i++) { const p = 44 + i * 19; g.fillRect(p, 8, 9, 30); g.fillRect(p, s - 38, 9, 30); g.fillRect(8, p, 30, 9); g.fillRect(s - 38, p, 30, 9); }
    g.fillStyle = "#262626"; g.fillRect(30, 30, s - 60, s - 60);
    const gr = g.createLinearGradient(52, 52, s - 52, s - 52); gr.addColorStop(0, "#a5a5a5"); gr.addColorStop(1, "#4a4a4a"); g.fillStyle = gr; g.fillRect(54, 54, s - 108, s - 108);
    g.fillStyle = "#f6f6f6"; g.font = "900 46px Arial, sans-serif"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("GPU", s / 2, s / 2 + 2);
    tramar(c); return recortar(c, 7);
  }
  function hacerServidor(falso) {
    const w = 250, h = 176, c = lona(w, h), g = c.getContext("2d");
    g.fillStyle = falso ? "#ececec" : "#2a2a2a"; g.fillRect(4, 4, w - 8, h - 8);
    for (let i = 0; i < 3; i++) { const y = 16 + i * 50;
      g.fillStyle = falso ? "#f8f8f8" : "#6f6f6f"; g.fillRect(16, y, w - 32, 40);
      if (falso) { g.strokeStyle = "#555"; g.lineWidth = 3; g.setLineDash([9, 7]); g.strokeRect(16, y, w - 32, 40); g.setLineDash([]); continue; }
      g.fillStyle = "#1c1c1c"; for (let k = 0; k < 9; k++) g.fillRect(74 + k * 16, y + 9, 7, 22);
      g.fillStyle = "#f4f4f4"; g.beginPath(); g.arc(34, y + 20, 6, 0, 7); g.fill(); g.fillStyle = "#bdbdbd"; g.beginPath(); g.arc(54, y + 20, 6, 0, 7); g.fill(); }
    if (falso) { g.strokeStyle = "#555"; g.lineWidth = 4; g.setLineDash([12, 8]); g.strokeRect(5, 5, w - 10, h - 10); }
    tramar(c); return recortar(c, 7);
  }
  function hacerOnda() {
    const w = 330, h = 96, c = lona(w, h), g = c.getContext("2d"); g.fillStyle = CREMA; g.fillRect(0, 0, w, h); g.fillStyle = TINTA;
    for (let i = 0; i < 46; i++) { const a = 6 + Math.abs(Math.sin(i * 0.55) * Math.sin(i * 0.17 + 1)) * 58 + ruido(77, i) * 10; g.fillRect(18 + i * 6.5, h / 2 - a / 2, 3.4, a); }
    return recortar(c, 6);
  }
  function hacerPelicula() {
    const w = 330, h = 128, c = lona(w, h), g = c.getContext("2d"); g.fillStyle = TINTA; g.fillRect(0, 0, w, h);
    g.fillStyle = CREMA; for (let i = 0; i < 13; i++) { g.fillRect(10 + i * 25, 7, 12, 9); g.fillRect(10 + i * 25, h - 16, 12, 9); }
    for (let i = 0; i < 3; i++) { const x = 12 + i * 104; g.fillStyle = CREMA; g.fillRect(x, 24, 96, 80); g.fillStyle = ACENTO; g.beginPath(); g.ellipse(x + 30 + i * 14, 62 + (i % 2) * 8, 20 - i * 3, 26 - i * 4, 0.4 * i, 0, 7); g.fill();
      g.strokeStyle = TINTA; g.lineWidth = 2; g.beginPath(); g.moveTo(x + 8, 90 - i * 9); g.lineTo(x + 88, 44 + i * 10); g.stroke(); }
    return recortar(c, 6);
  }
  function hacerSello() {
    const s = 230, c = lona(s, s), g = c.getContext("2d"); g.translate(s / 2, s / 2); g.rotate(-0.22); g.strokeStyle = ACENTO; g.fillStyle = ACENTO;
    g.lineWidth = 9; g.beginPath(); g.arc(0, 0, 100, 0, 7); g.stroke(); g.lineWidth = 3; g.beginPath(); g.arc(0, 0, 84, 0, 7); g.stroke();
    g.font = "900 31px Arial, sans-serif"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("INSPECCIÓN", 0, -16); g.font = "900 44px Arial, sans-serif"; g.fillText("OK", 0, 28);
    const im = g.getImageData(0, 0, s, s), d = im.data; for (let i = 3; i < d.length; i += 4) d[i] *= 0.62 + 0.38 * ruido(5, i >> 4); g.putImageData(im, 0, 0); return c;
  }
  function hacerBusto() {
    const w = 250, h = 290, c = lona(w, h), g = c.getContext("2d");
    g.fillStyle = "#3a3a3a"; g.beginPath(); g.ellipse(w / 2, h + 30, 120, 150, 0, 0, 7); g.fill();
    g.fillStyle = "#9c9c9c"; g.beginPath(); g.ellipse(w / 2, 104, 66, 80, 0, 0, 7); g.fill();
    tramar(c); return recortar(c, 7);
  }
  function hacerDoc() {
    const w = 240, h = 300, c = lona(w, h), g = c.getContext("2d"); g.fillStyle = CREMA; g.fillRect(0, 0, w, h); g.fillStyle = TINTA; g.fillRect(20, 22, 120, 16);
    g.font = "900 19px Arial, sans-serif"; g.textBaseline = "middle"; g.fillText("COMPRADOR:", 20, 70); g.fillStyle = ACENTO; g.fillRect(18, 86, 204, 38); g.fillStyle = CREMA; g.font = "900 26px Arial, sans-serif"; g.fillText("EMPRESA 1", 30, 106);
    g.fillStyle = tinta(0.5); for (let i = 0; i < 6; i++) g.fillRect(20, 148 + i * 22, 200 - (i % 3) * 44, 6);
    return recortar(c, 6);
  }
  function hacerSecadora() {
    const w = 320, h = 270, c = lona(w, h), g = c.getContext("2d");
    g.save(); g.translate(118, 196); g.rotate(0.2); g.fillStyle = "#4a4a4a"; g.fillRect(-26, -40, 52, 110); g.restore();
    g.fillStyle = "#2c2c2c"; g.beginPath(); g.arc(112, 96, 78, 0, 7); g.fill(); g.fillRect(140, 44, 150, 104);
    g.fillStyle = "#b9b9b9"; g.fillRect(278, 38, 26, 116); g.fillStyle = "#8d8d8d"; g.beginPath(); g.arc(112, 96, 40, 0, 7); g.fill();
    g.fillStyle = "#2c2c2c"; for (let i = -2; i <= 2; i++) g.fillRect(80, 93 + i * 13, 64, 5);
    tramar(c); return recortar(c, 7);
  }
  function hacerCamara() {
    const w = 300, h = 210, c = lona(w, h), g = c.getContext("2d");
    g.fillStyle = "#5a5a5a"; g.fillRect(232, 0, 26, 78); g.fillRect(190, 0, 110, 20);
    g.save(); g.translate(150, 118); g.rotate(0.22); g.fillStyle = "#e2e2e2"; g.fillRect(-124, -44, 232, 88); g.fillStyle = "#2a2a2a"; g.fillRect(-140, -52, 44, 104);
    g.fillStyle = "#777"; g.beginPath(); g.arc(-118, 0, 26, 0, 7); g.fill(); g.restore(); tramar(c);
    g.save(); g.translate(150, 118); g.rotate(0.22); g.fillStyle = ACENTO; g.beginPath(); g.arc(78, -18, 11, 0, 7); g.fill(); g.restore(); return recortar(c, 7);
  }
  // recortes que salen de una imagen (assets): foto con trama y borde de tijera, o logo sobre una etiqueta de papel
  const IMG = {}; for (const [k, v] of Object.entries(HIS.imagenes || {})) { IMG[k] = new Image(); IMG[k].src = v.src; }
  function hacerFoto(img, corte) {
    const w = 380, h = Math.round((w * img.naturalHeight) / img.naturalWidth), c = lona(w, h), g = c.getContext("2d");
    g.beginPath(); corte.forEach((p, i) => (i ? g.lineTo(p[0] * w, p[1] * h) : g.moveTo(p[0] * w, p[1] * h))); g.closePath(); g.clip(); g.drawImage(img, 0, 0, w, h);
    tramar(c); return recortar(c, 9);
  }
  function hacerEtiquetaLogo(img) {
    const w = 360, h = Math.round((w * img.naturalHeight) / img.naturalWidth), c = lona(w + 56, h + 48), g = c.getContext("2d");
    g.fillStyle = CREMA; g.fillRect(0, 0, c.width, c.height); g.drawImage(img, 28, 24, w, h); return recortar(c, 5);
  }
  const SPR = { chip: hacerChip(), servidor: hacerServidor(false), falso: hacerServidor(true), onda: hacerOnda(), pelicula: hacerPelicula(), sello: hacerSello(), doc: hacerDoc(), secadora: hacerSecadora(), camara: hacerCamara() };
  // piezas propias de cada historia (piezas.js): cada una recibe las herramientas y devuelve un lienzo
  for (const [k, f] of Object.entries(window.PIEZAS || {})) SPR[k] = f({ lona, tramar, recortar, tinta, TINTA, CREMA, ACENTO });
  function sprite(n) {
    if (SPR[n]) return SPR[n]; const im = IMG[n]; if (!im || !im.complete || !im.naturalWidth) return null;
    return (SPR[n] = HIS.imagenes[n].corte ? hacerFoto(im, HIS.imagenes[n].corte) : hacerEtiquetaLogo(im));
  }

  // ---------- cámara
  const CAM = HIS.camara.map((c) => ({ t: c.t, p: proy(c.en), k: c.k }));
  function camara(t) {
    let i = 0; while (i < CAM.length - 2 && t >= CAM[i + 1].t) i++;
    const a = CAM[i], b = CAM[i + 1], e = suave((t - a.t) / (b.t - a.t));
    const k = Math.exp(Math.log(a.k) + (Math.log(b.k) - Math.log(a.k)) * e);
    // el punto se mueve parejo en pantalla aunque el acercamiento cambie
    const w = Math.abs(a.k - b.k) < 0.01 ? e : (1 / a.k - 1 / k) / (1 / a.k - 1 / b.k);
    return { x: a.p[0] + (b.p[0] - a.p[0]) * w, y: a.p[1] + (b.p[1] - a.p[1]) * w, k };
  }
  let cam = { x: 0, y: 0, k: 1 };
  const pt = (ll) => { const p = proy(ll); return [(p[0] - cam.x) * cam.k + CX, (p[1] - cam.y) * cam.k + CY]; };
  const alMapa = () => ctx.setTransform(cam.k, 0, 0, cam.k, CX - cam.x * cam.k, CY - cam.y * cam.k);
  const aPantalla = () => ctx.setTransform(1, 0, 0, 1, 0, 0);

  // ---------- tinta de marcador
  function marcador(pts, ancho, color, semilla, patron) {
    if (pts.length < 2) return;
    ctx.save(); ctx.lineCap = "round"; ctx.strokeStyle = color; let largo = 0; const n = pts.length - 1;
    for (let i = 0; i < n; i++) {
      const a = pts[i], b = pts[i + 1], l = Math.hypot(b[0] - a[0], b[1] - a[1]);
      const dentro = !patron || (largo % (patron[0] + patron[1])) < patron[0]; largo += l; if (!dentro) continue;
      const punta = Math.min(1, 0.5 + (i / 3) * 0.5, 0.5 + ((n - i) / 3) * 0.5);
      ctx.lineWidth = ancho * punta * (0.88 + 0.26 * ruido(semilla, i >> 1));
      ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.stroke();
    }
    ctx.restore();
  }
  const tiembla = (pts, cuadro, id, amt) => pts.map((p, i) => [p[0] + (ruido(id * 31 + (cuadro >> 3), i) - 0.5) * amt, p[1] + (ruido(id * 57 + (cuadro >> 3), i + 99) - 0.5) * amt]);

  function pintarPais(p, t) {
    if (!p.forma || t < p.t) return;
    const a = suave((t - p.t) / p.dur), x0 = (p.caja[0][0] - cam.x) * cam.k + CX, x1 = (p.caja[1][0] - cam.x) * cam.k + CX,
      y0 = (p.caja[0][1] - cam.y) * cam.k + CY, y1 = (p.caja[1][1] - cam.y) * cam.k + CY, borde = y1 - (y1 - y0) * a;
    ctx.save(); alMapa(); ctx.clip(p.forma); aPantalla();
    if (a < 1) { ctx.beginPath(); ctx.moveTo(x0 - 5, y1 + 5); ctx.lineTo(x0 - 5, borde);
      for (let x = x0; x <= x1 + 14; x += 14) ctx.lineTo(x, borde + (ruido(Number(p.id), Math.round(x / 14)) - 0.5) * 22);
      ctx.lineTo(x1 + 5, y1 + 5); ctx.closePath(); ctx.clip(); }
    if (p.tono === "acento") { ctx.fillStyle = ACENTO; ctx.globalAlpha = 0.94; ctx.fillRect(0, 0, W, Hh); ctx.globalAlpha = 1; ctx.drawImage(cruz, 0, 0); }
    else { ctx.fillStyle = tinta(0.05); ctx.fillRect(0, 0, W, Hh); ctx.drawImage(raya, 0, 0); }
    ctx.restore();
    if (a >= 1) { ctx.save(); alMapa(); ctx.lineWidth = 2.6 / cam.k; ctx.lineJoin = "round"; ctx.strokeStyle = TINTA; ctx.stroke(p.forma); ctx.restore(); }
  }

  function puntosRuta(r) {
    const a = pt(lugar(r.de)), b = pt(lugar(r.a)), n = 56, dx = b[0] - a[0], dy = b[1] - a[1], d = Math.hypot(dx, dy) || 1, nx = -dy / d, ny = dx / d, pts = [];
    for (let i = 0; i <= n; i++) { const s = Math.sin((Math.PI * i) / n) * r.curva * d; pts.push([a[0] + (dx * i) / n + nx * s, a[1] + (dy * i) / n + ny * s]); }
    return pts;
  }
  function tramo(pts, p) {
    const fin = p * (pts.length - 1), n = Math.floor(fin), vis = pts.slice(0, n + 1);
    if (n < pts.length - 1) { const f = fin - n; vis.push([pts[n][0] + (pts[n + 1][0] - pts[n][0]) * f, pts[n][1] + (pts[n + 1][1] - pts[n][1]) * f]); }
    return vis;
  }
  function acortar(pts, px, delFinal) {
    let c = pts.slice(), resto = px; if (!delFinal) c.reverse();
    while (c.length > 2 && resto > 0) { const q = c[c.length - 1], w = c[c.length - 2], l = Math.hypot(q[0] - w[0], q[1] - w[1]);
      if (l > resto) { c[c.length - 1] = [q[0] + ((w[0] - q[0]) * resto) / l, q[1] + ((w[1] - q[1]) * resto) / l]; resto = 0; } else { c.pop(); resto -= l; } }
    if (!delFinal) c.reverse(); return c;
  }
  function dibujarRuta(r, i, t, cuadro) {
    const todo = tiembla(puntosRuta(r), cuadro, 40 + i, 1.6), p = suave((t - r.t) / r.dur), vis = tramo(todo, p), u = vis[vis.length - 1];
    if (t < r.t || vis.length < 2) return { punta: todo[0], p: 0 };
    const punteada = r.tipo === "punteada", color = punteada ? ACENTO : TINTA, cuerpo = acortar(acortar(vis, 14, true), 20, false);
    marcador(cuerpo, 6.5, color, 80 + i, punteada ? [20, 16] : null);
    const v = vis[Math.max(0, vis.length - 4)], ang = Math.atan2(u[1] - v[1], u[0] - v[0]);
    ctx.save(); ctx.translate(u[0], u[1]); ctx.rotate(ang); ctx.strokeStyle = color; ctx.lineWidth = 6; ctx.lineCap = "round"; ctx.lineJoin = "round";
    ctx.beginPath(); ctx.moveTo(-24, -16); ctx.lineTo(0, 0); ctx.lineTo(-24, 16); ctx.stroke(); ctx.restore();
    return { punta: u, p };
  }
  function dibujarPin(pin, t) {
    if (t < pin.t) return; const [x, y] = pt(lugar(pin.en)), s = golpe((t - pin.t) / 0.3);
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    ctx.beginPath(); ctx.arc(0, 0, 12, 0, 7); ctx.fillStyle = CREMA; ctx.fill(); ctx.lineWidth = 3.5; ctx.strokeStyle = TINTA; ctx.stroke();
    ctx.beginPath(); ctx.arc(0, 0, 4.5, 0, 7); ctx.fillStyle = TINTA; ctx.fill(); ctx.restore();
  }

  const FUENTES = ['900 %dpx "Inter Tight", sans-serif', '800 %dpx "JetBrains Mono", monospace', '900 %dpx "Inter Tight", sans-serif', "italic 700 %dpx Georgia, serif"];
  function dibujarLetras(L, idx, t, cuadro) {
    if (t < L.t || t >= L.hasta) return;
    const [x, y] = L.px || pt(lugar(L.en)), caja = L.caja || 62, paso = caja + 5, n = L.texto.length, x0 = x - ((n - 1) * paso) / 2, sale = L.hasta - t < 0.12 ? (L.hasta - t) / 0.12 : 1;
    for (let i = 0; i < n; i++) {
      const ti = L.t + i * 0.1; if (t < ti) break; if (L.texto[i] === " ") continue;
      const s = golpe((t - ti) / 0.2) * sale, tipo = (i * 2 + idx) % 3, rot = (ruido(idx * 13 + 500, i) - 0.5) * 0.16 + (ruido(900 + (cuadro >> 3), i + idx) - 0.5) * 0.012;
      const fondo = [TINTA, CREMA, ACENTO][tipo], col = tipo === 1 ? TINTA : CREMA, alto = caja * (0.98 + ruido(idx + 70, i) * 0.14), ancho = caja * (0.8 + ruido(idx + 71, i) * 0.18);
      ctx.save(); ctx.translate(x0 + i * paso + (ruido(900 + (cuadro >> 3), i) - 0.5) * 2, y + (ruido(idx + 72, i) - 0.5) * 12); ctx.rotate(rot); ctx.scale(s, s);
      ctx.fillStyle = tinta(0.2); ctx.fillRect(-ancho / 2 + 3, -alto / 2 + 5, ancho + 6, alto + 6);
      ctx.fillStyle = "#FFFFFF"; ctx.fillRect(-ancho / 2 - 4, -alto / 2 - 4, ancho + 8, alto + 8);
      ctx.fillStyle = fondo; ctx.fillRect(-ancho / 2, -alto / 2, ancho, alto);
      ctx.fillStyle = col; ctx.font = FUENTES[(i + idx) % FUENTES.length].replace("%d", Math.round(caja * 0.8)); ctx.textAlign = "center"; ctx.textBaseline = "middle";
      ctx.fillText(L.texto[i], 0, caja * 0.05); ctx.restore();
    }
  }
  function dibujarRotulo(r) {
    if (cam.k < (r.kmin || 0) || cam.k > (r.kmax || 1e9)) return; const [x, y] = pt(r.en);
    ctx.save(); ctx.translate(x, y); ctx.font = '500 19px "JetBrains Mono", monospace'; ctx.letterSpacing = "7px"; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillStyle = tinta(0.42);
    r.texto.split("|").forEach((l, i, a) => ctx.fillText(l, 0, (i - (a.length - 1) / 2) * 30)); ctx.restore();
  }

  // ---------- piezas de papel con texto (HTML encima del mapa)
  const capa = document.getElementById("piezas");
  const crear = (clase, html) => { const d = document.createElement("div"); d.className = clase; d.innerHTML = html; capa.appendChild(d); return d; };
  const etiquetas = HIS.etiquetas.map((e, i) => ({ ...e, id: i, giro: [-2, 1.5, -1.5, 2][i % 4], el: crear("etq" + (e.duda ? " duda" : ""), e.titulo) }));
  const notas = (HIS.notas || []).map((n, i) => ({ ...n, id: 60 + i, el: crear("nota", n.texto.replace("|", "<br>")) }));
  const tarjetas = HIS.tarjetas.map((c, i) => {
    let res = false, html = "";
    c.texto.split(/(\*)/).forEach((trozo) => { if (trozo === "*") { res = !res; return; }
      trozo.split(/(\s+)/).forEach((w) => { html += /^\s*$/.test(w) ? w : `<u class="pal${res ? " res" : ""}">${w}</u>`; }); });
    const el = crear("tarjeta", `<i>${String(i + 1).padStart(2, "0")}<b></b></i><p>${html}</p>`);
    return { ...c, id: 20 + i, giro: i % 2 ? 0.7 : -0.9, el, pal: [...el.querySelectorAll(".pal")] };
  });
  const leyenda = HIS.leyenda ? crear("leyenda", `<div><s class="l1"></s>${HIS.leyenda.solida}</div><div><s class="l2"></s>${HIS.leyenda.punteada}</div>`) : null;
  const cta = HIS.cta ? crear("cta", `<div class="globo">${HIS.cta.antes == null ? "Comenta" : HIS.cta.antes} <b>${HIS.cta.palabra}</b></div>${HIS.cta.imagen ? `<img src="${HIS.cta.imagen}" alt="">` : ""}<span>${HIS.cta.nota}</span>`) : null;
  if (HIS.pie) crear("pie", HIS.pie);

  function pieza(el, visible, x, y, s, giro, cuadro, id, esquina) {
    el.style.opacity = visible ? 1 : 0; if (!visible) return;
    const k = cuadro >> 3, bx = (ruido(id * 17 + 1, k) - 0.5) * 2, by = (ruido(id * 17 + 2, k) - 0.5) * 2, br = (ruido(id * 17 + 3, k) - 0.5) * 0.5;
    el.style.transform = `translate(${(x + bx).toFixed(1)}px,${(y + by).toFixed(1)}px) ${esquina ? "" : "translate(-50%,-50%) "}rotate(${(giro + br).toFixed(2)}deg) scale(${s.toFixed(3)})`;
  }
  const entraSale = (t, t0, t1) => (t < t0 || t >= t1 ? 0 : Math.min(golpe((t - t0) / 0.26), t1 - t < 0.12 ? (t1 - t) / 0.12 : 9));

  function dibujar(tReal) {
    const cuadro = Math.round(tReal * 30), t = Math.floor(cuadro / 2) / 15; // las piezas van "a doses"; la cámara, cuadro a cuadro
    cam = camara(tReal); const k = cam.k, eco = Math.max(0.5, Math.min(1, k / 26));
    aPantalla(); ctx.globalAlpha = 1; ctx.globalCompositeOperation = "source-over"; ctx.fillStyle = PAPEL; ctx.fillRect(0, 0, W, Hh);

    alMapa(); ctx.lineJoin = "round"; ctx.lineCap = "round";
    // dos líneas de eco, finas, paralelas a la costa
    for (const [dist, a] of [[19, 0.16], [9.5, 0.3]]) {
      ctx.strokeStyle = tinta(a); ctx.lineWidth = (dist * 2 * eco + 1.1) / k; ctx.stroke(F_COSTA);
      ctx.strokeStyle = PAPEL; ctx.lineWidth = (dist * 2 * eco - 1.1) / k; ctx.stroke(F_COSTA);
    }
    ctx.strokeStyle = tinta(0.07); ctx.lineWidth = 1 / k; ctx.stroke(F_RED);
    ctx.save(); ctx.translate(3 / k, 4 / k); ctx.fillStyle = tinta(0.1); ctx.fill(F_TIERRA); ctx.restore();
    ctx.fillStyle = CREMA; ctx.fill(F_TIERRA);
    ctx.strokeStyle = tinta(0.2); ctx.lineWidth = 1 / k; ctx.stroke(F_PAISES);
    ctx.strokeStyle = TINTA; ctx.lineWidth = 1.9 / k; ctx.stroke(F_TIERRA);
    HIS.pintar.forEach((p) => pintarPais(p, t));
    aPantalla();
    (HIS.rotulos || []).forEach(dibujarRotulo);

    const puntas = HIS.rutas.map((r, i) => dibujarRuta(r, i, t, cuadro));
    etiquetas.concat(notas).forEach((e) => {
      const s = entraSale(t, e.t, e.hasta); e._s = s; if (!s) return;
      if (e.px) { e._x = e.px[0]; e._y = e.px[1]; return; }
      const [x, y] = pt(lugar(e.en)); e._x = x + e.dx; e._y = y + e.dy;
      const m = [x + e.dx * 0.5 + (e.texto ? e.dy * 0.18 : 0), y + e.dy * 0.5 - (e.texto ? e.dx * 0.18 : 0)], pts = [];
      for (let i = 2; i <= 17; i++) { const q = i / 20; pts.push([(1 - q) * (1 - q) * x + 2 * q * (1 - q) * m[0] + q * q * e._x, (1 - q) * (1 - q) * y + 2 * q * (1 - q) * m[1] + q * q * e._y]); }
      marcador(e.texto ? tiembla(pts.slice(0, 11), cuadro, 300 + e.id, 1.5) : pts, e.texto ? 3.4 : 2.4, TINTA, 300 + e.id);
    });
    HIS.pines.forEach((p) => dibujarPin(p, t));
    (HIS.velos || []).forEach((v) => { const a = Math.min(lim((tReal - v.t) / 0.4), lim((v.hasta - tReal) / 0.4)); if (a > 0) { ctx.fillStyle = PAPEL; ctx.globalAlpha = (v.a || 0.75) * a; ctx.fillRect(0, 0, W, Hh); ctx.globalAlpha = 1; } });

    (HIS.recortes || []).forEach((c, i) => {
      if (t < c.t || t >= c.hasta) return; const r = c.ruta != null ? HIS.rutas[c.ruta] : null, info = r ? puntas[c.ruta] : { punta: c.px || pt(lugar(c.en)) };
      const spr = sprite(c.pieza); if (!spr) return; const esc = (c.tam || 150) / spr.width, viaja = r && t >= r.t && t < r.t + r.dur;
      const s = esc * golpe((t - c.t) / 0.28), bamb = Math.sin(cuadro * 0.5 + i) * (viaja ? 0.07 : 0.015), kk = cuadro >> 3;
      ctx.save(); ctx.translate(info.punta[0] + (c.dx || 0) + (ruido(i + 801, kk) - 0.5) * 2, info.punta[1] + (c.dy || 0) + (ruido(i + 802, kk) - 0.5) * 2);
      ctx.rotate((c.giro == null ? -0.1 : c.giro) + bamb); ctx.scale(s, s); ctx.drawImage(spr, -spr.width / 2, -spr.height / 2); ctx.restore();
    });
    (HIS.letras || []).forEach((L, i) => dibujarLetras(L, i, t, cuadro));

    // lectura de coordenadas, abajo a la izquierda
    if (!HIS.sinLectura) {
    const c0 = proy.invert([cam.x, cam.y]);
    ctx.font = '500 19px "JetBrains Mono", monospace'; ctx.letterSpacing = "2px"; ctx.textAlign = "left"; ctx.textBaseline = "alphabetic"; ctx.fillStyle = tinta(0.5);
    ctx.fillText(`${Math.abs(c0[1]).toFixed(1)}° ${c0[1] >= 0 ? "N" : "S"}   ${Math.abs(c0[0]).toFixed(1)}° ${c0[0] >= 0 ? "E" : "O"}`, 72, 1474);
    ctx.fillStyle = tinta(0.5); ctx.fillRect(72, 1488, 150, 2); for (let i = 0; i <= 3; i++) ctx.fillRect(72 + i * 50 - (i === 3 ? 2 : 0), 1482, 2, 8);
    }

    if (cta) { const v = lim((tReal - HIS.cta.t) / 0.4); if (v > 0) { ctx.fillStyle = PAPEL; ctx.globalAlpha = 0.72 * v; ctx.fillRect(0, 0, W, Hh); ctx.globalAlpha = 1; } }
    ctx.drawImage(polvo[(cuadro >> 3) % polvo.length], 0, 0);
    ctx.globalCompositeOperation = "multiply"; ctx.drawImage(textura, 0, 0); ctx.globalCompositeOperation = "source-over";

    etiquetas.forEach((e) => pieza(e.el, e._s > 0, e._x || 0, e._y || 0, Math.min(e._s, 1.1), e.giro, cuadro, e.id));
    notas.forEach((e) => pieza(e.el, e._s > 0, e._x || 0, e._y || 0, Math.min(e._s, 1.1), e.giro || -4, cuadro, e.id));
    tarjetas.forEach((c) => { const s = entraSale(t, c.t, c.hasta); pieza(c.el, s > 0, 70, HIS.tarjetaY || 244, Math.min(s, 1.1), c.giro, cuadro, c.id, true);
      const n = Math.floor((t - c.t - 0.12) * (c.ritmo || 3.4)) + 1; c.pal.forEach((w, i) => (w.style.visibility = i < n ? "visible" : "hidden")); });
    if (leyenda) { const sl = entraSale(t, HIS.leyenda.t, HIS.duracion + 1); pieza(leyenda, sl > 0, 196, 1378, Math.min(sl, 1.1), 0, cuadro, 50); }
    if (cta) { const sc = entraSale(t, HIS.cta.t, HIS.duracion + 1); pieza(cta, sc > 0, 540, (HIS.ctaY || 900) + Math.sin(cuadro * 0.21) * 5, Math.min(sc, 1.1), 0, cuadro, 51); }
  }

  window.__dibujar = dibujar;
  dibujar(0);
})();
