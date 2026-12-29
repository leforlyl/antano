import type { Metadata } from "next";
import { cambiarClave } from "@/app/acciones/cuenta";
import { Campo, Pagina, SinConexion } from "@/componentes/campos";
import { Formulario } from "@/componentes/formulario";
import { conectado } from "@/lib/supabase/config";
import { exigirSesion } from "@/lib/supabase/servidor";

export const metadata: Metadata = { title: "Nueva contraseña" };

export default async function ClaveNueva() {
  if (!conectado) return <SinConexion />;
  await exigirSesion("/clave-nueva");
  return (
    <Pagina titulo="Elige una contraseña nueva">
      <Formulario accion={cambiarClave} botones={[{ texto: "Guardar contraseña" }]} limpiar>
        <Campo etiqueta="Contraseña nueva" ayuda="Al menos 8 caracteres." name="clave" type="password" autoComplete="new-password" minLength={8} required />
      </Formulario>
    </Pagina>
  );
}
