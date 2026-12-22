"use client"

import { Desistimiento } from "@/components/platform/desistimiento"
import { useOfertaConAvance } from "@/lib/avance"
import { getOfertable, type MiOferta } from "@/lib/ofertas"

export function DesistirComprador({ o: base }: { o: MiOferta }) {
  const o = useOfertaConAvance(base)
  const item = getOfertable(o.ofertableId)!
  return (
    <Desistimiento
      d={{
        clave: o.id,
        nombre: item.name,
        ubicacion: item.city,
        monto: o.contra?.monto ?? o.monto,
        apartado: !!o.apartadoPagado,
        promesa: !!o.promesaPagada,
        rol: "comprador",
        volver: `/plataforma/mis-ofertas/${o.id}`,
      }}
    />
  )
}
