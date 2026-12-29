import { revisar, urlPublica } from "./fotos";
import { cliente } from "./supabase/cliente";

export type Aportante = { usuario: string; nombre: string; cantidad: number; imagenes: string[] };

/** Las 20 personas con mas fotos publicadas y sus tres ultimas fotos. */
export async function listarAportantes(): Promise<Aportante[]> {
  const filas = revisar(await cliente().rpc("aportantes"), "leer la comunidad");
  return filas.map(({ fotos, ...persona }: Omit<Aportante, "imagenes"> & { fotos: { ruta: string; licencia: string }[] }) => ({
    ...persona,
    imagenes: fotos.map((foto) => urlPublica(foto.ruta, foto.licencia)),
  }));
}
