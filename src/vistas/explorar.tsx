"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Espera } from "@/componentes/estados";
import { Filtros } from "@/componentes/filtros";
import { Galeria } from "@/componentes/galeria";
import { useCarga } from "@/lib/carga";
import { buscarFotos, resumenArchivo } from "@/lib/fotos";
import { leerFiltros, numero, rutaConFiltros, uno } from "@/lib/filtros-url";
import type { Orden } from "@/lib/tipos";

export function VistaExplorar() {
  const parametros = Object.fromEntries(useSearchParams());
  const ordenPedido = uno(parametros.orden);
  const orden: Orden = ordenPedido === "antiguas" || ordenPedido === "modernas" ? ordenPedido : "recientes";
  const comunes = leerFiltros(parametros);
  const filtros = { ...comunes, orden };
  const pedido = { ...filtros, pagina: numero(uno(parametros.pagina)) };
  const { datos: resultado, cargando } = useCarga(JSON.stringify(pedido), () => buscarFotos(pedido));
  const { datos: resumen } = useCarga("resumen", resumenArchivo);
  if (!resultado || !resumen) return <Espera />;
  const { ciudades, decadas, etiquetas } = resumen;

  const enlacePagina = (pagina: number) => rutaConFiltros("/explorar", { ...filtros, pagina });
  const estiloPagina = "rounded-full border border-trazo px-5 py-3 font-semibold text-trazo hover:bg-trazo hover:text-hoja";

  return (
    <div className="mx-auto max-w-[86rem] px-4 pt-8 sm:px-6" aria-busy={cargando}>
      <h1 className="text-4xl sm:text-5xl">Explorar fotos</h1>
      <Filtros
        key={JSON.stringify(filtros)}
        valores={filtros}
        ciudades={ciudades.map(({ slug, nombre }) => ({ valor: slug, texto: nombre }))}
        decadas={decadas.map(({ decada }) => ({ valor: String(decada), texto: `Década de ${decada}` }))}
        etiquetas={etiquetas}
      />
      <div className="mb-5 mt-6 flex flex-wrap items-center justify-between gap-x-6">
        <p role="status" className="text-gris">
          {resultado.total === 1 ? "1 foto encontrada" : `${resultado.total} fotos encontradas`}
        </p>
        {resultado.total > 0 && (
          <Link href={rutaConFiltros("/mapa", comunes)} className="py-2 font-semibold text-trazo underline underline-offset-4">
            Ver en el mapa
          </Link>
        )}
      </div>
      {resultado.total > 0 ? (
        <Galeria fotos={resultado.fotos} prioritaria />
      ) : (
        <div className="border border-linea bg-hoja px-5 py-10">
          <h2 className="text-2xl">No hay fotos con esos filtros</h2>
          <p className="mt-2 text-gris">Prueba con menos palabras o quita la ciudad o la década.</p>
          <Link href="/explorar" className="mt-4 inline-block py-2 font-semibold text-trazo underline underline-offset-4">
            Quitar todos los filtros
          </Link>
        </div>
      )}
      {resultado.paginas > 1 && (
        <nav aria-label="Páginas" className="mt-10 flex flex-wrap items-center justify-center gap-4">
          {resultado.pagina > 1 && <Link className={estiloPagina} href={enlacePagina(resultado.pagina - 1)}>Anterior</Link>}
          <span>Página {resultado.pagina} de {resultado.paginas}</span>
          {resultado.pagina < resultado.paginas && <Link className={estiloPagina} href={enlacePagina(resultado.pagina + 1)}>Siguiente</Link>}
        </nav>
      )}
    </div>
  );
}
