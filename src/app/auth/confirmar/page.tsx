import type { Metadata } from "next";
import { Suspense } from "react";
import { Espera } from "@/componentes/estados";
import { VistaConfirmar } from "@/vistas/confirmar";

export const metadata: Metadata = { title: "Confirmar", robots: { index: false } };

export default function Pagina() {
  return <Suspense fallback={<Espera />}><VistaConfirmar /></Suspense>;
}
