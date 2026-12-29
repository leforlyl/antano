"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";

export type FotoPila = { slug: string; titulo: string; detalle: string; imagen: string; ancho: number; alto: number };

// Como queda cada copia segun su lugar en el monton: la 0 es la de arriba.
const PUESTOS = [
  "rotate(-1.5deg)",
  "translate(5%, -3%) rotate(5deg)",
  "translate(-6%, 2%) rotate(-7deg)",
  "translate(3%, 5%) rotate(9deg)",
];
const ESPERA = 260;

/** Un monton de fotos que se pasa con los botones o arrastrando. */
export function PilaFotos({ fotos }: { fotos: FotoPila[] }) {
  const n = fotos.length;
  const [indice, setIndice] = useState(0);
  const [saliendo, setSaliendo] = useState<-1 | 0 | 1>(0);
  const [arrastre, setArrastre] = useState(0);
  const inicio = useRef<number | null>(null);
  const movida = useRef(false);
  const espera = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(espera.current), []);

  /** La de arriba sale hacia un lado y despues entra debajo del monton. */
  function pasar(lado: -1 | 1) {
    if (saliendo || n < 2) return;
    setArrastre(0);
    setSaliendo(lado);
    espera.current = setTimeout(() => {
      setIndice((i) => (i + 1) % n);
      setSaliendo(0);
    }, window.matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : ESPERA);
  }
  function volver() {
    if (!saliendo) setIndice((i) => (i - 1 + n) % n);
  }
  function soltar() {
    if (inicio.current === null) return;
    inicio.current = null;
    if (Math.abs(arrastre) > 70) pasar(arrastre < 0 ? -1 : 1);
    else setArrastre(0);
  }

  const actual = fotos[indice];
  const flecha = "grid size-12 place-items-center rounded-full border border-gris hover:border-trazo hover:bg-trazo hover:text-hoja";
  return (
    <div>
      <div
        className="pila-fotos"
        onPointerDown={(e) => {
          if (e.button !== 0 || saliendo || n < 2) return;
          inicio.current = e.clientX;
          movida.current = false;
        }}
        onPointerMove={(e) => {
          if (inicio.current === null) return;
          const dx = e.clientX - inicio.current;
          if (Math.abs(dx) > 8 && !movida.current) {
            movida.current = true;
            e.currentTarget.setPointerCapture(e.pointerId);
          }
          if (movida.current) setArrastre(dx);
        }}
        onPointerUp={soltar}
        onPointerCancel={soltar}
        // Arrastrar no debe abrir la foto.
        onClickCapture={(e) => { if (movida.current) { e.preventDefault(); e.stopPropagation(); movida.current = false; } }}
      >
        {fotos.map((foto, i) => {
          const puesto = (i - indice + n) % n;
          const arriba = puesto === 0;
          const transform = !arriba ? PUESTOS[Math.min(puesto, PUESTOS.length - 1)]
            : saliendo ? `translate(${saliendo * 85}%, -4%) rotate(${saliendo * 14}deg)`
            : arrastre ? `translateX(${arrastre}px) rotate(${arrastre / 30 - 1.5}deg)` : PUESTOS[0];
          return (
            <Link
              key={foto.slug}
              href={`/foto/${foto.slug}`}
              aria-hidden={!arriba}
              tabIndex={arriba ? undefined : -1}
              draggable={false}
              className="copia"
              style={{
                "--razon": foto.ancho / foto.alto,
                transform,
                zIndex: n - puesto,
                transition: arriba && arrastre ? "none" : undefined,
                visibility: puesto > PUESTOS.length ? "hidden" : undefined,
              } as React.CSSProperties}
            >
              <Image
                src={foto.imagen}
                alt={arriba ? foto.titulo : ""}
                width={foto.ancho}
                height={foto.alto}
                sizes="(min-width: 64rem) 700px, 100vw"
                preload={i === 0}
                draggable={false}
                className="size-full object-cover"
              />
            </Link>
          );
        })}
      </div>
      <div className="mt-6 flex items-center justify-between gap-5">
        <p aria-live="polite" className="min-w-0">
          <span className="block font-mano text-2xl leading-snug sm:text-3xl">{actual.titulo}</span>
          <span className="block text-gris">{actual.detalle}</span>
        </p>
        {n > 1 && (
          <div className="flex shrink-0 gap-2">
            <button type="button" onClick={volver} className={flecha} aria-label="Foto anterior del montón"><Flecha d="M15 5l-7 7 7 7" /></button>
            <button type="button" onClick={() => pasar(-1)} className={flecha} aria-label="Pasar a la siguiente foto"><Flecha d="M9 5l7 7-7 7" /></button>
          </div>
        )}
      </div>
    </div>
  );
}

function Flecha({ d }: { d: string }) {
  return <svg viewBox="0 0 24 24" className="size-6" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={d} /></svg>;
}
