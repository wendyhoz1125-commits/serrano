import type { Metadata } from "next"
import { notFound } from "next/navigation"

import { OfferWizard } from "@/components/platform/offer-wizard"
import { OfertaUnidad } from "@/components/platform/oferta-unidad"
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
  const accion = o?.kind === "proyecto" ? "Comprar en el proyecto" : "Hacer una oferta"
  return { title: o ? `${accion} · ${o.name}` : accion }
}

export default async function Page({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params
  const o = getOfertable(id)
  if (!o) notFound()
  return o.kind === "proyecto" ? <OfertaUnidad o={o} /> : <OfferWizard o={o} />
}
