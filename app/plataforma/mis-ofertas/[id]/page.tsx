import type { Metadata } from "next"
import { notFound } from "next/navigation"

import { BuyerOffer } from "@/components/platform/buyer-offer"
import { ClosedOffer } from "@/components/platform/oferta-cerrada"
import {
  getMiOferta,
  getOfertaCerrada,
  misOfertas,
  ofertasCerradas,
} from "@/lib/ofertas"

export const metadata: Metadata = { title: "Mi oferta" }

export function generateStaticParams() {
  return [...misOfertas, ...ofertasCerradas].map((o) => ({ id: o.id }))
}

export default async function Page({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params
  const cerrada = getOfertaCerrada(id)
  if (cerrada) return <ClosedOffer o={cerrada} />
  const o = getMiOferta(id)
  if (!o) notFound()
  return <BuyerOffer o={o} />
}
