/** Las fotos publicadas tienen una version grande (-g.jpg) y una liviana (-m.jpg) para las listas. */
export const LADO_LIVIANA = 1200;

export const rutaLiviana = (ruta: string) => ruta.replace(/-g\.jpg$/, "-m.jpg");

export default function cargador({ src, width }: { src: string; width: number }) {
  return width <= LADO_LIVIANA ? rutaLiviana(src) : src;
}
