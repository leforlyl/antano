"use client";

import { useRouter } from "next/navigation";
import { startTransition, useActionState, useEffect, useRef } from "react";
import type { Resultado } from "@/lib/opciones";

type Props = {
  accion: (previo: Resultado, datos: FormData) => Promise<Resultado>;
  /** Uno o mas botones. Con "valor", la accion recibe cual se presiono en el campo "boton". */
  botones: { texto: string; valor?: string; tono?: "principal" | "borde" | "peligro" }[];
  /** Vacia los campos cuando la accion resulta bien. */
  limpiar?: boolean;
  className?: string;
  children?: React.ReactNode;
};

export const estiloBoton = {
  principal: "bg-trazo text-hoja hover:bg-trazo-fuerte",
  borde: "border border-trazo text-trazo hover:bg-trazo hover:text-hoja",
  peligro: "bg-aviso text-hoja hover:bg-aviso-fuerte",
};

export function Formulario({ accion, botones, limpiar, className = "grid gap-5", children }: Props) {
  const [estado, enviar, enviando] = useActionState(accion, {});
  const formulario = useRef<HTMLFormElement>(null);

  const router = useRouter();
  useEffect(() => {
    if (estado.ir) router.push(estado.ir);
  }, [estado, router]);

  useEffect(() => {
    if (limpiar && estado.ok) formulario.current?.reset();
  }, [estado, limpiar]);

  return (
    <form
      ref={formulario}
      action={enviar}
      className={className}
      // Se envia a mano para que, si hay un error, no se borre lo escrito.
      onSubmit={(evento) => {
        evento.preventDefault();
        const datos = new FormData(evento.currentTarget, (evento.nativeEvent as SubmitEvent).submitter);
        startTransition(() => enviar(datos));
      }}
    >
      {children}
      <div role="status" className="empty:hidden">
        {estado.error && <p className="border-l-4 border-aviso bg-hoja px-4 py-3">{estado.error}</p>}
        {estado.ok && <p className="border-l-4 border-trazo bg-hoja px-4 py-3">{estado.ok}</p>}
      </div>
      <div className="flex flex-wrap gap-3">
        {botones.map(({ texto, valor, tono = "principal" }) => (
          <button
            key={texto}
            name={valor ? "boton" : undefined}
            value={valor}
            disabled={enviando}
            className={`rounded-full px-6 py-3 font-semibold disabled:opacity-60 ${estiloBoton[tono]}`}
          >
            {enviando ? "Un momento…" : texto}
          </button>
        ))}
      </div>
    </form>
  );
}
