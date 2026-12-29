import { Pagina } from "./campos";

type Seccion = { titulo: string; parrafos: React.ReactNode[] };

export function Legal({ titulo, secciones }: { titulo: string; secciones: Seccion[] }) {
  return (
    <Pagina titulo={titulo}>
      <p className="border-l-4 border-aviso bg-hoja px-4 py-3">
        Borrador de diciembre de 2026. Falta la revisión de un abogado y completar los datos del responsable.
      </p>
      {secciones.map((seccion) => (
        <section key={seccion.titulo} className="mt-8">
          <h2 className="text-xl">{seccion.titulo}</h2>
          {seccion.parrafos.map((parrafo, i) => <p key={i} className="mt-3 leading-relaxed">{parrafo}</p>)}
        </section>
      ))}
    </Pagina>
  );
}
