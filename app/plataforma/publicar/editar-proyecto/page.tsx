import type { Metadata } from "next"

import { CrearInmueble } from "@/components/platform/crear-inmueble"

export const metadata: Metadata = { title: "Editar proyecto" }

export default function Page() {
  return <CrearInmueble editar="proyecto" />
}
