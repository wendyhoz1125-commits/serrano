import type { Metadata } from "next"
import Link from "@/components/site/link"

import { ComoFunciona, PageHead, Reporte } from "@/components/platform/parts"
import { Badge } from "@/components/ui/badge"
import { buttonVariants } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { formatCOP } from "@/lib/format"
import { NOMBRES_ETAPAS, etapaComprador } from "@/lib/etapas"
import { getOfertable, misOfertas } from "@/lib/ofertas"

export const metadata: Metadata = { title: "Mis ofertas" }

const estadoTexto = {
  enviada: ["Esperando respuesta", "brand"],
  contraoferta: ["Contraoferta recibida", "info"],
  aceptada: ["Aceptada", "success"],
} as const

export default function Page() {
  return (
    <>
      <PageHead
        title="Mis ofertas"
        subtitle="Las ofertas que has hecho y cómo van."
        actions={
          <Link
            href="/ventas"
            className={buttonVariants({ variant: "outline" })}
          >
            Explorar inmuebles
          </Link>
        }
      />
      <ComoFunciona
        pasos={NOMBRES_ETAPAS}
      />

      <Reporte
        items={[
          ["Ofertas hechas", misOfertas.length],
          [
            "Esperando respuesta",
            misOfertas.filter((o) => o.estado === "enviada").length,
          ],
          [
            "Contraofertas por responder",
            misOfertas.filter((o) => o.estado === "contraoferta").length,
          ],
          [
            "Aceptadas",
            misOfertas.filter((o) => o.estado === "aceptada").length,
          ],
        ]}
      />

      <div className="flex flex-col gap-4">
        {misOfertas.map((o) => {
          const item = getOfertable(o.ofertableId)!
          const [, variante] = estadoTexto[o.estado]
          return (
            <Card
              key={o.id}
              className="lift flex-row flex-wrap items-center justify-between gap-4 p-5"
            >
              <div className="min-w-0">
                <h2 className="text-xl">{item.name}</h2>
                <p className="text-muted-foreground">
                  {item.city} · Oferta {formatCOP(o.monto)} · enviada el{" "}
                  {o.enviada}
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-3 max-sm:w-full">
                <Badge variant={etapaComprador(o) >= 2 ? "success" : variante}>
                  Etapa {etapaComprador(o) + 1} de 5 ·{" "}
                  {NOMBRES_ETAPAS[etapaComprador(o)]}
                </Badge>
                <Link
                  href={`/plataforma/mis-ofertas/${o.id}`}
                  className={buttonVariants()}
                >
                  Ver oferta
                </Link>
              </div>
            </Card>
          )
        })}
      </div>
    </>
  )
}
