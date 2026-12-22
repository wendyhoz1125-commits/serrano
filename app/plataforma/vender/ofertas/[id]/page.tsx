import type { Metadata } from "next"
import { ContactAdvisorButton } from "@/components/platform/contact-advisor-button"
import { notFound } from "next/navigation"

import { Photo } from "@/components/photo"
import { OfertasRecibidas } from "@/components/platform/ofertas-recibidas"
import { BackLink, PageHead } from "@/components/platform/parts"
import { Badge } from "@/components/ui/badge"
import { Card } from "@/components/ui/card"
import { formatCOP } from "@/lib/format"
import { estadoPublicacion, getPublicacion, publicaciones } from "@/lib/ofertas"

export const metadata: Metadata = { title: "Ofertas recibidas" }

export function generateStaticParams() {
  return publicaciones
    .filter((p) => p.ofertas.length > 0)
    .map((p) => ({ id: p.id }))
}

export default async function Page({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params
  const p = getPublicacion(id)
  if (!p || p.ofertas.length === 0) notFound()

  const proyecto = p.tipo === "proyecto"

  return (
    <>
      <PageHead
        title={proyecto ? "Ofertas del proyecto" : "Ofertas del inmueble"}
        subtitle={
          proyecto
            ? "Las ofertas llegan por unidad, así ves de qué tipología habla cada una."
            : "Todas las ofertas que ha recibido, para que decidas con calma."
        }
        actions={
          <BackLink href="/plataforma/vender">
            Mis inmuebles y proyectos
          </BackLink>
        }
      />

      <Card className="flex-row items-center gap-5 p-5">
        <div className="relative size-[88px] shrink-0 overflow-hidden rounded-xl">
          <Photo tone={p.tone} label={p.nombre} />
        </div>
        <div className="flex min-w-0 flex-col gap-1">
          <div className="flex flex-wrap items-center gap-2.5">
            <h2 className="text-2xl">{p.nombre}</h2>
            <Badge variant={estadoPublicacion[p.estado].variante}>
              {estadoPublicacion[p.estado].texto}
            </Badge>
          </div>
          <span className="text-muted-foreground">{p.ciudad}</span>
          <span>
            {p.precioDesde ? "Desde " : "Precio publicado "}
            {formatCOP(p.precio)} · {p.vistas?.toLocaleString("es-CO")} vistas ·{" "}
            {p.visitas} visitas
          </span>
        </div>
      </Card>

      <OfertasRecibidas p={p} />

      <div className="flex flex-wrap items-center gap-4 rounded-lg border-l-4 border-primary bg-accent px-4 py-3.5">
        <div className="flex flex-col">
          <b>El asesor de Serrano te acompaña</b>
          <span className="text-[14px]">
            {proyecto
              ? "Al aceptar una oferta, la unidad se bloquea cuando el comprador paga la separación. El resto del proyecto sigue en venta."
              : "Al aceptar una oferta, las demás quedan en espera hasta que el comprador pague el apartado."}
          </span>
        </div>
        <ContactAdvisorButton className="ml-auto" />
      </div>
    </>
  )
}
