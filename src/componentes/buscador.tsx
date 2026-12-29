import Form from "next/form";

export function Buscador() {
  return (
    <Form action="/explorar" role="search" className="flex w-full max-w-xl">
      <label htmlFor="busqueda-inicio" className="sr-only">
        Buscar fotos
      </label>
      <input
        id="busqueda-inicio"
        type="search"
        name="q"
        placeholder="Ciudad, lugar o tema"
        className="min-w-0 flex-1 rounded-l-xl border border-r-0 border-gris bg-hoja px-4 py-3 text-base placeholder:text-gris"
      />
      <button className="rounded-r-xl bg-trazo px-5 font-semibold text-hoja hover:bg-trazo-fuerte">Buscar</button>
    </Form>
  );
}
