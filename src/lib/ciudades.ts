import { revisar } from "./fotos";
import { cliente } from "./supabase/cliente";
import type { Ciudad } from "./tipos";

export async function listarCiudades(): Promise<Ciudad[]> {
  const supabase = cliente();
  return revisar(await supabase.from("ciudades").select("slug, nombre, lat, lng").order("nombre"), "leer las ciudades") ?? [];
}
