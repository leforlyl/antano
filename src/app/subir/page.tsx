import type { Metadata } from "next";
import { Suspense } from "react";
import { SinConexion } from "@/componentes/campos";
import { Espera } from "@/componentes/estados";
import { conectado } from "@/lib/supabase/config";
import { VistaSubir } from "@/vistas/subir";

export const metadata: Metadata = { title: "Sube tu foto" };

export default function Pagina() {
  if (!conectado) return <SinConexion />;
  return <Suspense fallback={<Espera />}><VistaSubir /></Suspense>;
}
