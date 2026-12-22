"use client"

import { getMiOferta, getOfertable, nombreUnidad } from "@/lib/ofertas"
import { montos, useCompras } from "@/lib/proyecto-compra"
import type { CompraCredito } from "@/lib/creditos"

export type DatosCompra = CompraCredito & {
  valor: number
  monto: number
  vivienda: string
}

/** Inmueble, valor y monto que ya se conocen por la compra (oferta aceptada o unidad de proyecto). */
export function useCompraCredito(id: string | null): DatosCompra | undefined {
  const compras = useCompras()
  if (!id) return undefined
  const o = getMiOferta(id)
  if (o) {
    const item = getOfertable(o.ofertableId)
    return (
      item && {
        id,
        nombre: item.name,
        href: `/plataforma/mis-ofertas/${id}`,
        valor: o.contra?.monto ?? o.monto,
        monto: o.financia ?? 0,
        vivienda: "Vivienda usada",
      }
    )
  }
  const c = compras[id]
  const item = c && getOfertable(id)
  if (!item?.plan) return undefined
  return {
    id,
    nombre: `${item.name} · ${nombreUnidad(c.unidad)}`,
    href: `/plataforma/compra-proyecto/${id}`,
    valor: c.monto,
    monto: montos(c.monto, item.plan, c.cuotaInicial).entrega,
    vivienda: "Vivienda nueva",
  }
}
