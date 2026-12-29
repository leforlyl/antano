import Link from "next/link";
import { notFound } from "next/navigation";
import { borrarAlbum, guardarAlbum } from "@/app/acciones/albumes";
import { Area, Campo, Casilla } from "@/componentes/campos";
import { BotonesAlbum } from "@/componentes/fila-album";
import { Formulario } from "@/componentes/formulario";
import { Miniatura } from "@/componentes/miniatura";
import { textoFotos } from "@/componentes/tarjeta-album";
import { albumPorId, fotosDeAlbum } from "@/lib/albumes";
import { exigirEquipo } from "@/lib/equipo";
import { numero, uno } from "@/lib/filtros-url";
import { buscarFotos } from "@/lib/fotos";
import { textoAnio, type Foto } from "@/lib/tipos";

const enlace = "font-semibold text-trazo underline underline-offset-4";

function Fila({ foto, children }: { foto: Foto; children: React.ReactNode }) {
  return (
    <li className="flex gap-4 border-b border-linea py-4">
      <Miniatura src={foto.imagen} />
      <div className="min-w-0">
        <p className="break-words font-semibold">{foto.titulo}</p>
        <p className="text-sm text-gris">{foto.ciudadNombre}, {textoAnio(foto).toLowerCase()}</p>
        {children}
      </div>
    </li>
  );
}

export default async function EditarAlbum({ params, searchParams }: PageProps<"/admin/albumes/[id]">) {
  const { id } = await params;
  await exigirEquipo(`/admin/albumes/${id}`);
  const album = await albumPorId(id);
  if (!album) notFound();
  const consulta = await searchParams;
  const q = uno(consulta.q) ?? "";
  const [fotos, resultado] = await Promise.all([fotosDeAlbum(id), buscarFotos({ q, pagina: numero(uno(consulta.pagina)) })]);
  const incluidas = new Set(fotos.map((foto) => foto.id));
  const pagina = (n: number) => `/admin/albumes/${id}?${new URLSearchParams({ q, pagina: String(n) })}#agregar`;

  return (
    <>
      <Link href="/admin/albumes" className={enlace}>Volver a los álbumes</Link>
      <h1 className="mt-4 break-words text-3xl">{album.titulo}</h1>
      <p className="mt-1 text-gris">
        {album.publicado ? "Publicado" : "Borrador"}, {textoFotos(fotos.length)}.{" "}
        <Link href={`/albumes/${album.slug}`} className={enlace}>Ver álbum</Link>
      </p>
      {album.publicado && !fotos.length && (
        <p className="mt-4 border-l-4 border-aviso bg-hoja px-4 py-3">Está publicado, pero no aparece en la lista pública porque no tiene fotos.</p>
      )}

      <div className="mt-6 max-w-xl">
        <Formulario accion={guardarAlbum} botones={[{ texto: "Guardar cambios" }]}>
          <input type="hidden" name="album" value={id} />
          <Campo etiqueta="Título" name="titulo" defaultValue={album.titulo} minLength={3} maxLength={80} required />
          <Area etiqueta="Descripción (opcional)" name="descripcion" defaultValue={album.descripcion} maxLength={1000} rows={3} />
          <Casilla name="publicado" defaultChecked={album.publicado}>Publicar: que cualquiera pueda verlo</Casilla>
        </Formulario>
      </div>

      <section className="mt-12">
        <h2 className="text-2xl">Fotos del álbum</h2>
        <p className="mt-1 text-gris">La primera es la portada.</p>
        <ul className="mt-2">
          {fotos.map((foto, i) => (
            <Fila key={foto.id} foto={foto}>
              <BotonesAlbum
                album={id}
                foto={foto.id}
                titulo={foto.titulo}
                botones={[
                  ...(i > 0 ? [{ valor: "antes" as const, texto: "Subir" }] : []),
                  ...(i < fotos.length - 1 ? [{ valor: "despues" as const, texto: "Bajar" }] : []),
                  { valor: "quitar", texto: "Quitar" },
                ]}
              />
            </Fila>
          ))}
        </ul>
      </section>

      <section id="agregar" className="mt-12">
        <h2 className="text-2xl">Agregar fotos</h2>
        <form action={`/admin/albumes/${id}#agregar`} role="search" className="mt-4 flex max-w-xl">
          <input
            type="search"
            name="q"
            defaultValue={q}
            aria-label="Buscar fotos publicadas"
            placeholder="Título, ciudad o etiqueta"
            className="h-12 w-full min-w-0 rounded-l-xl border border-r-0 border-gris bg-hoja px-3 text-base placeholder:text-gris"
          />
          <button className="rounded-r-xl bg-trazo px-5 font-semibold text-hoja hover:bg-trazo-fuerte">Buscar</button>
        </form>
        {!resultado.total && <p className="mt-4 text-gris">No hay fotos publicadas con esa búsqueda.</p>}
        <ul className="mt-2">
          {resultado.fotos.map((foto) => (
            <Fila key={foto.id} foto={foto}>
              {incluidas.has(foto.id)
                ? <p className="mt-1 py-2 text-gris">Ya está en el álbum</p>
                : <BotonesAlbum album={id} foto={foto.id} titulo={foto.titulo} botones={[{ valor: "agregar", texto: "Agregar" }]} />}
            </Fila>
          ))}
        </ul>
        {resultado.paginas > 1 && (
          <nav aria-label="Páginas" className="mt-5 flex items-center gap-5">
            {resultado.pagina > 1 && <Link href={pagina(resultado.pagina - 1)} className={enlace}>Anterior</Link>}
            <span>Página {resultado.pagina} de {resultado.paginas}</span>
            {resultado.pagina < resultado.paginas && <Link href={pagina(resultado.pagina + 1)} className={enlace}>Siguiente</Link>}
          </nav>
        )}
      </section>

      <section className="mt-12 max-w-xl border-t border-linea pt-8">
        <h2 className="mb-3 text-2xl">Borrar el álbum</h2>
        <Formulario accion={borrarAlbum} botones={[{ texto: "Borrar álbum", tono: "peligro" }]}>
          <input type="hidden" name="album" value={id} />
          <Casilla name="confirmo" required>Quiero borrar este álbum. Sus fotos seguirán publicadas.</Casilla>
        </Formulario>
      </section>
    </>
  );
}
