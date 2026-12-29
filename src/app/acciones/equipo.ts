import { avisarCambio } from "@/lib/cambios";
import { LADO_LIVIANA, rutaLiviana } from "@/lib/cargador";
import { redibujar } from "@/lib/imagen";
import type { Resultado } from "@/lib/opciones";
import { obtenerSesion } from "@/lib/sesion";
import { cliente } from "@/lib/supabase/cliente";
import { leerDatosFoto } from "@/lib/validar";

const SIN_PERMISO = { error: "No tienes permiso para esta acción." };
const autorizado = async () => Boolean((await obtenerSesion())?.esEquipo);

function explicar(error: { code?: string; message: string }): Resultado {
  if (error.code === "P0001") return { error: error.message };
  console.error(`[Supabase] equipo: ${error.code ?? ""} ${error.message}`);
  return { error: "No pudimos completar la acción. Intenta de nuevo." };
}

/** Guarda las correcciones y, si se presiono "publicar", publica la foto. */
export async function guardarFoto(_: Resultado, datos: FormData): Promise<Resultado> {
  if (!(await autorizado())) return SIN_PERMISO;
  const id = String(datos.get("foto"));
  const { foto, error } = leerDatosFoto(datos);
  if (error) return { error };
  const supabase = cliente();
  const guardado = await supabase.from("fotos").update(foto).eq("id", id);
  if (guardado.error) return explicar(guardado.error);
  if (datos.get("boton") === "publicar") {
    const publicado = await publicar(id);
    if (publicado.error) return publicado;
 return { ir: "/admin?aviso=publicada" };
  }
  avisarCambio();
  return { ok: "Cambios guardados." };
}

async function publicar(id: string): Promise<Resultado> {
  const supabase = cliente();
  const { data: foto } = await supabase.from("fotos").select("ruta, estado").eq("id", id).maybeSingle();
  if (!foto || foto.estado === "aprobada") return { error: "La foto ya estaba publicada o no existe." };
  const original = await supabase.storage.from("pendientes").download(foto.ruta);
  if (original.error) return explicar(original.error);

  // Se vuelve a crear el archivo: esto elimina GPS y otros datos ocultos
  // aunque alguien haya subido la imagen sin pasar por nuestro formulario.
  let grande, liviana;
  try {
    grande = await redibujar(original.data, 3000, 0.88);
    liviana = await redibujar(grande.archivo, LADO_LIVIANA, 0.8);
  } catch {
    return { error: "El archivo está dañado o no es una imagen válida. Recházala y pide otra copia." };
  }
  const ruta = `${id}-${crypto.randomUUID().slice(0, 8)}-g.jpg`;
  const rutas = [ruta, rutaLiviana(ruta)];
  const publico = supabase.storage.from("fotos");
  const opciones = { contentType: "image/jpeg", cacheControl: "3600" };
  for (const [i, imagen] of [grande, liviana].entries()) {
    const subida = await publico.upload(rutas[i], imagen.archivo, opciones);
    if (subida.error) {
      await publico.remove(rutas);
      return explicar(subida.error);
    }
  }
  const { error } = await supabase.rpc("publicar_foto", { p_foto: id, p_ruta: ruta, p_ancho: grande.ancho, p_alto: grande.alto });
  if (error) {
    await publico.remove(rutas);
    return explicar(error);
  }
  await supabase.storage.from("pendientes").remove([foto.ruta]);
  return {};
}

export async function rechazarFoto(_: Resultado, datos: FormData): Promise<Resultado> {
  if (!(await autorizado())) return SIN_PERMISO;
  const { error } = await cliente().rpc("rechazar_foto", {
    p_foto: String(datos.get("foto")), p_motivo: String(datos.get("motivo") ?? ""),
  });
  if (error) return explicar(error);
 return { ir: "/admin?aviso=rechazada" };
}

/** Guarda una copia privada, cambia el estado y borra el archivo publico. */
export async function retirarFoto(_: Resultado, datos: FormData): Promise<Resultado> {
  if (!(await autorizado())) return SIN_PERMISO;
  const id = String(datos.get("foto"));
  const supabase = cliente();
  const { data: foto } = await supabase.from("fotos").select("ruta, estado, licencia").eq("id", id).maybeSingle();
  if (!foto || foto.estado !== "aprobada") return { error: "La foto no está publicada." };
  if (foto.licencia === "ejemplo") return { error: "Las imágenes de ejemplo se quitan desde Supabase. Mira la guía." };
  const publico = supabase.storage.from("fotos");
  const privado = supabase.storage.from("pendientes");
  const copia = await publico.download(foto.ruta);
  if (copia.error) return explicar(copia.error);
  const ruta = `retiradas/${id}-${crypto.randomUUID().slice(0, 8)}.jpg`;
  const subida = await privado.upload(ruta, copia.data, { contentType: "image/jpeg" });
  if (subida.error) return explicar(subida.error);
  const { error } = await supabase.rpc("retirar_foto", { p_foto: id, p_motivo: String(datos.get("motivo") ?? ""), p_ruta: ruta });
  if (error) {
    await privado.remove([ruta]);
    return explicar(error);
  }
  const borrado = await publico.remove([...new Set([foto.ruta, rutaLiviana(foto.ruta)])]);
  avisarCambio();
  if (borrado.error) {
    console.error(`[Supabase] quedo un archivo publico sin borrar: fotos/${foto.ruta}`);
    return { error: `La ficha se retiró, pero falta borrar el archivo "${foto.ruta}" en Supabase, sección Storage, carpeta fotos.` };
  }
 return { ir: "/admin?aviso=retirada" };
}

export async function ocultarComentario(datos: FormData) {
  if (!(await autorizado())) return;
  const { error } = await cliente()
    .from("comentarios")
    .update({ oculto: datos.get("oculto") === "si" })
    .eq("id", Number(datos.get("comentario")));
  if (error) explicar(error);
  avisarCambio();
}

export async function resolver(datos: FormData) {
  if (!(await autorizado())) return;
  const supabase = cliente();
  const id = Number(datos.get("id"));
  const { error } = datos.get("tabla") === "reportes"
    ? await supabase.from("reportes").update({ estado: "resuelto" }).eq("id", id)
    : await supabase.from("solicitudes_retiro").update({ estado: "resuelta" }).eq("id", id);
  if (error) explicar(error);
  avisarCambio();
}
