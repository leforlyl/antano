import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Compartir } from "@/componentes/compartir";
import { Galeria } from "@/componentes/galeria";
import { textoFotos } from "@/componentes/tarjeta-album";
import { fotosDeAlbum, obtenerAlbum } from "@/lib/albumes";
import { conectado } from "@/lib/supabase/config";
import { obtenerSesion } from "@/lib/supabase/servidor";

const enlace = "font-semibold text-trazo underline underline-offset-4";

export async function generateMetadata({ params }: PageProps<"/albumes/[slug]">): Promise<Metadata> {
  const album = conectado ? await obtenerAlbum((await params).slug) : null;
  if (!album) return { title: "Álbum no encontrado" };
  return { title: album.titulo, description: album.descripcion || undefined };
}

export default async function PaginaAlbum({ params }: PageProps<"/albumes/[slug]">) {
  const album = conectado ? await obtenerAlbum((await params).slug) : null;
  if (!album) notFound();
  const [fotos, sesion] = await Promise.all([fotosDeAlbum(album.id), obtenerSesion()]);
  return (
    <div className="mx-auto max-w-[86rem] px-4 pt-8 sm:px-6">
      <Link href="/albumes" className={enlace}>Todos los álbumes</Link>
      <h1 className="mt-4 break-words text-4xl sm:text-5xl">{album.titulo}</h1>
      <p className="mt-1 text-gris">{textoFotos(fotos.length)}{!album.publicado && ". Borrador: solo lo ve el equipo"}</p>
      {album.descripcion && <p className="mt-4 max-w-prose whitespace-pre-line break-words">{album.descripcion}</p>}
      <div className="mt-5 flex flex-wrap items-center gap-5">
        {album.publicado && <Compartir titulo={album.titulo} />}
        {sesion?.esEquipo && <Link href={`/admin/albumes/${album.id}`} className={enlace}>Editar álbum</Link>}
      </div>
      <div className="mt-8">
        {fotos.length ? <Galeria fotos={fotos} prioritaria /> : <p>Este álbum aún no tiene fotos.</p>}
      </div>
    </div>
  );
}
