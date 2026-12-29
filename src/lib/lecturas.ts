// Lo que necesita cada pagina publica. Se usa al publicar el sitio y otra vez en el navegador.
import { albumesDeFoto, fotosDeAlbum, listarAlbumes, obtenerAlbum } from "./albumes";
import { buscarFotos, fotoDestacada, fotosRelacionadas, fotosVecinas, obtenerFoto, resumenArchivo } from "./fotos";
import { conectado } from "./supabase/config";

export async function leerInicio() {
  const [destacada, recientes, resumen, albumes] = await Promise.all([
    fotoDestacada(),
    buscarFotos(),
    resumenArchivo(),
    conectado ? listarAlbumes() : [],
  ]);
  return { destacada, recientes, resumen, albumes };
}

/** Nulo si la foto no existe o ya no esta publicada. */
export async function leerFicha(slug: string) {
  const foto = await obtenerFoto(slug);
  if (!foto) return null;
  const [relacionadas, vecinas, albumes] = await Promise.all([
    fotosRelacionadas(foto),
    fotosVecinas(foto),
    conectado ? albumesDeFoto(foto.id) : [],
  ]);
  return { foto, relacionadas, vecinas, albumes };
}

export async function leerAlbum(slug: string) {
  const album = conectado ? await obtenerAlbum(slug) : null;
  return album && { album, fotos: await fotosDeAlbum(album.id) };
}

export type Inicio = Awaited<ReturnType<typeof leerInicio>>;
export type Ficha = Awaited<ReturnType<typeof leerFicha>>;
export type PaginaAlbum = Awaited<ReturnType<typeof leerAlbum>>;
