"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { guardarFoto, rechazarFoto, retirarFoto } from "@/app/acciones/equipo";
import { Area } from "@/componentes/campos";
import { DatosFoto } from "@/componentes/datos-foto";
import { NoEncontrada } from "@/componentes/estados";
import { SoloEquipo } from "@/componentes/sesion";
import { Formulario } from "@/componentes/formulario";
import { useCarga } from "@/lib/carga";
import { listarCiudades } from "@/lib/ciudades";
import { aFoto, CAMPOS } from "@/lib/fotos";
import { ESTADOS, PERMISOS } from "@/lib/opciones";
import { direcciones } from "@/lib/privadas";
import { cliente } from "@/lib/supabase/cliente";

const fecha = new Intl.DateTimeFormat("es-CL", { dateStyle: "long", timeStyle: "short", timeZone: "America/Santiago" });

async function leer(id: string) {
  const supabase = cliente();
  // Un id mal escrito produce un error de la base: tambien es "no encontrada".
  const { data: fila } = await supabase.from("fotos").select(CAMPOS).eq("id", id).maybeSingle();
  if (!fila) return null;
  const [permiso, revisiones, ciudades, imagenes] = await Promise.all([
    supabase.from("permisos_foto").select("tipo, version_terminos, aceptado_en").eq("foto_id", id).maybeSingle(),
    supabase.from("revisiones").select("id, accion, motivo, creada_en").eq("foto_id", id).order("creada_en", { ascending: false }),
    listarCiudades(),
    direcciones([fila as { ruta: string; estado: string; licencia: string }]),
  ]);
  return { fila, permiso, revisiones, ciudades, imagenes };
}

export function VistaAdminFoto() {
  const id = useSearchParams().get("id") ?? "";
  return <SoloEquipo volver={`/admin/foto?id=${id}`}><Contenido key={id} id={id} /></SoloEquipo>;
}

function Contenido({ id }: { id: string }) {
  const { datos } = useCarga(`foto:${id}`, () => leer(id));
  if (datos === undefined) return <p role="status" className="text-gris">Cargando…</p>;
  if (!datos) return <NoEncontrada />;
  const { fila, permiso, revisiones, ciudades, imagenes } = datos;
  const foto = aFoto(fila);
  const { estado, licencia, ruta } = fila as { estado: string; licencia: string; ruta: string };
  const imagen = imagenes.get(ruta);
  const publicada = estado === "aprobada";
  const enlace = "font-semibold text-trazo underline underline-offset-4";

  return (
    <>
      <Link href={`/admin?ver=${estado}`} className={enlace}>Volver a la lista</Link>
      <h1 className="mt-4 break-words text-3xl">{foto.titulo}</h1>
      <p className="mt-1 text-gris">{ESTADOS[estado]}, código {foto.codigo}, enviada por {foto.aportante}</p>
      {imagen ? (
        <a href={imagen} target="_blank" rel="noreferrer" className="mt-5 block overflow-hidden rounded-xl bg-hoja" aria-label="Abrir la imagen en tamaño completo">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={imagen} alt={foto.titulo} className="mx-auto max-h-[70dvh] object-contain" />
        </a>
      ) : <p className="mt-5 border-l-4 border-aviso bg-hoja px-4 py-3">No encontramos el archivo de esta foto.</p>}

      <div className="my-6 border border-linea bg-hoja p-4">
        <p className="font-semibold">Declaración de permiso</p>
        <p>
          {permiso.data
            ? `${PERMISOS[permiso.data.tipo]}. Aceptada el ${fecha.format(new Date(permiso.data.aceptado_en))}, términos versión ${permiso.data.version_terminos}.`
            : "Esta foto no tiene declaración registrada."}
        </p>
        {revisiones.data && revisiones.data.length > 0 && (
          <ul className="mt-3 text-sm text-gris">
            {revisiones.data.map((r) => (
              <li key={r.id}>{ESTADOS[r.accion]}, {fecha.format(new Date(r.creada_en))}{r.motivo && `. Motivo: ${r.motivo}`}</li>
            ))}
          </ul>
        )}
      </div>

      {licencia === "ejemplo" ? <p>Es una ilustración de ejemplo, por eso no se edita aquí.</p> : (
        <>
          <Formulario
            accion={guardarFoto}
            className="grid gap-5"
            botones={publicada ? [{ texto: "Guardar cambios" }] : [{ texto: "Guardar y publicar", valor: "publicar" }, { texto: "Solo guardar", valor: "guardar", tono: "borde" }]}
          >
            <input type="hidden" name="foto" value={id} />
            <DatosFoto ciudades={ciudades} valores={{ ...foto, licencia }} />
          </Formulario>
          {(publicada || estado === "pendiente") && (
            <section className="mt-12 border-t border-linea pt-8">
              <h2 className="mb-4 text-2xl">{publicada ? "Retirar la foto" : "Rechazar la foto"}</h2>
              <Formulario accion={publicada ? retirarFoto : rechazarFoto} botones={[{ texto: publicada ? "Retirar" : "Rechazar", tono: "peligro" }]}>
                <input type="hidden" name="foto" value={id} />
                <Area etiqueta="Motivo" ayuda="Lo verá la persona que aportó la foto." name="motivo" minLength={5} maxLength={1000} rows={3} required />
              </Formulario>
            </section>
          )}
        </>
      )}
    </>
  );
}
