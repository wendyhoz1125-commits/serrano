import type { Metadata } from "next"

import { CrearProyecto } from "@/components/platform/crear-proyecto"

export const metadata: Metadata = { title: "Nuevo proyecto" }

export default function Page() {
  return <CrearProyecto />
}
