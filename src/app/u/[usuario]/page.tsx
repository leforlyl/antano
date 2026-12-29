import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { cache } from "react";
import { Galeria } from "@/componentes/galeria";
import { buscarFotos } from "@/lib/fotos";
import { conectado } from "@/lib/supabase/config";
import { clienteServidor } from "@/lib/supabase/servidor";

const leerPerfil = cache(async (usuario: string) => {
  if (!conectado) return null;
  const { data } = await (await clienteServidor()).from("perfiles").select("id, nombre, biografia, creado_en").eq("usuario", usuario).maybeSingle();
  return data;
});

export async function generateMetadata({ params }: PageProps<"/u/[usuario]">): Promise<Metadata> {
  const perfil = await leerPerfil((await params).usuario);
  return { title: perfil?.nombre ?? "Perfil no encontrado" };
}

export default async function PerfilPublico({ params, searchParams }: PageProps<"/u/[usuario]">) {
  const { usuario } = await params;
  const perfil = await leerPerfil(usuario);
  if (!perfil) notFound();
  const pagina = Number((await searchParams).pagina);
  const resultado = await buscarFotos({ aportante: perfil.id, pagina: Number.isInteger(pagina) ? pagina : 1 });
  const estilo = "rounded-xl border border-trazo px-5 py-3 font-semibold text-trazo hover:bg-trazo hover:text-hoja";
  return (
    <div className="mx-auto max-w-[86rem] px-4 pt-10 sm:px-6">
      <h1 className="break-words text-4xl sm:text-5xl">{perfil.nombre}</h1>
      <p className="mt-2 text-gris">
        {resultado.total === 1 ? "1 foto publicada" : `${resultado.total} fotos publicadas`}. En Antaño desde {new Date(perfil.creado_en).getFullYear()}.
      </p>
      {perfil.biografia && <p className="mt-4 max-w-prose whitespace-pre-line break-words">{perfil.biografia}</p>}
      <div className="mt-8"><Galeria fotos={resultado.fotos} prioritaria /></div>
      {resultado.paginas > 1 && (
        <nav aria-label="Páginas" className="mt-10 flex items-center justify-center gap-4">
          {resultado.pagina > 1 && <Link className={estilo} href={`/u/${usuario}?pagina=${resultado.pagina - 1}`}>Anterior</Link>}
          <span>Página {resultado.pagina} de {resultado.paginas}</span>
          {resultado.pagina < resultado.paginas && <Link className={estilo} href={`/u/${usuario}?pagina=${resultado.pagina + 1}`}>Siguiente</Link>}
        </nav>
      )}
    </div>
  );
}
