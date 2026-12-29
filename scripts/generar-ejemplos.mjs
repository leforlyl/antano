// Dibuja las imagenes de ejemplo de Antano y escribe src/lib/ejemplos.json.
// Son ilustraciones propias, no fotografias reales. Uso: node scripts/generar-ejemplos.mjs
import sharp from "sharp";
import { writeFile, mkdir } from "node:fs/promises";

const H = [1600, 1080], V = [1080, 1440], P = [1800, 900], C = [1300, 1300];
// [slug, titulo, desde, hasta, aprox, ciudad, lugar, lat, lng, etiquetas, escena, tamano]
const lista = [
  ["muelle-y-cerros-valparaiso", "Muelle y cerros", 1908, 1908, false, "valparaiso", "Sector del puerto", -33.0381, -71.6275, ["puerto", "barcos", "cerros"], "puerto", H],
  ["veleros-en-la-bahia", "Veleros en la bahía", 1890, 1899, true, "valparaiso", "Bahía de Valparaíso", -33.0305, -71.6205, ["puerto", "barcos", "mar"], "puerto", P],
  ["tranvia-en-el-centro", "Tranvía en el centro", 1926, 1926, false, "santiago", "Centro de Santiago", -33.4405, -70.6506, ["calles", "transporte", "tranvía"], "calle", H],
  ["edificios-y-cordillera", "Edificios frente a la cordillera", 1964, 1964, false, "santiago", "Centro de Santiago", -33.4437, -70.6412, ["calles", "cordillera", "arquitectura"], "ciudad", V],
  ["tarde-en-la-plaza", "Tarde en la plaza", 1935, 1935, true, "santiago", "Plaza de Armas", -33.4378, -70.6504, ["plazas", "iglesias"], "plaza", H],
  ["avenida-de-noche", "La avenida de noche", 1978, 1978, false, "santiago", "La Alameda", -33.4446, -70.6549, ["calles", "noche"], "ciudad", H],
  ["llegada-del-tren", "Llegada del tren", 1912, 1912, false, "temuco", "Estación de Temuco", -38.7302, -72.5758, ["trenes", "transporte"], "tren", H],
  ["humo-sobre-la-via", "Humo sobre la vía", 1948, 1948, true, "temuco", "Salida norte de la ciudad", -38.7165, -72.5742, ["trenes", "campo"], "tren", P],
  ["casas-sobre-el-agua", "Casas sobre el agua", 1955, 1955, false, "castro", "Borde costero", -42.4712, -73.7722, ["palafitos", "mar", "arquitectura"], "palafitos", H],
  ["marea-baja", "Marea baja", 1972, 1972, true, "castro", "Barrio de palafitos", -42.4838, -73.7671, ["palafitos", "mar"], "palafitos", C],
  ["domingo-de-playa", "Domingo de playa", 1931, 1931, false, "vina-del-mar", "Borde costero", -33.0107, -71.5512, ["playa", "mar", "veraneo"], "playa", H],
  ["quitasoles-de-verano", "Quitasoles de verano", 1968, 1968, false, "vina-del-mar", "Playa del norte de la ciudad", -33.0016, -71.5494, ["playa", "mar", "veraneo"], "playa", V],
  ["oficina-salitrera", "Oficina salitrera", 1905, 1910, false, "iquique", "Pampa del Tamarugal", -20.2085, -69.7942, ["minería", "desierto", "trabajo"], "salitrera", P],
  ["chimeneas-en-la-pampa", "Chimeneas en la pampa", 1929, 1929, true, "iquique", "Interior de Iquique", -20.2611, -69.7859, ["minería", "desierto"], "salitrera", H],
  ["faro-del-estrecho", "Faro del estrecho", 1919, 1919, false, "punta-arenas", "Costa del estrecho de Magallanes", -53.1702, -70.9012, ["mar", "faros", "invierno"], "faro", V],
  ["vapor-en-aguas-australes", "Vapor en aguas australes", 1937, 1937, true, "punta-arenas", "Muelle de pasajeros", -53.1655, -70.9018, ["barcos", "mar", "puerto"], "puerto", H],
  ["alamos-y-casa-de-campo", "Álamos y casa de campo", 1942, 1942, true, "concepcion", "Alrededores de Concepción", -36.8405, -73.0102, ["campo", "familia"], "campo", H],
  ["plaza-despues-de-la-lluvia", "Plaza después de la lluvia", 1959, 1959, false, "concepcion", "Plaza de la Independencia", -36.8270, -73.0503, ["plazas", "iglesias"], "plaza", C],
  ["camino-de-tierra", "Camino de tierra", 1983, 1983, false, "temuco", "Camino rural", -38.7501, -72.6502, ["campo", "caminos"], "campo", P],
  ["calle-del-puerto", "Calle del puerto", 1917, 1917, false, "valparaiso", "Barrio Puerto", -33.0372, -71.6300, ["calles", "tranvía", "puerto"], "calle", V],
];
const aportantes = ["Aportante de ejemplo A", "Aportante de ejemplo B", "Aportante de ejemplo C"];

const azar = (s) => () => ((s = (s * 1664525 + 1013904223) % 4294967296) / 4294967296);
const mezcla = (a, b, t) => a.map((x, i) => Math.round(x + (b[i] - x) * t));

function dibujar(escena, w, h, anio, semilla) {
  const r = azar(semilla * 7919), e = (a, b) => a + r() * (b - a);
  const color = anio >= 1960, sepia = anio < 1935;
  const osc = sepia ? [46, 30, 18] : [24, 24, 25], cla = sepia ? [239, 222, 188] : [232, 231, 226];
  const t = (k) => `rgb(${mezcla(osc, cla, k)})`;
  const c = (k, rgb, f = 0.55) => (color ? `rgb(${mezcla(mezcla([50, 34, 36], [246, 226, 190], k), rgb, f)})` : t(k));
  const noche = anio === 1978;
  let s = "";
  const rect = (x, y, a, b, f, x2 = "") => (s += `<rect x="${x}" y="${y}" width="${a}" height="${b}" fill="${f}" ${x2}/>`);
  const pol = (p, f) => (s += `<polygon points="${p.map((q) => q.join()).join(" ")}" fill="${f}"/>`);
  const circ = (x, y, q, f) => (s += `<circle cx="${x}" cy="${y}" r="${q}" fill="${f}"/>`);
  const linea = (x, y, a, b, g, f) => (s += `<line x1="${x}" y1="${y}" x2="${a}" y2="${b}" stroke-width="${g}" stroke="${f}"/>`);
  const cerros = (y, alto, f, pasos = 14, nieve) => {
    const p = [[0, h]];
    const cum = [];
    for (let i = 0; i <= pasos; i++) { const q = [(w * i) / pasos, y - (i % 2 ? e(0.55, 1) : e(0.1, 0.5)) * alto]; p.push(q); if (i % 2) cum.push(q); }
    pol([...p, [w, h]], f);
    if (nieve) for (const [a, b] of cum) { const d = alto * 0.2, l = (w / pasos) * 0.32; pol([[a, b], [a + l, b + d], [a + l * 0.3, b + d * 0.7], [a - l * 0.2, b + d * 1.15], [a - l * 0.5, b + d * 0.7], [a - l, b + d]], nieve); }
  };
  const lomas = (y, alto, f) => { let d = `M0 ${h} L0 ${y}`; const n = 4; for (let i = 0; i < n; i++) d += ` Q${(w * (i + 0.5)) / n} ${y - e(0.3, 1) * alto} ${(w * (i + 1)) / n} ${y - e(0, 0.2) * alto}`; s += `<path d="${d} L${w} ${h}Z" fill="${f}"/>`; };
  const persona = (x, y, a, k = 0.1) => { circ(x, y - a, a * 0.13, t(k + 0.2)); rect(x - a * 0.17, y - a * 1.13, a * 0.34, a * 0.06, t(k)); pol([[x - a * 0.13, y - a * 0.86], [x + a * 0.13, y - a * 0.86], [x + a * 0.2, y - a * 0.3], [x + a * 0.1, y], [x - a * 0.1, y], [x - a * 0.2, y - a * 0.3]], t(k)); };
  const agua = (y, k) => { rect(0, y, w, h - y, c(k, [58, 110, 120])); for (let i = 0; i < 90; i++) { const q = y + Math.pow(r(), 1.5) * (h - y); const l = e(20, 60) * (0.5 + (q - y) / 200); rect(e(-40, w), q, l, 2 + (q - y) / 130, c(k + e(-0.12, 0.22), [120, 165, 165], 0.4), 'opacity=".6" rx="2"'); } };
  const casa = (x, y, a, b, k, rgb) => { rect(x, y - b, a, b, c(k, rgb)); pol([[x - a * 0.08, y - b], [x + a / 2, y - b - a * 0.38], [x + a * 1.08, y - b]], c(k - 0.28, [110, 60, 50])); const n = a > 90 ? 3 : 2; for (let i = 0; i < n; i++) rect(x + (a * (i + 0.5)) / n - a * 0.07, y - b * 0.72, a * 0.14, b * 0.3, c(0.12, [40, 50, 60], 0.2)); };
  const arbol = (x, y, a, k) => { linea(x, y, x, y - a * 0.6, a * 0.05, t(0.12)); for (let i = 0; i < 26; i++) circ(x + e(-0.26, 0.26) * a, y - a * e(0.48, 0.98), a * e(0.06, 0.14), c(k + e(-0.07, 0.09), [70, 95, 55])); };
  const farol = (x, y, a) => { linea(x, y, x, y - a, a * 0.03, t(0.08)); circ(x, y - a, a * 0.07, t(noche ? 1 : 0.85)); };
  const barco = (x, y, a, vela) => {
    pol([[x - a, y - a * 0.22], [x + a * 1.08, y - a * 0.27], [x + a * 0.86, y], [x - a * 0.86, y]], t(0.13));
    if (vela) for (const [m, q] of [[-0.55, 0.95], [0, 1.2], [0.5, 1]]) { linea(x + a * m, y - a * 0.2, x + a * m, y - a * q * 1.05, a * 0.022, t(0.12)); for (let i = 0; i < 3; i++) { const g = a * (0.23 - i * 0.045), z = y - a * (0.34 + i * q * 0.23); s += `<path d="M${x + a * m - g} ${z} Q${x + a * m} ${z - a * 0.06} ${x + a * m + g} ${z} L${x + a * m + g * 0.8} ${z - a * q * 0.2} L${x + a * m - g * 0.8} ${z - a * q * 0.2}Z" fill="${t(0.78 - i * 0.05)}"/>`; } }
    else { rect(x - a * 0.5, y - a * 0.42, a, a * 0.18, t(0.75)); rect(x - a * 0.35, y - a * 0.53, a * 0.6, a * 0.12, t(0.66)); for (let i = 0; i < 9; i++) circ(x - a * 0.42 + i * a * 0.105, y - a * 0.33, a * 0.018, t(0.15)); for (const m of [-0.15, 0.1]) { rect(x + a * m, y - a * 0.84, a * 0.1, a * 0.32, t(0.25)); humo(x + a * m + a * 0.05, y - a * 0.88, a * 0.06, 14); } linea(x - a * 0.7, y - a * 0.2, x - a * 0.7, y - a, a * 0.015, t(0.12)); linea(x + a * 0.75, y - a * 0.2, x + a * 0.75, y - a, a * 0.015, t(0.12)); }
  };
  const humo = (x, y, q, n) => { for (let i = 0; i < n; i++) s += `<circle cx="${x + i * q * 0.95 + e(-q, q) * 0.6}" cy="${y - i * q * 0.55 + e(-q, q) * 0.5}" r="${q * (1 + i * 0.17)}" fill="${t(0.5 + i * 0.018)}" opacity="${0.75 - i * 0.65 / n}" filter="url(#b)"/>`; };
  const fachada = (x, y, a, b, k, pisos, cols) => { rect(x, y - b, a, b, c(k, [165, 130, 100], 0.35)); rect(x - a * 0.02, y - b, a * 1.04, b * 0.03, c(k + 0.12, [180, 150, 120], 0.3)); const ph = b / pisos; for (let i = 0; i < pisos; i++) for (let j = 0; j < cols; j++) { const luz = noche && r() < 0.45; rect(x + (a * (j + 0.27)) / cols, y - b + ph * (i + 0.28), (a * 0.46) / cols, ph * 0.5, luz ? "rgb(250,206,120)" : c(k - 0.3, [50, 65, 80], 0.3)); } };
  // Cielo
  s += `<rect width="${w}" height="${h}" fill="url(#c)"/>`;
  for (let i = 0; i < 9 && !noche; i++) s += `<ellipse cx="${e(0, w)}" cy="${e(0.05, 0.32) * h}" rx="${e(110, 330)}" ry="${e(12, 34)}" fill="${t(0.98)}" opacity=".3" filter="url(#b)"/>`;
  const m = Math.min(w, h);
  if (escena === "puerto") {
    lomas(h * 0.5, h * 0.24, c(0.52, [110, 120, 110]));
    if (w <= 1600) { for (let f = 0; f < 5; f++) for (let x = e(-60, 0); x < w; x += e(70, 120)) casa(x, h * (0.4 + f * 0.045), e(46, 80), e(34, 56), e(0.5, 0.82), [180, 130, 90]); }
    agua(h * 0.6, 0.52); const v = anio < 1930;
    barco(w * 0.62, h * 0.74, m * (v ? 0.3 : 0.4), v); barco(w * 0.22, h * 0.655, m * 0.14, v); barco(w * 0.88, h * 0.64, m * 0.1, v);
    if (w <= 1600) { pol([[0, h], [w * 0.52, h], [w * 0.3, h * 0.84], [0, h * 0.84]], t(0.34)); for (let i = 0; i < 7; i++) linea(0, h * (0.86 + i * 0.022), w * (0.32 + i * 0.03), h * (0.86 + i * 0.022), 3, t(0.24)); for (const [x, y] of [[0.08, 0.93], [0.13, 0.94], [0.24, 0.9]]) persona(w * x, h * y, h * 0.13); }
  } else if (escena === "calle") {
    const y = h * 0.74; cerros(h * 0.52, h * 0.16, t(0.7));
    for (const lado of [0, 1]) for (let i = 4; i >= 0; i--) { const a = w * 0.16 * (1 - i * 0.12), x = i * w * 0.082 - w * 0.03, b = h * (0.62 - i * 0.075); fachada(lado ? w - x - a : x, y + (4 - i) * h * 0.02, a, b, 0.42 + i * 0.075, 4, 3); }
    pol([[0, h], [0, h * 0.8], [w * 0.4, y], [w * 0.6, y], [w, h * 0.8], [w, h]], t(0.56));
    for (const q of [0.36, 0.47, 0.57, 0.68]) linea(w * (0.5 + (q - 0.52) * 0.25), y, w * (0.5 + (q - 0.52) * 2.2), h, 5, t(0.27));
    const tx = w * 0.46, ty = h * 0.87, a = m * 0.29; rect(tx - a / 2, ty - a * 0.95, a, a * 0.85, t(0.25), 'rx="14"'); rect(tx - a * 0.56, ty - a, a * 1.12, a * 0.09, t(0.7), 'rx="8"'); for (let i = 0; i < 3; i++) rect(tx - a * 0.42 + i * a * 0.29, ty - a * 0.82, a * 0.25, a * 0.3, t(0.82)); circ(tx, ty - a * 0.32, a * 0.07, t(0.97)); rect(tx - a * 0.4, ty - a * 0.11, a * 0.8, a * 0.09, t(0.1)); linea(tx, ty - a, tx + a * 0.4, ty - a * 1.75, 4, t(0.15)); linea(0, h * 0.2, w, h * 0.36, 2.5, t(0.2)); linea(w, h * 0.16, 0, h * 0.38, 2.5, t(0.2));
    for (const [x, q, g] of [[0.2, 0.9, 0.15], [0.26, 0.88, 0.13], [0.74, 0.93, 0.18], [0.82, 0.88, 0.14], [0.68, 0.82, 0.09]]) persona(w * x, h * q, h * g);
  } else if (escena === "ciudad") {
    if (!noche) { cerros(h * 0.52, h * 0.3, c(0.66, [120, 140, 165]), 12, t(0.95)); }
    for (let x = -20; x < w; ) { const a = e(110, 210); fachada(x, h * 0.84, a, h * e(0.22, 0.5), noche ? 0.22 : e(0.5, 0.75), 9, 4); x += a + 4; }
    rect(0, h * 0.84, w, h * 0.16, t(noche ? 0.1 : 0.4)); for (let i = 0; i < 9; i++) rect(i * w / 8, h * 0.915, w / 18, 5, t(0.8));
    for (let i = 0; i < 5; i++) { const x = w * (0.04 + i * 0.2) + e(0, 60), y = h * (i % 2 ? 0.96 : 0.9), a = m * 0.13; s += `<path d="M${x} ${y} v${-a * 0.2} q${a * 0.03} ${-a * 0.06} ${a * 0.22} ${-a * 0.07} l${a * 0.16} ${-a * 0.17} h${a * 0.36} l${a * 0.16} ${a * 0.17} q${a * 0.24} 0 ${a * 0.25} ${a * 0.1} v${a * 0.17}Z" fill="${c(0.4, [[170, 60, 45], [60, 95, 120], [205, 185, 140]][i % 3], 0.7)}"/>`; circ(x + a * 0.25, y, a * 0.095, t(0.05)); circ(x + a * 0.88, y, a * 0.095, t(0.05)); if (noche) s += `<circle cx="${x + a * 1.17}" cy="${y - a * 0.12}" r="${a * 0.16}" fill="rgb(255,226,160)" opacity=".75" filter="url(#b)"/>`; }
    for (let i = 0; i < 5; i++) farol(w * (0.1 + i * 0.2), h * 0.86, h * 0.17);
  } else if (escena === "plaza") {
    const y = h * 0.7, k = 0.68, cx = w * 0.5, a = m * 0.52;
    for (let x = -10; x < w; x += 190) fachada(x, y, 186, h * 0.2, 0.58, 2, 4);
    rect(cx - a / 2, y - a * 0.62, a, a * 0.62, c(k, [200, 170, 130])); pol([[cx - a * 0.3, y - a * 0.62], [cx, y - a * 0.84], [cx + a * 0.3, y - a * 0.62]], c(k + 0.08, [210, 180, 140]));
    for (const l of [-1, 1]) { const x = cx + l * a * 0.39; rect(x - a * 0.11, y - a * 0.95, a * 0.22, a * 0.95, c(k - 0.06, [195, 165, 125])); pol([[x - a * 0.13, y - a * 0.95], [x, y - a * 1.26], [x + a * 0.13, y - a * 0.95]], c(0.32, [110, 65, 55])); rect(x - a * 0.045, y - a * 0.86, a * 0.09, a * 0.16, t(0.18), `rx="${a * 0.045}"`); linea(x, y - a * 1.25, x, y - a * 1.34, 4, t(0.1)); }
    circ(cx, y - a * 0.5, a * 0.075, t(0.25)); for (const q of [-0.2, 0, 0.2]) s += `<path d="M${cx + q * a - a * 0.055} ${y} v${-a * 0.2} a${a * 0.055} ${a * 0.06} 0 0 1 ${a * 0.11} 0 v${a * 0.2}Z" fill="${t(0.15)}"/>`;
    rect(0, y, w, h - y, t(0.62)); pol([[w * 0.36, h], [w * 0.45, y], [w * 0.55, y], [w * 0.64, h]], t(0.78));
    for (const [x, q, g] of [[0.08, 0.8, 0.42], [0.93, 0.8, 0.46], [0.24, 0.76, 0.3], [0.78, 0.76, 0.3]]) arbol(w * x, h * q, h * g, 0.28);
    for (const x of [0.32, 0.69]) farol(w * x, h * 0.86, h * 0.26);
    for (const [x, q, g] of [[0.45, 0.86, 0.12], [0.49, 0.87, 0.11], [0.57, 0.8, 0.09], [0.22, 0.93, 0.15], [0.8, 0.92, 0.14]]) persona(w * x, h * q, h * g);
  } else if (escena === "tren") {
    cerros(h * 0.55, h * 0.24, t(0.68), 16, anio > 1940 ? t(0.92) : null); lomas(h * 0.64, h * 0.1, t(0.5)); rect(0, h * 0.64, w, h, t(0.47));
    const y = h * 0.82, a = m * 0.28; for (let x = 0; x < w; x += 46) rect(x, y + 8, 26, 16, t(0.22)); rect(0, y, w, 8, t(0.12));
    let x = w * 0.7; for (let i = 0; i < 6; i++) { const z = x - a * 2.05 - i * a * 1.72; rect(z, y - a * 0.86, a * 1.64, a * 0.66, t(0.33)); rect(z - 5, y - a * 0.91, a * 1.68, a * 0.09, t(0.2)); for (let j = 0; j < 6; j++) rect(z + a * (0.1 + j * 0.25), y - a * 0.72, a * 0.17, a * 0.25, t(0.8)); for (const q of [0.25, 0.45, 1.2, 1.4]) circ(z + a * q, y - a * 0.09, a * 0.09, t(0.07)); }
    rect(x - a * 0.35, y - a * 0.72, a * 1.3, a * 0.44, t(0.11), `rx="${a * 0.12}"`); rect(x - a * 0.38, y - a, a * 0.46, a * 0.75, t(0.14)); rect(x - a * 0.44, y - a * 1.05, a * 0.58, a * 0.08, t(0.08)); rect(x - a * 0.27, y - a * 0.88, a * 0.24, a * 0.22, t(0.75)); rect(x + a * 0.7, y - a * 1.02, a * 0.13, a * 0.32, t(0.08)); circ(x + a * 0.4, y - a * 0.74, a * 0.09, t(0.16)); for (const q of [-0.1, 0.22, 0.54]) { circ(x + a * q, y - a * 0.16, a * 0.16, t(0.06)); circ(x + a * q, y - a * 0.16, a * 0.1, t(0.3)); } pol([[x + a * 0.92, y - a * 0.28], [x + a * 1.2, y], [x + a * 0.85, y]], t(0.1));
    s += `<g transform="translate(${2 * (x + a * 0.76)} 0) scale(-1 1)">`; humo(x + a * 0.76, y - a * 1.12, a * 0.13, 22); s += "</g>";
    if (w <= 1600) { rect(0, h * 0.9, w, h * 0.1, t(0.64)); for (const [q, g] of [[0.1, 0.2], [0.16, 0.19], [0.3, 0.21], [0.88, 0.2]]) persona(w * q, h * 0.96, h * g); } else for (let i = 0; i < 12; i++) { linea(i * w / 11, h, i * w / 11, h * 0.9, 9, t(0.15)); if (!i) linea(0, h * 0.93, w, h * 0.93, 3, t(0.15)); }
  } else if (escena === "palafitos") {
    lomas(h * 0.42, h * 0.2, c(0.42, [70, 100, 75])); agua(h * 0.66, 0.5); const n = w > 1400 ? 7 : 5, a = w / n;
    for (let i = 0; i < n; i++) { const x = i * a + e(4, 14), b = h * e(0.17, 0.25), y = h * 0.57, an = a * 0.86; for (let j = 0; j < 5; j++) linea(x + (an * (j + 0.3)) / 5, y, x + (an * (j + 0.3)) / 5 + e(-5, 5), h * e(0.7, 0.74), 9, t(0.13)); casa(x, y, an, b, e(0.42, 0.75), [[185, 75, 55], [215, 165, 70], [75, 125, 125], [200, 190, 165]][i % 4]); rect(x - 4, y, an + 8, 12, t(0.2)); for (let q = 1; q < 9; q++) rect(x, y - (b * q) / 9, an, 2, t(0.2), 'opacity=".35"'); s += `<rect x="${x}" y="${h * 0.74}" width="${an}" height="${b * 0.7}" fill="${t(0.25)}" opacity=".22" filter="url(#b)"/>`; }
    for (const [x, y, g] of [[0.3, 0.84, 0.1], [0.68, 0.92, 0.14]]) { const g2 = m * g; s += `<path d="M${w * x - g2} ${h * y - g2 * 0.22} Q${w * x} ${h * y + g2 * 0.24} ${w * x + g2} ${h * y - g2 * 0.26} L${w * x + g2 * 0.72} ${h * y + g2 * 0.1} L${w * x - g2 * 0.72} ${h * y + g2 * 0.1}Z" fill="${c(0.22, [150, 60, 45])}"/>`; }
  } else if (escena === "playa") {
    lomas(h * 0.44, h * 0.13, c(0.6, [130, 145, 135])); agua(h * 0.44, 0.6); s += `<path d="M0 ${h * 0.66} Q${w * 0.3} ${h * 0.58} ${w * 0.6} ${h * 0.63} T${w} ${h * 0.58} V${h} H0Z" fill="${t(0.97)}"/><path d="M0 ${h * 0.68} Q${w * 0.3} ${h * 0.6} ${w * 0.6} ${h * 0.65} T${w} ${h * 0.6} V${h} H0Z" fill="${c(0.8, [225, 195, 145])}"/>`;
    const tonos = [[190, 60, 45], [225, 170, 60], [50, 110, 115], [235, 225, 200]];
    for (let i = 0; i < 13; i++) { const y = h * (0.7 + i * 0.021), g = m * (0.05 + i * 0.0085), x = e(0.03, 0.97) * w, k = i % 3 ? 0.75 : 0.25; s += `<ellipse cx="${x + g * 0.5}" cy="${y + 3}" rx="${g}" ry="${g * 0.14}" fill="${t(0.45)}" opacity=".5"/>`; linea(x, y, x, y - g * 1.4, g * 0.05, t(0.2)); s += `<path d="M${x - g} ${y - g * 1.1} Q${x} ${y - g * 2.25} ${x + g} ${y - g * 1.1}Z" fill="${c(k, tonos[i % 4], 0.8)}"/><path d="M${x - g * 0.35} ${y - g * 1.1} Q${x} ${y - g * 2.25} ${x + g * 0.35} ${y - g * 1.1}Z" fill="${c(1 - k, [240, 225, 195], 0.7)}"/>`; persona(x + g * 1.3, y + g * 0.1, g * 1.25, i % 2 ? 0.15 : 0.45); }
  } else if (escena === "salitrera") {
    lomas(h * 0.56, h * 0.13, t(0.72)); lomas(h * 0.62, h * 0.08, t(0.64)); rect(0, h * 0.62, w, h, t(0.7));
    for (let i = 0; i < 10; i++) casa(w * (0.02 + i * 0.047), h * 0.7, w * 0.036, h * 0.05, 0.55, [0, 0, 0]);
    const y = h * 0.78; for (let i = 0; i < 4; i++) { const x = w * (0.55 + i * 0.085), b = h * e(0.42, 0.55); pol([[x - 15, y], [x - 9, y - b], [x + 9, y - b], [x + 15, y]], t(0.2)); humo(x, y - b - 8, m * 0.026, 12); }
    for (let i = 0; i < 5; i++) { const x = w * (0.48 + i * 0.093), a = w * 0.088, b = h * (0.17 + (i % 2) * 0.05); rect(x, y - b, a, b, t(0.36)); pol([[x - 6, y - b], [x + a * 0.5, y - b - h * 0.06], [x + a + 6, y - b]], t(0.22)); for (let j = 0; j < 4; j++) rect(x + (a * (j + 0.3)) / 4, y - b * 0.7, a * 0.1, b * 0.3, t(0.75)); }
    pol([[w * 0.2, h * 0.84], [w * 0.33, h * 0.68], [w * 0.47, h * 0.84]], t(0.5)); pol([[w * 0.33, h * 0.68], [w * 0.47, h * 0.84], [w * 0.37, h * 0.84]], t(0.38));
    linea(0, h * 0.95, w, h * 0.86, 6, t(0.28)); linea(0, h * 0.98, w, h * 0.88, 6, t(0.28)); for (let i = 0; i < 6; i++) persona(w * (0.07 + i * 0.065), h * (0.92 + (i % 2) * 0.02), h * 0.12);
  } else if (escena === "faro") {
    cerros(h * 0.5, h * 0.1, t(0.72), 12, t(0.95)); agua(h * 0.5, 0.52); s += `<path d="M${w} ${h * 0.62} Q${w * 0.6} ${h * 0.6} ${w * 0.42} ${h * 0.74} T0 ${h * 0.92} V${h} H${w}Z" fill="${t(0.3)}"/><path d="M${w} ${h * 0.7} Q${w * 0.62} ${h * 0.68} ${w * 0.5} ${h * 0.82} T${w * 0.15} ${h} H${w}Z" fill="${t(0.42)}"/>`;
    const x = w * 0.67, y = h * 0.71; pol([[x - 78, y], [x - 48, y - h * 0.42], [x + 48, y - h * 0.42], [x + 78, y]], t(0.88)); for (let i = 0; i < 3; i++) { const q = 0.05 + i * 0.135, g = 74 - q * 71; pol([[x - g, y - h * q], [x + g, y - h * q], [x + g - 4, y - h * (q + 0.06)], [x - g + 4, y - h * (q + 0.06)]], t(0.28)); } rect(x - 64, y - h * 0.435, 128, h * 0.016, t(0.15)); rect(x - 32, y - h * 0.485, 64, h * 0.05, t(0.8)); for (const q of [-30, -10, 10, 30]) linea(x + q, y - h * 0.485, x + q, y - h * 0.435, 4, t(0.12)); pol([[x - 42, y - h * 0.485], [x, y - h * 0.525], [x + 42, y - h * 0.485]], t(0.13)); casa(x + 85, y + 12, 210, h * 0.075, 0.75, [0, 0, 0]); persona(w * 0.48, h * 0.86, h * 0.09); barco(w * 0.2, h * 0.58, m * 0.09, true);
  } else {
    cerros(h * 0.5, h * 0.25, c(0.7, [125, 145, 165]), 14, t(0.95)); lomas(h * 0.58, h * 0.09, c(0.5, [100, 125, 80])); rect(0, h * 0.6, w, h, c(0.6, [170, 150, 85])); for (let i = 0; i < 26; i++) linea(w * 0.5 + (i - 13) * 26, h * 0.6, w * 0.5 + (i - 13) * 190, h, 4, c(0.5, [140, 120, 65]));
    pol([[w * 0.2, h], [w * 0.47, h * 0.6], [w * 0.5, h * 0.6], [w * 0.52, h]], t(0.78)); casa(w * 0.64, h * 0.74, m * 0.42, m * 0.16, 0.8, [215, 195, 160]);
    for (let i = 0; i < 9; i++) { const x = w * (0.02 + i * 0.047), a = h * (0.48 - i * 0.035); s += `<ellipse cx="${x}" cy="${h * 0.74 - i * h * 0.014 - a * 0.52}" rx="${a * 0.085}" ry="${a * 0.5}" fill="${c(0.22 + i * 0.03, [75, 100, 50])}"/>`; linea(x, h * 0.74 - i * h * 0.014, x, h * 0.74 - i * h * 0.014 - a * 0.4, 7, t(0.14)); }
    for (let i = 0; i < 14; i++) linea(w * 0.56 + i * w * 0.034, h * 0.88, w * 0.56 + i * w * 0.034, h * 0.8, 7, t(0.18)); linea(w * 0.56, h * 0.82, w, h * 0.82, 4, t(0.18)); linea(w * 0.56, h * 0.85, w, h * 0.85, 4, t(0.18)); for (const [x, g] of [[0.6, 0.14], [0.65, 0.09], [0.4, 0.15]]) persona(w * x, h * 0.79, h * g);
  }
  const cielo = noche ? ["rgb(22,24,40)", "rgb(94,66,72)"] : [c(0.72, [120, 165, 185]), c(0.96, [240, 220, 190], 0.4)];
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}"><defs><linearGradient id="c" x2="0" y2="1"><stop stop-color="${cielo[0]}"/><stop offset=".6" stop-color="${cielo[1]}"/></linearGradient><radialGradient id="v" r=".78"><stop offset=".55" stop-opacity="0"/><stop offset="1" stop-color="rgb(${osc})" stop-opacity=".55"/></radialGradient><filter id="b" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="9"/></filter></defs>${s}<rect width="${w}" height="${h}" fill="url(#v)"/></svg>`;
}

await mkdir("public/ejemplos", { recursive: true });
const salida = await Promise.all(lista.map(async ([slug, titulo, desde, hasta, aprox, ciudad, lugar, lat, lng, etiquetas, escena, [w, h]], i) => {
  const grano = await sharp({ create: { width: w, height: h, channels: 3, background: "#808080", noise: { type: "gaussian", mean: 128, sigma: 17 } } }).greyscale().png().toBuffer();
  await sharp(Buffer.from(dibujar(escena, w, h, desde, i + 3))).blur(1.1).composite([{ input: grano, blend: "soft-light" }]).jpeg({ quality: 84 }).toFile(`public/ejemplos/${slug}.jpg`);
  return { id: `ANT-${String(i + 1).padStart(5, "0")}`, slug, titulo, anioDesde: desde, anioHasta: hasta, aproximado: aprox, ciudad, lugar, lat, lng, etiquetas,
    descripcion: "Esta es una ilustración creada para probar el sitio. No es una fotografía real y sus datos no corresponden a un hecho histórico. Aquí irá el relato de quien aporte la foto: quiénes aparecen, qué ocurría y cómo llegó la imagen a sus manos.",
    autor: "Autor de ejemplo", aportante: aportantes[i % 3], licencia: "Contenido de ejemplo", imagen: `/ejemplos/${slug}.jpg`, ancho: w, alto: h,
    publicada: new Date(Date.UTC(2026, 10, 1 + ((i * 7) % 20))).toISOString() };
}));
await writeFile("src/lib/ejemplos.json", JSON.stringify(salida, null, 2) + "\n");
console.log(salida.length, "imagenes creadas");
