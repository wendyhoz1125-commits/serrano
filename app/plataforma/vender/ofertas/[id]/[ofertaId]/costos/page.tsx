import type { Metadata } from "next"
import { notFound } from "next/navigation"

import { LiquidacionVendedor } from "@/components/platform/liquidacion"
import { getPublicacion, publicaciones } from "@/lib/ofertas"

export const metadata: Metadata = { title: "Liquidación de costos" }

/** Solo en inmuebles usados y con la promesa firmada y el 10 % pagado. */
export function generateStaticParams() {
  return publicaciones.flatMap((p) =>
    p.ofertas
      .filter((o) => p.tipo === "inmueble" && o.etapa === 4)
      .map((o) => ({ id: p.id, ofertaId: o.id }))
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
  if (!p || !o || o.etapa !== 4 || p.tipo !== "inmueble") notFound()
  return <LiquidacionVendedor p={p} o={o} />
}
