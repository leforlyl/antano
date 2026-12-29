import type { Metadata } from "next";
import { Suspense } from "react";
import { SinConexion } from "@/componentes/campos";
import { Espera } from "@/componentes/estados";
import { conectado } from "@/lib/supabase/config";
import { VistaComunidad } from "@/vistas/comunidad";

export const metadata: Metadata = { title: "Comunidad", description: "Las personas que aportan fotos a Antaño." };

export default function Pagina() {
  if (!conectado) return <SinConexion />;
  return <Suspense fallback={<Espera />}><VistaComunidad /></Suspense>;
}
