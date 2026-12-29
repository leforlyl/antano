import type { Metadata } from "next";
import Link from "next/link";
import { guardarPerfil, salir } from "@/app/acciones/cuenta";
import { Area, Campo, Pagina, SinConexion } from "@/componentes/campos";
import { Formulario } from "@/componentes/formulario";
import { Miniatura } from "@/componentes/miniatura";
import { revisar } from "@/lib/fotos";
import { ESTADOS } from "@/lib/opciones";
import { direcciones } from "@/lib/privadas";
import { conectado } from "@/lib/supabase/config";
import { clienteServidor, exigirSesion } from "@/lib/supabase/servidor";

export const metadata: Metadata = { title: "Mi perfil" };

type Fila = {
  id: string; slug: string; titulo: string; codigo: string; estado: string; ruta: string; licencia: string;
  revisiones: { motivo: string; creada_en: string }[];
};

export default async function MiPerfil({ searchParams }: PageProps<"/perfil">) {
  if (!conectado) return <SinConexion />;
  const sesion = await exigirSesion("/perfil");
  const { enviada } = await searchParams;
  const fotos = (revisar(
    await (await clienteServidor())
      .from("fotos")
      .select("id, slug, titulo, codigo, estado, ruta, licencia, revisiones(motivo, creada_en)")
      .eq("aportante_id", sesion.id)
      .order("creada_en", { ascending: false })
      .limit(100),
    "leer tus fotos",
  ) ?? []) as Fila[];
  const imagenes = await direcciones(fotos);
  const enlace = "font-semibold text-trazo underline underline-offset-4";

  return (
    <Pagina titulo={sesion.nombre} bajada={<Link href={`/u/${sesion.usuario}`} className={enlace}>Ver mi perfil público</Link>}>
      {enviada && (
        <p role="status" className="mb-8 border-l-4 border-trazo bg-hoja px-4 py-3">
          Recibimos tu foto. La publicaremos cuando el equipo la revise.
        </p>
      )}
      <h2 className="text-2xl">Mis fotos</h2>
      {fotos.length === 0 && (
        <p className="mt-3 text-gris">Aún no has subido fotos. <Link href="/subir" className={enlace}>Sube la primera</Link></p>
      )}
      <ul className="mt-3">
        {fotos.map((foto) => {
          const motivo = [...foto.revisiones].sort((a, b) => b.creada_en.localeCompare(a.creada_en))[0]?.motivo;
          return (
            <li key={foto.id} className="flex gap-4 border-b border-linea py-4">
              <Miniatura src={imagenes.get(foto.ruta)} />
              <div className="min-w-0">
                <p className="break-words font-semibold">
                  {foto.estado === "aprobada" ? <Link href={`/foto/${foto.slug}`} className="hover:underline">{foto.titulo}</Link> : foto.titulo}
                </p>
                <p className="text-sm text-gris">{ESTADOS[foto.estado]}, código {foto.codigo}</p>
                {foto.estado !== "aprobada" && motivo && <p className="mt-1 text-sm">Motivo: {motivo}</p>}
              </div>
            </li>
          );
        })}
      </ul>

      <h2 className="mb-5 mt-12 text-2xl">Mis datos</h2>
      <Formulario accion={guardarPerfil} botones={[{ texto: "Guardar cambios" }]}>
        <Campo etiqueta="Nombre" name="nombre" defaultValue={sesion.nombre} minLength={2} maxLength={60} required />
        <Area etiqueta="Presentación (opcional)" ayuda="Se muestra en tu perfil público." name="biografia" defaultValue={sesion.biografia} maxLength={500} />
      </Formulario>
      <div className="mt-10 flex flex-wrap items-center gap-x-6 gap-y-2 border-t border-linea pt-5">
        <form action={salir}>
          <button className={`py-2 ${enlace}`}>Cerrar sesión</button>
        </form>
        <Link href="/clave-nueva" className={`py-2 ${enlace}`}>Cambiar contraseña</Link>
        {sesion.esEquipo && <Link href="/admin" className={`py-2 ${enlace}`}>Administración</Link>}
      </div>
    </Pagina>
  );
}
