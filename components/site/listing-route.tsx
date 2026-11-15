"use client"

import { Suspense } from "react"
import { usePathname, useSearchParams } from "next/navigation"

import { Listing } from "@/components/site/listing"

const stages = ["Sobre planos", "En construcción", "Entrega inmediata"]

/** Lee la vista y el filtro rápido de la URL en el navegador (así la página se puede exportar como HTML estático). */
function Inner({ kind }: { kind: "ventas" | "proyectos" }) {
  const params = useSearchParams()
  const enPlataforma = usePathname().startsWith("/plataforma")
  const view = params.get("vista") === "lista" ? "lista" : "cuadricula"
  let filter: string | undefined
  if (kind === "ventas") {
    const t = params.get("tipo")
    filter = t === "nuevo" || t === "usado" ? t : undefined
  } else {
    const e = params.get("etapa")
    filter = e && stages.includes(e) ? e : undefined
  }
  const o = params.get("orden") ?? undefined
  return (
    <Listing
      kind={kind}
      view={view}
      filter={filter}
      orden={o}
      enPlataforma={enPlataforma}
    />
  )
}

export function ListingRoute({ kind }: { kind: "ventas" | "proyectos" }) {
  return (
    <Suspense fallback={null}>
      <Inner kind={kind} />
    </Suspense>
  )
}
