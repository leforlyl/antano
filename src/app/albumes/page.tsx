import type { Metadata } from "next";
import { SinConexion } from "@/componentes/campos";
import { listarAlbumes } from "@/lib/albumes";
import { conectado } from "@/lib/supabase/config";
import { VistaAlbumes } from "@/vistas/albumes";

export const metadata: Metadata = { title: "Álbumes", description: "Fotos antiguas de Chile reunidas por tema." };

export default async function Albumes() {
  if (!conectado) return <SinConexion />;
  return <VistaAlbumes inicial={await listarAlbumes()} />;
}
