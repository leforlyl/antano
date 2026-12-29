import Link from "next/link";
import type { Puntajes } from "@/lib/juego";

const cifra = (n: number) => n.toLocaleString("es-CL");

export function TablaPuntajes({ puntajes: { mejores, propio } }: { puntajes: Puntajes }) {
  return (
    <>
      {propio && <p className="mb-3">Llevas {cifra(propio.puntos)} puntos y vas en el puesto {cifra(propio.puesto)}.</p>}
      {mejores.length ? (
        <ol>
          {mejores.map((persona) => (
            <li key={persona.usuario} className="flex items-baseline gap-4 border-b border-linea py-3">
              <span className="w-8 shrink-0 text-lg font-bold">{persona.puesto}</span>
              <Link href={`/u?de=${persona.usuario}`} className="min-w-0 flex-1 break-words font-semibold hover:underline">{persona.nombre}</Link>
              <span className="shrink-0">{cifra(persona.puntos)} puntos</span>
            </li>
          ))}
        </ol>
      ) : <p className="text-gris">Todavía nadie suma puntos. Puedes ser la primera persona.</p>}
    </>
  );
}
