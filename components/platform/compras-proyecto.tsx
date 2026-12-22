"use client"

import { Photo } from "@/components/photo"
import { OfertaCard } from "@/components/platform/oferta-card"
import { useMarcas } from "@/lib/avance"
import { getOfertable, nombreUnidad } from "@/lib/ofertas"
import {
  avanceCompra,
  idCompra,
  rutaCompra,
  useCompras,
} from "@/lib/proyecto-compra"

/** «Mis compras en proyecto»: en Mis ofertas y en el inicio del comprador. Con `proyecto`, solo las de ese. */
export function ComprasProyecto({ proyecto }: { proyecto?: string }) {
  const marcas = useMarcas()
  const compras = Object.values(useCompras()).flatMap((c) => {
    if (proyecto && c.proyecto !== proyecto) return []
    const o = getOfertable(c.proyecto)
    return o?.plan ? [{ c, o, a: avanceCompra(c, o.plan, marcas) }] : []
  })
  if (!compras.length) return null
  return (
    <section aria-labelledby="en-proyecto" className="flex flex-col gap-4">
      <div>
        <h2 id="en-proyecto" className="text-2xl">
          {proyecto ? "Tus unidades" : "Mis compras en proyecto"}
        </h2>
        <p className="text-muted-foreground">
          Las unidades que elegiste y en qué va cada una.
        </p>
      </div>
      {compras
        .sort((x, y) => Number(y.a.continuar) - Number(x.a.continuar))
        .map(({ c, o, a }) => (
          <OfertaCard
            key={idCompra(c)}
            medio={
              <div className="relative size-24 overflow-hidden rounded-xl max-sm:h-40 max-sm:w-full">
                <Photo tone={o.tone} label={o.name} />
              </div>
            }
            estado={a.insignia}
            nombre={o.name}
            tipo={nombreUnidad(c.unidad)}
            monto={c.monto}
            linea={a.linea}
            href={rutaCompra(c)}
            continuar={a.continuar}
          />
        ))}
    </section>
  )
}
