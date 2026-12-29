import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import { conectado, SUPABASE_CLAVE, SUPABASE_URL } from "@/lib/supabase/config";

/** Renueva la sesion antes de que venza. Los permisos se revisan en cada pagina y en la base. */
export async function proxy(request: NextRequest) {
  let respuesta = NextResponse.next({ request });
  if (!conectado || !request.cookies.getAll().some(({ name }) => name.startsWith("sb-"))) return respuesta;

  const supabase = createServerClient(SUPABASE_URL, SUPABASE_CLAVE, {
    cookies: {
      getAll: () => request.cookies.getAll(),
      setAll(nuevas, cabeceras) {
        for (const { name, value } of nuevas) request.cookies.set(name, value);
        respuesta = NextResponse.next({ request });
        for (const { name, value, options } of nuevas) respuesta.cookies.set(name, value, options);
        for (const [clave, valor] of Object.entries(cabeceras)) respuesta.headers.set(clave, valor);
      },
    },
  });
  await supabase.auth.getClaims();
  return respuesta;
}

export const config = {
  matcher: ["/((?!_next/|ejemplos/|icon.svg|.*\\.(?:jpg|png|svg|ico)$).*)"],
};
