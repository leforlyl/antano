/** Foto pequeña de una lista. Usa <img> porque los enlaces privados vencen. */
export function Miniatura({ src }: { src?: string }) {
  if (!src) return <span className="block size-24 shrink-0 bg-linea" />;
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={src} alt="" loading="lazy" className="size-24 shrink-0 bg-linea object-cover" />;
}
