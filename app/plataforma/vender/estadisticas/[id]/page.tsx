import type { Metadata } from "next"
import { notFound } from "next/navigation"

import { EstadisticasView } from "@/components/platform/estadisticas-view"
import { BackLink, PageHead } from "@/components/platform/parts"
import { Badge } from "@/components/ui/badge"
import { estadisticas } from "@/lib/estadisticas"
import { getPublicacion, publicaciones } from "@/lib/ofertas"

export const metadata: Metadata = { title: "Estadísticas" }

export function generateStaticParams() {
  return publicaciones
    .filter((p) => p.estado === "Publicado")
    .map((p) => ({ id: p.id }))
}

export default async function Page({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params
  const p = getPublicacion(id)
  if (!p || p.estado !== "Publicado") notFound()

  return (
    <>
      <PageHead
        title="Estadísticas"
        subtitle={`${p.nombre} · ${p.ciudad}`}
        actions={
          <>
            <Badge variant="success">Publicado</Badge>
            <BackLink href="/plataforma/vender">
              Mis inmuebles y proyectos
            </BackLink>
          </>
        }
      />
      <EstadisticasView
        e={estadisticas(p)}
        precio={p.precio}
        proyecto={p.tipo === "proyecto"}
      />
    </>
  )
}
