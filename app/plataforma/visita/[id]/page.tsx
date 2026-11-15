import type { Metadata } from "next"
import { notFound } from "next/navigation"

import { VisitWizard } from "@/components/platform/visit-wizard"
import { projects, properties } from "@/lib/data"
import { getOfertable } from "@/lib/ofertas"

export const metadata: Metadata = { title: "Agendar visita" }

export function generateStaticParams() {
  return [...properties, ...projects].map((p) => ({ id: p.id }))
}

export default async function Page({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params
  const o = getOfertable(id)
  if (!o) notFound()
  return <VisitWizard o={o} />
}
