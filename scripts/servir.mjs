// Muestra la carpeta "out" igual que GitHub Pages: misma carpeta del sitio y misma pagina 404.
// Uso: npm run ver
import { createReadStream, existsSync, readFileSync, statSync } from "node:fs";
import { createServer } from "node:http";
import { extname, join, normalize, sep } from "node:path";

const raiz = join(import.meta.dirname, "..", "out");
const puerto = Number(process.env.PORT ?? 3000);
if (!existsSync(join(raiz, "index.html"))) throw new Error("Falta la carpeta out. Ejecuta primero: npm run build");
const carpeta = readFileSync(join(raiz, "index.html"), "utf8").match(/"([^"]*)\/_next\/static\//)?.[1] ?? "";
const tipos = {
  ".html": "text/html; charset=utf-8", ".js": "text/javascript", ".css": "text/css", ".svg": "image/svg+xml", ".jpg": "image/jpeg",
  ".png": "image/png", ".woff2": "font/woff2", ".txt": "text/plain; charset=utf-8", ".json": "application/json",
};

createServer((pedido, respuesta) => {
  const url = new URL(pedido.url, "http://localhost");
  const enviar = (archivo, estado = 200) => {
    respuesta.writeHead(estado, { "Content-Type": tipos[extname(archivo)] ?? "application/octet-stream" });
    createReadStream(archivo).pipe(respuesta);
  };
  const ir = (ruta) => respuesta.writeHead(302, { Location: ruta + url.search }).end();
  if (carpeta && url.pathname === "/") return ir(`${carpeta}/`);
  if (carpeta && !url.pathname.startsWith(`${carpeta}/`)) return url.pathname === carpeta ? ir(`${carpeta}/`) : enviar(join(raiz, "404.html"), 404);
  let archivo;
  try {
    archivo = normalize(join(raiz, decodeURIComponent(url.pathname.slice(carpeta.length))));
  } catch {
    return respuesta.writeHead(400).end();
  }
  if (archivo !== raiz && !archivo.startsWith(raiz + sep)) return respuesta.writeHead(400).end();
  if (existsSync(archivo) && statSync(archivo).isDirectory()) {
    if (!url.pathname.endsWith("/")) return ir(`${url.pathname}/`);
    archivo = join(archivo, "index.html");
  }
  // Al compilar en Windows, Next.js separa en carpetas estos archivos de precarga. En GitHub (Linux) no pasa.
  const [, inicio, segmentos] = archivo.match(/^(.*__next)\.(.+)\.txt$/) ?? [];
  if (segmentos && !existsSync(archivo)) archivo = `${inicio}.${segmentos.split(".").join(sep)}.txt`;
  return existsSync(archivo) ? enviar(archivo) : enviar(join(raiz, "404.html"), 404);
}).listen(puerto, "127.0.0.1", () => console.log(`Antaño en http://localhost:${puerto}${carpeta}/`));
