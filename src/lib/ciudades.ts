import "server-only";
import { revisar } from "./fotos";
import { clienteServidor } from "./supabase/servidor";
import type { Ciudad } from "./tipos";

export async function listarCiudades(): Promise<Ciudad[]> {
  const supabase = await clienteServidor();
  return revisar(await supabase.from("ciudades").select("slug, nombre, lat, lng").order("nombre"), "leer las ciudades") ?? [];
}
