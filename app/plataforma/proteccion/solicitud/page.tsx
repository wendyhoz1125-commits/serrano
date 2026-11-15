import type { Metadata } from "next"

import { SeguroDetalle } from "@/components/platform/seguro-detalle"

export const metadata: Metadata = { title: "Solicitud de seguro" }

export default function Page() {
  return <SeguroDetalle />
}
