import { createClient } from "@supabase/supabase-js";
import { SUPABASE_CLAVE, SUPABASE_URL } from "./config";

export const enNavegador = typeof window !== "undefined";

const crear = () =>
  createClient(SUPABASE_URL, SUPABASE_CLAVE, {
    auth: { flowType: "pkce", detectSessionInUrl: false, persistSession: enNavegador, autoRefreshToken: enNavegador },
  });
let unico: ReturnType<typeof crear> | undefined;

/** Cliente con la sesion de quien visita: las reglas de la base se aplican siempre. */
export const cliente = () => (unico ??= crear());
