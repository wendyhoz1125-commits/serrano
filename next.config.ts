import type { NextConfig } from "next"

const nextConfig: NextConfig = {
  // Exporta el sitio como HTML estático en la carpeta `out` (se abre con ver-sitio.bat).
  output: "export",
  trailingSlash: true,
  images: { unoptimized: true },
  // Oculta el botón "N" de Next.js que aparece abajo a la izquierda mientras se desarrolla.
  devIndicators: false,
}

export default nextConfig
