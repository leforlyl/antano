import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { SinConexion } from "@/componentes/campos";
import { TablaPuntajes } from "@/componentes/puntajes";
import { textoFotos } from "@/componentes/tarjeta-album";
import { listarAportantes } from "@/lib/comunidad";
import { leerPuntajes } from "@/lib/juego";
import { conectado } from "@/lib/supabase/config";

export const metadata: Metadata = { title: "Comunidad", description: "Las personas que aportan fotos a Antaño." };

export default async function Comunidad() {
  if (!conectado) return <SinConexion />;
  const [personas, puntajes] = await Promise.all([listarAportantes(), leerPuntajes()]);
  return (
    <div className="mx-auto max-w-[86rem] px-4 pt-8 sm:px-6">
      <h1 className="text-4xl sm:text-5xl">Comunidad</h1>
      <p className="mt-2 text-lg text-gris">Las personas que hacen crecer este archivo.</p>
      <div className="mt-10 grid gap-14 lg:grid-cols-[7fr_5fr]">
        <section aria-labelledby="aportantes">
          <h2 id="aportantes" className="text-2xl">Quienes más aportan</h2>
          {personas.length ? (
            <ol className="mt-2">
              {personas.map((persona) => (
                <li key={persona.usuario} className="border-b border-linea">
                  <Link href={`/u/${persona.usuario}`} className="group flex items-center gap-4 py-4">
                    <span className="min-w-0 flex-1">
                      <span className="block break-words font-mano text-xl group-hover:underline">{persona.nombre}</span>
                      <span className="block text-sm text-gris">{textoFotos(persona.cantidad)}</span>
                    </span>
                    <span className="flex shrink-0 gap-1.5">
                      {persona.imagenes.map((imagen, i) => (
                        <Image key={imagen} src={imagen} alt="" width={160} height={160} sizes="80px" className={`size-16 bg-linea object-cover sm:size-20 ${i ? "hidden sm:block" : ""}`} />
                      ))}
                    </span>
                  </Link>
                </li>
              ))}
            </ol>
          ) : (
            <p className="mt-3">
              Todavía no hay fotos aportadas por la comunidad.{" "}
              <Link href="/subir" className="font-semibold text-trazo underline underline-offset-4">Sube la primera</Link>.
            </p>
          )}
        </section>
        <section aria-labelledby="puntajes">
          <h2 id="puntajes" className="mb-3 text-2xl">Mejores puntajes del juego</h2>
          <TablaPuntajes puntajes={puntajes} />
          <Link href="/juego" className="mt-5 inline-block rounded-xl bg-trazo px-6 py-3 font-semibold text-hoja hover:bg-trazo-fuerte">Jugar</Link>
        </section>
      </div>
    </div>
  );
}
