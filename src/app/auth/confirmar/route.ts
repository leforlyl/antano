import type { EmailOtpType } from "@supabase/supabase-js";
import { redirect } from "next/navigation";
import type { NextRequest } from "next/server";
import { conectado } from "@/lib/supabase/config";
import { clienteServidor, rutaSegura } from "@/lib/supabase/servidor";

/** Recibe los enlaces de los correos: activar cuenta y recuperar contraseña. */
export async function GET(request: NextRequest) {
  const consulta = request.nextUrl.searchParams;
  const codigo = consulta.get("code");
  const token = consulta.get("token_hash");
  let listo = false;
  if (conectado && (codigo || token)) {
    const { auth } = await clienteServidor();
    const { error } = codigo
      ? await auth.exchangeCodeForSession(codigo)
      : await auth.verifyOtp({ token_hash: token!, type: (consulta.get("type") ?? "email") as EmailOtpType });
    listo = !error;
  }
  redirect(listo ? rutaSegura(consulta.get("volver")) : "/ingresar?aviso=enlace");
}
