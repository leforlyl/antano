"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";

/** Secciones que no caben en la barra inferior del celular. */
export function MenuCelular({ enlaces }: { enlaces: { href: string; texto: string }[] }) {
  const ruta = usePathname().replace(/\/$/, "");
  const menu = useRef<HTMLDetailsElement>(null);

  useEffect(() => {
    const cerrar = (evento: Event) => {
      if (!menu.current?.open) return;
      if (evento instanceof KeyboardEvent) {
        if (evento.key !== "Escape") return;
        menu.current.querySelector("summary")?.focus();
      } else if (menu.current.contains(evento.target as Node)) return;
      menu.current.open = false;
    };
    document.addEventListener("click", cerrar);
    document.addEventListener("keydown", cerrar);
    return () => {
      document.removeEventListener("click", cerrar);
      document.removeEventListener("keydown", cerrar);
    };
  }, []);

  return (
    <details ref={menu} className="relative lg:hidden">
      <summary className="flex cursor-pointer list-none items-center gap-2 rounded-full bg-hoja px-4 py-2 font-semibold text-trazo [&::-webkit-details-marker]:hidden">
        <svg viewBox="0 0 20 20" className="size-4" stroke="currentColor" strokeWidth="2" aria-hidden="true"><path d="M2 5h16M2 10h16M2 15h16" /></svg>
        Menú
      </summary>
      <nav aria-label="Más secciones" className="absolute right-0 top-full z-[1100] mt-2 w-64 origin-top-right rounded-[22px] bg-fondo py-2 shadow-[0_12px_44px_rgb(0_0_0/0.22)]">
        {enlaces.map(({ href, texto }) => (
          <Link
            key={href}
            href={href}
            aria-current={ruta === href ? "page" : undefined}
            onClick={() => { if (menu.current) menu.current.open = false; }}
            className="block px-5 py-3 font-medium hover:bg-hoja aria-[current=page]:text-trazo aria-[current=page]:underline aria-[current=page]:underline-offset-4"
          >
            {texto}
          </Link>
        ))}
      </nav>
    </details>
  );
}
