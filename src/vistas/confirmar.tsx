"use client";

import type { EmailOtpType } from "@supabase/supabase-js";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useRef } from "react";
import { Espera } from "@/componentes/estados";
import { avisarCambio } from "@/lib/cambios";
import { rutaSegura } from "@/lib/sesion";
import { cliente } from "@/lib/supabase/cliente";
import { conectado } from "@/lib/supabase/config";

/** Recibe los enlaces de los correos: activar cuenta y recuperar contraseña. */
export function VistaConfirmar() {
  const router = useRouter();
  const consulta = useSearchParams();
  // El enlace sirve una sola vez.
  const usado = useRef(false);

  useEffect(() => {
    if (usado.current) return;
    usado.current = true;
    const codigo = consulta.get("code");
    const token = consulta.get("token_hash");
    const confirmar = async () => {
      if (!conectado || (!codigo && !token)) return false;
      const { auth } = cliente();
      const { error } = codigo
        ? await auth.exchangeCodeForSession(codigo)
        : await auth.verifyOtp({ token_hash: token!, type: (consulta.get("type") ?? "email") as EmailOtpType });
      return !error;
    };
    confirmar().catch(() => false).then((listo) => {
      if (listo) avisarCambio();
      router.replace(listo ? rutaSegura(consulta.get("volver")) : "/ingresar?aviso=enlace");
    });
  }, [consulta, router]);

  return <Espera />;
}
