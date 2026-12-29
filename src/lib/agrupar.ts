type Punto = { x: number; y: number };

/** Junta los elementos que caerian a menos de "distancia" pixeles en la pantalla. */
export function agrupar<T>(elementos: T[], posicion: (elemento: T) => Punto, distancia: number): T[][] {
  const grupos: { x: number; y: number; items: T[] }[] = [];
  const celdas = new Map<string, number[]>();
  for (const elemento of elementos) {
    const { x, y } = posicion(elemento);
    const cx = Math.floor(x / distancia);
    const cy = Math.floor(y / distancia);
    let mejor = -1;
    let menor = distancia;
    for (let i = cx - 1; i <= cx + 1; i++) {
      for (let j = cy - 1; j <= cy + 1; j++) {
        for (const n of celdas.get(`${i}:${j}`) ?? []) {
          const lejos = Math.hypot(grupos[n].x - x, grupos[n].y - y);
          if (lejos < menor) [mejor, menor] = [n, lejos];
        }
      }
    }
    if (mejor >= 0) {
      grupos[mejor].items.push(elemento);
    } else {
      const clave = `${cx}:${cy}`;
      celdas.set(clave, [...(celdas.get(clave) ?? []), grupos.length]);
      grupos.push({ x, y, items: [elemento] });
    }
  }
  return grupos.map((grupo) => grupo.items);
}
