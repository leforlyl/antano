"use server";

import { aFoto, CAMPOS, urlPublica } from "@/lib/fotos";
import { conectado } from "@/lib/supabase/config";
import { clienteServidor, obtenerSesion } from "@/lib/supabase/servidor";
import { textoAnio } from "@/lib/tipos";

export type Ronda = { foto: string; imagen: string; ancho: number; alto: number; ciudad: string; opciones: number[] };
/** Sin "partida", se juega igual pero los puntos no se guardan. */
export type Partida = { partida: string | null; conCuenta: boolean; rondas: Ronda[] };
export type Respuesta = { puntos: number; decada: number; titulo: string; detalle: string; slug: string };

const ERROR = "No pudimos conectar con el juego. Intenta de nuevo.";

function explicar(error: { code?: string; message: string }) {
  if (error.code === "P0001") return { error: error.message };
  console.error(`[Supabase] juego: ${error.code ?? ""} ${error.message}`);
  return { error: ERROR };
}

export async function empezarPartida(): Promise<Partida | { error: string }> {
  if (!conectado) return { error: ERROR };
  const conCuenta = Boolean(await obtenerSesion());
  const supabase = await clienteServidor();
  const { data, error } = conCuenta ? await supabase.rpc("iniciar_partida") : await supabase.rpc("elegir_rondas");
  if (error) return explicar(error);
  const filas: (Omit<Ronda, "imagen"> & { ruta: string; licencia: string })[] = conCuenta ? data.rondas : data;
  if (filas.length < 5) return { error: "Aún no hay suficientes fotos para jugar. Vuelve pronto." };
  return {
    partida: conCuenta ? data.partida : null,
    conCuenta,
    rondas: filas.map(({ ruta, licencia, ...ronda }) => ({ ...ronda, imagen: urlPublica(ruta, licencia) })),
  };
}

export async function responderRonda(partida: string | null, foto: string, decada: number): Promise<Respuesta | { error: string }> {
  if (!conectado || typeof foto !== "string" || !Number.isInteger(decada)) return { error: ERROR };
  const supabase = await clienteServidor();
  const calificada = partida
    ? await supabase.rpc("responder_ronda", { p_partida: String(partida), p_foto: foto, p_decada: decada })
    : await supabase.rpc("calificar", { p_foto: foto, p_decada: decada });
  if (calificada.error) return explicar(calificada.error);
  const { data } = await supabase.from("fotos").select(CAMPOS).eq("id", foto).eq("estado", "aprobada").maybeSingle();
  if (calificada.data === null || !data) return { error: "Esta foto ya no está disponible." };
  const f = aFoto(data);
  return { puntos: calificada.data, decada: f.decada, titulo: f.titulo, detalle: `${f.ciudadNombre}, ${textoAnio(f).toLowerCase()}`, slug: f.slug };
}
