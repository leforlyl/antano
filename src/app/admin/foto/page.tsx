import { Suspense } from "react";
import { Espera, NoEncontrada } from "@/componentes/estados";
import { conectado } from "@/lib/supabase/config";
import { VistaAdminFoto } from "@/vistas/admin-foto";

export default function Pagina() {
  if (!conectado) return <NoEncontrada />;
  return <Suspense fallback={<Espera />}><VistaAdminFoto /></Suspense>;
}
