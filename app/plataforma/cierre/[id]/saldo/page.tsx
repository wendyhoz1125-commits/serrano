import type { Metadata } from "next"
import { notFound } from "next/navigation"

import { ExigePaso } from "@/components/platform/exige-paso"
import { PaymentFlow } from "@/components/platform/payment-flow"
import { getCierre, idsConCierre } from "@/lib/cierre"

export const metadata: Metadata = { title: "Pagar el saldo" }

export function generateStaticParams() {
  return idsConCierre.map((id) => ({ id }))
}

export default async function Page({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params
  const c = getCierre(id)
  if (!c) notFound()
  return (
    <ExigePaso c={c} paso="promesa">
      <PaymentFlow c={c} modo="saldo" />
    </ExigePaso>
  )
}
