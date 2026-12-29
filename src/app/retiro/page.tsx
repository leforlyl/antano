import type { Metadata } from "next";
import { Suspense } from "react";
import { Espera } from "@/componentes/estados";
import { VistaRetiro } from "@/vistas/retiro";

export const metadata: Metadata = { title: "Pedir el retiro de una foto" };

export default function Pagina() {
  return <Suspense fallback={<Espera />}><VistaRetiro /></Suspense>;
}
