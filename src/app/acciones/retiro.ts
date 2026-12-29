"use server";

import { TIPOS_SOLICITUD, type Resultado } from "@/lib/opciones";
import { conectado } from "@/lib/supabase/config";
import { clienteServidor } from "@/lib/supabase/servidor";

export async function solicitarRetiro(_: Resultado, datos: FormData): Promise<Resultado> {
  if (!conectado) return { error: "El formulario todavía no está disponible." };
  const texto = (campo: string) => String(datos.get(campo) ?? "").trim();
  const listo = { ok: "Recibimos tu solicitud. Te responderemos al correo que indicaste." };
  // Campo invisible: solo lo llenan los programas automaticos.
  if (texto("sitio_web")) return listo;
  const solicitud = { tipo: texto("tipo"), foto: texto("foto"), nombre: texto("nombre"), correo: texto("correo"), mensaje: texto("mensaje") };
  if (!(solicitud.tipo in TIPOS_SOLICITUD)) return { error: "Elige qué necesitas." };
  if (solicitud.nombre.length < 2 || solicitud.nombre.length > 100) return { error: "Escribe tu nombre." };
  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(solicitud.correo) || solicitud.correo.length > 200) return { error: "Revisa el correo." };
  if (solicitud.mensaje.length < 10 || solicitud.mensaje.length > 3000) return { error: "Cuéntanos un poco más, en 10 a 3.000 caracteres." };
  if (solicitud.foto.length > 300) return { error: "El código o enlace de la foto es muy largo." };
  const { error } = await (await clienteServidor()).from("solicitudes_retiro").insert(solicitud);
  if (error) {
    console.error(`[Supabase] solicitud: ${error.message}`);
    return { error: error.code === "P0001" ? error.message : "No pudimos enviar la solicitud. Intenta de nuevo." };
  }
  return listo;
}
