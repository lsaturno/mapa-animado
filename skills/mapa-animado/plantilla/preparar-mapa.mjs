// Convierte el mapa del mundo (Natural Earth, dominio público, vía world-atlas) en assets/mundo.js
// y copia las librerías que el video necesita, para renderizar sin internet. Las letras ya vienen en assets/fonts.
// Uso: node preparar-mapa.mjs
import { readFileSync, writeFileSync, mkdirSync, copyFileSync } from "node:fs";
import { feature } from "topojson-client";

const r2 = (n) => Math.round(n * 100) / 100;
const redondear = (c) => (typeof c[0] === "number" ? [r2(c[0]), r2(c[1])] : c.map(redondear));

const topo = JSON.parse(readFileSync("node_modules/world-atlas/countries-50m.json", "utf8"));
const paises = feature(topo, topo.objects.countries).features.map((f) => ({
  type: "Feature",
  id: String(f.id),
  properties: { name: f.properties.name },
  geometry: { type: f.geometry.type, coordinates: redondear(f.geometry.coordinates) },
}));

mkdirSync("assets/lib", { recursive: true });
const tierra = feature(topo, topo.objects.land);
const geoT = tierra.features ? tierra.features[0].geometry : tierra.geometry;
writeFileSync(
  "assets/mundo.js",
  "window.MUNDO=" + JSON.stringify({ type: "FeatureCollection", features: paises }) +
    ";window.TIERRA=" + JSON.stringify({ type: geoT.type, coordinates: redondear(geoT.coordinates) }) + ";",
);
for (const [de, a] of [
  ["node_modules/d3-array/dist/d3-array.min.js", "assets/lib/d3-array.min.js"],
  ["node_modules/d3-geo/dist/d3-geo.min.js", "assets/lib/d3-geo.min.js"],
  ["node_modules/gsap/dist/gsap.min.js", "assets/lib/gsap.min.js"],
]) copyFileSync(de, a);

console.log(`listo: ${paises.length} países`);
