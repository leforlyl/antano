"use client";

import Link from "next/link";
import { useEffect } from "react";
import { Compartir } from "@/componentes/compartir";
import { Espera, NoEncontrada } from "@/componentes/estados";
import { Galeria } from "@/componentes/galeria";
import { textoFotos } from "@/componentes/tarjeta-album";
import { useSesion } from "@/componentes/sesion";
import { useCarga } from "@/lib/carga";
import { leerAlbum, type PaginaAlbum } from "@/lib/lecturas";

const enlace = "font-semibold text-trazo underline underline-offset-4";

export function VistaAlbum({ slug, inicial }: { slug: string; inicial?: PaginaAlbum }) {
  const { datos } = useCarga(`album:${slug}`, () => leerAlbum(slug), inicial);
  const { sesion } = useSesion();
  const titulo = !inicial && datos ? `${datos.album.titulo} | Antaño` : "";
  useEffect(() => { if (titulo) document.title = titulo; }, [titulo]);
  if (datos === undefined) return <Espera />;
  if (!datos) return <NoEncontrada />;
  const { album, fotos } = datos;
  return (
    <div className="mx-auto max-w-[86rem] px-4 pt-8 sm:px-6">
      <Link href="/albumes" className={enlace}>Todos los álbumes</Link>
      <h1 className="mt-4 break-words text-4xl sm:text-5xl">{album.titulo}</h1>
      <p className="mt-1 text-gris">{textoFotos(fotos.length)}{!album.publicado && ". Borrador: solo lo ve el equipo"}</p>
      {album.descripcion && <p className="mt-4 max-w-prose whitespace-pre-line break-words">{album.descripcion}</p>}
      <div className="mt-5 flex flex-wrap items-center gap-5">
        {album.publicado && <Compartir titulo={album.titulo} />}
        {sesion?.esEquipo && <Link href={`/admin/album?id=${album.id}`} className={enlace}>Editar álbum</Link>}
      </div>
      <div className="mt-8">
        {fotos.length ? <Galeria fotos={fotos} prioritaria /> : <p>Este álbum aún no tiene fotos.</p>}
      </div>
    </div>
  );
}
