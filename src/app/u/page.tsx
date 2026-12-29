import type { Metadata } from "next";
import { Suspense } from "react";
import { SinConexion } from "@/componentes/campos";
import { Espera } from "@/componentes/estados";
import { conectado } from "@/lib/supabase/config";
import { VistaPerfilPublico } from "@/vistas/perfil-publico";

export const metadata: Metadata = { title: "Perfil" };

export default function Pagina() {
  if (!conectado) return <SinConexion />;
  return <Suspense fallback={<Espera />}><VistaPerfilPublico /></Suspense>;
}
