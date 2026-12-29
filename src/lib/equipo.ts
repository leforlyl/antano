import "server-only";
import { notFound } from "next/navigation";
import { conectado } from "./supabase/config";
import { exigirSesion } from "./supabase/servidor";

/** Quien no es del equipo ve "pagina no encontrada". */
export async function exigirEquipo(volver: string) {
  if (!conectado) notFound();
  const sesion = await exigirSesion(volver);
  if (!sesion.esEquipo) notFound();
  return sesion;
}
