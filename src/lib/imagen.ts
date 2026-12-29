export type ImagenLista = { archivo: Blob; ancho: number; alto: number };

/** Endereza y reduce la imagen. Al redibujarla se pierden los datos ocultos, como el GPS. */
export async function redibujar(original: Blob, ladoMaximo: number, calidad: number): Promise<ImagenLista> {
  const mapa = await createImageBitmap(original, { imageOrientation: "from-image" });
  const escala = Math.min(1, ladoMaximo / Math.max(mapa.width, mapa.height));
  const lienzo = document.createElement("canvas");
  lienzo.width = Math.max(1, Math.round(mapa.width * escala));
  lienzo.height = Math.max(1, Math.round(mapa.height * escala));
  const dibujo = lienzo.getContext("2d")!;
  dibujo.fillStyle = "#fff";
  dibujo.fillRect(0, 0, lienzo.width, lienzo.height);
  dibujo.imageSmoothingQuality = "high";
  dibujo.drawImage(mapa, 0, 0, lienzo.width, lienzo.height);
  mapa.close();
  const archivo = await new Promise<Blob | null>((listo) => lienzo.toBlob(listo, "image/jpeg", calidad));
  if (!archivo) throw new Error("No se pudo preparar la imagen");
  return { archivo, ancho: lienzo.width, alto: lienzo.height };
}
