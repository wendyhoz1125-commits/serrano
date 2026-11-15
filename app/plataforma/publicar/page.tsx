import type { Metadata } from "next"

import { CrearInmueble } from "@/components/platform/crear-inmueble"

export const metadata: Metadata = { title: "Nuevo inmueble" }

export default function Page() {
  return <CrearInmueble />
}
