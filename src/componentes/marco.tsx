import Link from "next/link";
import { conectado, DONACIONES_URL } from "@/lib/supabase/config";
import { obtenerSesion } from "@/lib/supabase/servidor";
import { EnlaceMenu } from "./enlace-menu";
import { MenuCelular } from "./menu-celular";

const SECCIONES = conectado
  ? [{ href: "/albumes", texto: "Álbumes" }, { href: "/comunidad", texto: "Comunidad" }, { href: "/juego", texto: "Juego" }]
  : [];
const DONAR = DONACIONES_URL ? [{ href: "/donaciones", texto: "Donaciones" }] : [];

function Logo() {
  return (
    <Link href="/" className="flex items-center gap-2.5" aria-label="Antaño, ir al inicio">
      <svg viewBox="0 0 40 40" className="size-9" aria-hidden="true">
        <g transform="rotate(-4 20 20)">
          <rect x="4" y="4" width="32" height="32" fill="var(--color-copia)" />
          <path d="M12.500 29.500c.6-4 .7-8 .3-12.500M13 22.500c1.800-3.600 4.200-5.600 7-5.400 4.500.3 4.700 5.500 4.900 12.200M13.800 12.300c2-2.800 4.300-2.700 6.300-1.500s4 1.300 5.900-1.200" fill="none" stroke="#221f1c" strokeWidth="3.200" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M2 2h11L2 13zM38 2v11L27 2zM2 38V27l11 11zM38 38H27l11-11z" fill="var(--color-acento)" />
        </g>
      </svg>
      <span className="font-mano text-3xl text-trazo">Antaño</span>
    </Link>
  );
}

export async function Encabezado() {
  const sesion = await obtenerSesion();
  return (
    <header className="z-[1200] lg:sticky lg:top-0 lg:bg-fondo/75 lg:backdrop-blur-lg">
      <div className="mx-auto flex max-w-[86rem] items-center justify-between px-4 py-4 sm:px-6">
        <Logo />
        <MenuCelular enlaces={[...SECCIONES, ...DONAR, { href: "/retiro", texto: "Pedir retiro de una foto" }, ...(sesion?.esEquipo ? [{ href: "/admin", texto: "Administración" }] : [])]} />
        <nav aria-label="Principal" className="hidden items-center gap-6 lg:flex">
          <EnlaceMenu href="/explorar">Explorar</EnlaceMenu>
          <EnlaceMenu href="/mapa">Mapa</EnlaceMenu>
          {SECCIONES.map(({ href, texto }) => <EnlaceMenu key={href} href={href}>{texto}</EnlaceMenu>)}
          {sesion?.esEquipo && <EnlaceMenu href="/admin">Administración</EnlaceMenu>}
          {conectado && (sesion ? <EnlaceMenu href="/perfil">Mi perfil</EnlaceMenu> : <EnlaceMenu href="/ingresar">Ingresar</EnlaceMenu>)}
          <Link href="/subir" className="rounded-xl bg-acento px-4 py-2.5 font-semibold text-hoja hover:bg-acento-fuerte">
            Sube tu foto
          </Link>
        </nav>
      </div>
    </header>
  );
}

const iconos = {
  inicio: "M4 11 12 4l8 7v9h-5v-6H9v6H4z",
  explorar: "M10.500 4a6.500 6.500 0 1 0 0 13 6.500 6.500 0 0 0 0-13M15.500 15.500 21 21",
  mapa: "M12 21c-4-5-7-8-7-11.500a7 7 0 0 1 14 0c0 3.500-3 6.500-7 11.500M12 7.200a2.300 2.300 0 1 0 0 4.600 2.300 2.300 0 0 0 0-4.600",
  persona: "M12 4a4 4 0 1 0 0 8 4 4 0 0 0 0-8M4 21c0-4 3.500-6 8-6s8 2 8 6",
  subir: "M12 16V4M7 9l5-5 5 5M4 15v5h16v-5",
};

export async function BarraInferior() {
  const sesion = await obtenerSesion();
  const enlaces = [
    { href: "/", texto: "Inicio", icono: iconos.inicio },
    { href: "/explorar", texto: "Explorar", icono: iconos.explorar },
    { href: "/mapa", texto: "Mapa", icono: iconos.mapa },
    { href: "/subir", texto: "Subir foto", icono: iconos.subir },
    ...(conectado ? [sesion
      ? { href: "/perfil", texto: "Mi perfil", icono: iconos.persona }
      : { href: "/ingresar", texto: "Ingresar", icono: iconos.persona }] : []),
  ];
  return (
    <nav
      aria-label="Principal"
      className="fixed inset-x-0 bottom-0 z-20 grid auto-cols-fr grid-flow-col border-t border-linea bg-hoja pb-[env(safe-area-inset-bottom)] lg:hidden"
    >
      {enlaces.map((enlace) => (
        <EnlaceMenu key={enlace.href} href={enlace.href} vertical>
          <svg viewBox="0 0 24 24" className="size-6" fill="none" stroke="currentColor" strokeWidth="1.800" aria-hidden="true">
            <path d={enlace.icono} />
          </svg>
          {enlace.texto}
        </EnlaceMenu>
      ))}
    </nav>
  );
}

export function Pie() {
  return (
    <footer className="mt-20 bg-lomo">
      <div className="mx-auto flex max-w-[86rem] flex-col gap-3 px-4 py-10 sm:flex-row sm:items-end sm:justify-between sm:px-6">
        <div>
          <p className="font-mano text-3xl">Antaño</p>
          <p className="mt-1 max-w-sm text-gris">Archivo colaborativo de fotografías antiguas de Chile.</p>
        </div>
        <nav aria-label="Información" className="flex flex-col gap-x-6 sm:flex-row">
          {[...DONAR, { href: "/terminos", texto: "Términos de uso" }, { href: "/privacidad", texto: "Privacidad" }, { href: "/retiro", texto: "Pedir el retiro de una foto" }].map(({ href, texto }) => (
            <Link key={href} href={href} className="py-2 underline-offset-4 hover:underline">{texto}</Link>
          ))}
        </nav>
      </div>
    </footer>
  );
}
