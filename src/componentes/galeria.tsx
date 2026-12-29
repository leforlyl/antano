import Image from "next/image";
import Link from "next/link";
import { ViewTransition } from "react";
import { textoAnio, type Foto } from "@/lib/tipos";

type Props = {
  fotos: Foto[];
  /** Recorta todas a la misma forma, para grupos cortos que deben cuadrar. */
  pareja?: boolean;
  /** Portada: en celular alterna una foto grande y dos chicas. */
  suelta?: boolean;
  /** Carga de inmediato las primeras, cuando la galeria abre la pagina. */
  prioritaria?: boolean;
};

export function Galeria({ fotos, pareja, suelta, prioritaria }: Props) {
  return (
    <ul className={`chuecas ${pareja ? "grid grid-cols-2 gap-x-4 gap-y-7 lg:grid-cols-4 lg:gap-x-7 lg:gap-y-10" : suelta ? "galeria suelta" : "galeria"}`}>
      {fotos.map((foto, i) => (
        <li key={foto.id} style={{ "--razon": foto.ancho / foto.alto } as React.CSSProperties}>
          <Link href={`/foto/${foto.slug}`} className="group block">
            <ViewTransition name={`foto-${foto.id}`} share="foto" default="none">
            <span className="copia pegada">
            <Image
              src={foto.imagen}
              alt=""
              width={foto.ancho}
              height={foto.alto}
              sizes="(min-width: 40rem) 560px, 50vw"
              loading={prioritaria && i < 4 ? "eager" : "lazy"}
              className={`aspect-square w-full bg-linea object-cover ${pareja ? "sm:aspect-[4/3]" : "sm:aspect-(--razon)"}`}
            />
            </span>
            </ViewTransition>
            <span className="mt-3 block break-words font-mano text-lg leading-snug sm:text-xl group-hover:underline">{foto.titulo}</span>
            <span className="mt-0.5 block text-sm text-gris">
              {foto.ciudadNombre}, {textoAnio(foto).toLowerCase()}
            </span>
          </Link>
        </li>
      ))}
    </ul>
  );
}
