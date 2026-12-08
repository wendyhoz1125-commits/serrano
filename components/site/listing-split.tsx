"use client"

import { createContext, useContext, useState, type ReactNode } from "react"
import { LayoutGrid, Map as MapIcon } from "lucide-react"

import { cn } from "@/lib/utils"

type Vista = "cards" | "mapa"
const VistaCtx = createContext<{
  vista: Vista
  setVista: (v: Vista) => void
  enPlataforma: boolean
} | null>(null)

/** Botones de icono para alternar cards/mapa; van junto al botón de filtros. */
/** Contenido de las cards: en pantallas angostas se reemplaza por el mapa al elegir esa vista. */
export function VistaCards({ children }: { children: ReactNode }) {
  const ctx = useContext(VistaCtx)
  const oculto = ctx?.enPlataforma
    ? "@max-[999px]:hidden"
    : "max-[1100px]:hidden"
  return (
    <div className={cn("flex flex-col gap-5", ctx?.vista === "mapa" && oculto)}>
      {children}
    </div>
  )
}

export function VistaToggle() {
  const ctx = useContext(VistaCtx)
  if (!ctx) return null
  const { vista, setVista, enPlataforma } = ctx
  const opciones = [
    ["cards", "Ver cards", LayoutGrid],
    ["mapa", "Ver mapa", MapIcon],
  ] as const
  return (
    <div
      role="group"
      aria-label="Cambiar vista"
      className={cn(
        "ml-auto flex gap-2",
        enPlataforma ? "@min-[1000px]:hidden" : "min-[1101px]:hidden"
      )}
    >
      {opciones.map(([v, label, Icon]) => (
        <button
          key={v}
          type="button"
          aria-label={label}
          title={label}
          aria-pressed={vista === v}
          onClick={() => setVista(v)}
          className={cn(
            "flex size-10 cursor-pointer items-center justify-center rounded-lg border-2 border-border bg-background text-foreground",
            vista === v && "border-foreground bg-foreground text-background"
          )}
        >
          <Icon aria-hidden className="size-5" />
        </button>
      ))}
    </div>
  )
}

/**
 * Resultados y mapa. Cuando caben lado a lado se ven los dos; cuando no
 * (móvil y tablet) aparecen dos botones de icono para elegir entre las cards y el mapa.
 */
export function ListingSplit({
  enPlataforma,
  cabecera,
  cabeceraAncha,
  resultados,
  mapa,
}: {
  enPlataforma: boolean
  /** Título y filtros sobre las cards: así el mapa empieza a la altura de la primera. */
  cabecera?: ReactNode
  /** La cabecera ocupa las dos columnas (barra de filtros). */
  cabeceraAncha?: boolean
  resultados: ReactNode
  mapa: ReactNode
}) {
  const [vista, setVista] = useState<Vista>("cards")
  const oculto = enPlataforma ? "@max-[999px]:hidden" : "max-[1100px]:hidden"
  return (
    <VistaCtx.Provider value={{ vista, setVista, enPlataforma }}>
      <div
        className={cn(
          "grid items-start gap-x-6 gap-y-5",
          enPlataforma
            ? "@min-[1000px]:grid-cols-2"
            : "min-[1101px]:grid-cols-2"
        )}
      >
        {cabecera && (
          <div
            className={cn(
              "flex min-w-0 flex-col gap-3",
              cabeceraAncha ? "col-span-full" : "col-start-1"
            )}
          >
            {cabecera}
          </div>
        )}
        <div className="col-start-1 min-w-0">{resultados}</div>
        <div className={cn("contents", vista === "cards" && oculto)}>
          {mapa}
        </div>
      </div>
    </VistaCtx.Provider>
  )
}
