import type { Metadata } from "next"
import { notFound } from "next/navigation"

import { ExigePaso } from "@/components/platform/exige-paso"
import { Liquidacion } from "@/components/platform/liquidacion"
import { getCierre, idsConCierre } from "@/lib/cierre"

export const metadata: Metadata = { title: "Liquidación de costos" }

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
      <Liquidacion c={c} />
    </ExigePaso>
  )
}
