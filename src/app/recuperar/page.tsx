import type { Metadata } from "next";
import { Suspense } from "react";
import { SinConexion } from "@/componentes/campos";
import { Espera } from "@/componentes/estados";
import { conectado } from "@/lib/supabase/config";
import { VistaRecuperar } from "@/vistas/recuperar";

export const metadata: Metadata = { title: "Recuperar contraseña" };

export default function Pagina() {
  if (!conectado) return <SinConexion />;
  return <Suspense fallback={<Espera />}><VistaRecuperar /></Suspense>;
}
