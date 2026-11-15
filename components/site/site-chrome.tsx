"use client"

import { usePathname } from "next/navigation"

import { ChatWidget } from "@/components/site/chat-widget"
import { SiteFooter } from "@/components/site/site-footer"
import { LanguageMenu } from "@/components/site/language-menu"
import { SiteHeader } from "@/components/site/site-header"
import { ThemeToggle } from "@/components/site/theme-toggle"

/** El sitio lleva su encabezado y su pie; la plataforma (después de iniciar sesión) trae su propio menú lateral. */
export function SiteChrome({ children }: { children: React.ReactNode }) {
  const pathname = usePathname()
  const plataforma =
    pathname === "/plataforma" || pathname.startsWith("/plataforma/")

  /* Cuenta y recuperar la clave son vistas independientes: sin barra de navegación ni pie. */
  const cuenta =
    pathname === "/acceso" ||
    pathname.startsWith("/acceso/") ||
    pathname === "/recuperar" ||
    pathname.startsWith("/recuperar/")
  const sinMarco = plataforma || cuenta

  return (
    <>
      {!sinMarco && <SiteHeader />}
      {cuenta && (
        <div className="fixed inset-x-0 top-0 z-40 flex items-center justify-end bg-background px-5 py-2 md:px-8 lg:left-1/2">
          <ThemeToggle className="-mr-0.5" />
          <LanguageMenu />
        </div>
      )}
      <main id="contenido" tabIndex={-1} className="outline-none">
        {children}
      </main>
      {!sinMarco && <SiteFooter />}
      {!sinMarco && <ChatWidget />}
    </>
  )
}
