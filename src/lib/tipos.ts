export type Foto = {
  id: string;
  codigo: string;
  slug: string;
  titulo: string;
  descripcion: string;
  anioDesde: number;
  anioHasta: number;
  aproximado: boolean;
  decada: number;
  ciudad: string;
  ciudadNombre: string;
  lugar: string;
  lat: number | null;
  lng: number | null;
  etiquetas: string[];
  autor: string;
  aportante: string;
  aportanteUsuario: string | null;
  licencia: string;
  imagen: string;
  ancho: number;
  alto: number;
  meGusta: number;
  publicada: string;
};

/** Lo minimo para dibujar una foto en el mapa. */
export type FotoMapa = { slug: string; titulo: string; detalle: string; imagen: string; lat: number; lng: number };

export type Ciudad = { slug: string; nombre: string; lat: number; lng: number };

export type Orden = "recientes" | "antiguas" | "modernas";

export type Filtros = {
  q?: string;
  ciudad?: string;
  decada?: number;
  etiqueta?: string;
  aportante?: string;
  orden?: Orden;
  pagina?: number;
};

export function textoAnio(foto: Pick<Foto, "anioDesde" | "anioHasta" | "aproximado">) {
  if (foto.anioDesde !== foto.anioHasta) {
    return `Entre ${foto.anioDesde} y ${foto.anioHasta}${foto.aproximado ? ", aprox." : ""}`;
  }
  return foto.aproximado ? `Cerca de ${foto.anioDesde}` : `${foto.anioDesde}`;
}
