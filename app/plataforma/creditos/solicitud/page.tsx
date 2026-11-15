import type { Metadata } from "next"

import { CreditDetail } from "@/components/platform/credit-detail"

export const metadata: Metadata = { title: "Estado de la solicitud" }

export default function Page() {
  return <CreditDetail />
}
