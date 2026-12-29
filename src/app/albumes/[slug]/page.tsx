import type { Metadata } from "next";
import { listarAlbumes } from "@/lib/albumes";
import { leerAlbum } from "@/lib/lecturas";
import { conectado } from "@/lib/supabase/config";
import { VistaAlbum } from "@/vistas/album";

export const dynamicParams = false;

/** Una pagina lista por album. El sitio fijo exige al menos una, aunque todavia no haya albumes. */
export async function generateStaticParams() {
  const slugs = conectado ? (await listarAlbumes()).map(({ slug }) => ({ slug })) : [];
  return slugs.length ? slugs : [{ slug: "-" }];
}

export async function generateMetadata({ params }: PageProps<"/albumes/[slug]">): Promise<Metadata> {
  const datos = await leerAlbum((await params).slug);
  if (!datos) return { title: "Álbum no encontrado" };
  return { title: datos.album.titulo, description: datos.album.descripcion || undefined };
}

export default async function PaginaAlbum({ params }: PageProps<"/albumes/[slug]">) {
  const { slug } = await params;
  return <VistaAlbum slug={slug} inicial={await leerAlbum(slug)} />;
}
