// Unico punto de lectura de las fotos publicas. Con Supabase conectado lee la base
// de datos; sin claves, usa las imagenes de ejemplo.
import ejemplos from "./ejemplos.json";
import { nombreLicencia } from "./opciones";
import { CARPETA, conectado, SUPABASE_URL } from "./supabase/config";
import { cliente } from "./supabase/cliente";
import { textoAnio, type Filtros, type Foto, type FotoMapa } from "./tipos";

export const FOTOS_POR_PAGINA = 12;

const CIUDADES_EJEMPLO: Record<string, string> = {
  iquique: "Iquique",
  valparaiso: "Valparaíso",
  "vina-del-mar": "Viña del Mar",
  santiago: "Santiago",
  concepcion: "Concepción",
  temuco: "Temuco",
  castro: "Castro",
  "punta-arenas": "Punta Arenas",
};

/** Quita mayusculas y acentos para que "vina" encuentre "Viña". */
const normalizar = (texto: string) => texto.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
const porFecha = (a: Foto, b: Foto) => b.publicada.localeCompare(a.publicada) || a.codigo.localeCompare(b.codigo);

const muestra: Foto[] = ejemplos
  .map(({ id, ...foto }) => ({
    ...foto,
    imagen: CARPETA + foto.imagen,
    id,
    codigo: id,
    ciudadNombre: CIUDADES_EJEMPLO[foto.ciudad],
    decada: Math.floor(foto.anioDesde / 10) * 10,
    aportanteUsuario: null,
    meGusta: 0,
  }))
  .sort(porFecha);

// ------------------------------------------------------------------ Supabase

export const CAMPOS = "*, ciudades(nombre), perfiles!fotos_aportante_id_fkey(nombre, usuario)";

export function urlPublica(ruta: string, licencia: string) {
  return licencia === "ejemplo" ? CARPETA + ruta : `${SUPABASE_URL}/storage/v1/object/public/fotos/${ruta}`;
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function aFoto(fila: any): Foto {
  const esEjemplo = fila.licencia === "ejemplo";
  return {
    id: fila.id,
    codigo: fila.codigo,
    slug: fila.slug,
    titulo: fila.titulo,
    descripcion: fila.descripcion,
    anioDesde: fila.anio_desde,
    anioHasta: fila.anio_hasta,
    aproximado: fila.aproximado,
    decada: fila.decada,
    ciudad: fila.ciudad,
    ciudadNombre: fila.ciudades?.nombre ?? fila.ciudad,
    lugar: fila.lugar,
    lat: fila.lat,
    lng: fila.lng,
    etiquetas: fila.etiquetas,
    autor: fila.autor,
    aportante: fila.perfiles?.nombre ?? (esEjemplo ? "Aportante de ejemplo" : "Cuenta eliminada"),
    aportanteUsuario: fila.perfiles?.usuario ?? null,
    licencia: nombreLicencia(fila.licencia),
    imagen: fila.estado === "aprobada" ? urlPublica(fila.ruta, fila.licencia) : "",
    ancho: fila.ancho,
    alto: fila.alto,
    meGusta: fila.me_gusta,
    publicada: fila.publicada_en ?? "",
  };
}

/** Convierte los errores de la base en uno solo, con detalle en la consola. */
export function revisar<T>(respuesta: { data: T; error: { message: string } | null }, accion: string): T {
  if (respuesta.error) {
    console.error(`[Supabase] ${accion}: ${respuesta.error.message}`);
    throw new Error(`No se pudo ${accion}. Si recién conectaste Supabase, revisa que hayas ejecutado 1-estructura.sql.`);
  }
  return respuesta.data;
}

type Cliente = ReturnType<typeof cliente>;
// No es async a proposito: esperar una consulta de Supabase la ejecuta de inmediato.
const publicadas = (supabase: Cliente) => supabase.from("fotos").select(CAMPOS).eq("estado", "aprobada");

// ----------------------------------------------------------------- Consultas

const palabrasDe = (q = "") => normalizar(q).split(/[^a-z0-9-]+/).filter(Boolean).slice(0, 8);
// Una busqueda hecha solo de signos no debe mostrar todo el archivo.
const busquedaVacia = (filtros: Filtros) => Boolean(filtros.q?.trim()) && !palabrasDe(filtros.q).length;

function filtrarMuestra(filtros: Filtros) {
  const palabras = palabrasDe(filtros.q);
  return muestra.filter((foto) => {
    if (filtros.aportante) return false;
    if (filtros.ciudad && foto.ciudad !== filtros.ciudad) return false;
    if (filtros.decada !== undefined && foto.decada !== filtros.decada) return false;
    if (filtros.etiqueta && !foto.etiquetas.includes(filtros.etiqueta)) return false;
    const texto = normalizar(
      [foto.titulo, foto.ciudadNombre, foto.lugar, foto.autor, foto.codigo, foto.anioDesde, foto.anioHasta, ...foto.etiquetas].join(" "),
    );
    return palabras.every((palabra) => texto.includes(palabra));
  });
}

/** Consulta de fotos publicadas con los filtros del sitio. La usan Explorar y Mapa. */
function filtrarBase(supabase: Cliente, filtros: Filtros, campos: string, conteo?: { head: boolean }) {
  let consulta = supabase
    .from("fotos")
    .select(campos as "*", conteo && { count: "exact", head: conteo.head })
    .eq("estado", "aprobada");
  if (filtros.aportante) consulta = consulta.eq("aportante_id", filtros.aportante);
  if (filtros.ciudad) consulta = consulta.eq("ciudad", filtros.ciudad);
  if (filtros.decada !== undefined) consulta = consulta.eq("decada", filtros.decada);
  if (filtros.etiqueta) consulta = consulta.contains("etiquetas", [filtros.etiqueta.replace(/[^\p{L}0-9 -]/gu, "")]);
  for (const palabra of palabrasDe(filtros.q)) consulta = consulta.ilike("busqueda", `%${palabra}%`);
  return consulta;
}

export async function buscarFotos(filtros: Filtros = {}) {
  const pedida = Math.max(1, filtros.pagina ?? 1);
  if (busquedaVacia(filtros)) return { fotos: [], total: 0, pagina: 1, paginas: 1 };

  if (!conectado) {
    const encontradas = filtrarMuestra(filtros);
    if (filtros.orden === "antiguas") encontradas.sort((a, b) => a.anioDesde - b.anioDesde);
    if (filtros.orden === "modernas") encontradas.sort((a, b) => b.anioDesde - a.anioDesde);
    const paginas = Math.max(1, Math.ceil(encontradas.length / FOTOS_POR_PAGINA));
    const pagina = Math.min(pedida, paginas);
    const inicio = (pagina - 1) * FOTOS_POR_PAGINA;
    return { fotos: encontradas.slice(inicio, inicio + FOTOS_POR_PAGINA), total: encontradas.length, pagina, paginas };
  }

  const supabase = cliente();
  const conteo = await filtrarBase(supabase, filtros, "id", { head: true });
  revisar(conteo, "contar las fotos");
  const total = conteo.count ?? 0;
  const paginas = Math.max(1, Math.ceil(total / FOTOS_POR_PAGINA));
  const pagina = Math.min(pedida, paginas);
  let consulta = filtrarBase(supabase, filtros, CAMPOS);
  if (filtros.orden === "antiguas") consulta = consulta.order("anio_desde", { ascending: true });
  if (filtros.orden === "modernas") consulta = consulta.order("anio_desde", { ascending: false });
  const inicio = (pagina - 1) * FOTOS_POR_PAGINA;
  const filas = revisar(
    await consulta.order("publicada_en", { ascending: false }).order("id").range(inicio, inicio + FOTOS_POR_PAGINA - 1),
    "leer las fotos",
  );
  return { fotos: (filas ?? []).map(aFoto), total, pagina, paginas };
}

const TANDA = 1000; // Supabase entrega como maximo 1000 filas por consulta.
export const MAXIMO_MAPA = 2 * TANDA;

export function aFotoMapa(foto: Foto): FotoMapa {
  return {
    slug: foto.slug,
    titulo: foto.titulo,
    detalle: `${foto.ciudadNombre}, ${textoAnio(foto).toLowerCase()}`,
    imagen: foto.imagen,
    lat: foto.lat!,
    lng: foto.lng!,
  };
}

/** Fotos con lugar marcado, las mas recientes primero, y cuantas quedan fuera del mapa. */
export async function fotosMapa(filtros: Filtros): Promise<{ fotos: FotoMapa[]; ubicadas: number; sinLugar: number }> {
  if (busquedaVacia(filtros)) return { fotos: [], ubicadas: 0, sinLugar: 0 };
  if (!conectado) {
    const encontradas = filtrarMuestra(filtros);
    const fotos = encontradas.filter((foto) => foto.lat !== null && foto.lng !== null).map(aFotoMapa);
    return { fotos, ubicadas: fotos.length, sinLugar: encontradas.length - fotos.length };
  }
  const supabase = cliente();
  const campos = "slug, titulo, anio_desde, anio_hasta, aproximado, ciudad, lat, lng, ruta, licencia, estado, ciudades(nombre)";
  const tanda = (inicio: number) =>
    filtrarBase(supabase, filtros, campos, { head: false })
      .not("lat", "is", null)
      .order("publicada_en", { ascending: false })
      .order("id")
      .range(inicio, inicio + TANDA - 1);
  const [todas, primera] = await Promise.all([filtrarBase(supabase, filtros, "id", { head: true }), tanda(0)]);
  revisar(todas, "contar las fotos");
  const filas = [...(revisar(primera, "leer las fotos del mapa") ?? [])];
  const ubicadas = primera.count ?? filas.length;
  if (ubicadas > TANDA) filas.push(...(revisar(await tanda(TANDA), "leer las fotos del mapa") ?? []));
  return { fotos: filas.map((fila) => aFotoMapa(aFoto(fila))), ubicadas, sinLugar: Math.max(0, (todas.count ?? 0) - ubicadas) };
}

export async function obtenerFoto(slug: string): Promise<Foto | null> {
  if (!conectado) return muestra.find((foto) => foto.slug === slug) ?? null;
  const fila = revisar(await publicadas(cliente()).eq("slug", slug).maybeSingle(), "leer la foto");
  return fila ? aFoto(fila) : null;
}

/** Direcciones de todas las fotos publicadas, para dejar lista la pagina de cada una. */
export async function todosLosSlugs(): Promise<string[]> {
  if (!conectado) return muestra.map((foto) => foto.slug);
  const slugs: string[] = [];
  for (;;) {
    const filas: { slug: string }[] = revisar(
      await cliente().from("fotos").select("slug").eq("estado", "aprobada").order("id").range(slugs.length, slugs.length + TANDA - 1),
      "leer las direcciones de las fotos",
    ) ?? [];
    slugs.push(...filas.map((fila) => fila.slug));
    if (filas.length < TANDA) return slugs;
  }
}

/** La foto con mas "me gusta"; si hay empate, la mas reciente. */
export async function fotoDestacada(): Promise<Foto | null> {
  if (!conectado) return obtenerFoto("muelle-y-cerros-valparaiso");
  const filas = revisar(
    await publicadas(cliente()).order("me_gusta", { ascending: false }).order("publicada_en", { ascending: false }).limit(1),
    "leer la foto destacada",
  );
  return filas?.[0] ? aFoto(filas[0]) : null;
}

type Vecina = { slug: string } | null;

/** Foto anterior y siguiente en orden de publicacion. */
export async function fotosVecinas(foto: Foto): Promise<{ anterior: Vecina; siguiente: Vecina }> {
  if (!conectado) {
    const i = muestra.findIndex((otra) => otra.id === foto.id);
    return { anterior: muestra[i - 1] ?? null, siguiente: muestra[i + 1] ?? null };
  }
  const supabase = cliente();
  const base = () => supabase.from("fotos").select("slug").eq("estado", "aprobada").limit(1);
  const [antes, despues] = await Promise.all([
    base().gt("publicada_en", foto.publicada).order("publicada_en", { ascending: true }),
    base().lt("publicada_en", foto.publicada).order("publicada_en", { ascending: false }),
  ]);
  return { anterior: antes.data?.[0] ?? null, siguiente: despues.data?.[0] ?? null };
}

/** Prioriza misma ciudad, luego etiquetas en comun, luego misma decada. */
export async function fotosRelacionadas(foto: Foto, cantidad = 4): Promise<Foto[]> {
  let candidatas = muestra;
  if (conectado) {
    const supabase = cliente();
    const [ciudad, etiquetas] = await Promise.all([
      publicadas(supabase).eq("ciudad", foto.ciudad).order("publicada_en", { ascending: false }).limit(30),
      publicadas(supabase).overlaps("etiquetas", foto.etiquetas).order("publicada_en", { ascending: false }).limit(30),
    ]);
    const unicas = new Map([...(ciudad.data ?? []), ...(etiquetas.data ?? [])].map((fila) => [fila.id, aFoto(fila)]));
    candidatas = [...unicas.values()];
  }
  const puntaje = (otra: Foto) =>
    (otra.ciudad === foto.ciudad ? 3 : 0) +
    otra.etiquetas.filter((etiqueta) => foto.etiquetas.includes(etiqueta)).length * 2 +
    (otra.decada === foto.decada ? 1 : 0);
  return candidatas
    .filter((otra) => otra.id !== foto.id && puntaje(otra) > 0)
    .sort((a, b) => puntaje(b) - puntaje(a) || porFecha(a, b))
    .slice(0, cantidad);
}

type Resumen = {
  ciudades: { slug: string; nombre: string; cantidad: number }[];
  decadas: { decada: number; cantidad: number; imagen: string }[];
  etiquetas: string[];
};

/** Totales para los accesos del inicio y los filtros. */
export async function resumenArchivo(): Promise<Resumen> {
  if (conectado) {
    const r = revisar(await cliente().rpc("resumen_archivo"), "leer el resumen");
    return {
      ciudades: r.ciudades,
      decadas: r.decadas.map((d: { decada: number; cantidad: number; ruta: string; licencia: string }) => ({
        decada: d.decada,
        cantidad: d.cantidad,
        imagen: urlPublica(d.ruta, d.licencia),
      })),
      etiquetas: r.etiquetas,
    };
  }
  const contar = <T,>(valores: T[]) => {
    const cuenta = new Map<T, number>();
    for (const valor of valores) cuenta.set(valor, (cuenta.get(valor) ?? 0) + 1);
    return cuenta;
  };
  return {
    ciudades: [...contar(muestra.map((foto) => foto.ciudad))]
      .map(([slug, cantidad]) => ({ slug, cantidad, nombre: CIUDADES_EJEMPLO[slug] }))
      .sort((a, b) => a.nombre.localeCompare(b.nombre, "es")),
    decadas: [...contar(muestra.map((foto) => foto.decada))]
      .map(([decada, cantidad]) => ({ decada, cantidad, imagen: muestra.find((foto) => foto.decada === decada)!.imagen }))
      .sort((a, b) => a.decada - b.decada),
    etiquetas: [...contar(muestra.flatMap((foto) => foto.etiquetas))]
      .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0], "es"))
      .map(([nombre]) => nombre),
  };
}
