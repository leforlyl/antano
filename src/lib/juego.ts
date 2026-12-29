import "server-only";
import { revisar } from "./fotos";
import { clienteServidor } from "./supabase/servidor";

export type Puntajes = {
  mejores: { usuario: string; nombre: string; puntos: number; puesto: number }[];
  propio: { puntos: number; puesto: number } | null;
};

export async function leerPuntajes(): Promise<Puntajes> {
  return revisar(await (await clienteServidor()).rpc("puntajes_juego"), "leer los puntajes");
}
