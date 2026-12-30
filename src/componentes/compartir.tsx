"use client";

import { useState } from "react";

export function Compartir({ titulo }: { titulo: string }) {
  const [mensaje, setMensaje] = useState("");

  async function compartir() {
    const url = window.location.href;
    setMensaje("");
    if (navigator.share) {
      try {
        await navigator.share({ title: titulo, url });
        return;
      } catch (error) {
        // La persona cerro el menu de compartir: no hay nada mas que hacer.
        if (error instanceof DOMException && error.name === "AbortError") return;
      }
    }
    try {
      await navigator.clipboard.writeText(url);
      setMensaje("Enlace copiado");
    } catch {
      setMensaje(`Copia este enlace: ${url}`);
    }
  }

  return (
    <div className="flex flex-wrap items-center gap-3">
      <button type="button" onClick={compartir} className="rounded-full bg-trazo px-6 py-3 font-semibold text-hoja hover:bg-trazo-fuerte">
        Compartir
      </button>
      <span role="status" className="break-all text-gris">{mensaje}</span>
    </div>
  );
}
