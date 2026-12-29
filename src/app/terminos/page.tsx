import type { Metadata } from "next";
import Link from "next/link";
import { Legal } from "@/componentes/legal";

export const metadata: Metadata = { title: "Términos de uso" };
const enlace = "font-semibold text-trazo underline underline-offset-4";

export default function Terminos() {
  return (
    <Legal titulo="Términos de uso" secciones={[
      { titulo: "Quién está a cargo", parrafos: ["Antaño es administrado por [completar: nombre o razón social, RUT y domicilio]."] },
      { titulo: "Qué puedes subir", parrafos: [
        "Fotografías relacionadas con Chile, tomadas hasta el año 2000, que tengas derecho a compartir: porque las tomaste, porque son de tu familia, porque su dueño te autorizó o porque están en dominio público.",
        "No se aceptan imágenes ofensivas, que expongan la intimidad de alguien o que infrinjan derechos de otras personas.",
      ] },
      { titulo: "Qué autorizas al subir una foto", parrafos: [
        "Conservas tus derechos sobre la foto. Nos autorizas, sin cobro y sin exclusividad, a guardarla, ajustar su tamaño y mostrarla en Antaño.",
        "Tú eliges cómo pueden usarla los demás. Esa opción aparece en la ficha de cada foto.",
      ] },
      { titulo: "Revisión", parrafos: ["El equipo revisa cada foto antes de publicarla. Puede corregir sus datos, rechazarla o retirarla, e informará el motivo en tu perfil."] },
      { titulo: "Comentarios", parrafos: ["Se publican de inmediato. El equipo puede ocultar o borrar los que sean ofensivos, falsos o ajenos a la foto."] },
      { titulo: "Exactitud", parrafos: ["Los datos provienen de quienes aportan las fotos y pueden tener errores. Si encuentras uno, repórtalo desde la ficha."] },
      { titulo: "Retiro de fotos", parrafos: [<>Si apareces en una foto o tienes derechos sobre ella, puedes <Link key="r" href="/retiro" className={enlace}>pedir su retiro</Link>. No necesitas una cuenta.</>] },
    ]} />
  );
}
