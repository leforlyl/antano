export const SUPABASE_URL = (process.env.NEXT_PUBLIC_SUPABASE_URL ?? "").trim().replace(/\/+$/, "");
export const SUPABASE_CLAVE = (process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ?? "").trim();
export const SITIO_URL = (process.env.NEXT_PUBLIC_SITIO_URL || "http://localhost:3000").trim().replace(/\/+$/, "");

/** Carpeta donde vive el sitio, por ejemplo "/antano" en GitHub Pages. Vacia si esta en la raiz. */
export const CARPETA = new URL(SITIO_URL).pathname.replace(/\/+$/, "");

/** Sin claves, el sitio funciona en modo de muestra con las imagenes de ejemplo. */
export const conectado = Boolean(SUPABASE_URL && SUPABASE_CLAVE);

function esClaveSecreta(clave: string) {
  if (clave.startsWith("sb_secret_")) return true;
  try {
    return JSON.parse(atob(clave.split(".")[1].replace(/-/g, "+").replace(/_/g, "/"))).role === "service_role";
  } catch {
    return false;
  }
}

if (esClaveSecreta(SUPABASE_CLAVE)) {
  throw new Error(
    "La clave de .env.local es SECRETA y no debe usarse aqui. Usa la 'Publishable key' (empieza con sb_publishable_).",
  );
}

/** Pagina externa donde se reciben donaciones. Sin un enlace https valido, no se muestra. */
export const DONACIONES_URL = (() => {
  const enlace = (process.env.NEXT_PUBLIC_DONACIONES_URL ?? "").trim();
  if (!enlace) return "";
  if (URL.canParse(enlace) && new URL(enlace).protocol === "https:") return enlace;
  console.warn("NEXT_PUBLIC_DONACIONES_URL no es un enlace https valido: la pagina de donaciones queda oculta.");
  return "";
})();
