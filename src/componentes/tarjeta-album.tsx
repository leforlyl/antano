import Image from "next/image";
import Link from "next/link";
import type { AlbumConPortada } from "@/lib/albumes";

export const textoFotos = (cantidad: number) => (cantidad === 1 ? "1 foto" : `${cantidad.toLocaleString("es-CL")} fotos`);

export function ListaAlbumes({ albumes }: { albumes: AlbumConPortada[] }) {
  return (
    <ul className="grid gap-x-9 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
      {albumes.map((album) => (
        <li key={album.id}>
          <Link href={`/albumes/${album.slug}`} className="group block">
            {album.portada && (
              <span className="copia pila">
              <Image
                src={album.portada}
                alt=""
                width={600}
                height={400}
                sizes="(min-width: 64rem) 370px, (min-width: 40rem) 50vw, 100vw"
                className="aspect-[3/2] w-full bg-linea object-cover"
              />
              </span>
            )}
            <span className="mt-4 block break-words font-mano text-xl group-hover:underline">{album.titulo}</span>
            <span className="block text-sm text-gris">{textoFotos(album.cantidad)}</span>
          </Link>
        </li>
      ))}
    </ul>
  );
}
