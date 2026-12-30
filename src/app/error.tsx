"use client";

export default function Falla({ error }: { error: Error & { digest?: string } }) {
  return (
    <div className="mx-auto max-w-2xl px-4 pt-10 sm:px-6">
      <h1 className="text-4xl sm:text-5xl">No pudimos cargar esta página</h1>
      <p className="mt-4 text-lg text-gris">Suele ser algo pasajero. Espera un momento y vuelve a intentarlo.</p>
      {process.env.NODE_ENV === "development" && <p className="mt-4 border-l-4 border-aviso bg-hoja px-4 py-3">{error.message}</p>}
      <button type="button" onClick={() => window.location.reload()} className="mt-6 rounded-full bg-trazo px-6 py-3 font-semibold text-hoja hover:bg-trazo-fuerte">
        Intentar de nuevo
      </button>
    </div>
  );
}
