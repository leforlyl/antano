"use client";

import Form from "next/form";
import Link from "next/link";
import type { Orden } from "@/lib/tipos";

type Opcion = { valor: string; texto: string };
type Props = {
  /** Pagina que recibe los filtros. */
  ruta?: "/explorar" | "/mapa";
  /** Sin orden no se muestra "Ordenar por" (en el mapa no aplica). */
  valores: { q?: string; ciudad?: string; decada?: number; etiqueta?: string; orden?: Orden };
  ciudades: Opcion[];
  decadas: Opcion[];
  etiquetas: string[];
};

function Lista({ nombre, etiqueta, valor, opciones }: { nombre: string; etiqueta: string; valor: string; opciones: Opcion[] }) {
  return (
    <label className="block text-sm font-medium">
      {etiqueta}
      <select
        name={nombre}
        defaultValue={valor}
        onChange={(evento) => evento.currentTarget.form?.requestSubmit()}
        className="mt-1 block h-12 w-full rounded-xl border border-gris bg-hoja px-2 text-base font-normal sm:px-3"
      >
        {opciones.map((opcion) => (
          <option key={opcion.valor} value={opcion.valor}>
            {opcion.texto}
          </option>
        ))}
      </select>
    </label>
  );
}

export function Filtros({ ruta = "/explorar", valores, ciudades, decadas, etiquetas }: Props) {
  const hayFiltros = valores.q || valores.ciudad || valores.decada !== undefined || valores.etiqueta;
  const columnas = valores.orden ? "grid-cols-2 lg:grid-cols-[2fr_1fr_1fr_1fr_1fr]" : "grid-cols-3 lg:grid-cols-[2fr_1fr_1fr_1fr]";
  return (
    <Form action={ruta} role="search" className={`mt-5 grid gap-3 ${columnas}`}>
      <label className="col-span-full block text-sm font-medium lg:col-span-1">
        Buscar
        <span className="mt-1 flex h-12 rounded-xl border border-gris bg-hoja p-1 focus-within:outline-3 focus-within:outline-acento">
          <input
            type="search"
            name="q"
            defaultValue={valores.q}
            maxLength={100}
            placeholder="Lugar o tema"
            className="min-w-0 flex-1 bg-transparent px-2.5 text-base outline-none font-normal placeholder:text-gris"
          />
          <button className="rounded-[9px] bg-trazo px-4 font-semibold text-hoja hover:bg-trazo-fuerte">Buscar</button>
        </span>
      </label>
      <Lista nombre="ciudad" etiqueta="Ciudad" valor={valores.ciudad ?? ""} opciones={[{ valor: "", texto: "Todas" }, ...ciudades]} />
      <Lista nombre="decada" etiqueta="Década" valor={String(valores.decada ?? "")} opciones={[{ valor: "", texto: "Todas" }, ...decadas]} />
      <Lista nombre="etiqueta" etiqueta="Etiqueta" valor={valores.etiqueta ?? ""} opciones={[{ valor: "", texto: "Todas" }, ...etiquetas.map((e) => ({ valor: e, texto: e }))]} />
      {valores.orden && <Lista
        nombre="orden"
        etiqueta="Ordenar por"
        valor={valores.orden}
        opciones={[
          { valor: "recientes", texto: "Recién subidas" },
          { valor: "antiguas", texto: "Más antiguas" },
          { valor: "modernas", texto: "Más modernas" },
        ]}
      />}
      {hayFiltros && (
        <Link href={ruta} className="col-span-full justify-self-start py-1 font-semibold text-trazo underline underline-offset-4">
          Quitar filtros
        </Link>
      )}
    </Form>
  );
}
