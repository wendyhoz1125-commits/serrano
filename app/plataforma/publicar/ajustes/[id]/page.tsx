import type { Metadata } from "next"
import { notFound } from "next/navigation"

import { CrearInmueble } from "@/components/platform/crear-inmueble"
import { getPublicacion, publicaciones } from "@/lib/ofertas"

export const metadata: Metadata = { title: "Editar inmueble" }

export function generateStaticParams() {
  return publicaciones
    .filter((p) => p.observaciones?.length)
    .map((p) => ({ id: p.id }))
}

export default async function Page({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params
  const p = getPublicacion(id)
  if (!p?.observaciones?.length) notFound()
  return (
    <CrearInmueble
      editar={p.tipo}
      observaciones={p.observaciones}
      revisadoPor={p.revisadoPor}
    />
  )
}
