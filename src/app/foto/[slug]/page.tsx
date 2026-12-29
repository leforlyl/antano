import type { Metadata } from "next";
import { obtenerFoto, todosLosSlugs } from "@/lib/fotos";
import { leerFicha } from "@/lib/lecturas";
import { SITIO_URL } from "@/lib/supabase/config";
import { textoAnio } from "@/lib/tipos";
import { VistaFoto } from "@/vistas/foto";

export const dynamicParams = false;

/** Una pagina lista por foto, para que al compartirla se vea su imagen. */
export async function generateStaticParams() {
  const slugs = (await todosLosSlugs()).map((slug) => ({ slug }));
  return slugs.length ? slugs : [{ slug: "-" }];
}

export async function generateMetadata({ params }: PageProps<"/foto/[slug]">): Promise<Metadata> {
  const foto = await obtenerFoto((await params).slug);
  if (!foto) return { title: "Foto no encontrada" };
  const title = `${foto.titulo}, ${foto.ciudadNombre}`;
  const description = `${textoAnio(foto)}. ${foto.lugar}, ${foto.ciudadNombre}.`;
  // La ruta ya incluye la carpeta del sitio: se arma completa para no repetirla.
  const url = new URL(foto.imagen, SITIO_URL).href;
  return { title, description, openGraph: { title, description, images: [{ url, width: foto.ancho, height: foto.alto }] } };
}

export default async function FichaFoto({ params }: PageProps<"/foto/[slug]">) {
  const { slug } = await params;
  return <VistaFoto slug={slug} inicial={await leerFicha(slug)} />;
}
