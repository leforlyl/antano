import type { Metadata } from "next";
import Link from "next/link";
import { SinConexion } from "@/componentes/campos";
import { ListaAlbumes } from "@/componentes/tarjeta-album";
import { listarAlbumes } from "@/lib/albumes";
import { conectado } from "@/lib/supabase/config";

export const metadata: Metadata = { title: "Álbumes", description: "Fotos antiguas de Chile reunidas por tema." };

export default async function Albumes() {
  if (!conectado) return <SinConexion />;
  const albumes = await listarAlbumes();
  return (
    <div className="mx-auto max-w-[86rem] px-4 pt-8 sm:px-6">
      <h1 className="text-4xl sm:text-5xl">Álbumes</h1>
      <p className="mt-2 text-lg text-gris">Fotos del archivo reunidas por tema.</p>
      <div className="mt-8">
        {albumes.length ? <ListaAlbumes albumes={albumes} /> : (
          <p>
            Todavía no hay álbumes publicados. Mientras tanto, puedes{" "}
            <Link href="/explorar" className="font-semibold text-trazo underline underline-offset-4">explorar las fotos</Link>.
          </p>
        )}
      </div>
    </div>
  );
}
