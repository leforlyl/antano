"use client";

import "leaflet/dist/leaflet.css";
import type { Map as Mapa, Marker } from "leaflet";
import Image, { getImageProps } from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { agrupar } from "@/lib/agrupar";
import { cargarMapa, CHILE } from "@/lib/mapa-base";
import type { FotoMapa } from "@/lib/tipos";

type Carga = Awaited<ReturnType<typeof cargarMapa>>;
type Props = {
  fotos: FotoMapa[];
  /** Foto que se muestra al abrir, cuando se llega desde su ficha. */
  inicial?: string;
};

const LADO = 52;
const MEMORIA = "antano-mapa";

/** Miniatura con marco, como una copia en papel. El numero indica cuantas fotos agrupa. */
function dibujarMarca(grupo: FotoMapa[]) {
  const { props } = getImageProps({ src: grupo[0].imagen, alt: "", width: 64, height: 64 });
  const marca = document.createElement("span");
  marca.className = "marca-foto";
  const imagen = document.createElement("img");
  imagen.alt = "";
  if (props.srcSet) imagen.srcset = props.srcSet;
  imagen.src = props.src;
  marca.append(imagen);
  if (grupo.length > 1) {
    const cantidad = document.createElement("span");
    cantidad.textContent = String(grupo.length);
    marca.append(cantidad);
  }
  return marca;
}

/** Recuerda la zona vista para volver a ella desde una ficha. */
function zonaGuardada() {
  try {
    const zona = JSON.parse(sessionStorage.getItem(MEMORIA) ?? "null");
    return zona?.consulta === location.search && [zona.lat, zona.lng, zona.zoom].every(Number.isFinite) ? zona : null;
  } catch {
    return null;
  }
}

function guardarZona(mapa: Mapa) {
  try {
    const { lat, lng } = mapa.getCenter();
    sessionStorage.setItem(MEMORIA, JSON.stringify({ consulta: location.search, lat, lng, zoom: mapa.getZoom() }));
  } catch {
    // Sin almacenamiento el mapa funciona igual, solo no recuerda la zona.
  }
}

export function MapaFotos({ fotos, inicial }: Props) {
  const caja = useRef<HTMLDivElement>(null);
  const panel = useRef<HTMLElement>(null);
  const [carga, setCarga] = useState<(Carga & { mapa: Mapa }) | null>(null);
  const [fallo, setFallo] = useState(false);
  const [elegidas, setElegidas] = useState<string[]>(inicial ? [inicial] : []);
  const conTeclado = useRef(false);
  const primeraVez = useRef(true);
  const visibles = fotos.filter((foto) => elegidas.includes(foto.slug));
  const claveElegidas = visibles.map((foto) => foto.slug).join(" ");

  useEffect(() => {
    let vigente = true;
    let mapa: Mapa | null = null;
    cargarMapa().then(
      (base) => {
        if (!vigente || !caja.current) return;
        mapa = base.crear(caja.current, { minZoom: 3 }).setView(CHILE, 4);
        primeraVez.current = true;
        setCarga({ ...base, mapa });
      },
      () => vigente && setFallo(true),
    );
    return () => {
      vigente = false;
      mapa?.remove();
    };
  }, []);

  // Encuadra las fotos al abrir y cada vez que cambian los filtros.
  useEffect(() => {
    if (!carga) return;
    const { L, mapa } = carga;
    const alAbrir = primeraVez.current;
    primeraVez.current = false;
    const foto = alAbrir && inicial ? fotos.find((f) => f.slug === inicial) : undefined;
    const zona = alAbrir && !foto ? zonaGuardada() : null;
    if (foto) mapa.setView(foto, 16);
    else if (zona) mapa.setView(zona, zona.zoom);
    else if (fotos.length) mapa.fitBounds(L.latLngBounds(fotos.map((f) => [f.lat, f.lng])), { paddingTopLeft: [84, 56], paddingBottomRight: [48, 48], maxZoom: 15 });
    else mapa.setView(CHILE, 4);
  }, [carga, fotos, inicial]);

  // Dibuja solo lo que cabe en pantalla y conserva las marcas que no cambian.
  useEffect(() => {
    if (!carga) return;
    const { L, mapa } = carga;
    const marcas = new Map<string, { marca: Marker; grupo: FotoMapa[] }>();

    const agruparEn = (lista: FotoMapa[], zoom: number) => agrupar(lista, (f) => mapa.project([f.lat, f.lng], zoom), LADO + 6);

    // Un grupo se separa acercando el mapa. Si comparten el lugar, se muestra la lista.
    const abrir = (grupo: FotoMapa[]) => {
      const limites = L.latLngBounds(grupo.map((f) => [f.lat, f.lng]));
      const zoom = Math.min(17, mapa.getBoundsZoom(limites, false, L.point(80, 80)));
      if (grupo.length > 1 && zoom > mapa.getZoom() && agruparEn(grupo, zoom).length > 1) {
        setElegidas([]);
        mapa.setView(limites.getCenter(), zoom);
        // La marca del grupo desaparece al acercarse: el foco pasa al mapa para no perderse.
        if (conTeclado.current) mapa.getContainer().focus({ preventScroll: true });
      } else {
        setElegidas(grupo.map((f) => f.slug));
      }
    };

    const dibujar = () => {
      const zoom = mapa.getZoom();
      const zona = mapa.getBounds().pad(0.3);
      // Se agrupa todo, no solo lo visible, para que los grupos no cambien al mover el mapa.
      const grupos = agruparEn(fotos, zoom).filter((g) => zona.contains(g[0]));
      const vigentes = new Set<string>();
      for (const grupo of grupos) {
        const clave = grupo.map((f) => f.slug).join(" ");
        vigentes.add(clave);
        if (marcas.has(clave)) continue;
        const icono = L.divIcon({ html: dibujarMarca(grupo), className: "", iconSize: [LADO, LADO] });
        const marca = L.marker(grupo[0], { icon: icono, riseOnHover: true }).addTo(mapa);
        const nombre = grupo.length > 1 ? `${grupo.length} fotos cerca de ${grupo[0].detalle.split(",")[0]}` : `${grupo[0].titulo}, ${grupo[0].detalle}`;
        marca.getElement()?.setAttribute("aria-label", nombre);
        marca.on("click", () => {
          conTeclado.current = false;
          abrir(grupo);
        });
        // Leaflet permite llegar a la marca con Tab, pero no la abre con Enter.
        marca.on("keydown", ({ originalEvent }) => {
          if (originalEvent.key !== "Enter" && originalEvent.key !== " ") return;
          originalEvent.preventDefault();
          conTeclado.current = true;
          abrir(grupo);
        });
        marcas.set(clave, { marca, grupo });
      }
      for (const [clave, { marca }] of marcas) {
        if (vigentes.has(clave)) continue;
        marca.remove();
        marcas.delete(clave);
      }
    };
    const alMover = () => {
      dibujar();
      guardarZona(mapa);
    };
    dibujar();
    mapa.on("moveend", alMover);
    return () => {
      mapa.off("moveend", alMover);
      for (const { marca } of marcas.values()) marca.remove();
    };
  }, [carga, fotos]);

  // Deja la vista previa a la vista y, si se abrio con teclado, le lleva el foco.
  useEffect(() => {
    if (!claveElegidas) return;
    panel.current?.scrollIntoView({ block: "nearest" });
    if (conTeclado.current) panel.current?.focus({ preventScroll: true });
  }, [claveElegidas]);

  const cerrar = () => {
    setElegidas([]);
    if (conTeclado.current) caja.current?.focus();
  };

  return (
    <div className="relative isolate h-[62dvh] min-h-96 overflow-hidden rounded-[22px] bg-linea sm:h-[70dvh]">
      <div ref={caja} className="isolate h-full w-full" aria-label="Mapa de fotos" role="region" tabIndex={0} />
      {fallo && (
        <p role="alert" className="absolute inset-x-4 top-4 z-10 bg-hoja p-4">
          No se pudo cargar el mapa. Revisa tu conexión y recarga la página.
        </p>
      )}
      {visibles.length > 0 && (
        <section
          ref={panel}
          tabIndex={-1}
          aria-label={visibles.length === 1 ? "Foto elegida" : "Fotos en este lugar"}
          onKeyDown={(evento) => evento.key === "Escape" && cerrar()}
          className="absolute inset-x-2 bottom-2 z-10 flex scroll-mb-20 scroll-mt-3 max-h-[60%] flex-col reverso shadow-[0_8px_36px_rgb(0_0_0/0.25)] sm:inset-x-auto sm:bottom-auto sm:right-3 sm:top-3 sm:max-h-[calc(100%-3rem)] sm:w-80"
        >
          <div className="flex items-center justify-between border-b border-linea pl-4">
            <p className="font-medium">{visibles.length === 1 ? "1 foto aquí" : `${visibles.length} fotos aquí`}</p>
            <button type="button" onClick={cerrar} className="min-h-11 px-4 font-semibold text-trazo underline underline-offset-4">
              Cerrar
            </button>
          </div>
          <ul className="overflow-y-auto overscroll-contain">
            {visibles.map((foto) => (
              <li key={foto.slug} className="border-b border-linea last:border-0">
                <Link href={`/foto/${foto.slug}`} className={`group flex gap-3 p-3 ${visibles.length === 1 ? "sm:block" : ""}`}>
                  <Image
                    src={foto.imagen}
                    alt=""
                    width={320}
                    height={240}
                    sizes="(min-width: 40rem) 320px, 128px"
                    className={`h-24 w-28 shrink-0 bg-linea object-cover ${visibles.length === 1 ? "sm:h-auto sm:w-full sm:object-contain" : ""}`}
                  />
                  <span className={`block min-w-0 ${visibles.length === 1 ? "sm:mt-3" : ""}`}>
                    <span className="block font-semibold leading-snug group-hover:underline">{foto.titulo}</span>
                    <span className="mt-0.5 block text-sm text-gris">{foto.detalle}</span>
                    <span className="mt-1.5 block text-sm font-semibold text-trazo underline underline-offset-4">Ver la foto</span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}
