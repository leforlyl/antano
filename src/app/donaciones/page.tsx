import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Pagina } from "@/componentes/campos";
import { DONACIONES_URL } from "@/lib/supabase/config";
import { obtenerSesion } from "@/lib/supabase/servidor";

export const metadata: Metadata = { title: "Donaciones", robots: DONACIONES_URL ? undefined : { index: false } };

/** Mientras no haya enlace de pago, solo el equipo puede ver la pagina. */
export default async function Donaciones() {
  if (!DONACIONES_URL && !(await obtenerSesion())?.esEquipo) notFound();
  return (
    <Pagina titulo="Ayuda a mantener Antaño" bajada="Recorrer el archivo y aportar fotos es gratis. Si quieres apoyar el proyecto con dinero, puedes hacerlo aquí.">
      {DONACIONES_URL ? (
        <>
          <a href={DONACIONES_URL} rel="noopener noreferrer" className="inline-block rounded-xl bg-acento px-6 py-3 font-semibold text-hoja hover:bg-acento-fuerte">
            Donar
          </a>
          <p className="mt-4 text-gris">Irás a {new URL(DONACIONES_URL).hostname} para hacer el pago. Antaño no recibe ni guarda los datos de tu tarjeta.</p>
        </>
      ) : (
        <p className="border-l-4 border-aviso bg-hoja px-4 py-3">
          Esta página aún no es pública. Para activarla, agrega el enlace de pago en DONACIONES_URL, en el archivo .env.local. LEEME.md explica cómo.
        </p>
      )}
    </Pagina>
  );
}
