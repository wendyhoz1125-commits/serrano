"use client"

import { usePathname } from "next/navigation"
import { useEffect, useRef } from "react"

/** Cuántas veces se cambió de página dentro de la app (no cuenta la carga inicial). */
let cambios = 0
export const hayDondeVolver = () => cambios > 0

/** Anota los cambios de página para que «Volver» regrese a donde se estaba y no a una lista fija. */
export function NavTracker() {
  const ruta = usePathname()
  const anterior = useRef(ruta)
  useEffect(() => {
    if (anterior.current !== ruta) {
      cambios += 1
      anterior.current = ruta
    }
  }, [ruta])
  return null
}
