"use client";

import { useState } from "react";
import { LICENCIAS } from "@/lib/opciones";
import type { Ciudad } from "@/lib/tipos";
import { Area, Campo, Casilla, Seleccion } from "./campos";
import { MapaPunto } from "./mapa-punto";

export type ValoresFoto = {
  titulo: string;
  descripcion: string;
  anioDesde: number;
  anioHasta: number;
  aproximado: boolean;
  ciudad: string;
  lugar: string;
  lat: number | null;
  lng: number | null;
  etiquetas: string[];
  autor: string;
  licencia: string;
};

/** Campos compartidos entre "Sube tu foto" y la revision del equipo. */
export function DatosFoto({ ciudades, valores }: { ciudades: Ciudad[]; valores?: ValoresFoto }) {
  const [elegida, setElegida] = useState<Ciudad | null>(null);
  const v = valores;
  return (
    <>
      <Campo etiqueta="Título" ayuda="Qué se ve en la foto." name="titulo" defaultValue={v?.titulo} minLength={3} maxLength={120} required />
      <div className="grid grid-cols-2 gap-4">
        <Campo etiqueta="Año" name="anioDesde" type="number" inputMode="numeric" min={1840} max={2000} defaultValue={v?.anioDesde} required />
        <Campo etiqueta="Hasta (opcional)" name="anioHasta" type="number" inputMode="numeric" min={1840} max={2000} defaultValue={v && v.anioHasta !== v.anioDesde ? v.anioHasta : undefined} />
      </div>
      <Casilla name="aproximado" defaultChecked={v?.aproximado}>El año es aproximado</Casilla>
      <Seleccion
        etiqueta="Ciudad"
        ayuda="Si no está en la lista, elige la más cercana y escribe el lugar abajo."
        name="ciudad"
        vacio="Elige una ciudad"
        opciones={Object.fromEntries(ciudades.map((c) => [c.slug, c.nombre]))}
        defaultValue={v?.ciudad ?? ""}
        onChange={(e) => setElegida(ciudades.find((c) => c.slug === e.target.value) ?? null)}
        required
      />
      <Campo etiqueta="Lugar (opcional)" ayuda="Calle, barrio, plaza o edificio." name="lugar" defaultValue={v?.lugar} maxLength={120} />
      <fieldset>
        <legend className="mb-1.5 font-medium">Ubicación en el mapa (opcional)</legend>
        <MapaPunto inicial={v?.lat != null && v.lng != null ? { lat: v.lat, lng: v.lng } : null} centro={elegida} />
      </fieldset>
      <Area etiqueta="Descripción (opcional)" ayuda="Quiénes aparecen, qué ocurría o cómo llegó la foto a tus manos." name="descripcion" defaultValue={v?.descripcion} maxLength={3000} />
      <Campo etiqueta="Etiquetas (opcional)" ayuda="Separadas por comas. Por ejemplo: trenes, familia, invierno." name="etiquetas" defaultValue={v?.etiquetas.join(", ")} />
      <Campo etiqueta="Autor (opcional)" ayuda="Quién tomó la foto. Déjalo vacío si no lo sabes." name="autor" defaultValue={v?.autor} maxLength={120} />
      <Seleccion etiqueta="Cómo se puede usar" name="licencia" vacio="Elige una opción" opciones={LICENCIAS} defaultValue={v?.licencia ?? ""} required />
    </>
  );
}
