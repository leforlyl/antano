"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { rutaLiviana } from "@/lib/cargador";

type Props = { src: string; titulo: string; ancho: number; alto: number };
type Vista = { zoom: number; x: number; y: number };
type Punto = { x: number; y: number };

const INICIAL: Vista = { zoom: 1, x: 0, y: 0 };
const ZOOM_MAX = 5;

export function Visor({ src, titulo, ancho, alto }: Props) {
  const dialogo = useRef<HTMLDialogElement>(null);
  const lienzo = useRef<HTMLDivElement>(null);
  const dedos = useRef(new Map<number, Punto>());
  const [abierto, setAbierto] = useState(false);
  const [vista, setVista] = useState(INICIAL);

  /** Cambia el zoom manteniendo fijo el punto indicado (relativo al centro). */
  function ampliar(factor: number, centro: Punto = { x: 0, y: 0 }, mover: Punto = { x: 0, y: 0 }) {
    const caja = lienzo.current;
    if (!caja) return;
    const { clientWidth: w, clientHeight: h } = caja;
    setVista((v) => {
      const zoom = Math.min(ZOOM_MAX, Math.max(1, v.zoom * factor));
      const f = zoom / v.zoom;
      const escala = Math.min(w / ancho, h / alto) * zoom;
      const limX = Math.max(0, (ancho * escala - w) / 2);
      const limY = Math.max(0, (alto * escala - h) / 2);
      const x = centro.x - (centro.x - v.x) * f + mover.x;
      const y = centro.y - (centro.y - v.y) * f + mover.y;
      return { zoom, x: Math.min(limX, Math.max(-limX, x)), y: Math.min(limY, Math.max(-limY, y)) };
    });
  }

  function desdeCentro(x: number, y: number): Punto {
    const caja = lienzo.current!.getBoundingClientRect();
    return { x: x - caja.left - caja.width / 2, y: y - caja.top - caja.height / 2 };
  }

  // La rueda necesita un listener no pasivo para evitar que se mueva la pagina.
  const alRodar = useRef<(e: WheelEvent) => void>(() => {});
  useEffect(() => {
    alRodar.current = (e) => {
      e.preventDefault();
      ampliar(Math.exp(-e.deltaY * 0.002), desdeCentro(e.clientX, e.clientY));
    };
  });
  useEffect(() => {
    const caja = lienzo.current;
    if (!abierto || !caja) return;
    const escuchar = (e: WheelEvent) => alRodar.current(e);
    caja.addEventListener("wheel", escuchar, { passive: false });
    document.documentElement.style.overflow = "hidden";
    return () => {
      caja.removeEventListener("wheel", escuchar);
      document.documentElement.style.overflow = "";
    };
  }, [abierto]);

  function abrir() {
    setVista(INICIAL);
    setAbierto(true);
    dialogo.current?.showModal();
  }

  function alMover(e: React.PointerEvent) {
    const previo = dedos.current.get(e.pointerId);
    if (!previo) return;
    const actual = { x: e.clientX, y: e.clientY };
    const otro = [...dedos.current].find(([id]) => id !== e.pointerId)?.[1];
    dedos.current.set(e.pointerId, actual);
    if (!otro) return ampliar(1, undefined, { x: actual.x - previo.x, y: actual.y - previo.y });
    const distancia = (p: Punto) => Math.hypot(p.x - otro.x, p.y - otro.y);
    ampliar(distancia(actual) / Math.max(1, distancia(previo)), desdeCentro((actual.x + otro.x) / 2, (actual.y + otro.y) / 2), {
      x: (actual.x - previo.x) / 2,
      y: (actual.y - previo.y) / 2,
    });
  }

  function alPresionarTecla(e: React.KeyboardEvent) {
    const paso = 60;
    if (e.key === "+") ampliar(1.5);
    else if (e.key === "-") ampliar(1 / 1.5);
    else if (e.key === "ArrowLeft") ampliar(1, undefined, { x: paso, y: 0 });
    else if (e.key === "ArrowRight") ampliar(1, undefined, { x: -paso, y: 0 });
    else if (e.key === "ArrowUp") ampliar(1, undefined, { x: 0, y: paso });
    else if (e.key === "ArrowDown") ampliar(1, undefined, { x: 0, y: -paso });
  }

  const soltar = (e: React.PointerEvent) => dedos.current.delete(e.pointerId);
  const boton = "grid size-12 place-items-center rounded-full bg-hoja text-2xl text-tinta hover:bg-linea disabled:opacity-50";

  return (
    <>
      <button type="button" onClick={abrir} className="copia mx-auto w-fit max-w-full cursor-zoom-in" aria-label={`Ampliar la foto: ${titulo}`}>
        {/* La liviana basta para este tamaño; la grande se pide al ampliar. */}
        <Image
          src={rutaLiviana(src)}
          alt={titulo}
          width={ancho}
          height={alto}
          unoptimized
          preload
          className="max-h-[72dvh] w-auto max-w-full object-contain"
        />
        <span className="absolute bottom-4 right-4 rounded-full bg-white/80 px-4 py-2 text-sm font-semibold text-tinta backdrop-blur-lg">Ampliar</span>
      </button>

      <dialog
        ref={dialogo}
        className="visor bg-lomo"
        aria-label={`Foto ampliada: ${titulo}`}
        onKeyDown={alPresionarTecla}
        onClose={() => {
          dedos.current.clear();
          setAbierto(false);
        }}
      >
        {abierto && (
          <>
            <div
              ref={lienzo}
              className="absolute inset-0 touch-none overflow-hidden"
              style={{ cursor: vista.zoom > 1 ? "grab" : "zoom-in" }}
              onPointerDown={(e) => {
                e.currentTarget.setPointerCapture(e.pointerId);
                dedos.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
              }}
              onPointerMove={alMover}
              onPointerUp={soltar}
              onPointerCancel={soltar}
              onDoubleClick={(e) => (vista.zoom > 1 ? setVista(INICIAL) : ampliar(2.5, desdeCentro(e.clientX, e.clientY)))}
            >
              {/* Version grande, para ver los detalles. La liviana se ve detras mientras carga. */}
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={src}
                alt={titulo}
                draggable={false}
                className="h-full w-full select-none bg-contain bg-center bg-no-repeat object-contain"
                style={{ backgroundImage: `url("${rutaLiviana(src)}")`, transform: `translate(${vista.x}px, ${vista.y}px) scale(${vista.zoom})` }}
              />
            </div>
            <div className="absolute right-4 top-4 flex gap-2">
              <button type="button" className={boton} aria-label="Alejar" disabled={vista.zoom <= 1} onClick={() => ampliar(1 / 1.5)}>−</button>
              <button type="button" className={boton} aria-label="Acercar" disabled={vista.zoom >= ZOOM_MAX} onClick={() => ampliar(1.5)}>+</button>
              <button type="button" className={boton} aria-label="Cerrar" onClick={() => dialogo.current?.close()}>×</button>
            </div>
          </>
        )}
      </dialog>
    </>
  );
}
