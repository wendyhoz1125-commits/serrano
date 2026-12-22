"use client"

import {
  marcaFirmaVendedor,
  marcaUnidadEntregada,
} from "@/components/platform/firma-vendedor"
import { OfertaCard } from "@/components/platform/oferta-card"
import { Avatar } from "@/components/platform/parts"
import {
  avanceCierre,
  claveVenta,
  estadoDesistimiento,
  estadoLiquidacion,
  textoCierre,
  textoDesistimiento,
  useMarcas,
} from "@/lib/avance"
import { etapaVendedor, textoEtapa } from "@/lib/etapas"
import { formaPagoLabel, type Publicacion } from "@/lib/ofertas"

/** Lista de ofertas recibidas: «Continuar» cuando le toca al vendedor
    (responder, firmar la promesa, aceptar los costos o ir a la notaría). */
export function OfertasRecibidas({ p }: { p: Publicacion }) {
  const marcas = useMarcas()
  const proyecto = p.tipo === "proyecto"
  return (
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
  )
}
