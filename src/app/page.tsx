import { leerInicio } from "@/lib/lecturas";
import { VistaInicio } from "@/vistas/inicio";

export default async function Inicio() {
  return <VistaInicio inicial={await leerInicio()} />;
}
