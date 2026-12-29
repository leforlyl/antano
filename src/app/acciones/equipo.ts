"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import sharp from "sharp";
import type { Resultado } from "@/lib/opciones";
import { clienteServidor, obtenerSesion } from "@/lib/supabase/servidor";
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
  const supabase = await clienteServidor();
  const guardado = await supabase.from("fotos").update(foto).eq("id", id);
  if (guardado.error) return explicar(guardado.error);
  if (datos.get("boton") === "publicar") {
    const publicado = await publicar(id);
    if (publicado.error) return publicado;
    revalidatePath("/", "layout");
    redirect("/admin?aviso=publicada");
  }
  revalidatePath("/", "layout");
  return { ok: "Cambios guardados." };
}

async function publicar(id: string): Promise<Resultado> {
  const supabase = await clienteServidor();
  const { data: foto } = await supabase.from("fotos").select("ruta, estado").eq("id", id).maybeSingle();
  if (!foto || foto.estado === "aprobada") return { error: "La foto ya estaba publicada o no existe." };
  const original = await supabase.storage.from("pendientes").download(foto.ruta);
  if (original.error) return explicar(original.error);

  // Se vuelve a crear el archivo: esto elimina GPS y otros datos ocultos
  // aunque alguien haya subido la imagen sin pasar por nuestro formulario.
  let limpia;
  try {
    limpia = await sharp(Buffer.from(await original.data.arrayBuffer()), { limitInputPixels: 60_000_000 })
      .rotate()
      .resize({ width: 3000, height: 3000, fit: "inside", withoutEnlargement: true })
      .jpeg({ quality: 88 })
      .toBuffer({ resolveWithObject: true });
  } catch {
    return { error: "El archivo está dañado o no es una imagen válida. Recházala y pide otra copia." };
  }
  const ruta = `${id}-${crypto.randomUUID().slice(0, 8)}.jpg`;
  const publico = supabase.storage.from("fotos");
  const subida = await publico.upload(ruta, limpia.data, { contentType: "image/jpeg", cacheControl: "3600" });
  if (subida.error) return explicar(subida.error);
  const { error } = await supabase.rpc("publicar_foto", {
    p_foto: id, p_ruta: ruta, p_ancho: limpia.info.width, p_alto: limpia.info.height,
  });
  if (error) {
    await publico.remove([ruta]);
    return explicar(error);
  }
  await supabase.storage.from("pendientes").remove([foto.ruta]);
  return {};
}

export async function rechazarFoto(_: Resultado, datos: FormData): Promise<Resultado> {
  if (!(await autorizado())) return SIN_PERMISO;
  const { error } = await (await clienteServidor()).rpc("rechazar_foto", {
    p_foto: String(datos.get("foto")), p_motivo: String(datos.get("motivo") ?? ""),
  });
  if (error) return explicar(error);
  revalidatePath("/", "layout");
  redirect("/admin?aviso=rechazada");
}

/** Guarda una copia privada, cambia el estado y borra el archivo publico. */
export async function retirarFoto(_: Resultado, datos: FormData): Promise<Resultado> {
  if (!(await autorizado())) return SIN_PERMISO;
  const id = String(datos.get("foto"));
  const supabase = await clienteServidor();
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
  const borrado = await publico.remove([foto.ruta]);
  revalidatePath("/", "layout");
  if (borrado.error) {
    console.error(`[Supabase] quedo un archivo publico sin borrar: fotos/${foto.ruta}`);
    return { error: `La ficha se retiró, pero falta borrar el archivo "${foto.ruta}" en Supabase, sección Storage, carpeta fotos.` };
  }
  redirect("/admin?aviso=retirada");
}

export async function ocultarComentario(datos: FormData) {
  if (!(await autorizado())) return;
  const { error } = await (await clienteServidor())
    .from("comentarios")
    .update({ oculto: datos.get("oculto") === "si" })
    .eq("id", Number(datos.get("comentario")));
  if (error) explicar(error);
  revalidatePath("/", "layout");
}

export async function resolver(datos: FormData) {
  if (!(await autorizado())) return;
  const supabase = await clienteServidor();
  const id = Number(datos.get("id"));
  const { error } = datos.get("tabla") === "reportes"
    ? await supabase.from("reportes").update({ estado: "resuelto" }).eq("id", id)
    : await supabase.from("solicitudes_retiro").update({ estado: "resuelta" }).eq("id", id);
  if (error) explicar(error);
  revalidatePath("/admin");
}
