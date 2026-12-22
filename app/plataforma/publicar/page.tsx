import type { Metadata } from "next"

import { CrearInmueble } from "@/components/platform/crear-inmueble"
import { PublicarGate } from "@/components/platform/publicar-gate"

export const metadata: Metadata = { title: "Nuevo inmueble" }

export default function Page() {
  return (
    <PublicarGate>
      <CrearInmueble />
    </PublicarGate>
  )
}
