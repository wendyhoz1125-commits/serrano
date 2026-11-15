import type { Metadata } from "next"
import { notFound } from "next/navigation"

import { VisitStatus } from "@/components/platform/visit-status"
import { getVisitaComprador, visitasComprador } from "@/lib/agenda"

export const metadata: Metadata = { title: "Mi visita" }

export function generateStaticParams() {
  return visitasComprador.map((v) => ({ id: v.id }))
}

export default async function Page({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params
  const v = getVisitaComprador(id)
  if (!v) notFound()
  return <VisitStatus v={v} />
}
