"use client";

import { useEffect, useState } from "react";
import { useVersion } from "./cambios";

type Estado<T> = { clave: string; datos?: T; error?: unknown };

/**
 * Lee datos desde el navegador y los vuelve a leer cuando cambia la clave o se guarda algo.
 * "inicial" es lo que quedo en la pagina al publicarla: se ve de inmediato y luego se actualiza.
 * Mientras llega una clave nueva, "datos" conserva los anteriores y "cargando" lo indica.
 */
export function useCarga<T>(clave: string, leer: () => Promise<T>, inicial?: T): { datos: T | undefined; cargando: boolean } {
  const version = useVersion();
  const [estado, setEstado] = useState<Estado<T>>({ clave, datos: inicial });

  useEffect(() => {
    let vigente = true;
    leer().then(
      (datos) => vigente && setEstado({ clave, datos }),
      (error) => {
        if (!vigente) return;
        console.error(error);
        // Si ya habia algo que mostrar, una falla pasajera no lo borra.
        setEstado((previo) => (previo.clave === clave && previo.datos !== undefined ? previo : { clave, error }));
      },
    );
    return () => { vigente = false; };
    // "leer" cambia en cada dibujo; la clave resume lo que consulta.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [clave, version]);

  if (estado.error && estado.clave === clave) throw estado.error;
  return { datos: estado.datos, cargando: estado.clave !== clave || estado.datos === undefined };
}
