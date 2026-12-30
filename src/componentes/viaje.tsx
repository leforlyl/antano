"use client";

import Image from "next/image";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { textoFotos } from "./tarjeta-album";

export type Decada = { decada: number; cantidad: number; imagen: string };

const UMBRAL = 10; // pixeles antes de decidir que es un arrastre
const PASO = 0.94; // distancia entre la foto central y la vecina, en anchos de foto

/** Lugar de una foto segun su distancia al centro. */
function lugar(d: number): React.CSSProperties {
  const lejos = Math.abs(d);
  const x = Math.sign(d) * (Math.min(lejos, 1) * PASO + Math.max(lejos - 1, 0) * 0.84) * 100;
  return {
    transform: `translateX(${x.toFixed(3)}%) scale(${(1 - 0.2 * Math.min(lejos, 1)).toFixed(4)})`,
    opacity: Number((1 - 0.35 * Math.min(lejos, 1)).toFixed(3)),
    // Las vecinas se ven sepia; al llegar al centro la foto recupera su tono.
    filter: lejos < 0.01 ? "none" : `sepia(${(0.45 * Math.min(lejos, 1)).toFixed(3)})`,
    visibility: lejos > 4 ? "hidden" : "visible",
  };
}
const lugarMini = (d: number): React.CSSProperties => {
  const cerca = Math.max(0, 1 - Math.abs(d));
  return { transform: `scale(${(1 + 0.32 * cerca).toFixed(4)})`, opacity: Number((0.55 + 0.45 * cerca).toFixed(3)) };
};

/** Portada: se arrastra por las decadas, y la foto y el titulo cambian con el dedo. */
export function Viaje({ decadas, children }: { decadas: Decada[]; children: React.ReactNode }) {
  const n = decadas.length;
  const inicial = Math.max(0, decadas.findIndex((d) => d.decada >= 1950));
  const [activa, setActiva] = useState(inicial);
  const fotos = useRef<HTMLUListElement>(null);
  const tira = useRef<HTMLDivElement>(null);
  // Posicion (en fotos, con decimales), velocidad y destino del resorte.
  const m = useRef({ p: inicial, v: 0, destino: inicial, amortigua: 1, respuesta: 0.4, cuadro: 0, antes: 0 });
  const gesto = useRef<{ x: number; y: number; p: number; arrastra: boolean; tomada: boolean; historia: { x: number; t: number }[] } | null>(null);
  const sinClic = useRef(false);

  const pintar = useCallback(() => {
    const { p } = m.current;
    [...(fotos.current?.children ?? [])].forEach((el, i) => Object.assign((el as HTMLElement).style, lugar(i - p)));
    [...(tira.current?.children ?? [])].forEach((el, i) => Object.assign((el as HTMLElement).style, lugarMini(i - p)));
    setActiva(Math.min(n - 1, Math.max(0, Math.round(p))));
  }, [n]);

  const anchoPaso = useCallback(() => ((fotos.current?.firstElementChild as HTMLElement | null)?.offsetWidth || 600) * PASO, []);

  const parar = useCallback(() => {
    cancelAnimationFrame(m.current.cuadro);
    m.current.cuadro = 0;
  }, []);

  /** Resorte desde donde este la foto ahora, con la velocidad que ya trae. */
  const ir = useCallback((destino: number, amortigua = 1, respuesta = 0.4) => {
    const e = m.current;
    Object.assign(e, { destino: Math.min(n - 1, Math.max(0, destino)), amortigua, respuesta });
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      parar();
      Object.assign(e, { p: e.destino, v: 0 });
      return pintar();
    }
    if (e.cuadro) return;
    e.antes = performance.now();
    const avanzar = (ahora: number) => {
      const w = (2 * Math.PI) / e.respuesta;
      let falta = Math.min(0.05, Math.max(0, (ahora - e.antes) / 1000));
      e.antes = ahora;
      while (falta > 0) {
        const dt = Math.min(falta, 0.004);
        e.v += (-w * w * (e.p - e.destino) - 2 * e.amortigua * w * e.v) * dt;
        e.p += e.v * dt;
        falta -= dt;
      }
      const quieta = Math.abs(e.v) < 0.01 && Math.abs(e.p - e.destino) < 0.001;
      if (quieta) Object.assign(e, { p: e.destino, v: 0 });
      e.cuadro = quieta ? 0 : requestAnimationFrame(avanzar);
      pintar();
    };
    e.cuadro = requestAnimationFrame(avanzar);
  }, [n, parar, pintar]);

  const mover = (delta: number) => ir(Math.round(m.current.destino) + delta);

  useEffect(() => parar, [parar]);

  // Desplazamiento horizontal con el panel tactil.
  useEffect(() => {
    const caja = fotos.current;
    if (!caja) return;
    let espera: ReturnType<typeof setTimeout>;
    const rueda = (e: WheelEvent) => {
      if (Math.abs(e.deltaX) <= Math.abs(e.deltaY)) return;
      e.preventDefault();
      parar();
      m.current.v = 0;
      m.current.p = Math.min(n - 1, Math.max(0, m.current.p + e.deltaX / anchoPaso()));
      pintar();
      clearTimeout(espera);
      espera = setTimeout(() => ir(Math.round(m.current.p)), 90);
    };
    caja.addEventListener("wheel", rueda, { passive: false });
    return () => {
      caja.removeEventListener("wheel", rueda);
      clearTimeout(espera);
    };
  }, [n, anchoPaso, ir, parar, pintar]);

  function tomar(e: React.PointerEvent) {
    if (e.button !== 0 || n < 2) return;
    // Si iba en movimiento, queda en la mano justo donde estaba.
    const tomada = Boolean(m.current.cuadro);
    parar();
    m.current.v = 0;
    sinClic.current = false;
    gesto.current = { x: e.clientX, y: e.clientY, p: m.current.p, arrastra: false, tomada, historia: [{ x: e.clientX, t: e.timeStamp }] };
  }
  function arrastrar(e: React.PointerEvent) {
    const g = gesto.current;
    if (!g) return;
    if (!g.arrastra) {
      if (Math.abs(e.clientX - g.x) < UMBRAL) return;
      g.arrastra = true;
      sinClic.current = true;
      g.x = e.clientX;
      e.currentTarget.setPointerCapture(e.pointerId);
    }
    g.historia = [...g.historia.filter((h) => e.timeStamp - h.t < 100), { x: e.clientX, t: e.timeStamp }];
    const libre = g.p - (e.clientX - g.x) / anchoPaso();
    // En los extremos cede cada vez menos, como un elastico.
    const borde = Math.min(n - 1, Math.max(0, libre));
    const exceso = libre - borde;
    m.current.p = borde + (exceso * 0.55) / (1 + 0.55 * Math.abs(exceso));
    pintar();
  }
  function soltar(e: React.PointerEvent) {
    const g = gesto.current;
    gesto.current = null;
    if (!g) return;
    if (!g.arrastra) {
      if (g.tomada) ir(Math.round(m.current.p));
      return;
    }
    const primero = g.historia.find((h) => e.timeStamp - h.t < 100);
    const tiempo = primero ? (e.timeStamp - primero.t) / 1000 : 0;
    const v = primero && tiempo > 0.008 ? -(e.clientX - primero.x) / tiempo / anchoPaso() : 0;
    m.current.v = v;
    // Adonde llegaria con el impulso que trae (desaceleracion 0,99).
    ir(Math.round(m.current.p + v * 0.099), Math.abs(v) > 0.6 ? 0.8 : 1);
  }

  /** Recorrer con el dedo la fila de miniaturas. */
  function recorrer(e: React.PointerEvent<HTMLDivElement>) {
    const minis = e.currentTarget.children;
    const a = (minis[0] as HTMLElement).offsetLeft + (minis[0] as HTMLElement).offsetWidth / 2;
    const b = (minis[n - 1] as HTMLElement).offsetLeft + (minis[n - 1] as HTMLElement).offsetWidth / 2;
    const x = e.clientX - e.currentTarget.getBoundingClientRect().left;
    ir(b > a ? Math.round(((x - a) / (b - a)) * (n - 1)) : 0, 1, 0.3);
  }
  function tecla(e: React.KeyboardEvent) {
    const pasos: Record<string, () => void> = {
      ArrowRight: () => mover(1), ArrowUp: () => mover(1), ArrowLeft: () => mover(-1), ArrowDown: () => mover(-1),
      Home: () => ir(0), End: () => ir(n - 1),
    };
    if (!pasos[e.key]) return;
    e.preventDefault();
    pasos[e.key]();
  }

  const actual = decadas[Math.min(activa, n - 1)];
  return (
    <section className="overflow-x-clip pt-7 sm:pt-9" aria-label="Recorre las décadas">
      <div className="mx-auto max-w-[86rem] px-4 text-center sm:px-6">
        <h1 className="text-[clamp(2.75rem,7.2vw,6rem)] leading-none tracking-[-0.035em]">
          Así era Chile <span className="whitespace-nowrap">en <span className="tabular-nums text-acento">{actual.decada}</span></span>
        </h1>
        {children}
      </div>

      <ul
        ref={fotos}
        className="viaje mt-8"
        onPointerDown={tomar}
        onPointerMove={arrastrar}
        onPointerUp={soltar}
        onPointerCancel={soltar}
        onClickCapture={(e) => {
          if (!sinClic.current) return;
          sinClic.current = false;
          e.preventDefault();
          e.stopPropagation();
        }}
      >
        {decadas.map(({ decada, cantidad, imagen }, i) => (
          <li key={decada} style={lugar(i - inicial)} aria-hidden={i !== activa}>
            <Link
              href={`/explorar?decada=${decada}`}
              draggable={false}
              tabIndex={i === activa ? undefined : -1}
              onClick={(e) => {
                if (i === activa) return;
                e.preventDefault();
                ir(i);
              }}
            >
              <Image
                src={imagen} alt="" fill draggable={false} preload={i === inicial}
                loading={i === inicial ? undefined : Math.abs(i - inicial) < 2 ? "eager" : "lazy"}
                sizes="(min-width: 64rem) 760px, 82vw" className="object-cover"
              />
              <span className={`etiqueta transition-opacity duration-200 ${i === activa ? "" : "opacity-0"}`}>
                {textoFotos(cantidad)} de {decada} a {decada + 9}
              </span>
            </Link>
          </li>
        ))}
      </ul>

      {n > 1 && (
        <div className="mt-5 flex justify-center px-4">
          <div
            ref={tira}
            role="slider"
            tabIndex={0}
            aria-label="Década"
            aria-valuemin={decadas[0].decada}
            aria-valuemax={decadas[n - 1].decada}
            aria-valuenow={actual.decada}
            aria-valuetext={`${actual.decada}, ${textoFotos(actual.cantidad)}`}
            className="tira-minis"
            onKeyDown={tecla}
            onPointerDown={(e) => {
              if (e.button !== 0) return;
              e.currentTarget.setPointerCapture(e.pointerId);
              recorrer(e);
            }}
            onPointerMove={(e) => { if (e.currentTarget.hasPointerCapture(e.pointerId)) recorrer(e); }}
          >
            {decadas.map(({ decada, imagen }, i) => (
              <span key={decada} style={lugarMini(i - inicial)}>
                <Image src={imagen} alt="" fill draggable={false} sizes="64px" className="object-cover" />
              </span>
            ))}
          </div>
        </div>
      )}
    </section>
  );
}
