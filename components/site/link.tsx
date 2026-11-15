"use client"

import NextLink from "next/link"
import { usePathname } from "next/navigation"
import { useSyncExternalStore, type ComponentProps } from "react"

/* Páginas del sitio público que la plataforma tiene dentro de su propio marco (con el menú lateral). */
const PUBLICAS =
  /^\/(ventas|proyectos|financiacion|proteccion|ayuda|publicar|cuenta)(?=[/?#]|$)(.*)$/
const ACCESO = /^\/acceso(?=[/?#]|$)/

/** Lleva un enlace del sitio público a su página equivalente dentro de la plataforma. */
export function haciaPlataforma(href: string) {
  if (href === "/" || ACCESO.test(href)) return "/plataforma"
  const m = href.match(PUBLICAS)
  if (!m) return href
  return `/plataforma/${m[1] === "cuenta" ? "perfil" : m[1]}${m[2]}`
}

/**
 * ¿Se está dentro de la plataforma? Hasta que la página se hidrata responde "no", igual que el HTML del servidor
 * (así no hay diferencias entre servidor y navegador); enseguida pasa a "sí" y los enlaces se actualizan.
 */
export function useEnPlataforma() {
  const pathname = usePathname()
  const montado = useSyncExternalStore(
    () => () => {},
    () => true,
    () => false
  )
  return (
    montado &&
    (pathname === "/plataforma" || pathname.startsWith("/plataforma/"))
  )
}

/**
 * Enlace del sitio. Dentro de la plataforma, los enlaces a páginas del sitio (ventas, proyectos,
 * financiación…) abren la misma página dentro de la plataforma: quien tiene la sesión iniciada no sale de ella.
 */
export default function Link({
  href,
  hrefPlataforma,
  ...props
}: ComponentProps<typeof NextLink> & {
  /** Destino propio cuando se está dentro de la plataforma (si no, se traduce `href`). */
  hrefPlataforma?: string
}) {
  const dentro = useEnPlataforma()
  return (
    <NextLink
      href={
        dentro
          ? (hrefPlataforma ??
            (typeof href === "string" ? haciaPlataforma(href) : href))
          : href
      }
      {...props}
    />
  )
}

/** Contenido que solo tiene sentido en el sitio público (por ejemplo, invitar a crear la cuenta). */
export function SoloSitio({ children }: { children: React.ReactNode }) {
  return useEnPlataforma() ? null : <>{children}</>
}
