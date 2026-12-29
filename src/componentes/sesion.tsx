"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { useCarga } from "@/lib/carga";
import { obtenerSesion, vigilarSesion, type Sesion } from "@/lib/sesion";
import { Espera, NoEncontrada } from "./estados";

/** "lista" es falso mientras aun no se sabe si hay alguien con sesion. */
export function useSesion() {
  const { datos } = useCarga<Sesion | null>("sesion", obtenerSesion);
  return { sesion: datos ?? null, lista: datos !== undefined };
}

export function VigilarSesion() {
  useEffect(vigilarSesion, []);
  return null;
}

/** Muestra el contenido solo con sesion; si no hay, lleva a ingresar y despues vuelve. */
export function ConSesion({ volver, children }: { volver: string; children: (sesion: Sesion) => React.ReactNode }) {
  const router = useRouter();
  const { sesion, lista } = useSesion();
  const falta = lista && !sesion;
  useEffect(() => {
    if (falta) router.replace(`/ingresar?volver=${encodeURIComponent(volver)}`);
  }, [falta, router, volver]);
  return sesion ? children(sesion) : <Espera />;
}

/** Quien no es del equipo ve "pagina no encontrada". Los datos los protege la base, no esta pantalla. */
export function SoloEquipo({ volver, children }: { volver: string; children: React.ReactNode }) {
  return <ConSesion volver={volver}>{(sesion) => (sesion.esEquipo ? children : <NoEncontrada />)}</ConSesion>;
}
