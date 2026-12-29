import "server-only";
import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { cache } from "react";
import { conectado, SUPABASE_CLAVE, SUPABASE_URL } from "./config";

/** Cliente con la sesion de quien visita: las reglas de la base se aplican siempre. */
export async function clienteServidor() {
  const almacen = await cookies();
  return createServerClient(SUPABASE_URL, SUPABASE_CLAVE, {
    cookies: {
      getAll: () => almacen.getAll(),
      setAll(nuevas) {
        try {
          for (const { name, value, options } of nuevas) almacen.set(name, value, options);
        } catch {
          // Las paginas no pueden escribir cookies; proxy.ts ya renueva la sesion.
        }
      },
    },
  });
}

export type Sesion = {
  id: string;
  correo: string;
  nombre: string;
  usuario: string;
  biografia: string;
  esEquipo: boolean;
};

/** Una sola consulta por visita, aunque la usen varios componentes. */
export const obtenerSesion = cache(async (): Promise<Sesion | null> => {
  if (!conectado) return null;
  const supabase = await clienteServidor();
  const { data } = await supabase.auth.getUser();
  if (!data.user) return null;
  const [{ data: perfil }, { data: rol }] = await Promise.all([
    supabase.from("perfiles").select("nombre, usuario, biografia").eq("id", data.user.id).maybeSingle(),
    supabase.from("roles").select("rol").eq("usuario_id", data.user.id).maybeSingle(),
  ]);
  if (!perfil) return null;
  return { id: data.user.id, correo: data.user.email ?? "", ...perfil, esEquipo: Boolean(rol) };
});

export async function exigirSesion(volver: string): Promise<Sesion> {
  return (await obtenerSesion()) ?? redirect(`/ingresar?volver=${encodeURIComponent(volver)}`);
}

/** Evita que un enlace manipulado envie a otro sitio despues de ingresar. */
export function rutaSegura(ruta: unknown, porDefecto = "/perfil") {
  if (typeof ruta !== "string" || !ruta.startsWith("/")) return porDefecto;
  try {
    const base = "http://interno.invalid";
    const url = new URL(ruta, base);
    return url.origin === base ? url.pathname + url.search : porDefecto;
  } catch {
    return porDefecto;
  }
}
