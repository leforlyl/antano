import type { Metadata } from "next";
import { SinConexion } from "@/componentes/campos";
import { Juego } from "@/componentes/juego";
import { TablaPuntajes } from "@/componentes/puntajes";
import { leerPuntajes } from "@/lib/juego";
import { conectado } from "@/lib/supabase/config";

export const metadata: Metadata = { title: "Juego", description: "Adivina la década de cinco fotos antiguas de Chile." };

export default async function PaginaJuego() {
  if (!conectado) return <SinConexion />;
  return (
    <div className="mx-auto max-w-3xl px-4 pt-6 sm:px-6 sm:pt-8">
      <Juego>
        <section aria-labelledby="puntajes">
          <h2 id="puntajes" className="mb-3 text-2xl">Mejores puntajes</h2>
          <TablaPuntajes puntajes={await leerPuntajes()} />
        </section>
      </Juego>
    </div>
  );
}
