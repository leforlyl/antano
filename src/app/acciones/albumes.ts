"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import type { Resultado } from "@/lib/opciones";
import { clienteServidor, obtenerSesion } from "@/lib/supabase/servidor";

const SIN_PERMISO = { error: "No tienes permiso para esta acción." };
const autorizado = async () => Boolean((await obtenerSesion())?.esEquipo);

function explicar(error: { code?: string; message: string }): Resultado {
  if (error.code === "P0001") return { error: error.message };
  console.error(`[Supabase] albumes: ${error.code ?? ""} ${error.message}`);
  return { error: "No pudimos completar la acción. Intenta de nuevo." };
}

function leer(datos: FormData) {
  const titulo = String(datos.get("titulo") ?? "").trim();
  const descripcion = String(datos.get("descripcion") ?? "").trim();
  let error: string | undefined;
  if (titulo.length < 3 || titulo.length > 80) error = "El título debe tener entre 3 y 80 caracteres.";
  else if (descripcion.length > 1000) error = "La descripción puede tener hasta 1.000 caracteres.";
  return { titulo, descripcion, error };
}

export async function crearAlbum(_: Resultado, datos: FormData): Promise<Resultado> {
  if (!(await autorizado())) return SIN_PERMISO;
  const { titulo, descripcion, error } = leer(datos);
  if (error) return { error };
  const creado = await (await clienteServidor()).rpc("crear_album", { p_titulo: titulo, p_descripcion: descripcion });
  if (creado.error) return explicar(creado.error);
  revalidatePath("/admin/albumes");
  redirect(`/admin/albumes/${creado.data}`);
}

export async function guardarAlbum(_: Resultado, datos: FormData): Promise<Resultado> {
  if (!(await autorizado())) return SIN_PERMISO;
  const { titulo, descripcion, error } = leer(datos);
  if (error) return { error };
  const publicado = datos.get("publicado") !== null;
  const guardado = await (await clienteServidor())
    .from("albumes").update({ titulo, descripcion, publicado }).eq("id", String(datos.get("album"))).select("id");
  if (guardado.error) return explicar(guardado.error);
  if (!guardado.data.length) return { error: "El álbum ya no existe." };
  revalidatePath("/", "layout");
  return { ok: "Cambios guardados." };
}

export async function borrarAlbum(_: Resultado, datos: FormData): Promise<Resultado> {
  if (!(await autorizado())) return SIN_PERMISO;
  const { error } = await (await clienteServidor()).from("albumes").delete().eq("id", String(datos.get("album")));
  if (error) return explicar(error);
  revalidatePath("/", "layout");
  redirect("/admin/albumes");
}

/** Botones de cada foto: agregar, quitar, antes o despues. */
export async function cambiarFotoAlbum(_: Resultado, datos: FormData): Promise<Resultado> {
  if (!(await autorizado())) return SIN_PERMISO;
  const supabase = await clienteServidor();
  const p_album = String(datos.get("album"));
  const p_foto = String(datos.get("foto"));
  const boton = datos.get("boton");
  const { error } =
    boton === "agregar" ? await supabase.rpc("agregar_a_album", { p_album, p_foto })
    : boton === "quitar" ? await supabase.from("album_fotos").delete().eq("album_id", p_album).eq("foto_id", p_foto)
    : await supabase.rpc("mover_en_album", { p_album, p_foto, p_antes: boton === "antes" });
  if (error) return explicar(error);
  revalidatePath("/", "layout");
  return {};
}
