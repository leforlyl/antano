import type { Metadata } from "next";
import { Suspense } from "react";
import { Espera } from "@/componentes/estados";
import { VistaMapa } from "@/vistas/mapa";

export const metadata: Metadata = { title: "Mapa de fotos", description: "Recorre el mapa de Chile y mira las fotos antiguas de cada lugar." };

export default function Pagina() {
  return <Suspense fallback={<Espera />}><VistaMapa /></Suspense>;
}
