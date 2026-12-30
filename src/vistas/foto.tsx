"use client";

import { useEffect, ViewTransition } from "react";
import Link from "next/link";
import { Compartir } from "@/componentes/compartir";
import { Espera, NoEncontrada } from "@/componentes/estados";
import { Galeria } from "@/componentes/galeria";
import { Visor } from "@/componentes/visor";
import { Comentarios, MeGusta, ReportarFoto } from "@/componentes/participacion";
import { useSesion } from "@/componentes/sesion";
import { useCarga } from "@/lib/carga";
import { leerFicha, type Ficha } from "@/lib/lecturas";
import { conectado } from "@/lib/supabase/config";
import { textoAnio } from "@/lib/tipos";

function Dato({ nombre, children }: { nombre: string; children: React.ReactNode }) {
  return (
    <div className="grid grid-cols-[7.5rem_1fr] gap-3 border-b border-linea py-3">
      <dt className="text-gris">{nombre}</dt>
      <dd>{children}</dd>
    </div>
  );
}

export function VistaFoto({ slug, inicial }: { slug: string; inicial?: Ficha }) {
  const { datos } = useCarga(`foto:${slug}`, () => leerFicha(slug), inicial);
  const { sesion } = useSesion();
  const titulo = !inicial && datos ? `${datos.foto.titulo}, ${datos.foto.ciudadNombre} | Antaño` : "";
  useEffect(() => { if (titulo) document.title = titulo; }, [titulo]);

  if (datos === undefined) return <Espera />;
  if (!datos) return <NoEncontrada />;
  const { foto, relacionadas, vecinas: { anterior, siguiente }, albumes } = datos;
  const enlace = "text-trazo underline underline-offset-4 hover:no-underline";

  return (
    <article>
      <div>
        <div className="mx-auto max-w-[86rem] px-4 pb-7 pt-3 sm:px-6 sm:pb-9">
          <ViewTransition name={`foto-${foto.id}`} share="foto" default="none">
            <Visor src={foto.imagen} titulo={foto.titulo} ancho={foto.ancho} alto={foto.alto} />
          </ViewTransition>
        </div>
      </div>

      <div className="mx-auto max-w-[86rem] px-4 sm:px-6">
        <nav aria-label="Otras fotos" className="flex justify-between gap-4 border-b border-linea py-2">
          {anterior ? <Link href={`/foto/${anterior.slug}`} className={`py-2 ${enlace}`}>Foto anterior</Link> : <span />}
          {siguiente && <Link href={`/foto/${siguiente.slug}`} className={`py-2 ${enlace}`}>Foto siguiente</Link>}
        </nav>

        <div className="mt-8 grid gap-10 lg:grid-cols-[7fr_5fr] lg:gap-14">
          <div>
            <h1 className="text-4xl sm:text-5xl">{foto.titulo}</h1>
            <p className="mt-2 text-lg text-gris">
              {foto.ciudadNombre}, {textoAnio(foto).toLowerCase()}
            </p>
            {foto.descripcion && <p className="mt-6 max-w-prose whitespace-pre-line break-words leading-relaxed">{foto.descripcion}</p>}
            {foto.etiquetas.length > 0 && <h2 className="mt-8 text-xl">Etiquetas</h2>}
            <ul className="mt-3 flex flex-wrap gap-2">
              {foto.etiquetas.map((etiqueta) => (
                <li key={etiqueta}>
                  <Link
                    href={`/explorar?etiqueta=${encodeURIComponent(etiqueta)}`}
                    className="block rounded-full border border-trazo px-3.5 py-2 text-trazo hover:bg-trazo hover:text-hoja"
                  >
                    {etiqueta}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <dl className="reverso px-5 py-2 sm:px-7 sm:py-4 [&>div:last-child]:border-0">
              <Dato nombre="Año">
                <Link href={`/explorar?decada=${foto.decada}`} className={enlace}>{textoAnio(foto)}</Link>
              </Dato>
              <Dato nombre="Ciudad">
                <Link href={`/explorar?ciudad=${foto.ciudad}`} className={enlace}>{foto.ciudadNombre}</Link>
              </Dato>
              {foto.lugar && <Dato nombre="Lugar">{foto.lugar}</Dato>}
              {foto.lat !== null && (
                <Dato nombre="Ubicación">
                  <Link href={`/mapa?foto=${foto.slug}`} className={enlace}>Ver en el mapa</Link>
                </Dato>
              )}
              <Dato nombre="Autor">{foto.autor || "Sin identificar"}</Dato>
              <Dato nombre="Aportada por">
                {foto.aportanteUsuario ? <Link href={`/u?de=${foto.aportanteUsuario}`} className={enlace}>{foto.aportante}</Link> : foto.aportante}
              </Dato>
              {albumes.length > 0 && (
                <Dato nombre={albumes.length === 1 ? "Álbum" : "Álbumes"}>
                  <span className="flex flex-col items-start gap-1">
                    {albumes.map((album) => <Link key={album.slug} href={`/albumes/${album.slug}`} className={enlace}>{album.titulo}</Link>)}
                  </span>
                </Dato>
              )}
              <Dato nombre="Uso">{foto.licencia}</Dato>
              <Dato nombre="Código">{foto.codigo}</Dato>
            </dl>
            <div className="mt-5 flex flex-wrap items-start gap-3">
              {conectado && <MeGusta foto={foto} />}
              <Compartir titulo={`${foto.titulo}, ${foto.ciudadNombre}`} />
            </div>
            {conectado && <div className="mt-3"><ReportarFoto foto={foto} /></div>}
            {sesion?.esEquipo && <Link href={`/admin/foto?id=${foto.id}`} className={`inline-block py-2 font-semibold ${enlace}`}>Editar o retirar (equipo)</Link>}
          </div>
        </div>

        {conectado && <Comentarios foto={foto} />}

        {relacionadas.length > 0 && (
          <section className="mt-16" aria-labelledby="relacionadas">
            <h2 id="relacionadas" className="mb-5 text-3xl sm:text-4xl">Fotos relacionadas</h2>
            <Galeria fotos={relacionadas} pareja />
          </section>
        )}
      </div>
    </article>
  );
}
