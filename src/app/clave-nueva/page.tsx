import type { Metadata } from "next";
import { Suspense } from "react";
import { SinConexion } from "@/componentes/campos";
import { Espera } from "@/componentes/estados";
import { conectado } from "@/lib/supabase/config";
import { VistaClaveNueva } from "@/vistas/clave-nueva";

export const metadata: Metadata = { title: "Nueva contraseña" };

export default function Pagina() {
  if (!conectado) return <SinConexion />;
  return <Suspense fallback={<Espera />}><VistaClaveNueva /></Suspense>;
}
