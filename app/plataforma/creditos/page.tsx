import type { Metadata } from "next"

import { CreditList } from "@/components/platform/credit-list"

export const metadata: Metadata = { title: "Solicitudes de crédito" }

export default function Page() {
  return <CreditList />
}
