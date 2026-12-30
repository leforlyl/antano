import Link from "next/link";

const caja = "mt-1.5 block w-full rounded-xl border border-gris bg-hoja px-3 text-base font-normal placeholder:text-gris";

type Comun = { etiqueta: string; ayuda?: string };

export function Campo({ etiqueta, ayuda, ...props }: Comun & React.ComponentProps<"input">) {
  return (
    <label className="block font-medium">
      {etiqueta}
      {ayuda && <span className="block text-sm font-normal text-gris">{ayuda}</span>}
      <input {...props} className={`${caja} h-12`} />
    </label>
  );
}

export function Area({ etiqueta, ayuda, ...props }: Comun & React.ComponentProps<"textarea">) {
  return (
    <label className="block font-medium">
      {etiqueta}
      {ayuda && <span className="block text-sm font-normal text-gris">{ayuda}</span>}
      <textarea rows={4} {...props} className={`${caja} py-2.5`} />
    </label>
  );
}

export function Seleccion({ etiqueta, ayuda, opciones, vacio, ...props }: Comun & { opciones: Record<string, string>; vacio?: string } & React.ComponentProps<"select">) {
  return (
    <label className="block font-medium">
      {etiqueta}
      {ayuda && <span className="block text-sm font-normal text-gris">{ayuda}</span>}
      <select {...props} className={`${caja} h-12`}>
        {vacio && <option value="">{vacio}</option>}
        {Object.entries(opciones).map(([valor, texto]) => (
          <option key={valor} value={valor}>{texto}</option>
        ))}
      </select>
    </label>
  );
}

export function Casilla({ children, ...props }: React.ComponentProps<"input">) {
  return (
    <label className="flex items-start gap-3">
      <input type="checkbox" {...props} className="mt-0.5 size-5 shrink-0 accent-trazo" />
      <span>{children}</span>
    </label>
  );
}

/** Columna angosta para formularios y textos. */
export function Pagina({ titulo, bajada, children }: { titulo: string; bajada?: React.ReactNode; children: React.ReactNode }) {
  return (
    <div className="mx-auto max-w-2xl px-4 pt-10 sm:px-6">
      <h1 className="text-4xl sm:text-5xl">{titulo}</h1>
      {bajada && <p className="mt-3 text-lg text-gris">{bajada}</p>}
      <div className="reverso mt-7 px-5 py-7 sm:p-9">{children}</div>
    </div>
  );
}

export function SinConexion() {
  return (
    <Pagina titulo="Muy pronto" bajada="Estamos preparando esta sección. Mientras tanto, puedes recorrer el archivo.">
      <Link href="/explorar" className="inline-block rounded-full bg-trazo px-6 py-3 font-semibold text-hoja hover:bg-trazo-fuerte">
        Explorar fotos
      </Link>
    </Pagina>
  );
}
