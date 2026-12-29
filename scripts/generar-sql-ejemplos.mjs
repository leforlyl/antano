// Convierte src/lib/ejemplos.json en supabase/2-ejemplos.sql
import { readFile, writeFile } from "node:fs/promises";
const fotos = JSON.parse(await readFile("src/lib/ejemplos.json", "utf8"));
const t = (v) => `'${String(v).replaceAll("'", "''")}'`;
const filas = fotos.map((f) => `  (${[t(f.slug), t(f.titulo), t(f.descripcion), f.anioDesde, f.anioHasta, f.aproximado, t(f.ciudad), t(f.lugar), f.lat, f.lng,
  `array[${f.etiquetas.map(t)}]`, t(f.autor), "'ejemplo'", "'aprobada'", t(f.imagen), f.ancho, f.alto, t(f.publicada)].join(", ")})`);
await writeFile("supabase/2-ejemplos.sql", `-- Antaño: 20 ilustraciones de ejemplo (opcional). Ejecutar despues de 1-estructura.sql.
-- Para quitarlas cuando tengas fotos reales:  delete from public.fotos where licencia = 'ejemplo';
insert into public.fotos (slug, titulo, descripcion, anio_desde, anio_hasta, aproximado, ciudad, lugar, lat, lng,
  etiquetas, autor, licencia, estado, ruta, ancho, alto, publicada_en) values
${filas.join(",\n")}
on conflict (slug) do nothing;
`);
