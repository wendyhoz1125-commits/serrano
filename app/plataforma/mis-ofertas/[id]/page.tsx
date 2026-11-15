import type { Metadata } from "next"
import { notFound } from "next/navigation"

import { BuyerOffer } from "@/components/platform/buyer-offer"
import { getMiOferta, misOfertas } from "@/lib/ofertas"

export const metadata: Metadata = { title: "Mi oferta" }

export function generateStaticParams() {
  return misOfertas.map((o) => ({ id: o.id }))
}

export default async function Page({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params
  const o = getMiOferta(id)
  if (!o) notFound()
  return <BuyerOffer o={o} />
}
