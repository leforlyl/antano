import Link from "next/link";

export function Espera() {
  return <p role="status" className="mx-auto min-h-[50dvh] max-w-[86rem] px-4 pt-10 text-lg text-gris sm:px-6">Cargando…</p>;
}

export function NoEncontrada() {
  return (
    <div className="mx-auto max-w-2xl px-4 pt-10 sm:px-6">
      <h1 className="text-4xl sm:text-5xl">No encontramos esta página</h1>
      <p className="mt-4 text-lg text-gris">Puede que la dirección esté mal escrita o que la foto ya no esté publicada.</p>
      <Link href="/explorar" className="mt-6 inline-block rounded-full bg-trazo px-6 py-3 font-semibold text-hoja hover:bg-trazo-fuerte">
        Explorar fotos
      </Link>
    </div>
  );
}
