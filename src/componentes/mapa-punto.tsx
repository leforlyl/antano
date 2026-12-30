"use client";

import "leaflet/dist/leaflet.css";
import type { Map as Mapa, Marker } from "leaflet";
import { useEffect, useRef, useState } from "react";
import { cargarMapa, CHILE } from "@/lib/mapa-base";

type Punto = { lat: number; lng: number };
type Props = { inicial?: Punto | null; centro?: Punto | null };

const PIN = `<svg viewBox="0 0 30 40" width="30" height="40"><path d="M15 39C8 28 2 22 2 14a13 13 0 0 1 26 0c0 8-6 14-13 25z" fill="#9a2338" stroke="#ffffff" stroke-width="2"/><circle cx="15" cy="14" r="5" fill="#ffffff"/></svg>`;

/** Mapa para marcar un lugar. Entrega el punto en los campos ocultos lat y lng. */
export function MapaPunto({ inicial = null, centro }: Props) {
  const caja = useRef<HTMLDivElement>(null);
  const mapa = useRef<Mapa | null>(null);
  const [punto, setPunto] = useState<Punto | null>(inicial);
  const primero = useRef(inicial);
  const marcador = useRef<Marker | null>(null);
  const [listo, setListo] = useState(false);

  useEffect(() => {
    let vigente = true;
    cargarMapa().then(({ crear }) => {
      if (!vigente || !caja.current) return;
      const p = primero.current;
      const m = crear(caja.current, { scrollWheelZoom: false }).setView(p ?? CHILE, p ? 15 : 4);
      m.on("click", ({ latlng }) => setPunto({ lat: latlng.lat, lng: latlng.lng }));
      mapa.current = m;
      setListo(true);
    });
    return () => {
      vigente = false;
      mapa.current?.remove();
      mapa.current = null;
      marcador.current = null;
    };
  }, []);

  useEffect(() => {
    if (!listo) return;
    let vigente = true;
    cargarMapa().then(({ L }) => {
      if (!vigente || !mapa.current) return;
      if (!punto) {
        marcador.current?.remove();
        marcador.current = null;
      } else if (marcador.current) {
        marcador.current.setLatLng(punto);
      } else {
        const icono = L.divIcon({ html: PIN, className: "", iconSize: [30, 40], iconAnchor: [15, 39] });
        const nuevo = L.marker(punto, { icon: icono, draggable: true, alt: "Lugar de la foto" }).addTo(mapa.current);
        nuevo.on("dragend", () => setPunto({ lat: nuevo.getLatLng().lat, lng: nuevo.getLatLng().lng }));
        marcador.current = nuevo;
      }
    });
    return () => {
      vigente = false;
    };
  }, [punto, listo]);

  const lat = centro?.lat;
  const lng = centro?.lng;
  useEffect(() => {
    if (listo && lat !== undefined && lng !== undefined) mapa.current?.setView({ lat, lng }, 13);
  }, [lat, lng, listo]);

  return (
    <div>
      <div ref={caja} className="isolate h-80 w-full overflow-hidden rounded-xl bg-linea" aria-label="Mapa para marcar el lugar" />
      <input type="hidden" name="lat" value={punto?.lat.toFixed(6) ?? ""} />
      <input type="hidden" name="lng" value={punto?.lng.toFixed(6) ?? ""} />
      <p className="mt-2 flex flex-wrap items-center gap-x-4 text-sm text-gris">
        {punto ? "Punto marcado. Puedes arrastrarlo." : "Toca el mapa para marcar el lugar."}
        {punto && (
          <button type="button" onClick={() => setPunto(null)} className="py-2 font-semibold text-trazo underline underline-offset-4">
            Quitar punto
          </button>
        )}
      </p>
    </div>
  );
}
