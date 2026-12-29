"use client";

import Link from "next/link";
import { ListaAlbumes } from "@/componentes/tarjeta-album";
import { listarAlbumes, type AlbumConPortada } from "@/lib/albumes";
import { useCarga } from "@/lib/carga";

export function VistaAlbumes({ inicial }: { inicial: AlbumConPortada[] }) {
  const { datos: albumes = inicial } = useCarga("albumes", () => listarAlbumes(), inicial);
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
