import type { Metadata } from "next"
import { notFound } from "next/navigation"

import { CrearInmueble } from "@/components/platform/crear-inmueble"
import { CrearProyecto } from "@/components/platform/crear-proyecto"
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
  if (p.tipo === "proyecto")
    return (
      <CrearProyecto
        editar
        id={p.id}
        observaciones={p.observaciones}
        validadoEl={p.validadoEl}
      />
    )
  return (
    <CrearInmueble
      editar={p.tipo}
      id={p.id}
      observaciones={p.observaciones}
      validadoEl={p.validadoEl}
    />
  )
}
