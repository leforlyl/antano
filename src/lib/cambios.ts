import { useSyncExternalStore } from "react";

let version = 0;
const oyentes = new Set<() => void>();

const suscribir = (oyente: () => void) => {
  oyentes.add(oyente);
  return () => void oyentes.delete(oyente);
};

/** Avisa que algo se guardo: todo lo que esta en pantalla vuelve a leer sus datos. */
export function avisarCambio() {
  version++;
  for (const oyente of [...oyentes]) oyente();
}

export const versionDatos = () => version;
export const useVersion = () => useSyncExternalStore(suscribir, versionDatos, () => 0);
