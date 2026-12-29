import type { LatLngLiteral, MapOptions } from "leaflet";

export const CHILE: LatLngLiteral = { lat: -35.7, lng: -71.5 };

/** Mapa de OpenStreetMap con los controles en español. Leaflet solo carga en el navegador. */
export async function cargarMapa() {
  const { default: L } = await import("leaflet");
  const crear = (caja: HTMLElement, opciones?: MapOptions) => {
    const mapa = L.map(caja, { ...opciones, zoomControl: false });
    L.control.zoom({ zoomInTitle: "Acercar", zoomOutTitle: "Alejar" }).addTo(mapa);
    mapa.attributionControl.setPrefix(false);
    L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
      maxZoom: 19,
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
    }).addTo(mapa);
    return mapa;
  };
  return { L, crear };
}
