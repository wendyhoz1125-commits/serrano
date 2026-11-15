import type { Metadata } from "next"

import { CreditWizard } from "@/components/platform/credit-wizard"

export const metadata: Metadata = { title: "Solicitud de crédito" }

export default function Page() {
  return <CreditWizard />
}
