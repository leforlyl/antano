"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState, useTransition } from "react";
import { avisarCambio } from "@/lib/cambios";
import { empezarPartida, responderRonda, type Partida, type Respuesta } from "@/app/acciones/juego";

const boton = "rounded-full bg-trazo px-6 py-3 font-semibold text-hoja hover:bg-trazo-fuerte disabled:opacity-60";
const enlace = "font-semibold text-trazo underline underline-offset-4";
const FALLA = "No pudimos conectar con el juego. Revisa tu conexión e intenta de nuevo.";
const comentario = (puntos: number) => (puntos === 100 ? "¡Exacto!" : puntos === 50 ? "¡Casi!" : "No era esa.");

export function Juego({ children }: { children: React.ReactNode }) {
  const [juego, setJuego] = useState<Partida | null>(null);
  const [indice, setIndice] = useState(0);
  // Nulo: la ronda se salto porque la foto dejo de estar disponible.
  const [respuestas, setRespuestas] = useState<(Respuesta | null)[]>([]);
  const [elegida, setElegida] = useState<number | null>(null);
  const [error, setError] = useState("");
  const [ocupado, iniciar] = useTransition();
  const foco = useRef<HTMLElement>(null);

  const respuesta = respuestas[indice];
  const terminado = juego !== null && indice >= juego.rondas.length;

  // El foco sigue el avance, para quienes usan teclado o lector de pantalla.
  useEffect(() => {
    if (!juego) return;
    foco.current?.focus({ preventScroll: true });
    // Cada foto parte desde arriba; al responder, "Siguiente foto" queda a la vista.
    if (respuesta) foco.current?.scrollIntoView({ block: "nearest" });
    else window.scrollTo(0, 0);
  }, [juego, indice, respuesta]);

  const empezar = () =>
    iniciar(async () => {
      setError("");
      const nueva = await empezarPartida().catch(() => ({ error: FALLA }));
      if ("error" in nueva) return setError(nueva.error);
      setRespuestas([]);
      setElegida(null);
      setIndice(0);
      setJuego(nueva);
    });

  const responder = (decada: number) => {
    if (!juego || ocupado) return;
    setElegida(decada);
    iniciar(async () => {
      setError("");
      const nueva = await responderRonda(juego.partida, juego.rondas[indice].foto, decada).catch(() => ({ error: FALLA }));
      if ("error" in nueva) {
        setElegida(null);
        return setError(nueva.error);
      }
      setRespuestas((previas) => [...previas, nueva]);
    });
  };

  const avanzar = () => {
    if (!respuesta) setRespuestas((previas) => [...previas, null]);
    setElegida(null);
    setError("");
    setIndice(indice + 1);
    // Al terminar, se actualizan los puntajes que muestra la pagina.
    if (juego && indice + 1 === juego.rondas.length) avisarCambio();
  };

  const aviso = error && <p role="alert" className="mt-5 border-l-4 border-aviso bg-hoja px-4 py-3">{error}</p>;

  if (!juego) {
    return (
      <>
        <h1 className="text-4xl sm:text-5xl">¿De qué década es?</h1>
        <p className="mt-3 max-w-prose text-lg">
          Te mostramos cinco fotos. Si aciertas la década sumas 100 puntos, y si eliges la de al lado, 50.
        </p>
        {aviso}
        <button type="button" onClick={empezar} disabled={ocupado} className={`mt-6 ${boton}`}>{ocupado ? "Un momento…" : "Empezar"}</button>
        <div className="mt-12">{children}</div>
      </>
    );
  }

  const puntos = respuestas.reduce((suma, r) => suma + (r?.puntos ?? 0), 0);

  if (terminado) {
    return (
      <>
        <h1 ref={foco as React.RefObject<HTMLHeadingElement>} tabIndex={-1} className="text-3xl outline-none sm:text-4xl">
          Hiciste {puntos} de 500 puntos
        </h1>
        <p className="mt-3 text-lg">
          {juego.partida ? "Ya están sumados a tu cuenta." : juego.conCuenta
            ? "Hoy ya sumaste puntos en 10 partidas. Puedes seguir jugando, pero estas no se guardan."
            : <><Link href="/ingresar?volver=/juego" className={enlace}>Ingresa a tu cuenta</Link> para guardar los puntos de tus próximas partidas.</>}
        </p>
        {aviso}
        <button type="button" onClick={empezar} disabled={ocupado} className={`mt-6 ${boton}`}>{ocupado ? "Un momento…" : "Jugar de nuevo"}</button>
        <h2 className="mt-10 text-2xl">Las fotos de esta partida</h2>
        <ul className="mt-3">
          {respuestas.map((r, i) => r && (
            <li key={i} className="border-b border-linea">
              <Link href={`/foto/${r.slug}`} className="group flex items-center gap-4 py-3">
                <Image src={juego.rondas[i].imagen} alt="" width={160} height={120} sizes="80px" className="aspect-[4/3] w-20 shrink-0 bg-linea object-cover" />
                <span className="min-w-0 flex-1">
                  <span className="block break-words font-semibold group-hover:underline">{r.titulo}</span>
                  <span className="block text-sm text-gris">{r.detalle}</span>
                </span>
                <span className="shrink-0 font-semibold">{r.puntos} puntos</span>
              </Link>
            </li>
          ))}
        </ul>
        <div className="mt-12">{children}</div>
      </>
    );
  }

  const ronda = juego.rondas[indice];
  return (
    <>
      <div className="flex justify-between gap-4 text-gris">
        <p>Foto {indice + 1} de {juego.rondas.length}, {ronda.ciudad}</p>
        <p>{puntos} puntos</p>
      </div>
      <div className="mt-3 flex h-[34dvh] items-center justify-center overflow-hidden rounded-[22px] bg-hoja sm:h-[52dvh]">
        <Image
          key={ronda.foto}
          src={ronda.imagen}
          alt={`Foto antigua de ${ronda.ciudad}`}
          width={ronda.ancho}
          height={ronda.alto}
          sizes="(min-width: 48rem) 720px, 100vw"
          loading="eager"
          className="h-full w-full object-contain"
        />
      </div>
      <h1
        ref={respuesta ? undefined : (foco as React.RefObject<HTMLHeadingElement>)}
        tabIndex={-1}
        className="mt-5 text-2xl outline-none sm:text-3xl"
      >
        ¿De qué década es?
      </h1>
      <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
        {ronda.opciones.map((decada) => {
          const correcta = respuesta?.decada === decada;
          const propia = elegida === decada;
          const tono = correcta ? "border-trazo bg-trazo text-hoja"
            : respuesta && propia ? "border-aviso bg-aviso text-hoja"
            : respuesta ? "border-linea text-gris"
            : propia ? "border-trazo bg-hoja" : "border-trazo text-trazo hover:bg-hoja";
          return (
            <button key={decada} type="button" disabled={Boolean(respuesta) || ocupado} onClick={() => responder(decada)} className={`rounded-xl border-2 px-3 py-3 font-semibold ${tono}`}>
              {decada} a {decada === 2000 ? 2000 : decada + 9}
              {respuesta && (correcta || propia) && <span className="block text-sm font-normal">{correcta ? "Correcta" : "Tu respuesta"}</span>}
            </button>
          );
        })}
      </div>
      <div role="status">
        {respuesta && (
          <p className="mt-4">
            <span className="font-semibold">{comentario(respuesta.puntos)} {respuesta.puntos > 0 && `Sumas ${respuesta.puntos} puntos.`}</span>
            <span className="block">{respuesta.titulo}. {respuesta.detalle.replace(/\.$/, "")}.</span>
          </p>
        )}
      </div>
      {aviso}
      {(respuesta || error) && (
        <button ref={respuesta ? (foco as React.RefObject<HTMLButtonElement>) : undefined} type="button" onClick={avanzar} className={`mt-4 scroll-mb-24 ${boton}`}>
          {!respuesta ? "Saltar esta foto" : indice + 1 < juego.rondas.length ? "Siguiente foto" : "Ver resultado"}
        </button>
      )}
    </>
  );
}
