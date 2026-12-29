export const VERSION_TERMINOS = "2026-12";

export const LICENCIAS: Record<string, string> = {
  "cc-by": "Uso libre citando la fuente (CC BY 4.0)",
  reservados: "Solo para ver en Antaño. Para otros usos, pedir permiso",
  "dominio-publico": "Dominio público",
};
export const nombreLicencia = (clave: string) => LICENCIAS[clave] ?? "Contenido de ejemplo";

export const PERMISOS: Record<string, string> = {
  autoria: "Yo tomé la foto",
  familiar: "Es de mi familia y puedo compartirla",
  autorizacion: "Tengo autorización de su dueño",
  "dominio-publico": "Está en dominio público",
};

export const MOTIVOS_REPORTE: Record<string, string> = {
  datos: "El lugar, el año u otro dato está mal",
  derechos: "Se publicó sin permiso",
  privacidad: "Afecta la privacidad de alguien",
  ofensivo: "Es ofensivo",
  otro: "Otro motivo",
};

export const TIPOS_SOLICITUD: Record<string, string> = {
  retiro: "Retirar una foto",
  correccion: "Corregir datos personales",
  cuenta: "Eliminar mi cuenta y mis datos",
};

export const ESTADOS: Record<string, string> = {
  pendiente: "En revisión",
  aprobada: "Publicada",
  rechazada: "No publicada",
  retirada: "Retirada",
};

/** Resultado que las acciones devuelven a los formularios. */
export type Resultado = {
  error?: string;
  ok?: string;
  /** Pagina a la que hay que pasar. */
  ir?: string;
};
