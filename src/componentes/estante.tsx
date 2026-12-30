"use client";

import { useEffect, useRef, useState } from "react";

/** Fila que se desliza hacia el lado, con flechas para quien usa mouse. */
export function Estante({ id, titulo, enlace, children }: { id: string; titulo: string; enlace: React.ReactNode; children: React.ReactNode }) {
  const caja = useRef<HTMLDivElement>(null);
  const [tope, setTope] = useState({ inicio: true, fin: false });

  useEffect(() => {
    const el = caja.current;
    if (!el) return;
    const medir = () => {
      const inicio = el.scrollLeft < 8, fin = el.scrollLeft > el.scrollWidth - el.clientWidth - 8;
      setTope((t) => (t.inicio === inicio && t.fin === fin ? t : { inicio, fin }));
    };
    medir();
    el.addEventListener("scroll", medir, { passive: true });
    const tamano = new ResizeObserver(medir);
    tamano.observe(el);
    return () => { el.removeEventListener("scroll", medir); tamano.disconnect(); };
  }, []);

  const pasar = (lado: number) => caja.current?.scrollBy({
    left: lado * caja.current.clientWidth * 0.75,
    behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth",
  });
  const flecha = "grid size-11 place-items-center rounded-full bg-hoja hover:bg-linea disabled:opacity-35";
  return (
    <section className="mt-24 sm:mt-32" aria-labelledby={id}>
      <div className="mx-auto mb-6 flex max-w-[86rem] items-end justify-between gap-4 px-4 sm:mb-8 sm:px-6">
        <div>
          <h2 id={id} className="text-3xl sm:text-5xl">{titulo}</h2>
          <p className="mt-2">{enlace}</p>
        </div>
        <div className="hidden gap-2 sm:flex">
          <button type="button" className={flecha} aria-label="Fotos anteriores" disabled={tope.inicio} onClick={() => pasar(-1)}><Flecha d="M15 5l-7 7 7 7" /></button>
          <button type="button" className={flecha} aria-label="Fotos siguientes" disabled={tope.fin} onClick={() => pasar(1)}><Flecha d="M9 5l7 7-7 7" /></button>
        </div>
      </div>
      <div ref={caja} className="estante">{children}</div>
    </section>
  );
}

function Flecha({ d }: { d: string }) {
  return <svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={d} /></svg>;
}
