import type { Metadata } from "next"
import { notFound } from "next/navigation"

import { OwnerOffer } from "@/components/platform/owner-offer"
import { getPublicacion, publicaciones } from "@/lib/ofertas"

export const metadata: Metadata = { title: "Oferta recibida" }

export function generateStaticParams() {
  return publicaciones.flatMap((p) =>
    p.ofertas.map((o) => ({ id: p.id, ofertaId: o.id }))
  )
}

export default async function Page({
  params,
}: {
  params: Promise<{ id: string; ofertaId: string }>
}) {
  const { id, ofertaId } = await params
  const p = getPublicacion(id)
  const o = p?.ofertas.find((x) => x.id === ofertaId)
  if (!p || !o) notFound()
  return <OwnerOffer p={p} ofertaId={o.id} />
}
