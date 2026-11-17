import type { Metadata } from "next"
import { Inter, Source_Serif_4 } from "next/font/google"

import "./globals.css"
import { TooltipProvider } from "@/components/ui/tooltip"
import { scriptTema } from "@/lib/tema"
import { MonedaProvider } from "@/components/site/moneda-provider"
import { NavTracker } from "@/components/site/nav-tracker"
import { Reveal } from "@/components/site/reveal"
import { SiteChrome } from "@/components/site/site-chrome"

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
})

const sourceSerif = Source_Serif_4({
  subsets: ["latin"],
  variable: "--font-source-serif",
  weight: ["500", "600", "700"],
  display: "swap",
})

export const metadata: Metadata = {
  title: {
    default: "Serrano Inmobiliaria",
    template: "%s · Serrano Inmobiliaria",
  },
  description:
    "Compra o vende tu inmueble por tu cuenta, de principio a fin: inmuebles nuevos, usados y proyectos de constructoras.",
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html
      lang="es"
      suppressHydrationWarning
      className={`${inter.variable} ${sourceSerif.variable}`}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: scriptTema }} />
      </head>
      <body className="font-sans antialiased">
        <a
          href="#contenido"
          className="fixed top-4 left-4 z-[100] -translate-y-24 rounded-lg border-2 border-white bg-primary px-5 py-3 font-semibold text-primary-foreground focus:translate-y-0"
        >
          Saltar al contenido
        </a>
        <NavTracker />
        <Reveal />
        <TooltipProvider delay={300}>
          <MonedaProvider>
            <SiteChrome>{children}</SiteChrome>
          </MonedaProvider>
        </TooltipProvider>
      </body>
    </html>
  )
}
