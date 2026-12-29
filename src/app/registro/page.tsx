import type { Metadata } from "next";
import { Suspense } from "react";
import { SinConexion } from "@/componentes/campos";
import { Espera } from "@/componentes/estados";
import { conectado } from "@/lib/supabase/config";
import { VistaRegistro } from "@/vistas/registro";

export const metadata: Metadata = { title: "Crear cuenta" };

export default function Pagina() {
  if (!conectado) return <SinConexion />;
  return <Suspense fallback={<Espera />}><VistaRegistro /></Suspense>;
}
