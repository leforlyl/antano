"use client";

import Link from "next/link";
import { ocultarComentario } from "@/app/acciones/equipo";
import { alternarMeGusta, borrarComentario, comentar, reportar } from "@/app/acciones/fotos";
import { useCarga } from "@/lib/carga";
import { MOTIVOS_REPORTE } from "@/lib/opciones";
import { cliente } from "@/lib/supabase/cliente";
import type { Foto } from "@/lib/tipos";
import { Area, Seleccion } from "./campos";
import { Formulario } from "./formulario";
import { useSesion } from "./sesion";

const enlace = "text-trazo underline underline-offset-4";

export function MeGusta({ foto }: { foto: Foto }) {
  const { sesion } = useSesion();
  const { datos: marcada = false } = useCarga(`me-gusta:${foto.id}:${sesion?.id}`, async () => {
    if (!sesion) return false;
    const { data } = await cliente().from("me_gusta").select("foto_id").eq("foto_id", foto.id).eq("usuario_id", sesion.id).maybeSingle();
    return Boolean(data);
  });
  const estilo = `flex items-center gap-2 rounded-full border border-trazo px-5 py-3 font-semibold ${marcada ? "bg-trazo text-hoja" : "text-trazo hover:bg-hoja"}`;
  const contenido = (
    <>
      <svg viewBox="0 0 24 24" className="size-5" fill={marcada ? "currentColor" : "none"} stroke="currentColor" strokeWidth="2" aria-hidden="true">
        <path d="M12 20S3 14.500 3 8.500A4.700 4.700 0 0 1 12 6.500 4.700 4.700 0 0 1 21 8.500C21 14.500 12 20 12 20z" />
      </svg>
      Me gusta{foto.meGusta > 0 && <span>{foto.meGusta}</span>}
    </>
  );
  if (!sesion) return <Link href={`/ingresar?volver=${encodeURIComponent(`/foto/${foto.slug}`)}`} className={estilo}>{contenido}</Link>;
  return (
    <form action={alternarMeGusta}>
      <input type="hidden" name="foto" value={foto.id} />
      <input type="hidden" name="marcada" value={marcada ? "si" : "no"} />
      <button aria-pressed={marcada} className={estilo}>{contenido}</button>
    </form>
  );
}

function Reporte({ foto, comentario, texto }: { foto: string; comentario?: number; texto: string }) {
  return (
    <details className="text-sm">
      <summary className={`w-fit cursor-pointer py-2 ${enlace}`}>{texto}</summary>
      <div className="mt-2 max-w-md border border-linea bg-hoja p-4 text-base">
        <Formulario accion={reportar} botones={[{ texto: "Enviar reporte" }]} className="grid gap-4" limpiar>
          <input type="hidden" name="foto" value={foto} />
          {comentario && <input type="hidden" name="comentario" value={comentario} />}
          <Seleccion etiqueta="Motivo" name="motivo" vacio="Elige un motivo" opciones={MOTIVOS_REPORTE} defaultValue="" required />
          <Area etiqueta="Detalle (opcional)" name="detalle" rows={3} maxLength={1000} />
        </Formulario>
      </div>
    </details>
  );
}

export function ReportarFoto({ foto }: { foto: Foto }) {
  const { sesion } = useSesion();
  if (sesion) return <Reporte foto={foto.id} texto="Reportar un problema" />;
  return (
    <p className="py-2 text-sm">
      <Link href={`/retiro?foto=${foto.codigo}`} className={enlace}>Pedir el retiro de esta foto</Link>
    </p>
  );
}

const fecha = new Intl.DateTimeFormat("es-CL", { day: "numeric", month: "long", year: "numeric", timeZone: "America/Santiago" });

async function leerComentarios(foto: string) {
  const { data, error } = await cliente()
    .from("comentarios")
    .select("id, texto, oculto, creado_en, usuario_id, perfiles!comentarios_usuario_id_fkey(nombre, usuario)")
    .eq("foto_id", foto)
    .order("creado_en")
    .limit(200)
    .overrideTypes<{ id: number; texto: string; oculto: boolean; creado_en: string; usuario_id: string; perfiles: { nombre: string; usuario: string } }[], { merge: false }>();
  if (error) console.error(`[Supabase] comentarios: ${error.message}`);
  return data ?? [];
}

export function Comentarios({ foto }: { foto: Foto }) {
  const { sesion } = useSesion();
  const { datos: data } = useCarga(`comentarios:${foto.id}:${sesion?.id}`, () => leerComentarios(foto.id));

  return (
    <section className="mt-12 max-w-2xl" aria-labelledby="comentarios">
      <h2 id="comentarios" className="text-2xl">Comentarios</h2>
      {data?.length === 0 && <p className="mt-3 text-gris">Aún no hay comentarios. ¿Reconoces el lugar o a alguien?</p>}
      <ul className="mt-2">
        {data?.map((comentario) => (
          <li key={comentario.id} className="border-b border-linea py-4">
            <p className="text-sm text-gris">
              <Link href={`/u?de=${comentario.perfiles.usuario}`} className="font-semibold text-tinta hover:underline">{comentario.perfiles.nombre}</Link>
              {", "}{fecha.format(new Date(comentario.creado_en))}
              {comentario.oculto && " (oculto por el equipo)"}
            </p>
            <p className="mt-1 whitespace-pre-line break-words">{comentario.texto}</p>
            {sesion && (
              <div className="mt-1 flex flex-wrap items-start gap-x-5">
                {comentario.usuario_id !== sesion.id && <Reporte foto={foto.id} comentario={comentario.id} texto="Reportar" />}
                {(comentario.usuario_id === sesion.id || sesion.esEquipo) && (
                  <form action={borrarComentario}>
                    <input type="hidden" name="comentario" value={comentario.id} />
                    <button className={`py-2 text-sm ${enlace}`}>Borrar</button>
                  </form>
                )}
                {sesion.esEquipo && (
                  <form action={ocultarComentario}>
                    <input type="hidden" name="comentario" value={comentario.id} />
                    <input type="hidden" name="oculto" value={comentario.oculto ? "no" : "si"} />
                    <button className={`py-2 text-sm ${enlace}`}>{comentario.oculto ? "Mostrar" : "Ocultar"}</button>
                  </form>
                )}
              </div>
            )}
          </li>
        ))}
      </ul>
      <div className="mt-6">
        {sesion ? (
          <Formulario accion={comentar} botones={[{ texto: "Comentar" }]} className="grid gap-4" limpiar>
            <input type="hidden" name="foto" value={foto.id} />
            <Area etiqueta="Tu comentario" name="texto" maxLength={1000} rows={3} required />
          </Formulario>
        ) : (
          <p>
            <Link href={`/ingresar?volver=${encodeURIComponent(`/foto/${foto.slug}`)}`} className={`font-semibold ${enlace}`}>Ingresa</Link> para comentar.
          </p>
        )}
      </div>
    </section>
  );
}
