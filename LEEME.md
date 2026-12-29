# Antaño

Archivo colaborativo de fotografías antiguas de Chile. Hecho con Next.js, TypeScript y Tailwind CSS.

## Cómo encender el sitio

1. Abre la carpeta `C:\Antaño` en el Explorador de archivos.
2. Haz clic en la barra de direcciones, escribe `powershell` y presiona Enter.
3. Escribe `npm.cmd run dev` y presiona Enter.
4. Abre http://localhost:3000 en tu navegador.

Para apagarlo, vuelve a esa ventana y presiona `Ctrl + C`.

Si copias el proyecto a otro computador, ejecuta una vez `npm.cmd install` antes del paso 3.

## Qué probar en la etapa 1

- **Inicio:** busca "vina" sin ñ y deberían aparecer 2 fotos. Entra también desde una década y una ciudad.
- **Explorar:** combina ciudad, década y etiqueta, cambia el orden y pasa a la página 2.
- **Ficha:** toca la foto para ampliarla. Acércala con los botones, la rueda del mouse o dos dedos, y arrástrala. Prueba "Compartir" y las fotos relacionadas.
- **Celular:** achica la ventana del navegador y aparecerá la barra inferior.

## Qué probar en la etapa 2

Primero sigue `GUIA-SUPABASE.md`. Después:

- **Subir:** elige una foto, completa los datos, marca el mapa y envíala. Debe quedar "En revisión" en tu perfil y no aparecer en Explorar.
- **Moderar:** en Administración, abre la foto, corrige algo y presiona "Guardar y publicar". Ahora debe aparecer en Explorar.
- **Rechazar:** sube otra y recházala con un motivo. El motivo debe verse en tu perfil.
- **Participar:** comenta, marca "me gusta" y reporta una foto. El reporte debe llegar a Administración.
- **Retirar:** abre una foto publicada y usa "Editar o retirar". Debe desaparecer del sitio.
- **Sin cuenta:** en una ventana de incógnito, abre `/admin`. Debe pedirte ingresar.

## Qué probar en la etapa 3

- **Mapa:** entra a "Mapa" en el menú. Toca un número y el mapa se acerca hasta separar las fotos.
- **Vista previa:** toca una foto para ver su título y año, y entra a su ficha. Al volver atrás, el mapa recuerda la zona que mirabas.
- **Filtros:** elige ciudad, década o etiqueta, o busca una palabra. "Ver como lista" y "Ver en el mapa" conservan los filtros.
- **Desde una ficha:** en "Ubicación", toca "Ver en el mapa".
- **Tu foto:** sube una con el lugar marcado y publícala. Debe aparecer en el mapa. Si no marcas el lugar, solo sale en Explorar.

El mapa muestra hasta 2.000 fotos a la vez, las más recientes. Con más fotos, avisa y pide filtrar.

## Qué probar en la etapa 4

- **Álbumes:** abre uno desde el menú. La ficha de cada foto también indica en qué álbumes está.
- **Crear un álbum:** en Administración, entra a "Álbumes", crea uno y agrégale fotos con el buscador. Ordénalas con "Subir" y "Bajar" (la primera es la portada), marca "Publicar" y guarda.
- **Juego:** juega cinco fotos. Con tu cuenta, los puntos se suman; sin cuenta, no se guardan.
- **Comunidad:** aparece quien tenga fotos publicadas. Sube una y publícala para verte en la lista.
- **Celular:** el botón "Menú" de arriba reúne las secciones que no caben en la barra inferior.

Cada persona puede sumar puntos en 10 partidas al día. Después puede seguir jugando sin sumar.

## Activar las donaciones

La página `/donaciones` está oculta para el público hasta que tengas un enlace de pago.

1. Crea el enlace en la plataforma que elijas. Debe comenzar con `https://`.
2. Abre `.env.local` y agrega una línea: `NEXT_PUBLIC_DONACIONES_URL=` seguida del enlace, sin espacios. En el sitio publicado, agrégala como variable en GitHub (paso 2 de `GUIA-PUBLICAR.md`).
3. Detén el sitio con `Ctrl + C` y vuelve a iniciarlo. "Donaciones" aparecerá en el pie de página y en el menú del celular.

## Pruebas automáticas

Las reglas de acceso se prueban con `npm.cmd run probar:reglas`. No necesita conexión y no toca tus datos.

Para ver el sitio tal como quedará publicado, ejecuta `npm.cmd run build` y después `npm.cmd run ver`.

## Estado

- [x] Etapa 1: galería y ficha
- [x] Etapa 2: cuentas, subida y moderación, con Supabase conectado
- [x] Etapa 3: mapa y filtros
- [x] Etapa 4: álbumes, comunidad, juego y donaciones

## Publicar en internet

Sigue `GUIA-PUBLICAR.md`.

## Dónde está cada cosa

- `src/app`: direcciones del sitio.
- `src/vistas`: contenido de cada página. Lee los datos desde el navegador.
- `src/componentes`: piezas que se repiten (menú, galería, visor).
- `src/lib/fotos.ts`: único lugar desde donde se leen las fotos. Usa Supabase si hay claves en `.env.local`; si no, las imágenes de ejemplo.
- `src/app/acciones`: lo que ocurre al enviar cada formulario.
- `supabase`: tablas, reglas de acceso y ejemplos.
- `.github/workflows/publicar.yml`: publica el sitio en GitHub Pages.
- `scripts/generar-ejemplos.mjs`: dibuja las 20 imágenes de ejemplo. Son ilustraciones propias, no fotografías reales.
