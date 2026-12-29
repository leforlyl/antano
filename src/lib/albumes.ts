import "server-only";
import { cache } from "react";
import { aFoto, CAMPOS, revisar, urlPublica } from "./fotos";
import { clienteServidor } from "./supabase/servidor";
import type { Foto } from "./tipos";

export type Album = { id: string; slug: string; titulo: string; descripcion: string; publicado: boolean };
export type AlbumConPortada = Album & { cantidad: number; portada: string | null };

/** Albumes con fotos publicadas. Con "todos", el equipo ve ademas borradores y vacios. */
export async function listarAlbumes(todos = false): Promise<AlbumConPortada[]> {
  const filas = revisar(await (await clienteServidor()).rpc("lista_albumes", { p_todos: todos }), "leer los álbumes");
  return filas.map(({ ruta, licencia, ...album }: Album & { cantidad: number; ruta: string | null; licencia: string }) => ({
    ...album,
    portada: ruta && urlPublica(ruta, licencia),
  }));
}

const CAMPOS_ALBUM = "id, slug, titulo, descripcion, publicado";

/** El equipo puede abrir borradores; las reglas de la base los ocultan al resto. */
export const obtenerAlbum = cache(async (slug: string): Promise<Album | null> =>
  revisar(await (await clienteServidor()).from("albumes").select(CAMPOS_ALBUM).eq("slug", slug).maybeSingle(), "leer el álbum"));

export async function albumPorId(id: string): Promise<Album | null> {
  // Un id mal escrito produce un error de la base: tambien es "no encontrado".
  return (await (await clienteServidor()).from("albumes").select(CAMPOS_ALBUM).eq("id", id).maybeSingle()).data;
}

export async function fotosDeAlbum(id: string): Promise<Foto[]> {
  const filas = revisar(
    await (await clienteServidor())
      .from("album_fotos")
      .select(`posicion, fotos!inner(${CAMPOS})` as "*")
      .eq("album_id", id)
      .eq("fotos.estado", "aprobada")
      .order("posicion")
      .limit(200),
    "leer las fotos del álbum",
  );
  return (filas ?? []).map((fila) => aFoto(fila.fotos));
}

export async function albumesDeFoto(fotoId: string) {
  const { data, error } = await (await clienteServidor())
    .from("album_fotos")
    .select("albumes!inner(slug, titulo)")
    .eq("foto_id", fotoId)
    .eq("albumes.publicado", true)
    .overrideTypes<{ albumes: { slug: string; titulo: string } }[], { merge: false }>();
  if (error) console.error(`[Supabase] albumes de la foto: ${error.message}`);
  return (data ?? []).map((fila) => fila.albumes);
}
