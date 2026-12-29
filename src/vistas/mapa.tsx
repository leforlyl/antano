"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useMemo } from "react";
import { Espera } from "@/componentes/estados";
import { Filtros } from "@/componentes/filtros";
import { MapaFotos } from "@/componentes/mapa-fotos";
import { useCarga } from "@/lib/carga";
import { leerFiltros, rutaConFiltros, uno } from "@/lib/filtros-url";
import { aFotoMapa, fotosMapa, obtenerFoto, resumenArchivo } from "@/lib/fotos";

const enlace = "font-semibold text-trazo underline underline-offset-4";

export function VistaMapa() {
  const parametros = Object.fromEntries(useSearchParams());
  const filtros = leerFiltros(parametros);
  const pedida = uno(parametros.foto);
  const { datos, cargando } = useCarga(JSON.stringify([filtros, pedida]), async () => {
    const [mapa, foto] = await Promise.all([fotosMapa(filtros), pedida ? obtenerFoto(pedida) : null]);
    return { mapa, foto };
  });
  const { datos: resumen } = useCarga("resumen", resumenArchivo);
  // El mapa se vuelve a encuadrar si cambia la lista: se conserva la misma mientras no cambien los datos.
  const lista = useMemo(() => {
    if (!datos) return null;
    const { mapa, foto } = datos;
    const inicial = foto && foto.lat !== null && foto.lng !== null ? foto : null;
    // Si la foto pedida es muy antigua en el archivo, puede no venir entre las mas recientes.
    const fotos = inicial && !mapa.fotos.some((f) => f.slug === inicial.slug) ? [aFotoMapa(inicial), ...mapa.fotos] : mapa.fotos;
    return { mapa, inicial, fotos };
  }, [datos]);
  if (!lista || !resumen) return <Espera />;
  const { mapa, inicial, fotos } = lista;
  const { ubicadas, sinLugar } = mapa;
  const { ciudades, decadas, etiquetas } = resumen;

  return (
    <div className="mx-auto max-w-[86rem] px-4 pt-6 sm:px-6 sm:pt-8" aria-busy={cargando}>
      <h1 className="text-4xl sm:text-5xl">Mapa de fotos</h1>
      <Filtros
        key={JSON.stringify(filtros)}
        ruta="/mapa"
        valores={filtros}
        ciudades={ciudades.map(({ slug, nombre }) => ({ valor: slug, texto: nombre }))}
        decadas={decadas.map(({ decada }) => ({ valor: String(decada), texto: String(decada) }))}
        etiquetas={etiquetas}
      />
      <div className="mb-3 mt-4 flex flex-wrap items-center justify-between gap-x-6">
        <p role="status" className="text-gris">
          {ubicadas === 0 && (sinLugar ? "Ninguna de estas fotos tiene su lugar marcado" : "No hay fotos con esos filtros")}
          {ubicadas === 1 && "1 foto en el mapa"}
          {ubicadas > 1 && `${ubicadas.toLocaleString("es-CL")} fotos en el mapa`}
          {ubicadas > 0 && sinLugar > 0 && `, y ${sinLugar.toLocaleString("es-CL")} más sin lugar marcado`}
        </p>
        {ubicadas + sinLugar > 0 && (
          <Link href={rutaConFiltros("/explorar", filtros)} className={`py-2 ${enlace}`}>
            Ver como lista
          </Link>
        )}
      </div>
      {ubicadas > mapa.fotos.length && (
        <p className="mb-3 text-gris">
          Mostramos las {mapa.fotos.length.toLocaleString("es-CL")} más recientes. Elige una ciudad o una década para ver el resto.
        </p>
      )}
      <MapaFotos key={inicial?.slug} fotos={fotos} inicial={inicial?.slug} />
      <p className="mt-3 text-gris">
        Toca una foto para verla. Los números indican cuántas hay cerca. ¿Tienes una de otro lugar? <Link href="/subir" className={enlace}>Súbela</Link>.
      </p>
    </div>
  );
}
