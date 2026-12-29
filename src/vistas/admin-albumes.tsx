"use client";

import Link from "next/link";
import { crearAlbum } from "@/app/acciones/albumes";
import { Area, Campo } from "@/componentes/campos";
import { Formulario } from "@/componentes/formulario";
import { SoloEquipo } from "@/componentes/sesion";
import { Miniatura } from "@/componentes/miniatura";
import { textoFotos } from "@/componentes/tarjeta-album";
import { listarAlbumes } from "@/lib/albumes";
import { useCarga } from "@/lib/carga";

export function VistaAdminAlbumes() {
  return <SoloEquipo volver="/admin/albumes"><Contenido /></SoloEquipo>;
}

function Contenido() {
  const { datos: albumes = [] } = useCarga("albumes-equipo", () => listarAlbumes(true));
  return (
    <>
      <Link href="/admin" className="font-semibold text-trazo underline underline-offset-4">Volver a Administración</Link>
      <h1 className="mt-4 text-3xl sm:text-4xl">Álbumes</h1>
      <ul className="mt-4">
        {albumes.map((album) => (
          <li key={album.id} className="border-b border-linea">
            <Link href={`/admin/album?id=${album.id}`} className="group flex gap-4 py-4">
              <Miniatura src={album.portada ?? undefined} />
              <span className="min-w-0">
                <span className="block break-words font-semibold group-hover:underline">{album.titulo}</span>
                <span className="block text-sm text-gris">{textoFotos(album.cantidad)}</span>
                <span className="block text-sm text-gris">{album.publicado ? "Publicado" : "Borrador"}</span>
              </span>
            </Link>
          </li>
        ))}
      </ul>
      <section className="mt-10 max-w-xl">
        <h2 className="mb-4 text-2xl">Crear un álbum</h2>
        <Formulario accion={crearAlbum} botones={[{ texto: "Crear álbum" }]}>
          <Campo etiqueta="Título" name="titulo" minLength={3} maxLength={80} required />
          <Area etiqueta="Descripción (opcional)" name="descripcion" maxLength={1000} rows={3} />
        </Formulario>
        <p className="mt-4 text-gris">Queda como borrador hasta que lo publiques.</p>
      </section>
    </>
  );
}
