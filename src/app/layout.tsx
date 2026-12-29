import type { Metadata, Viewport } from "next";
import { Archivo, Sedgwick_Ave } from "next/font/google";
import { BarraInferior, Encabezado, Pie } from "@/componentes/marco";
import "./globals.css";

const texto = Archivo({ variable: "--fuente-texto", subsets: ["latin"], axes: ["wdth"] });
const mano = Sedgwick_Ave({ variable: "--fuente-mano", subsets: ["latin"], weight: "400" });

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITIO_URL ?? "http://localhost:3000"),
  title: { default: "Antaño, archivo de fotos antiguas de Chile", template: "%s | Antaño" },
  description: "Archivo colaborativo de fotografías antiguas de Chile. Busca por ciudad y década.",
  openGraph: { siteName: "Antaño", locale: "es_CL", type: "website" },
};

export const viewport: Viewport = { themeColor: "#221f1c" };

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="es-CL" className={`${texto.variable} ${mano.variable} antialiased`}>
      <body className="flex min-h-dvh flex-col pb-16 font-sans lg:pb-0">
        <a href="#contenido" className="sr-only focus:not-sr-only focus:p-3">
          Saltar al contenido
        </a>
        <Encabezado />
        <main id="contenido" className="flex-1">
          {children}
        </main>
        <Pie />
        <BarraInferior />
      </body>
    </html>
  );
}
