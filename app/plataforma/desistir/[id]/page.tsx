import type { Metadata } from "next"
import { notFound } from "next/navigation"

import { DesistirComprador } from "@/components/platform/desistir-comprador"
import { getMiOferta, misOfertas } from "@/lib/ofertas"

export const metadata: Metadata = { title: "Desistir de la compra" }

export function generateStaticParams() {
  return misOfertas
    .filter((o) => o.estado === "aceptada")
    .map((o) => ({ id: o.id }))
}

export default async function Page({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params
  const o = getMiOferta(id)
  if (!o) notFound()
  return <DesistirComprador o={o} />
}
