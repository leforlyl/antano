"use client";

import { cambiarClave } from "@/app/acciones/cuenta";
import { Campo, Pagina } from "@/componentes/campos";
import { ConSesion } from "@/componentes/sesion";
import { Formulario } from "@/componentes/formulario";

export function VistaClaveNueva() {
  return (
    <ConSesion volver="/clave-nueva">{() => (
    <Pagina titulo="Elige una contraseña nueva">
      <Formulario accion={cambiarClave} botones={[{ texto: "Guardar contraseña" }]} limpiar>
        <Campo etiqueta="Contraseña nueva" ayuda="Al menos 8 caracteres." name="clave" type="password" autoComplete="new-password" minLength={8} required />
      </Formulario>
    </Pagina>
    )}</ConSesion>
  );
}
