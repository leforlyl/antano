import { revisar } from "./fotos";
import { cliente } from "./supabase/cliente";

export type Puntajes = {
  mejores: { usuario: string; nombre: string; puntos: number; puesto: number }[];
  propio: { puntos: number; puesto: number } | null;
};

export async function leerPuntajes(): Promise<Puntajes> {
  return revisar(await cliente().rpc("puntajes_juego"), "leer los puntajes");
}
