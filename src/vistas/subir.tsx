"use client";

import { Pagina } from "@/componentes/campos";
import { Espera } from "@/componentes/estados";
import { ConSesion } from "@/componentes/sesion";
import { SubirFoto } from "@/componentes/subir-foto";
import { useCarga } from "@/lib/carga";
import { listarCiudades } from "@/lib/ciudades";

export function VistaSubir() {
  const { datos: ciudades } = useCarga("ciudades", listarCiudades);
  return (
    <ConSesion volver="/subir">{(sesion) => !ciudades ? <Espera /> : (
    <Pagina titulo="Sube tu foto" bajada="Revisamos cada foto antes de publicarla. Podrás ver cómo va en tu perfil.">
      <SubirFoto usuarioId={sesion.id} ciudades={ciudades} />
    </Pagina>
    )}</ConSesion>
  );
}
