import { urlPublica } from "./fotos";
import { cliente } from "./supabase/cliente";

type Archivo = { ruta: string; estado: string; licencia: string };

/** Direccion para ver cada foto. Las no publicadas usan un enlace que vence en una hora. */
export async function direcciones(fotos: Archivo[]): Promise<Map<string, string>> {
  const resultado = new Map(
    fotos.filter((f) => f.estado === "aprobada").map((f) => [f.ruta, urlPublica(f.ruta, f.licencia)]),
  );
  const privadas = fotos.filter((f) => f.estado !== "aprobada").map((f) => f.ruta);
  if (privadas.length) {
    const { data } = await cliente().storage.from("pendientes").createSignedUrls(privadas, 3600);
    for (const { path, signedUrl } of data ?? []) if (path && signedUrl) resultado.set(path, signedUrl);
  }
  return resultado;
}
