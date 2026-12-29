import { LICENCIAS } from "./opciones";

/** Lee y revisa los datos de una foto. Se usa al subirla y cuando el equipo la corrige. */
export function leerDatosFoto(datos: FormData) {
  const texto = (campo: string) => String(datos.get(campo) ?? "").trim();
  const desde = Number(texto("anioDesde"));
  const hasta = texto("anioHasta") ? Number(texto("anioHasta")) : desde;
  const lat = texto("lat") ? Number(texto("lat")) : null;
  const lng = texto("lng") ? Number(texto("lng")) : null;
  const foto = {
    titulo: texto("titulo"),
    descripcion: texto("descripcion"),
    anio_desde: desde,
    anio_hasta: hasta,
    aproximado: datos.get("aproximado") !== null,
    ciudad: texto("ciudad"),
    lugar: texto("lugar"),
    lat,
    lng,
    etiquetas: [...new Set(texto("etiquetas").toLowerCase().split(",").map((e) => e.trim()).filter(Boolean))],
    autor: texto("autor"),
    licencia: texto("licencia"),
  };
  const anioValido = (anio: number) => Number.isInteger(anio) && anio >= 1840 && anio <= 2000;
  let error: string | undefined;
  if (foto.titulo.length < 3 || foto.titulo.length > 120) error = "El título debe tener entre 3 y 120 caracteres.";
  else if (!anioValido(desde) || !anioValido(hasta)) error = "El año debe estar entre 1840 y 2000.";
  else if (hasta < desde) error = "El segundo año debe ser posterior al primero.";
  else if (!foto.ciudad) error = "Elige la ciudad.";
  else if (foto.lugar.length > 120 || foto.autor.length > 120) error = "El lugar y el autor pueden tener hasta 120 caracteres.";
  else if (foto.descripcion.length > 3000) error = "La descripción puede tener hasta 3.000 caracteres.";
  else if (foto.etiquetas.length > 10) error = "Usa 10 etiquetas como máximo.";
  else if (!(foto.licencia in LICENCIAS)) error = "Elige cómo se puede usar la foto.";
  else if ((lat === null) !== (lng === null)) error = "Marca de nuevo el punto en el mapa.";
  else if (lat !== null && lng !== null && !(lat >= -57 && lat <= -17 && lng >= -110 && lng <= -66)) error = "El punto del mapa debe estar en Chile.";
  return { foto, error };
}
