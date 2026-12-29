"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { enviarFoto } from "@/app/acciones/fotos";
import { PERMISOS } from "@/lib/opciones";
import { clienteNavegador } from "@/lib/supabase/navegador";
import type { Ciudad } from "@/lib/tipos";
import { Casilla, Seleccion } from "./campos";
import { DatosFoto } from "./datos-foto";

type Imagen = { archivo: Blob; url: string; ancho: number; alto: number };
const LADO_MAXIMO = 3000;

/** Endereza y reduce la imagen. Al redibujarla se pierden los datos ocultos, como el GPS. */
async function preparar(original: File): Promise<Imagen> {
  const mapa = await createImageBitmap(original, { imageOrientation: "from-image" });
  const escala = Math.min(1, LADO_MAXIMO / Math.max(mapa.width, mapa.height));
  const lienzo = document.createElement("canvas");
  lienzo.width = Math.max(1, Math.round(mapa.width * escala));
  lienzo.height = Math.max(1, Math.round(mapa.height * escala));
  const dibujo = lienzo.getContext("2d")!;
  dibujo.fillStyle = "#fff";
  dibujo.fillRect(0, 0, lienzo.width, lienzo.height);
  dibujo.imageSmoothingQuality = "high";
  dibujo.drawImage(mapa, 0, 0, lienzo.width, lienzo.height);
  mapa.close();
  const archivo = await new Promise<Blob | null>((listo) => lienzo.toBlob(listo, "image/jpeg", 0.92));
  if (!archivo) throw new Error("No se pudo preparar la imagen");
  return { archivo, url: URL.createObjectURL(archivo), ancho: lienzo.width, alto: lienzo.height };
}

export function SubirFoto({ usuarioId, ciudades }: { usuarioId: string; ciudades: Ciudad[] }) {
  const router = useRouter();
  const [imagen, setImagen] = useState<Imagen | null>(null);
  const [paso, setPaso] = useState<"" | "preparando" | "enviando">("");
  const [error, setError] = useState("");

  const url = imagen?.url;
  useEffect(() => () => { if (url) URL.revokeObjectURL(url); }, [url]);

  async function elegir(evento: React.ChangeEvent<HTMLInputElement>) {
    const archivo = evento.target.files?.[0];
    evento.target.value = "";
    if (!archivo) return;
    setError("");
    if (archivo.size > 60 * 1024 * 1024) return setError("La imagen pesa más de 60 MB. Prueba con una más liviana.");
    setPaso("preparando");
    try {
      const nueva = await preparar(archivo);
      if (Math.max(nueva.ancho, nueva.alto) < 500) {
        setError("La imagen es muy pequeña. Busca una versión de al menos 500 píxeles por lado.");
      } else setImagen(nueva);
    } catch {
      setError("No pudimos abrir ese archivo. Usa una foto JPG, PNG o WebP.");
    }
    setPaso("");
  }

  async function enviar(evento: React.FormEvent<HTMLFormElement>) {
    evento.preventDefault();
    if (paso) return;
    if (!imagen) return setError("Primero elige una foto.");
    const datos = new FormData(evento.currentTarget);
    setError("");
    setPaso("enviando");
    const almacen = clienteNavegador().storage.from("pendientes");
    const ruta = `${usuarioId}/${crypto.randomUUID()}.jpg`;
    let subida = false;
    try {
      const { error: falla } = await almacen.upload(ruta, imagen.archivo, { contentType: "image/jpeg" });
      if (falla) throw falla;
      subida = true;
      datos.set("ruta", ruta);
      datos.set("ancho", String(imagen.ancho));
      datos.set("alto", String(imagen.alto));
      const resultado = await enviarFoto(datos);
      if (!resultado.error) return router.push("/perfil?enviada=1");
      setError(resultado.error);
    } catch (falla) {
      console.error(falla);
      setError("No pudimos subir la foto. Revisa tu conexión e intenta de nuevo.");
    }
    // Si el envio no resulto, no dejamos el archivo ocupando espacio.
    // La base impide borrarlo cuando el envio si alcanzo a guardarse.
    if (subida) await almacen.remove([ruta]).catch(() => {});
    setPaso("");
  }

  return (
    <form onSubmit={enviar} className="grid gap-6">
      <div>
        {imagen ? (
          <>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={imagen.url} alt="Vista previa de tu foto" className="max-h-[60dvh] w-full bg-lomo object-contain" />
          </>
        ) : null}
        <label className="mt-3 flex min-h-14 cursor-pointer items-center justify-center rounded-xl border-2 border-dashed border-trazo bg-hoja px-4 py-4 text-center font-semibold text-trazo focus-within:outline-3 focus-within:outline-acento">
          {paso === "preparando" ? "Preparando la foto…" : imagen ? "Cambiar la foto" : "Elegir una foto"}
          <input type="file" accept="image/*" onChange={elegir} disabled={Boolean(paso)} className="sr-only" />
        </label>
      </div>
      <DatosFoto ciudades={ciudades} />
      <fieldset className="grid gap-4 border border-linea bg-hoja p-4 sm:p-5">
        <legend className="px-1 font-mano text-xl">Permiso</legend>
        <Seleccion etiqueta="¿Por qué puedes compartir esta foto?" name="permiso" vacio="Elige una opción" opciones={PERMISOS} defaultValue="" required />
        <Casilla name="acepta" required>
          Declaro que puedo compartir esta foto, que los datos son correctos según lo que sé, y autorizo a Antaño a publicarla
          según los <a href="/terminos" target="_blank" className="font-semibold text-trazo underline underline-offset-4">términos de uso</a>.
        </Casilla>
      </fieldset>
      <div role="status" className="empty:hidden">
        {error && <p className="border-l-4 border-aviso bg-hoja px-4 py-3">{error}</p>}
      </div>
      <button disabled={Boolean(paso)} className="rounded-xl bg-acento px-6 py-3.5 font-semibold text-hoja hover:bg-acento-fuerte disabled:opacity-60 sm:justify-self-start">
        {paso === "enviando" ? "Enviando…" : "Enviar a revisión"}
      </button>
    </form>
  );
}
