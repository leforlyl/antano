"use client";

import { useActionState } from "react";
import { cambiarFotoAlbum } from "@/app/acciones/albumes";

type Boton = { valor: "agregar" | "quitar" | "antes" | "despues"; texto: string };

/** Botones para una foto dentro del editor de albumes. */
export function BotonesAlbum({ album, foto, titulo, botones }: { album: string; foto: string; titulo: string; botones: Boton[] }) {
  const [estado, enviar, enviando] = useActionState(cambiarFotoAlbum, {});
  return (
    <form action={enviar} className="mt-1 flex flex-wrap gap-x-5">
      <input type="hidden" name="album" value={album} />
      <input type="hidden" name="foto" value={foto} />
      {botones.map(({ valor, texto }) => (
        <button
          key={valor}
          name="boton"
          value={valor}
          disabled={enviando}
          aria-label={`${texto}: ${titulo}`}
          className="py-2 font-semibold text-trazo underline underline-offset-4 disabled:opacity-60"
        >
          {texto}
        </button>
      ))}
      {estado.error && <p role="alert" className="w-full border-l-4 border-aviso pl-3">{estado.error}</p>}
    </form>
  );
}
