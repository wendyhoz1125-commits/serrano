"use client"

import { Photo } from "@/components/photo"
import {
  marcaFirmaVendedor,
  marcaUnidadEntregada,
} from "@/components/platform/firma-vendedor"
import { OfertaCard } from "@/components/platform/oferta-card"
import { Avatar } from "@/components/platform/parts"
import {
  avanceCierre,
  claveVenta,
  conRespuestas,
  estadoDesistimiento,
  estadoLiquidacion,
  textoCierre,
  textoDesistimiento,
  useMarcas,
} from "@/lib/avance"
import { Badge } from "@/components/ui/badge"
import { Card } from "@/components/ui/card"
import { usePublicacion } from "@/lib/publicaciones"
import { etapaVendedor, textoEtapa } from "@/lib/etapas"
import { formatCOP } from "@/lib/format"
import {
  diferenciaPct,
  estadoPublicacion,
  formaPagoLabel,
  getOfertable,
  type Publicacion,
} from "@/lib/ofertas"

/** La publicación como va hoy: si se ocultó o se retiró, aquí también se ve. */
export function FichaOfertas({ p: base }: { p: Publicacion }) {
  const p = usePublicacion(base.id).p ?? base
  return (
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
  )
}

/** Lista de ofertas recibidas: «Continuar» cuando le toca al vendedor
    (responder, firmar la promesa, aceptar los costos o ir a la notaría). */
export function OfertasRecibidas({ p: base }: { p: Publicacion }) {
  const marcas = useMarcas()
  const p = conRespuestas(base, marcas)
  const proyecto = p.tipo === "proyecto"
  const activas = p.ofertas.filter(
    (o) => o.estado === "nueva" || o.estado === "contraoferta"
  )
  const mejor = [...p.ofertas].sort((a, b) => b.monto - a.monto)[0]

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
          diferenciaPct(mejor.monto, mejor.precioRef).replace(
            " que el precio",
            ""
          ),
        ],
      ]

  return (
    <>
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
      <section aria-label="Ofertas" className="flex flex-col gap-3.5">
        {p.ofertas.map((o) => {
          const etapa = etapaVendedor(o)
          const firma = etapa === 3 || (etapa === 4 && !proyecto) ? etapa : null
          const firmo =
            firma !== null && marcas.includes(marcaFirmaVendedor(o.id, firma))
          const cierre =
            etapa === 4 && firmo
              ? avanceCierre(o.id, !!o.financia && o.pago !== "contado", marcas)
              : null
          const vendida = proyecto
            ? etapa === 4 && marcas.includes(marcaUnidadEntregada(o.id))
            : cierre !== null && !cierre.actual
          const costos = estadoLiquidacion(o.id, marcas)
          /* Ya aceptó los costos y falta el comprador: no le toca nada. */
          const espera =
            !proyecto && etapa === 4 && costos.vendedor && !costos.lista
          const desiste =
            o.estado === "aceptada" && !proyecto && cierre === null
              ? estadoDesistimiento(
                  claveVenta(p.id, o.id),
                  marcas,
                  (o.etapa ?? 2) >= 3
                )
              : null
          return (
            <OfertaCard
              key={o.id}
              marca
              medio={
                <div className="max-sm:hidden">
                  <Avatar initials={o.iniciales} />
                </div>
              }
              estado={
                desiste
                  ? desiste === "desistida"
                    ? "desistida"
                    : "desistimiento"
                  : vendida
                    ? "vendida"
                    : o.estado
              }
              nombre={o.comprador}
              tipo={
                o.unidad ??
                `${formaPagoLabel[o.pago]} · escrituras ${o.escrituras.toLowerCase()}`
              }
              monto={o.monto}
              linea={
                desiste
                  ? textoDesistimiento[desiste]
                  : etapa === null
                    ? o.plazo
                    : vendida
                      ? "Venta terminada"
                      : cierre?.actual
                        ? textoCierre[cierre.actual]
                        : espera
                          ? "Aceptaste los costos · falta el comprador"
                          : etapa < 2
                            ? `${textoEtapa(etapa, proyecto)} · ${o.plazo}`
                            : textoEtapa(etapa, proyecto)
              }
              href={`/plataforma/vender/ofertas/${p.id}/${o.id}`}
              continuar={
                !desiste &&
                !espera &&
                (o.estado === "nueva" || (firma !== null && !firmo))
              }
              className={o.estado === "nueva" ? "ring-primary" : undefined}
            />
          )
        })}
      </section>
    </>
  )
}
