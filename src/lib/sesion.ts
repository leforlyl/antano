import { avisarCambio, versionDatos } from "./cambios";
import { conectado } from "./supabase/config";
import { cliente, enNavegador } from "./supabase/cliente";

export type Sesion = {
  id: string;
  correo: string;
  nombre: string;
  usuario: string;
  biografia: string;
  esEquipo: boolean;
};

let guardada: { version: number; sesion: Promise<Sesion | null> } | undefined;

/** Una sola consulta aunque la usen varios componentes, hasta que algo cambie. */
export function obtenerSesion(): Promise<Sesion | null> {
  if (!conectado || !enNavegador) return Promise.resolve(null);
  if (guardada?.version !== versionDatos()) guardada = { version: versionDatos(), sesion: leerSesion() };
  return guardada!.sesion;
}

let idActual: string | null = null;

async function leerSesion(): Promise<Sesion | null> {
  const supabase = cliente();
  const { data } = await supabase.auth.getSession();
  const persona = data.session?.user;
  idActual = persona?.id ?? null;
  if (!persona) return null;
  const [{ data: perfil }, { data: rol }] = await Promise.all([
    supabase.from("perfiles").select("nombre, usuario, biografia").eq("id", persona.id).maybeSingle(),
    supabase.from("roles").select("rol").eq("usuario_id", persona.id).maybeSingle(),
  ]);
  if (!perfil) return null;
  return { id: persona.id, correo: persona.email ?? "", ...perfil, esEquipo: Boolean(rol) };
}

/** Actualiza la pagina si se ingresa o se sale en otra pestaña, o si la sesion vence. */
export function vigilarSesion() {
  if (!conectado) return () => {};
  const { data } = cliente().auth.onAuthStateChange((evento, sesion) => {
    if (evento !== "SIGNED_IN" && evento !== "SIGNED_OUT") return;
    const id = sesion?.user.id ?? null;
    // Supabase pide no hacer consultas dentro de este aviso.
    if (id !== idActual) setTimeout(avisarCambio, 0);
  });
  return () => data.subscription.unsubscribe();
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
