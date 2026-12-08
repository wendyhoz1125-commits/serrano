import type { Metadata } from "next"
import { notFound } from "next/navigation"

import { ExigePaso } from "@/components/platform/exige-paso"
import { EscriturasFirmadas } from "@/components/platform/notaria"
import { getCierre, idsConCierre } from "@/lib/cierre"

export const metadata: Metadata = { title: "Escrituras firmadas" }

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
    <ExigePaso c={c} paso="escrituras">
      <EscriturasFirmadas c={c} />
    </ExigePaso>
  )
}
