import type { Metadata } from "next";
import { solicitarRetiro } from "@/app/acciones/retiro";
import { Area, Campo, Pagina, Seleccion } from "@/componentes/campos";
import { Formulario } from "@/componentes/formulario";
import { TIPOS_SOLICITUD } from "@/lib/opciones";

export const metadata: Metadata = { title: "Pedir el retiro de una foto" };

export default async function Retiro({ searchParams }: PageProps<"/retiro">) {
  const { foto } = await searchParams;
  return (
    <Pagina titulo="Pedir el retiro de una foto" bajada="Si apareces en una foto, tienes derechos sobre ella o quieres eliminar tus datos, escríbenos aquí. No necesitas una cuenta.">
      <Formulario accion={solicitarRetiro} botones={[{ texto: "Enviar solicitud" }]} limpiar>
        <Seleccion etiqueta="¿Qué necesitas?" name="tipo" opciones={TIPOS_SOLICITUD} defaultValue="retiro" />
        <Campo etiqueta="Código o enlace de la foto" ayuda="El código aparece en la ficha, por ejemplo ANT-00012." name="foto" defaultValue={typeof foto === "string" ? foto.slice(0, 300) : ""} maxLength={300} />
        <Campo etiqueta="Tu nombre" name="nombre" autoComplete="name" minLength={2} maxLength={100} required />
        <Campo etiqueta="Tu correo" ayuda="Lo usaremos solo para responderte." name="correo" type="email" autoComplete="email" maxLength={200} required />
        <Area etiqueta="Explícanos tu solicitud" name="mensaje" minLength={10} maxLength={3000} required />
        <div aria-hidden="true" className="absolute -left-[9999px]">
          <label>No llenar <input name="sitio_web" tabIndex={-1} autoComplete="off" /></label>
        </div>
      </Formulario>
    </Pagina>
  );
}
