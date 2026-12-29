import { Suspense } from "react";
import { Espera, NoEncontrada } from "@/componentes/estados";
import { conectado } from "@/lib/supabase/config";
import { VistaAdminAlbumes } from "@/vistas/admin-albumes";

export default function Pagina() {
  if (!conectado) return <NoEncontrada />;
  return <Suspense fallback={<Espera />}><VistaAdminAlbumes /></Suspense>;
}
