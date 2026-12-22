import type { Metadata } from "next"

import { CrearProyecto } from "@/components/platform/crear-proyecto"
import { PublicarGate } from "@/components/platform/publicar-gate"

export const metadata: Metadata = { title: "Nuevo proyecto" }

export default function Page() {
  return (
    <PublicarGate soloConstructora>
      <CrearProyecto />
    </PublicarGate>
  )
}
