import type { Metadata } from "next"
import { notFound } from "next/navigation"

import { OfferWizard } from "@/components/platform/offer-wizard"
import { projects, properties } from "@/lib/data"
import { getOfertable } from "@/lib/ofertas"

export function generateStaticParams() {
  return [...properties, ...projects].map((p) => ({ id: p.id }))
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>
}): Promise<Metadata> {
  const { id } = await params
  const o = getOfertable(id)
  return { title: o ? `Hacer una oferta · ${o.name}` : "Hacer una oferta" }
}

export default async function Page({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params
  const o = getOfertable(id)
  if (!o) notFound()
  return <OfferWizard o={o} />
}
