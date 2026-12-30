"use client";

import Image from "next/image";
import Link from "next/link";
import { Buscador } from "@/componentes/buscador";
import { Galeria } from "@/componentes/galeria";
import { Estante } from "@/componentes/estante";
import { Portada } from "@/componentes/portada";
import { ListaAlbumes, textoFotos } from "@/componentes/tarjeta-album";
import { useCarga } from "@/lib/carga";
import { leerInicio, type Inicio } from "@/lib/lecturas";
import { conectado } from "@/lib/supabase/config";

const verTodo = "inline-block py-1.5 text-lg font-medium text-acento underline-offset-4 hover:underline";

export function VistaInicio({ inicial }: { inicial: Inicio }) {
  const { datos = inicial } = useCarga("inicio", leerInicio, inicial);
  const { recientes, resumen: { ciudades, decadas }, albumes } = datos;
  // Las mas nuevas, una por ciudad, para que la portada recorra el pais.
  const portada = recientes.fotos.filter((foto, i, todas) => todas.findIndex((otra) => otra.ciudad === foto.ciudad) === i).slice(0, 5);

  return (
    <>
      {portada.length > 0 && <Portada key={portada.map((foto) => foto.id).join()} fotos={portada} />}
      <section className="mx-auto max-w-[86rem] px-4 pt-9 text-center sm:px-6 sm:pt-12" aria-label="Buscar en el archivo">
        {portada.length === 0 && <h1 className="mb-4 text-[clamp(2.9rem,6.4vw,5.5rem)] leading-none">Así era Chile</h1>}
        <p className="mx-auto max-w-3xl text-balance text-lg text-gris sm:text-xl">
          Busca cómo era tu ciudad, o comparte las fotos antiguas que guardas en casa.
        </p>
        <div className="mt-5 flex justify-center"><Buscador /></div>
      </section>

      {recientes.total === 0 && (
        <p className="mx-auto mt-12 max-w-[86rem] px-4 text-lg text-gris sm:px-6">
          Todavía no hay fotos publicadas. La tuya puede ser la primera.
        </p>
      )}
      {recientes.total > 0 && <>

      <Estante id="decadas" titulo="Elige una década" enlace={<Link href="/explorar?orden=antiguas" className={verTodo}>Ver desde la más antigua</Link>}>
        <ul>
          {decadas.map(({ decada, cantidad, imagen }) => (
            <li key={decada} style={{ "--alto": "14rem", "--razon": 0.82 } as React.CSSProperties}>
              <Link href={`/explorar?decada=${decada}`} className="group block">
                <span className="copia h-(--alto)"><Image src={imagen} alt="" fill sizes="200px" className="object-cover" /></span>
                <span className="mt-3 block font-titulo text-2xl font-semibold tracking-[-0.02em]">{decada}</span>
                <span className="block text-sm text-gris">{textoFotos(cantidad)}</span>
              </Link>
            </li>
          ))}
        </ul>
      </Estante>

      <Estante id="recientes" titulo="Fotos recientes" enlace={<Link href="/explorar" className={verTodo}>Ver todas las fotos</Link>}>
        <Galeria fotos={recientes.fotos.slice(0, 10)} fila />
      </Estante>

      {albumes.length > 0 && (
        <section className="mx-auto mt-24 max-w-[86rem] px-4 sm:mt-32 sm:px-6" aria-labelledby="albumes">
          <h2 id="albumes" className="text-3xl sm:text-5xl">Álbumes</h2>
          <p className="mb-6 mt-2 sm:mb-8"><Link href="/albumes" className={verTodo}>Ver todos los álbumes</Link></p>
          <ListaAlbumes albumes={albumes.slice(0, 3)} />
        </section>
      )}

      {conectado && (
        <section className="mx-auto mt-24 max-w-[86rem] px-4 sm:mt-32 sm:px-6" aria-labelledby="juego">
          <div className="grid items-center gap-10 overflow-hidden rounded-[28px] bg-miel px-6 pt-10 sm:px-12 lg:grid-cols-[1.1fr_1fr] lg:pt-0">
            <div className="lg:py-20">
              <h2 id="juego" className="text-4xl sm:text-6xl sm:leading-none">¿Adivinas la década?</h2>
              <p className="mt-4 text-lg sm:text-xl">Mira cinco fotos y di de qué época son.</p>
              <Link href="/juego" className="mt-7 inline-block rounded-full bg-trazo px-8 py-3.5 text-lg font-semibold text-hoja hover:bg-trazo-fuerte">Jugar</Link>
            </div>
            <div className="flex items-end justify-center gap-3 self-end sm:gap-4" aria-hidden="true">
              {decadas.filter((_, i) => i % 3 === 1).slice(0, 3).map(({ decada, imagen }, i) => (
                <span key={decada} className={`relative flex-1 overflow-hidden rounded-t-[18px] ${["h-40 sm:h-64", "h-52 sm:h-80", "h-32 sm:h-52"][i]}`}>
                  <Image src={imagen} alt="" fill sizes="(min-width: 64rem) 240px, 33vw" className="object-cover" />
                </span>
              ))}
            </div>
          </div>
        </section>
      )}

      <section className="mx-auto mt-24 max-w-[86rem] px-4 sm:mt-32 sm:px-6" aria-labelledby="ciudades">
        <h2 id="ciudades" className="text-3xl sm:text-5xl">Busca tu ciudad</h2>
        <p className="mt-2"><Link href="/mapa" className={verTodo}>Ver el mapa</Link></p>
        <ul className="mt-6 grid grid-cols-2 gap-x-5 sm:mt-8 sm:grid-cols-3 lg:grid-cols-4">
          {ciudades.map((ciudad) => (
            <li key={ciudad.slug}>
              <Link href={`/explorar?ciudad=${ciudad.slug}`} className="flex items-baseline justify-between gap-2 border-b border-linea py-4 text-lg font-semibold tracking-[-0.015em] hover:text-acento sm:text-xl">
                {ciudad.nombre}
                <span className="text-base font-normal text-gris">
                  {ciudad.cantidad}<span className="sr-only">{ciudad.cantidad === 1 ? " foto" : " fotos"}</span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <section className="mx-auto mt-24 max-w-3xl px-4 text-center sm:mt-32 sm:px-6" aria-labelledby="aportar">
        <h2 id="aportar" className="text-4xl sm:text-6xl sm:leading-none">Hay más Chile guardado en tu casa</h2>
        <p className="mx-auto mt-4 max-w-3xl text-balance text-lg text-gris sm:text-xl">Busca esa caja de fotos y comparte una. La revisamos antes de publicarla.</p>
        <Link href="/subir" className="mt-7 inline-block rounded-full bg-acento px-8 py-3.5 text-lg font-semibold text-hoja hover:bg-acento-fuerte">Sube tu foto</Link>
      </section>
      </>}
    </>
  );
}
