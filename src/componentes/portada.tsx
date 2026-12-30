"use client";

import Image from "next/image";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { textoAnio, type Foto } from "@/lib/tipos";

const UMBRAL = 10; // pixeles antes de decidir que es un arrastre
const PAUSA = 6500; // milisegundos que se queda cada foto
const mod = (x: number, n: number) => ((x % n) + n) % n;
/** Distancia de la foto i al centro. Da la vuelta: despues de la ultima viene la primera. */
const distancia = (i: number, p: number, n: number) => mod(i - p + n / 2, n) - n / 2;

const lugar = (d: number): React.CSSProperties => ({
  transform: `translateX(${(d * 100).toFixed(3)}%)`,
  visibility: Math.abs(d) < 1 ? "visible" : "hidden",
});
const fondo = (d: number): React.CSSProperties => ({ opacity: Number(Math.max(0, 1 - Math.abs(d)).toFixed(3)) });

/** Carrusel que abre el sitio: avanza solo, y se puede arrastrar, detener o pasar con flechas. */
export function Portada({ fotos }: { fotos: Foto[] }) {
  const n = fotos.length;
  const [activa, setActiva] = useState(0);
  const [corre, setCorre] = useState(true);
  const seccion = useRef<HTMLElement>(null);
  const laminas = useRef<HTMLUListElement>(null);
  const fondos = useRef<HTMLDivElement>(null);
  // Posicion (en fotos, con decimales), velocidad y destino del resorte.
  const m = useRef({ p: 0, v: 0, destino: 0, amortigua: 1, respuesta: 0.5, cuadro: 0, antes: 0 });
  const gesto = useRef<{ x: number; p: number; arrastra: boolean; tomada: boolean; historia: { x: number; t: number }[] } | null>(null);
  const sinClic = useRef(false);

  const pintar = useCallback(() => {
    const { p } = m.current;
    [...(laminas.current?.children ?? [])].forEach((el, i) => Object.assign((el as HTMLElement).style, lugar(distancia(i, p, n))));
    [...(fondos.current?.children ?? [])].forEach((el, i) => Object.assign((el as HTMLElement).style, fondo(distancia(i, p, n))));
    setActiva(mod(Math.round(p), n));
  }, [n]);

  const parar = useCallback(() => {
    cancelAnimationFrame(m.current.cuadro);
    m.current.cuadro = 0;
  }, []);

  /** Resorte desde donde este la foto ahora, con la velocidad que ya trae. */
  const ir = useCallback((destino: number, amortigua = 1, respuesta = 0.5) => {
    const e = m.current;
    Object.assign(e, { destino, amortigua, respuesta });
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      parar();
      Object.assign(e, { p: destino, v: 0 });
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
      const quieta = Math.abs(e.v) < 0.01 && Math.abs(e.p - e.destino) < 0.0005;
      if (quieta) Object.assign(e, { p: e.destino, v: 0 });
      e.cuadro = quieta ? 0 : requestAnimationFrame(avanzar);
      pintar();
    };
    e.cuadro = requestAnimationFrame(avanzar);
  }, [parar, pintar]);

  useEffect(() => parar, [parar]);

  // Avance automatico. Espera si alguien esta mirando con el mouse encima, usando el teclado o arrastrando.
  useEffect(() => {
    if (!corre || n < 2) return;
    const reloj = setInterval(() => {
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return setCorre(false);
      const caja = seccion.current;
      const ocupada = caja?.querySelector(":focus-visible") || (caja?.matches(":hover") && window.matchMedia("(hover: hover)").matches);
      if (!ocupada && !document.hidden && !gesto.current) ir(Math.round(m.current.destino) + 1, 1, 0.8);
    }, PAUSA);
    return () => clearInterval(reloj);
  }, [corre, activa, n, ir]);

  const ancho = () => laminas.current?.offsetWidth || 600;
  const mover = (delta: number) => ir(Math.round(m.current.destino) + delta);

  function tomar(e: React.PointerEvent) {
    if (e.button !== 0 || n < 2) return;
    // Si iba en movimiento, queda en la mano justo donde estaba.
    const tomada = Boolean(m.current.cuadro);
    parar();
    m.current.v = 0;
    sinClic.current = false;
    gesto.current = { x: e.clientX, p: m.current.p, arrastra: false, tomada, historia: [{ x: e.clientX, t: e.timeStamp }] };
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
    m.current.p = g.p - (e.clientX - g.x) / ancho();
    pintar();
  }
  function soltar(e: React.PointerEvent) {
    const g = gesto.current;
    gesto.current = null;
    if (!g) return;
    const actual = Math.round(g.p);
    if (!g.arrastra) {
      if (g.tomada) ir(Math.round(m.current.p));
      return;
    }
    const primero = g.historia.find((h) => e.timeStamp - h.t < 100);
    const tiempo = primero ? (e.timeStamp - primero.t) / 1000 : 0;
    const v = primero && tiempo > 0.008 ? -(e.clientX - primero.x) / tiempo / ancho() : 0;
    m.current.v = v;
    // Adonde llegaria con el impulso que trae, sin saltarse mas de una foto.
    ir(Math.min(actual + 1, Math.max(actual - 1, Math.round(m.current.p + v * 0.35))));
  }

  const flecha = "absolute top-1/2 z-10 hidden size-12 -translate-y-1/2 place-items-center rounded-full bg-black/30 text-white backdrop-blur-md hover:bg-black/50 lg:grid";
  return (
    <section ref={seccion} className="portada" aria-roledescription="carrusel" aria-labelledby="portada">
      <div ref={fondos} className="portada-fondos" aria-hidden="true">
        {fotos.map((foto, i) => (
          <span key={foto.id} style={fondo(distancia(i, 0, n))}>
            <Image src={foto.imagen} alt="" fill draggable={false} loading={i ? "lazy" : "eager"} sizes="640px" className="object-cover" />
          </span>
        ))}
      </div>

      <h1 id="portada" className="relative px-4 pt-7 text-center text-[clamp(2.9rem,6.4vw,5.5rem)] leading-none tracking-[-0.035em] sm:pt-9">Así era Chile</h1>

      <ul
        ref={laminas}
        className="laminas"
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
        {fotos.map((foto, i) => (
          <li key={foto.id} style={lugar(distancia(i, 0, n))} inert={i !== activa} aria-roledescription="foto" aria-label={`${i + 1} de ${n}`}>
            <Link href={`/foto/${foto.slug}`} draggable={false} tabIndex={-1} aria-hidden="true" className="impresa" style={{ "--razon": foto.ancho / foto.alto } as React.CSSProperties}>
              <Image src={foto.imagen} alt="" width={foto.ancho} height={foto.alto} draggable={false} preload={i === 0} loading={i ? "eager" : undefined} sizes="(min-width: 64rem) 640px, 88vw" />
            </Link>
            <div className="min-w-0 text-center lg:max-w-md lg:text-left">
              <p className="line-clamp-2 break-words font-titulo text-2xl font-semibold leading-tight tracking-[-0.02em] sm:text-4xl">{foto.titulo}</p>
              <p className="mt-1.5 text-base text-white/85 sm:mt-3 sm:text-xl">{foto.ciudadNombre}, {textoAnio(foto).toLowerCase()}</p>
              <Link href={`/foto/${foto.slug}`} draggable={false} className="mt-4 inline-block rounded-full bg-hoja px-7 py-3 font-semibold text-tinta hover:bg-white sm:mt-6">Ver la foto</Link>
            </div>
          </li>
        ))}
      </ul>

      {n > 1 && (
        <>
          <button type="button" className={`${flecha} left-5`} aria-label="Foto anterior" onClick={() => mover(-1)}><Icono d="M15 5l-7 7 7 7" /></button>
          <button type="button" className={`${flecha} right-5`} aria-label="Foto siguiente" onClick={() => mover(1)}><Icono d="M9 5l7 7-7 7" /></button>
          <div className="relative flex items-center justify-center pb-4">
            {fotos.map((foto, i) => (
              <button key={foto.id} type="button" className="group grid h-11 w-7 place-items-center" aria-label={`Ir a la foto ${i + 1}: ${foto.titulo}`} aria-current={i === activa} onClick={() => ir(m.current.destino + distancia(i, mod(Math.round(m.current.destino), n), n))}>
                <span className={`h-2.5 rounded-full bg-white transition-[width,opacity] duration-300 motion-reduce:transition-none ${i === activa ? "w-6" : "w-2.5 opacity-50 group-hover:opacity-80"}`} />
              </button>
            ))}
            <button type="button" className="ml-1 grid size-11 place-items-center rounded-full hover:bg-white/15" aria-label={corre ? "Detener el avance automático" : "Reanudar el avance automático"} onClick={() => setCorre(!corre)}>
              <Icono d={corre ? "M9 6v12M15 6v12" : "M9 6l9 6-9 6z"} />
            </button>
          </div>
        </>
      )}
    </section>
  );
}

function Icono({ d }: { d: string }) {
  return <svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={d} /></svg>;
}
