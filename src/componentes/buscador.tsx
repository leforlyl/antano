import Form from "next/form";

export function Buscador() {
  return (
    <Form action="/explorar" role="search" className="flex w-full max-w-lg rounded-full bg-hoja p-1.5 focus-within:outline-3 focus-within:outline-acento">
      <label htmlFor="busqueda-inicio" className="sr-only">
        Buscar fotos
      </label>
      <input
        id="busqueda-inicio"
        type="search"
        name="q"
        placeholder="Ciudad, lugar o tema"
        className="min-w-0 flex-1 bg-transparent px-4 py-2.5 text-base outline-none placeholder:text-gris"
      />
      <button className="rounded-full bg-trazo px-6 font-semibold text-hoja hover:bg-trazo-fuerte">Buscar</button>
    </Form>
  );
}
