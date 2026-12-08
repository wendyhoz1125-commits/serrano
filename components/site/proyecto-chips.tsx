"use client"

import { useState } from "react"

import { Chip } from "@/components/site/filter-bar"

/** Filtros de ejemplo del panel de proyectos (todos los proyectos de muestra los cumplen). */
export function ProyectoChips() {
  const [chips, setChips] = useState(["Santander", "Hasta $ 600 M"])
  return chips.map((c) => (
    <Chip
      key={c}
      label={c}
      onClick={() => setChips((x) => x.filter((y) => y !== c))}
    />
  ))
}
