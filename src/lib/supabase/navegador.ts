import { createBrowserClient } from "@supabase/ssr";
import { SUPABASE_CLAVE, SUPABASE_URL } from "./config";

export const clienteNavegador = () => createBrowserClient(SUPABASE_URL, SUPABASE_CLAVE);
