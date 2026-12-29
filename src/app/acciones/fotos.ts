"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { MOTIVOS_REPORTE, PERMISOS, VERSION_TERMINOS, type Resultado } from "@/lib/opciones";
import { clienteServidor, obtenerSesion, rutaSegura } from "@/lib/supabase/servidor";
import { leerDatosFoto } from "@/lib/validar";

const SIN_SESION = { error: "Tu sesión terminó. Ingresa de nuevo." };

/** P0001 son mensajes escritos por nosotros en la base; el resto no se muestra tal cual. */
function explicar(error: { code?: string; message: string }, general: string): Resultado {
  if (error.code === "P0001") return { error: error.message };
  console.error(`[Supabase] ${error.code ?? ""} ${error.message}`);
  return { error: general };
}

export async function enviarFoto(datos: FormData): Promise<Resultado> {
  if (!(await obtenerSesion())) return SIN_SESION;
  const { foto, error } = leerDatosFoto(datos);
  if (error) return { error };
  const permiso = String(datos.get("permiso"));
  if (!(permiso in PERMISOS)) return { error: "Indica por qué puedes compartir la foto." };
  const respuesta = await (await clienteServidor()).rpc("enviar_foto", {
    ...Object.fromEntries(Object.entries(foto).map(([clave, valor]) => [`p_${clave}`, valor])),
    p_ruta: String(datos.get("ruta")),
    p_ancho: Number(datos.get("ancho")),
    p_alto: Number(datos.get("alto")),
    p_tipo_permiso: permiso,
    p_version_terminos: VERSION_TERMINOS,
    p_acepta: datos.get("acepta") !== null,
  });
  if (respuesta.error) return explicar(respuesta.error, "No pudimos guardar la foto. Revisa los datos e intenta de nuevo.");
  revalidatePath("/perfil");
  return { ok: "Foto enviada." };
}

export async function comentar(_: Resultado, datos: FormData): Promise<Resultado> {
  if (!(await obtenerSesion())) return SIN_SESION;
  const texto = String(datos.get("texto") ?? "").trim();
  if (!texto || texto.length > 1000) return { error: "Escribe un comentario de hasta 1.000 caracteres." };
  const { error } = await (await clienteServidor()).from("comentarios").insert({ foto_id: String(datos.get("foto")), texto });
  if (error) return explicar(error, "No pudimos publicar el comentario.");
  revalidatePath("/foto/[slug]", "page");
  return { ok: "Comentario publicado." };
}

export async function borrarComentario(datos: FormData) {
  if (!(await obtenerSesion())) return;
  const { error } = await (await clienteServidor()).from("comentarios").delete().eq("id", Number(datos.get("comentario")));
  if (error) console.error(`[Supabase] borrar comentario: ${error.message}`);
  revalidatePath("/foto/[slug]", "page");
}

export async function alternarMeGusta(datos: FormData) {
  const foto = String(datos.get("foto"));
  const sesion = await obtenerSesion();
  if (!sesion) redirect(`/ingresar?volver=${encodeURIComponent(rutaSegura(datos.get("volver"), "/"))}`);
  const tabla = (await clienteServidor()).from("me_gusta");
  const { error } = datos.get("marcada") === "si"
    ? await tabla.delete().eq("foto_id", foto).eq("usuario_id", sesion.id)
    : await tabla.insert({ foto_id: foto });
  // 23505: ya estaba marcada, por ejemplo por un doble toque.
  if (error && error.code !== "23505") console.error(`[Supabase] me gusta: ${error.message}`);
  revalidatePath("/foto/[slug]", "page");
}

export async function reportar(_: Resultado, datos: FormData): Promise<Resultado> {
  if (!(await obtenerSesion())) return SIN_SESION;
  const motivo = String(datos.get("motivo"));
  const detalle = String(datos.get("detalle") ?? "").trim();
  if (!(motivo in MOTIVOS_REPORTE)) return { error: "Elige un motivo." };
  if (detalle.length > 1000) return { error: "El detalle puede tener hasta 1.000 caracteres." };
  const { error } = await (await clienteServidor()).from("reportes").insert({
    foto_id: String(datos.get("foto")),
    comentario_id: datos.get("comentario") ? Number(datos.get("comentario")) : null,
    motivo,
    detalle,
  });
  if (error?.code === "23505") return { ok: "Ya habías enviado este reporte. Lo revisaremos." };
  if (error) return explicar(error, "No pudimos enviar el reporte.");
  return { ok: "Gracias. El equipo lo revisará." };
}
