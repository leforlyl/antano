import { Suspense } from "react";
import { Espera, NoEncontrada } from "@/componentes/estados";
import { conectado } from "@/lib/supabase/config";
import { VistaAdminAlbum } from "@/vistas/admin-album";

export default function Pagina() {
  if (!conectado) return <NoEncontrada />;
  return <Suspense fallback={<Espera />}><VistaAdminAlbum /></Suspense>;
}
