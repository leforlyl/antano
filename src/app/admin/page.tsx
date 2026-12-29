import { Suspense } from "react";
import { Espera, NoEncontrada } from "@/componentes/estados";
import { conectado } from "@/lib/supabase/config";
import { VistaAdmin } from "@/vistas/admin";

export default function Pagina() {
  if (!conectado) return <NoEncontrada />;
  return <Suspense fallback={<Espera />}><VistaAdmin /></Suspense>;
}
