import type { Metadata } from "next";
import { Suspense } from "react";
import { Espera } from "@/componentes/estados";
import { VistaExplorar } from "@/vistas/explorar";

export const metadata: Metadata = { title: "Explorar fotos" };

export default function Pagina() {
  return <Suspense fallback={<Espera />}><VistaExplorar /></Suspense>;
}
