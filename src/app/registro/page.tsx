import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { registrar } from "@/app/acciones/cuenta";
import { Campo, Casilla, Pagina, SinConexion } from "@/componentes/campos";
import { Formulario } from "@/componentes/formulario";
import { conectado } from "@/lib/supabase/config";
import { obtenerSesion } from "@/lib/supabase/servidor";

export const metadata: Metadata = { title: "Crear cuenta" };

export default async function Registro() {
  if (!conectado) return <SinConexion />;
  if (await obtenerSesion()) redirect("/perfil");
  const enlace = "font-semibold text-trazo underline underline-offset-4";
  return (
    <Pagina titulo="Crear una cuenta" bajada="Con ella puedes subir fotos, comentar y guardar las que te gustan.">
      <Formulario accion={registrar} botones={[{ texto: "Crear cuenta" }]}>
        <Campo etiqueta="Nombre" ayuda="Se mostrará junto a tus fotos y comentarios." name="nombre" autoComplete="name" minLength={2} maxLength={60} required />
        <Campo etiqueta="Correo" ayuda="No se muestra a nadie." name="correo" type="email" autoComplete="email" required />
        <Campo etiqueta="Contraseña" ayuda="Al menos 8 caracteres." name="clave" type="password" autoComplete="new-password" minLength={8} required />
        <Casilla name="acepta" required>
          Acepto los <Link href="/terminos" target="_blank" className={enlace}>términos de uso</Link> y la{" "}
          <Link href="/privacidad" target="_blank" className={enlace}>política de privacidad</Link>.
        </Casilla>
      </Formulario>
      <p className="mt-8">
        ¿Ya tienes cuenta? <Link href="/ingresar" className={enlace}>Ingresa</Link>
      </p>
    </Pagina>
  );
}
