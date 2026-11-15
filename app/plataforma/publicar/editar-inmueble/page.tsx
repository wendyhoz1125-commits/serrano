import type { Metadata } from "next"

import { CrearInmueble } from "@/components/platform/crear-inmueble"

export const metadata: Metadata = { title: "Editar inmueble" }

export default function Page() {
  return <CrearInmueble editar="inmueble" />
}
