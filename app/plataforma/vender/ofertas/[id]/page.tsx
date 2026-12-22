import type { Metadata } from "next"
import { ContactAdvisorButton } from "@/components/platform/contact-advisor-button"
import { notFound } from "next/navigation"

import { Photo } from "@/components/photo"
import { OfertasRecibidas } from "@/components/platform/ofertas-recibidas"
import { BackLink, PageHead } from "@/components/platform/parts"
import { Badge } from "@/components/ui/badge"
import { Card } from "@/components/ui/card"
import { formatCOP } from "@/lib/format"
import {
  diferenciaPct,
  estadoPublicacion,
  getOfertable,
  getPublicacion,
  publicaciones,
} from "@/lib/ofertas"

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

  const activas = p.ofertas.filter(
    (o) => o.estado === "nueva" || o.estado === "contraoferta"
  )
  const mejor = [...p.ofertas].sort((a, b) => b.monto - a.monto)[0]
  const proyecto = p.tipo === "proyecto"

  const stats: [string, string][] = proyecto
    ? [
        ["Ofertas activas", String(activas.length)],
        [
          "Nuevas",
          String(p.ofertas.filter((o) => o.estado === "nueva").length),
        ],
        [
          "Unidades con oferta",
          `${new Set(activas.map((o) => o.unidad)).size}`,
        ],
        [
          "Unidades separadas",
          `${p.ofertas.filter((o) => (o.etapa ?? 0) >= 3).length} de ${getOfertable(p.id)?.unidades?.length ?? 0}`,
        ],
      ]
    : [
        ["Ofertas activas", String(activas.length)],
        ["Mejor oferta", formatCOP(mejor.monto)],
        [
          "Diferencia con tu precio",
          diferenciaPct(mejor.monto, mejor.precioRef)
            .replace(" que el precio", "")
            .replace(" que el precio", ""),
        ],
      ]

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

      <div className="grid grid-cols-[repeat(auto-fit,minmax(min(100%,220px),1fr))] gap-4">
        {stats.map(([k, v]) => (
          <div
            key={k}
            className="flex flex-col gap-0.5 rounded-xl border border-border bg-card px-5 py-3.5"
          >
            <span className="text-muted-foreground">{k}</span>
            <b className="font-heading text-[19px] font-semibold">{v}</b>
          </div>
        ))}
      </div>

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
