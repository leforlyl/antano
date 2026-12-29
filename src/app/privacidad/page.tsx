import type { Metadata } from "next";
import Link from "next/link";
import { Legal } from "@/componentes/legal";

export const metadata: Metadata = { title: "Privacidad" };
const enlace = "font-semibold text-trazo underline underline-offset-4";

export default function Privacidad() {
  return (
    <Legal titulo="Política de privacidad" secciones={[
      { titulo: "Responsable", parrafos: ["[Completar: nombre o razón social, domicilio y medio de contacto]."] },
      { titulo: "Qué datos guardamos", parrafos: [
        "De tu cuenta: nombre, correo, contraseña protegida, presentación y fecha de registro.",
        "De tu actividad: fotos y sus datos, declaraciones de permiso, comentarios, “me gusta”, reportes y partidas del juego.",
        "De las solicitudes de retiro: nombre, correo y mensaje.",
      ] },
      { titulo: "Qué es público", parrafos: ["Tu nombre, presentación, fotos publicadas y comentarios. También puedes aparecer en Comunidad, con tu cantidad de fotos y tus puntos del juego. Tu correo, tus declaraciones de permiso, tus reportes y las fotos en revisión no se muestran al público."] },
      { titulo: "Para qué los usamos", parrafos: ["Para que puedas usar tu cuenta, publicar y revisar las fotos, y responder solicitudes. No vendemos datos ni mostramos publicidad."] },
      { titulo: "Datos ocultos de las fotos", parrafos: ["Antes de publicar una foto eliminamos los datos que el archivo pueda traer, como la ubicación guardada por el celular. Solo se muestra el punto que tú marques en el mapa."] },
      { titulo: "Servicios que intervienen", parrafos: [
        "Supabase guarda la base de datos, las cuentas y las imágenes. [Completar: país donde se alojan].",
        "GitHub aloja las páginas del sitio y recibe tu dirección IP cuando lo visitas.",
        "OpenStreetMap entrega los mapas. Al abrir uno, tu navegador se conecta a sus servidores y ellos reciben tu dirección IP.",
      ] },
      { titulo: "Cookies y datos en tu navegador", parrafos: ["Guardamos en tu navegador solo lo necesario para mantener tu sesión abierta y recordar la zona del mapa que estabas viendo."] },
      { titulo: "Tus derechos", parrafos: [
        <>Puedes pedir ver, corregir o eliminar tus datos con el <Link key="r" href="/retiro" className={enlace}>formulario de solicitudes</Link>. También puedes corregir tu nombre y presentación desde tu perfil.</>,
        "Conservamos tus datos mientras tengas la cuenta. [Completar: plazos para declaraciones de permiso y solicitudes].",
      ] },
    ]} />
  );
}
