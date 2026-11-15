import type { Metadata } from "next"
import { notFound } from "next/navigation"

import { ProposeTime } from "@/components/platform/propose-time"
import { getVisita, solicitudes } from "@/lib/agenda"

export const metadata: Metadata = { title: "Proponer otra hora" }

export function generateStaticParams() {
  return solicitudes.map((s) => ({ id: s.id }))
}

export default async function Page({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params
  const v = getVisita(id)
  if (!v) notFound()
  return <ProposeTime v={v} />
}
