"use client";

import { useSyncExternalStore } from "react";
import { Espera, NoEncontrada } from "@/componentes/estados";
import { CARPETA } from "@/lib/supabase/config";
import { VistaAlbum } from "./album";
import { VistaFoto } from "./foto";

const sinCambios = () => () => {};

/**
 * GitHub muestra esta pagina cuando no existe el archivo pedido. Una foto o un album
 * publicados despues de la ultima actualizacion del sitio todavia no tienen el suyo:
 * aqui se leen directo de la base.
 */
export function Rescate() {
  const ruta = useSyncExternalStore(sinCambios, () => location.pathname, () => null);
  if (ruta === null) return <Espera />;
  const [seccion, slug, ...resto] = ruta.slice(CARPETA.length).split("/").filter(Boolean);
  if (slug && !resto.length && /^[a-z0-9-]+$/.test(slug)) {
    if (seccion === "foto") return <VistaFoto slug={slug} />;
    if (seccion === "albumes") return <VistaAlbum slug={slug} />;
  }
  return <NoEncontrada />;
}
