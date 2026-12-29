import type { NextConfig } from "next";

// La carpeta del sitio sale de su direccion: https://cuenta.github.io/antano usa "/antano".
const sitio = process.env.NEXT_PUBLIC_SITIO_URL?.trim() || "http://localhost:3000";
const carpeta = new URL(sitio).pathname.replace(/\/+$/, "");

/** Sitio fijo para GitHub Pages: no hay servidor, los datos se leen desde el navegador. */
const nextConfig: NextConfig = {
  output: "export",
  basePath: carpeta || undefined,
  trailingSlash: true,
  turbopack: {
    rules: { "*.css": { loaders: ["@tailwindcss/turbopack"], as: "*.css" } },
  },
  images: { loader: "custom", loaderFile: "./src/lib/cargador.ts" },
};

export default nextConfig;
