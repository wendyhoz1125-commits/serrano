import type { Metadata } from "next"

import { CreditOptions } from "@/components/platform/credit-options"

export const metadata: Metadata = { title: "Opciones de crédito" }

export default function Page() {
  return <CreditOptions />
}
