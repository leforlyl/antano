import type { Metadata } from "next";
import { Pagina, SinConexion } from "@/componentes/campos";
import { SubirFoto } from "@/componentes/subir-foto";
import { listarCiudades } from "@/lib/ciudades";
import { conectado } from "@/lib/supabase/config";
import { exigirSesion } from "@/lib/supabase/servidor";

export const metadata: Metadata = { title: "Sube tu foto" };

export default async function Subir() {
  if (!conectado) return <SinConexion />;
  const sesion = await exigirSesion("/subir");
  return (
    <Pagina titulo="Sube tu foto" bajada="Revisamos cada foto antes de publicarla. Podrás ver cómo va en tu perfil.">
      <SubirFoto usuarioId={sesion.id} ciudades={await listarCiudades()} />
    </Pagina>
  );
}
