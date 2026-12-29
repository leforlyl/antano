import type { Metadata } from "next";
import { recuperar } from "@/app/acciones/cuenta";
import { Campo, Pagina, SinConexion } from "@/componentes/campos";
import { Formulario } from "@/componentes/formulario";
import { conectado } from "@/lib/supabase/config";

export const metadata: Metadata = { title: "Recuperar contraseña" };

export default function Recuperar() {
  if (!conectado) return <SinConexion />;
  return (
    <Pagina titulo="Recuperar contraseña" bajada="Te enviaremos un enlace para elegir una nueva.">
      <Formulario accion={recuperar} botones={[{ texto: "Enviar enlace" }]}>
        <Campo etiqueta="Correo" name="correo" type="email" autoComplete="email" required />
      </Formulario>
    </Pagina>
  );
}
