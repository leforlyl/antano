import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { ingresar } from "@/app/acciones/cuenta";
import { Campo, Pagina, SinConexion } from "@/componentes/campos";
import { Formulario } from "@/componentes/formulario";
import { conectado } from "@/lib/supabase/config";
import { obtenerSesion, rutaSegura } from "@/lib/supabase/servidor";

export const metadata: Metadata = { title: "Ingresar" };

export default async function Ingresar({ searchParams }: PageProps<"/ingresar">) {
  if (!conectado) return <SinConexion />;
  const { volver, aviso } = await searchParams;
  const destino = rutaSegura(volver);
  if (await obtenerSesion()) redirect(destino);
  const enlace = "py-2 font-semibold text-trazo underline underline-offset-4";
  return (
    <Pagina titulo="Ingresar">
      {aviso === "enlace" && (
        <p className="mb-6 border-l-4 border-aviso bg-hoja px-4 py-3">
          El enlace venció, ya se usó o se abrió en otro navegador. Si recién activaste tu cuenta, prueba ingresando.
        </p>
      )}
      <Formulario accion={ingresar} botones={[{ texto: "Ingresar" }]}>
        <input type="hidden" name="volver" value={destino} />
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
