"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect } from "react";
import { ingresar } from "@/app/acciones/cuenta";
import { Campo, Pagina } from "@/componentes/campos";
import { useSesion } from "@/componentes/sesion";
import { Formulario } from "@/componentes/formulario";
import { rutaSegura } from "@/lib/sesion";

export function VistaIngresar() {
  const router = useRouter();
  const consulta = useSearchParams();
  const aviso = consulta.get("aviso");
  const destino = rutaSegura(consulta.get("volver"));
  const { sesion } = useSesion();
  useEffect(() => { if (sesion) router.replace(destino); }, [sesion, destino, router]);
  const enlace = "py-2 font-semibold text-trazo underline underline-offset-4";
  return (
    <Pagina titulo="Ingresar">
      {aviso === "enlace" && (
        <p className="mb-6 border-l-4 border-aviso bg-hoja px-4 py-3">
          El enlace venció, ya se usó o se abrió en otro navegador. Si recién activaste tu cuenta, prueba ingresando.
        </p>
      )}
      <Formulario accion={ingresar} botones={[{ texto: "Ingresar" }]}>
        <Campo etiqueta="Correo" name="correo" type="email" autoComplete="email" required />
        <Campo etiqueta="Contraseña" name="clave" type="password" autoComplete="current-password" required />
      </Formulario>
      <p className="mt-8 flex flex-col items-start gap-1">
        <Link href="/registro" className={enlace}>Crear una cuenta</Link>
        <Link href="/recuperar" className={enlace}>Olvidé mi contraseña</Link>
      </p>
    </Pagina>
  );
}
