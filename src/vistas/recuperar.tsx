"use client";

import { recuperar } from "@/app/acciones/cuenta";
import { Campo, Pagina } from "@/componentes/campos";
import { Formulario } from "@/componentes/formulario";

export function VistaRecuperar() {
  return (
    <Pagina titulo="Recuperar contraseña" bajada="Te enviaremos un enlace para elegir una nueva.">
      <Formulario accion={recuperar} botones={[{ texto: "Enviar enlace" }]}>
        <Campo etiqueta="Correo" name="correo" type="email" autoComplete="email" required />
      </Formulario>
    </Pagina>
  );
}
