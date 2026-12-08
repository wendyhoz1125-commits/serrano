"use client"

import { marcaFirmaVendedor } from "@/components/platform/firma-vendedor"
import { OfertaCard } from "@/components/platform/oferta-card"
import { Avatar } from "@/components/platform/parts"
import { useMarcas } from "@/lib/avance"
import { etapaVendedor, textoEtapa } from "@/lib/etapas"
import { formaPagoLabel, type Publicacion } from "@/lib/ofertas"

/** Lista de ofertas recibidas: «Continuar» cuando le toca al vendedor
    (responder, firmar la promesa o ir a la notaría). */
export function OfertasRecibidas({ p }: { p: Publicacion }) {
  const marcas = useMarcas()
  return (
    <section aria-label="Ofertas" className="flex flex-col gap-3.5">
      {p.ofertas.map((o) => {
        const etapa = etapaVendedor(o)
        const firma = etapa === 3 || etapa === 4 ? etapa : null
        const firmo =
          firma !== null && marcas.includes(marcaFirmaVendedor(o.id, firma))
        const vendida = etapa === 4 && firmo
        return (
          <OfertaCard
            key={o.id}
            medio={
              <div className="max-sm:hidden">
                <Avatar initials={o.iniciales} />
              </div>
            }
            estado={vendida ? "vendida" : o.estado}
            nombre={o.comprador}
            tipo={
              o.unidad ??
              `${formaPagoLabel[o.pago]} · escrituras ${o.escrituras.toLowerCase()}`
            }
            monto={o.monto}
            linea={
              etapa === null
                ? o.plazo
                : vendida
                  ? "Venta terminada"
                  : etapa < 2
                    ? `${textoEtapa(etapa)} · ${o.plazo}`
                    : textoEtapa(etapa)
            }
            href={`/plataforma/vender/ofertas/${p.id}/${o.id}`}
            continuar={o.estado === "nueva" || (firma !== null && !firmo)}
            className={o.estado === "nueva" ? "ring-primary" : undefined}
          />
        )
      })}
    </section>
  )
}
