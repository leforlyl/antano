import type { Filtros } from "./tipos";

type Parametros = Record<string, string | string[] | undefined>;

export const uno = (valor: string | string[] | undefined) => (Array.isArray(valor) ? valor[0] : valor)?.trim() || undefined;

export function numero(valor: string | undefined) {
  return valor && /^\d{1,4}$/.test(valor) ? Number(valor) : undefined;
}

/** Filtros que comparten Explorar y Mapa, leidos de la direccion. */
export function leerFiltros(parametros: Parametros) {
  return {
    q: uno(parametros.q)?.slice(0, 100),
    ciudad: uno(parametros.ciudad),
    decada: numero(uno(parametros.decada)),
    etiqueta: uno(parametros.etiqueta),
  };
}

export function rutaConFiltros(base: string, filtros: Filtros) {
  const consulta = new URLSearchParams();
  for (const [clave, valor] of Object.entries(filtros)) {
    if (valor !== undefined && valor !== "recientes" && !(clave === "pagina" && valor === 1)) consulta.set(clave, String(valor));
  }
  return consulta.size ? `${base}?${consulta}` : base;
}
