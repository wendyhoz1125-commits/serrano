import type { Metadata } from "next"
import { notFound } from "next/navigation"
import { Suspense } from "react"

import { CompraProyecto } from "@/components/platform/compra-proyecto"
import { projects } from "@/lib/data"
import { getOfertable } from "@/lib/ofertas"

export const metadata: Metadata = { title: "Comprar en proyecto" }

export function generateStaticParams() {
  return projects.map((p) => ({ id: p.id }))
}

export default async function Page({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params
  const o = getOfertable(id)
  if (!o || o.kind !== "proyecto") notFound()
  return (
    <Suspense>
      <CompraProyecto o={o} />
    </Suspense>
  )
}
