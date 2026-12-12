"use client"

import { Menu } from "lucide-react"
import { usePathname } from "next/navigation"
import { useEffect, useRef, useState, type ReactNode } from "react"

import { cn } from "@/lib/utils"

type Estado = "cerrado" | "abierto" | "cerrando"

/**
 * Menú de móvil y tablet: se despliega y se pliega hacia abajo/arriba con animación.
 * El contenido (enlaces y botones) llega ya armado desde el servidor como `children`.
 */
export function MobileMenu({ children }: { children: ReactNode }) {
  const [estado, setEstado] = useState<Estado>("cerrado")
  const raiz = useRef<HTMLDivElement>(null)
  const pathname = usePathname()

  function cerrar() {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setEstado("cerrado")
      return
    }
    setEstado((e) => (e === "abierto" ? "cerrando" : e))
  }

  // Al navegar, el menú se cierra sin animación (se ajusta al pintar, sin efecto).
  const [ruta, setRuta] = useState(pathname)
  if (ruta !== pathname) {
    setRuta(pathname)
    setEstado("cerrado")
  }

  // Se desmonta justo al terminar la animación de cierre (500 ms); también por animationend si llega antes.
  useEffect(() => {
    if (estado !== "cerrando") return
    const t = setTimeout(() => setEstado("cerrado"), 520)
    return () => clearTimeout(t)
  }, [estado])

  // Clic fuera o Escape cierran el menú.
  useEffect(() => {
    if (estado !== "abierto") return
    const fuera = (e: MouseEvent) => {
      if (!raiz.current?.contains(e.target as Node)) cerrar()
    }
    const tecla = (e: KeyboardEvent) => {
      if (e.key === "Escape") cerrar()
    }
    document.addEventListener("pointerdown", fuera)
    document.addEventListener("keydown", tecla)
    return () => {
      document.removeEventListener("pointerdown", fuera)
      document.removeEventListener("keydown", tecla)
    }
  }, [estado])

  const abierto = estado === "abierto"

  return (
    <div ref={raiz} className="ml-2 xl:hidden">
      <button
        type="button"
        aria-label="Abrir el menú"
        aria-expanded={abierto}
        onClick={() => (abierto ? cerrar() : setEstado("abierto"))}
        className="flex size-9 cursor-pointer items-center justify-center rounded-lg border border-input aria-expanded:border-primary aria-expanded:bg-primary aria-expanded:text-primary-foreground"
      >
        <Menu aria-hidden className="size-5" />
      </button>
      {estado !== "cerrado" && (
        <div
          onClick={(e) => {
            if ((e.target as HTMLElement).closest("a")) cerrar()
          }}
          onAnimationEnd={() => estado === "cerrando" && setEstado("cerrado")}
          className={cn(
            "absolute inset-x-0 top-full z-30 flex flex-col border-b border-border bg-background px-5 pt-3 pb-6 shadow-md md:px-8",
            estado === "cerrando" ? "menu-up" : "menu-down"
          )}
        >
          {children}
        </div>
      )}
    </div>
  )
}
