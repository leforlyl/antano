"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import type { Resultado } from "@/lib/opciones";
import { conectado, SITIO_URL } from "@/lib/supabase/config";
import { clienteServidor, obtenerSesion, rutaSegura } from "@/lib/supabase/servidor";

const texto = (datos: FormData, campo: string) => String(datos.get(campo) ?? "").trim();
const SIN_CONEXION = { error: "Las cuentas todavía no están disponibles." };

function explicar(error: { code?: string; message: string }): Resultado {
  const mensajes: Record<string, string> = {
    invalid_credentials: "El correo o la contraseña no coinciden.",
    email_not_confirmed: "Primero confirma tu correo con el enlace que te enviamos.",
    weak_password: "La contraseña es muy fácil de adivinar. Prueba con una más larga.",
    same_password: "Esa ya es tu contraseña. Elige una distinta.",
    user_already_exists: "Ese correo ya tiene una cuenta. Prueba ingresando.",
    email_address_invalid: "Revisa el correo, parece tener un error.",
    email_address_not_authorized: "El servicio de correo de prueba no puede escribir a esa dirección.",
    over_email_send_rate_limit: "Se enviaron muchos correos seguidos. Intenta de nuevo en una hora.",
    over_request_rate_limit: "Hubo muchos intentos seguidos. Espera unos minutos.",
    signup_disabled: "El registro está cerrado por ahora.",
  };
  if (error.code && mensajes[error.code]) return { error: mensajes[error.code] };
  console.error(`[Supabase] cuenta: ${error.code ?? ""} ${error.message}`);
  return { error: "No pudimos completar la acción. Intenta de nuevo en unos minutos." };
}

export async function registrar(_: Resultado, datos: FormData): Promise<Resultado> {
  if (!conectado) return SIN_CONEXION;
  const nombre = texto(datos, "nombre");
  const clave = String(datos.get("clave") ?? "");
  if (nombre.length < 2 || nombre.length > 60) return { error: "Escribe un nombre de 2 a 60 letras." };
  if (clave.length < 8) return { error: "La contraseña debe tener al menos 8 caracteres." };
  if (!datos.get("acepta")) return { error: "Debes aceptar los términos y la política de privacidad." };
  const supabase = await clienteServidor();
  const { data, error } = await supabase.auth.signUp({
    email: texto(datos, "correo"),
    password: clave,
    options: { data: { nombre }, emailRedirectTo: `${SITIO_URL}/auth/confirmar` },
  });
  if (error) return explicar(error);
  if (data.session) {
    revalidatePath("/", "layout");
    redirect("/perfil");
  }
  return { ok: "Te enviamos un correo. Abre el enlace en este mismo navegador para activar tu cuenta." };
}

export async function ingresar(_: Resultado, datos: FormData): Promise<Resultado> {
  if (!conectado) return SIN_CONEXION;
  const supabase = await clienteServidor();
  const { error } = await supabase.auth.signInWithPassword({
    email: texto(datos, "correo"),
    password: String(datos.get("clave") ?? ""),
  });
  if (error) return explicar(error);
  revalidatePath("/", "layout");
  redirect(rutaSegura(datos.get("volver")));
}

export async function salir() {
  if (conectado) await (await clienteServidor()).auth.signOut({ scope: "local" });
  revalidatePath("/", "layout");
  redirect("/");
}

export async function recuperar(_: Resultado, datos: FormData): Promise<Resultado> {
  if (!conectado) return SIN_CONEXION;
  const { error } = await (await clienteServidor()).auth.resetPasswordForEmail(texto(datos, "correo"), {
    redirectTo: `${SITIO_URL}/auth/confirmar?volver=/clave-nueva`,
  });
  if (error) return explicar(error);
  return { ok: "Si ese correo tiene una cuenta, recibirás un enlace. Ábrelo en este mismo navegador." };
}

export async function cambiarClave(_: Resultado, datos: FormData): Promise<Resultado> {
  if (!(await obtenerSesion())) return { error: "El enlace venció. Pide uno nuevo." };
  const clave = String(datos.get("clave") ?? "");
  if (clave.length < 8) return { error: "La contraseña debe tener al menos 8 caracteres." };
  const { error } = await (await clienteServidor()).auth.updateUser({ password: clave });
  if (error) return explicar(error);
  return { ok: "Tu contraseña quedó cambiada." };
}

export async function guardarPerfil(_: Resultado, datos: FormData): Promise<Resultado> {
  const sesion = await obtenerSesion();
  if (!sesion) return { error: "Tu sesión terminó. Ingresa de nuevo." };
  const nombre = texto(datos, "nombre");
  const biografia = texto(datos, "biografia");
  if (nombre.length < 2 || nombre.length > 60) return { error: "Escribe un nombre de 2 a 60 letras." };
  if (biografia.length > 500) return { error: "La presentación puede tener hasta 500 caracteres." };
  const { error } = await (await clienteServidor()).from("perfiles").update({ nombre, biografia }).eq("id", sesion.id);
  if (error) return explicar(error);
  revalidatePath("/perfil");
  return { ok: "Cambios guardados." };
}
