import Image from "next/image";
import Link from "next/link";
import { Buscador } from "@/componentes/buscador";
import { Galeria } from "@/componentes/galeria";
import { PilaFotos } from "@/componentes/pila-fotos";
import { ListaAlbumes } from "@/componentes/tarjeta-album";
import { listarAlbumes } from "@/lib/albumes";
import { buscarFotos, fotoDestacada, resumenArchivo } from "@/lib/fotos";
import { conectado } from "@/lib/supabase/config";
import { textoAnio } from "@/lib/tipos";

export default async function Inicio() {
  const [destacada, recientes, { ciudades, decadas }, albumes] = await Promise.all([
    fotoDestacada(),
    buscarFotos(),
    resumenArchivo(),
    conectado ? listarAlbumes() : [],
  ]);

  // Arriba va la destacada con otras que no se repitan en "Fotos recientes", si alcanzan.
  const orden = [...(destacada ? [destacada] : []), ...recientes.fotos.slice(8), ...recientes.fotos.slice(0, 8)];
  const pila = orden
    .filter((foto, i) => orden.findIndex((otra) => otra.id === foto.id) === i)
    .slice(0, 6)
    .map((foto) => ({
      slug: foto.slug, titulo: foto.titulo, imagen: foto.imagen, ancho: foto.ancho, alto: foto.alto,
      detalle: `${foto.ciudadNombre}, ${textoAnio(foto).toLowerCase()}`,
    }));

  return (
    <>
      <section className="mx-auto grid max-w-[86rem] gap-10 px-4 pt-6 sm:px-6 lg:min-h-[min(calc(100dvh-5.5rem),54rem)] lg:grid-cols-[1fr_1.1fr] lg:items-center lg:gap-16 lg:pt-0">
        <div>
          <h1 className="text-[clamp(2.6rem,5.6vw,5.5rem)] leading-[1.02] tracking-[-0.035em]">El Chile que quedó en los álbumes de familia</h1>
          <p className="mt-6 max-w-md text-lg text-gris sm:text-xl">
            Busca cómo era tu ciudad, o comparte las fotos antiguas que guardas en casa.
          </p>
          <div className="mt-8">
            <Buscador />
          </div>
          <Link
            href="/subir"
            className="mt-4 inline-block rounded-xl bg-acento px-6 py-3.5 font-semibold text-hoja hover:bg-acento-fuerte"
          >
            Sube tu foto
          </Link>
        </div>
        {pila.length > 0 && <PilaFotos fotos={pila} />}
      </section>

      {recientes.total === 0 && (
        <p className="mx-auto mt-12 max-w-[86rem] px-4 text-lg text-gris sm:px-6">
          Todavía no hay fotos publicadas. La tuya puede ser la primera.
        </p>
      )}
      {recientes.total > 0 && <>

      <section className="mx-auto mt-20 max-w-[86rem] sm:mt-28 px-4 sm:px-6" aria-labelledby="recientes">
        <div className="mb-8 flex items-baseline justify-between gap-4">
          <h2 id="recientes" className="text-3xl sm:text-4xl">
            Fotos recientes
          </h2>
          <Link href="/explorar" className="shrink-0 py-2 font-semibold text-trazo underline underline-offset-4">
            Ver todas
          </Link>
        </div>
        <Galeria fotos={recientes.fotos.slice(0, 8)} suelta />
      </section>

      <section className="mt-20 sm:mt-28" aria-labelledby="decadas">
        <h2 id="decadas" className="mx-auto max-w-[86rem] px-4 text-3xl sm:px-6 sm:text-5xl">
          Elige una década
        </h2>
        <ul className="tira mt-7 sm:mt-9">
          {decadas.map(({ decada, cantidad, imagen }) => (
            <li key={decada}>
              <Link href={`/explorar?decada=${decada}`}>
                <Image src={imagen} alt="" fill sizes="(min-width: 64rem) 720px, 100vw" className="object-cover" />
                <span className="absolute bottom-4 left-4 z-10 whitespace-nowrap">
                  <span className="block text-3xl font-extrabold tracking-tight text-white">{decada}</span>
                  <span className="cantidad block text-white/85">
                    {cantidad} {cantidad === 1 ? "foto" : "fotos"}
                  </span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      {albumes.length > 0 && (
        <section className="mx-auto mt-20 max-w-[86rem] sm:mt-28 px-4 sm:px-6" aria-labelledby="albumes">
          <div className="mb-8 flex items-baseline justify-between gap-4">
            <h2 id="albumes" className="text-3xl sm:text-4xl">Álbumes</h2>
            <Link href="/albumes" className="shrink-0 py-2 font-semibold text-trazo underline underline-offset-4">
              Ver todos
            </Link>
          </div>
          <ListaAlbumes albumes={albumes.slice(0, 3)} />
        </section>
      )}

      {conectado && (
        <section className="mt-20 overflow-hidden bg-acento text-lomo sm:mt-28" aria-labelledby="juego">
          <div className="mx-auto grid max-w-[86rem] items-center gap-10 px-4 py-12 sm:px-6 lg:grid-cols-[1.2fr_1fr] lg:py-16">
            <div>
              <h2 id="juego" className="text-5xl leading-none sm:text-7xl sm:leading-none">¿Adivinas la década?</h2>
              <p className="mt-5 text-lg sm:text-xl">Mira cinco fotos y di de qué época son.</p>
              <Link href="/juego" className="mt-7 inline-block rounded-xl bg-lomo px-8 py-4 text-lg font-semibold text-tinta hover:bg-hoja">Jugar</Link>
            </div>
            <div className="flex justify-center py-4" aria-hidden="true">
              {decadas.filter((_, i) => i % 3 === 1).slice(0, 3).map(({ decada, imagen }, i) => (
                <span key={decada} className={`copia w-[38%] shrink-0 ${["rotate-[-8deg]", "z-10 -mx-6 -translate-y-3 rotate-[2deg]", "rotate-[9deg]"][i]}`}>
                  <Image src={imagen} alt="" width={400} height={400} sizes="(min-width: 64rem) 240px, 40vw" className="aspect-square w-full object-cover" />
                  <span className="block pt-1.5 text-center text-lg font-extrabold leading-snug sm:text-2xl">¿?</span>
                </span>
              ))}
            </div>
          </div>
        </section>
      )}

      <section className="mx-auto mt-20 max-w-[86rem] px-4 sm:mt-28 sm:px-6" aria-labelledby="ciudades">
        <div className="flex items-baseline justify-between gap-4">
          <h2 id="ciudades" className="text-lg font-semibold tracking-normal text-gris [font-stretch:100%]">Busca tu ciudad</h2>
          <Link href="/mapa" className="shrink-0 py-2 font-semibold text-trazo underline underline-offset-4">
            Ver el mapa
          </Link>
        </div>
        <ul className="mt-3 flex flex-wrap gap-x-8 gap-y-2 sm:gap-x-12 sm:gap-y-3">
          {ciudades.map((ciudad) => (
            <li key={ciudad.slug}>
              <Link href={`/explorar?ciudad=${ciudad.slug}`} className="flex items-start gap-1.5 text-4xl font-bold tracking-[-0.03em] hover:text-acento sm:text-6xl sm:leading-tight">
                {ciudad.nombre}
                <span className="pt-1 text-sm font-medium tracking-normal text-gris sm:text-base">
                  {ciudad.cantidad}<span className="sr-only">{ciudad.cantidad === 1 ? " foto" : " fotos"}</span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </section>
      </>}
    </>
  );
}
