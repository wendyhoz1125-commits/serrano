import type { Metadata } from "next"

import { SeguroWizard } from "@/components/platform/seguro-wizard"

export const metadata: Metadata = { title: "Cotizar un seguro" }

export default function Page() {
  return <SeguroWizard />
}
