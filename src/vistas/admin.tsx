"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { resolver } from "@/app/acciones/equipo";
import { Miniatura } from "@/componentes/miniatura";
import { SoloEquipo } from "@/componentes/sesion";
import { useCarga } from "@/lib/carga";
import { revisar } from "@/lib/fotos";
import { MOTIVOS_REPORTE, TIPOS_SOLICITUD } from "@/lib/opciones";
import { direcciones } from "@/lib/privadas";
import { cliente } from "@/lib/supabase/cliente";
import { textoAnio } from "@/lib/tipos";

const SECCIONES = [
  { clave: "pendiente", texto: "Por revisar" },
  { clave: "reportes", texto: "Reportes" },
  { clave: "solicitudes", texto: "Solicitudes" },
  { clave: "aprobada", texto: "Publicadas" },
  { clave: "rechazada", texto: "Rechazadas" },
  { clave: "retirada", texto: "Retiradas" },
];
const AVISOS: Record<string, string> = {
  publicada: "La foto quedó publicada.",
  rechazada: "La foto quedó rechazada. Su aportante verá el motivo.",
  retirada: "La foto ya no está publicada.",
};
const enlace = "font-semibold text-trazo underline underline-offset-4";
const fecha = new Intl.DateTimeFormat("es-CL", { dateStyle: "medium", timeStyle: "short", timeZone: "America/Santiago" });

async function contar() {
  const supabase = cliente();
  const cabecera = { count: "exact" as const, head: true };
  const [fotos, reportes, solicitudes] = await Promise.all([
    supabase.from("fotos").select("id", cabecera).eq("estado", "pendiente"),
    supabase.from("reportes").select("id", cabecera).eq("estado", "nuevo"),
    supabase.from("solicitudes_retiro").select("id", cabecera).eq("estado", "nueva"),
  ]);
  return { pendiente: fotos.count ?? 0, reportes: reportes.count ?? 0, solicitudes: solicitudes.count ?? 0 } as Record<string, number>;
}

function Resolver({ tabla, id }: { tabla: string; id: number }) {
  return (
    <form action={resolver}>
      <input type="hidden" name="tabla" value={tabla} />
      <input type="hidden" name="id" value={id} />
      <button className="rounded-full border border-trazo px-4 py-2 font-semibold text-trazo hover:bg-trazo hover:text-hoja">Marcar como resuelto</button>
    </form>
  );
}

const Leyendo = () => <p role="status" className="py-8 text-gris">Cargando…</p>;
const Vacio = () => <p className="py-8 text-gris">No hay nada en esta sección.</p>;

async function leerFotos(estado: string) {
  const supabase = cliente();
  const filas = revisar(
    await supabase
      .from("fotos")
      .select("id, titulo, codigo, anio_desde, anio_hasta, aproximado, ruta, estado, licencia, creada_en, ciudades(nombre), perfiles!fotos_aportante_id_fkey(nombre)")
      .eq("estado", estado)
      // Las pendientes, por orden de llegada; el resto, lo ultimo primero.
      .order("creada_en", { ascending: estado === "pendiente" })
      .limit(100)
      .overrideTypes<{ id: string; titulo: string; codigo: string; anio_desde: number; anio_hasta: number; aproximado: boolean; ruta: string; estado: string; licencia: string; creada_en: string; ciudades: { nombre: string }; perfiles: { nombre: string } | null }[], { merge: false }>(),
    "leer las fotos",
  ) ?? [];
  return { filas, imagenes: await direcciones(filas) };
}

function Fotos({ estado }: { estado: string }) {
  const { datos, cargando } = useCarga(`fotos:${estado}`, () => leerFotos(estado));
  if (!datos || cargando) return <Leyendo />;
  const { filas, imagenes } = datos;
  if (!filas.length) return <Vacio />;
  return (
    <ul>
      {filas.map((foto) => (
        <li key={foto.id} className="border-b border-linea">
          <Link href={`/admin/foto?id=${foto.id}`} className="group flex gap-4 py-4">
            <Miniatura src={imagenes.get(foto.ruta)} />
            <span className="min-w-0">
              <span className="block break-words font-semibold group-hover:underline">{foto.titulo}</span>
              <span className="block text-sm text-gris">
                {foto.ciudades.nombre}, {textoAnio({ anioDesde: foto.anio_desde, anioHasta: foto.anio_hasta, aproximado: foto.aproximado }).toLowerCase()}
              </span>
              <span className="block text-sm text-gris">{foto.perfiles?.nombre ?? "Sin aportante"}, {fecha.format(new Date(foto.creada_en))}</span>
            </span>
          </Link>
        </li>
      ))}
    </ul>
  );
}

async function leerReportes() {
  const supabase = cliente();
  return revisar(
    await supabase
      .from("reportes")
      .select("id, motivo, detalle, creado_en, fotos(id, titulo, slug), comentarios(texto), perfiles!reportes_usuario_id_fkey(nombre)")
      .eq("estado", "nuevo")
      .order("creado_en")
      .limit(100)
      .overrideTypes<{ id: number; motivo: string; detalle: string; creado_en: string; fotos: { id: string; titulo: string; slug: string }; comentarios: { texto: string } | null; perfiles: { nombre: string } }[], { merge: false }>(),
    "leer los reportes",
  ) ?? [];
}

function Reportes() {
  const { datos: filas } = useCarga("reportes", leerReportes);
  if (!filas) return <Leyendo />;
  if (!filas.length) return <Vacio />;
  return (
    <ul>
      {filas.map((reporte) => (
        <li key={reporte.id} className="grid gap-2 border-b border-linea py-5">
          <p className="font-semibold">{MOTIVOS_REPORTE[reporte.motivo]}</p>
          {reporte.detalle && <p className="whitespace-pre-line break-words">{reporte.detalle}</p>}
          {reporte.comentarios && <p className="break-words border-l-4 border-linea pl-3">Comentario reportado: {reporte.comentarios.texto}</p>}
          <p className="text-sm text-gris">{reporte.perfiles.nombre}, {fecha.format(new Date(reporte.creado_en))}</p>
          <div className="flex flex-wrap items-center gap-5">
            <Link href={reporte.comentarios ? `/foto/${reporte.fotos.slug}#comentarios` : `/admin/foto?id=${reporte.fotos.id}`} className={enlace}>
              {reporte.comentarios ? "Ver comentario" : `Revisar “${reporte.fotos.titulo}”`}
            </Link>
            <Resolver tabla="reportes" id={reporte.id} />
          </div>
        </li>
      ))}
    </ul>
  );
}

async function leerSolicitudes() {
  const supabase = cliente();
  return revisar(
    await supabase.from("solicitudes_retiro").select("*").eq("estado", "nueva").order("creada_en").limit(100),
    "leer las solicitudes",
  ) ?? [];
}

function Solicitudes() {
  const { datos: filas } = useCarga("solicitudes", leerSolicitudes);
  if (!filas) return <Leyendo />;
  if (!filas.length) return <Vacio />;
  return (
    <ul>
      {filas.map((s) => (
        <li key={s.id} className="grid gap-2 border-b border-linea py-5">
          <p className="font-semibold">{TIPOS_SOLICITUD[s.tipo]}</p>
          {s.foto && <p className="break-all">Foto: {s.foto}</p>}
          <p className="whitespace-pre-line break-words">{s.mensaje}</p>
          <p className="break-all text-sm text-gris">{s.nombre}, {s.correo}, {fecha.format(new Date(s.creada_en))}</p>
          <Resolver tabla="solicitudes" id={s.id} />
        </li>
      ))}
    </ul>
  );
}

export function VistaAdmin() {
  return <SoloEquipo volver="/admin"><Contenido /></SoloEquipo>;
}

function Contenido() {
  const consulta = useSearchParams();
  const ver = consulta.get("ver");
  const aviso = consulta.get("aviso");
  const actual = SECCIONES.find((s) => s.clave === ver)?.clave ?? "pendiente";
  const { datos: totales = {} } = useCarga("totales", contar);
  return (
    <>
      <h1 className="text-3xl sm:text-4xl">Administración</h1>
      {aviso && AVISOS[aviso] && <p role="status" className="mt-5 border-l-4 border-trazo bg-hoja px-4 py-3">{AVISOS[aviso]}</p>}
      <nav aria-label="Secciones" className="my-6 flex flex-wrap gap-2">
        {SECCIONES.map(({ clave, texto }) => (
          <Link
            key={clave}
            href={`/admin?ver=${clave}`}
            aria-current={actual === clave ? "page" : undefined}
            className={`rounded-full border border-trazo px-4 py-2 font-medium ${actual === clave ? "bg-trazo text-hoja" : "text-trazo hover:bg-hoja"}`}
          >
            {texto}{totales[clave] ? ` (${totales[clave]})` : ""}
          </Link>
        ))}
        <Link href="/admin/albumes" className="rounded-full border border-trazo px-4 py-2 font-medium text-trazo hover:bg-hoja">Álbumes</Link>
      </nav>
      {actual === "reportes" ? <Reportes /> : actual === "solicitudes" ? <Solicitudes /> : <Fotos key={actual} estado={actual} />}
    </>
  );
}
