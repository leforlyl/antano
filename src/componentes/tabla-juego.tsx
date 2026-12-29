"use client";

import { useCarga } from "@/lib/carga";
import { leerPuntajes } from "@/lib/juego";
import { TablaPuntajes } from "./puntajes";

export function PuntajesJuego() {
  const { datos } = useCarga("puntajes", leerPuntajes);
  return datos ? <TablaPuntajes puntajes={datos} /> : <p role="status" className="text-gris">Cargando…</p>;
}
