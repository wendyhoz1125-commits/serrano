import type { Metadata } from "next"
import { ContactAdvisorButton } from "@/components/platform/contact-advisor-button"
import Link from "@/components/site/link"
import { notFound } from "next/navigation"

import { Photo } from "@/components/photo"
import {
  Avatar,
  BackLink,
  EstadoBadge,
  PageHead,
} from "@/components/platform/parts"
import { Badge } from "@/components/ui/badge"
import { buttonVariants } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { NOMBRES_ETAPAS, etapaVendedor } from "@/lib/etapas"
import { formatCOP } from "@/lib/format"
import {
  diferenciaPct,
  formaPagoLabel,
  getPublicacion,
  publicaciones,
} from "@/lib/ofertas"
import { cn } from "@/lib/utils"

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
          `${new Set(p.ofertas.map((o) => o.unidad)).size} de 96`,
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
            <Badge variant="success">{p.estado}</Badge>
          </div>
          <span className="text-muted-foreground">{p.ciudad}</span>
          <span>
            {p.precioDesde ? "Desde " : "Precio publicado "}
            {formatCOP(p.precio)} · {p.vistas?.toLocaleString("es-CO")} vistas ·{" "}
            {p.visitas} visitas
          </span>
        </div>
      </Card>

      <div className="grid gap-4 sm:grid-cols-3">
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

      <section aria-label="Ofertas" className="flex flex-col gap-3.5">
        {p.ofertas.map((o) => (
          <article
            key={o.id}
            className={cn(
              "grid items-center gap-4 rounded-xl border border-border bg-card px-5 py-4 md:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)_minmax(0,1fr)_auto]",
              o.estado === "nueva" && "border-primary"
            )}
          >
            <div className="flex items-center gap-3.5">
              <Avatar initials={o.iniciales} />
              <div className="flex min-w-0 flex-col">
                <b className="text-[16px]">{o.comprador}</b>
                <span className="text-[14px] text-muted-foreground">
                  {o.unidad ??
                    `${formaPagoLabel[o.pago]} · escrituras ${o.escrituras.toLowerCase()}`}
                </span>
              </div>
            </div>
            <div className="flex flex-col">
              <b className="font-heading text-xl font-semibold">
                {formatCOP(o.monto)}
              </b>
              <span className="text-sm text-muted-foreground">
                {diferenciaPct(o.monto, o.precioRef)}
              </span>
            </div>
            <div className="flex flex-col items-start gap-1.5">
              <EstadoBadge estado={o.estado} />
              {etapaVendedor(o) !== null && (
                <span className="text-sm font-semibold">
                  Etapa {etapaVendedor(o)! + 1} de 5 ·{" "}
                  {NOMBRES_ETAPAS[etapaVendedor(o)!]}
                </span>
              )}
              <span className="text-sm text-muted-foreground">{o.plazo}</span>
            </div>
            <Link
              href={`/plataforma/vender/ofertas/${p.id}/${o.id}`}
              className={buttonVariants({
                variant: o.estado === "nueva" ? "default" : "outline",
              })}
            >
              {o.estado === "nueva" ? "Responder" : "Ver oferta"}
            </Link>
          </article>
        ))}
      </section>

      <div className="flex flex-wrap items-center gap-4 rounded-lg border-l-4 border-primary bg-accent px-4 py-3.5">
        <div className="flex flex-col">
          <b>El asesor de Serrano te acompaña</b>
          <span className="text-[14px]">
            Puedes aceptar una oferta, contraofertar o rechazarla. Al aceptar
            una, las demás se cierran.
          </span>
        </div>
        <ContactAdvisorButton className="ml-auto" />
      </div>
    </>
  )
}
