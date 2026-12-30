"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Espera, NoEncontrada } from "@/componentes/estados";
import { Galeria } from "@/componentes/galeria";
import { useCarga } from "@/lib/carga";
import { numero } from "@/lib/filtros-url";
import { buscarFotos } from "@/lib/fotos";
import { cliente } from "@/lib/supabase/cliente";

async function leer(usuario: string, pagina: number) {
  const { data: perfil } = await cliente().from("perfiles").select("id, nombre, biografia, creado_en").eq("usuario", usuario).maybeSingle();
  return perfil && { perfil, resultado: await buscarFotos({ aportante: perfil.id, pagina }) };
}

export function VistaPerfilPublico() {
  const consulta = useSearchParams();
  const usuario = consulta.get("de") ?? "";
  const pagina = numero(consulta.get("pagina") ?? undefined) ?? 1;
  const { datos } = useCarga(`${usuario}:${pagina}`, () => leer(usuario, pagina));
  if (datos === undefined) return <Espera />;
  if (!datos) return <NoEncontrada />;
  const { perfil, resultado } = datos;
  const estilo = "rounded-full border border-trazo px-5 py-3 font-semibold text-trazo hover:bg-trazo hover:text-hoja";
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
          {resultado.pagina > 1 && <Link className={estilo} href={`/u?de=${usuario}&pagina=${resultado.pagina - 1}`}>Anterior</Link>}
          <span>Página {resultado.pagina} de {resultado.paginas}</span>
          {resultado.pagina < resultado.paginas && <Link className={estilo} href={`/u?de=${usuario}&pagina=${resultado.pagina + 1}`}>Siguiente</Link>}
        </nav>
      )}
    </div>
  );
}
