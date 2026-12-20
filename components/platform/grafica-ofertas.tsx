import { EstadoBadge } from "@/components/platform/parts"
import Link from "@/components/site/link"
import { buttonVariants } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { misOfertas, ofertasCerradas } from "@/lib/ofertas"

const estados = [
  "enviada",
  "contraoferta",
  "aceptada",
  "rechazada",
  "vencida",
] as const

/** Inicio del comprador: cuántas de sus ofertas hay en cada estado. */
export function GraficaOfertas() {
  const todas = [...misOfertas, ...ofertasCerradas]
  const filas = estados.map(
    (e) => [e, todas.filter((o) => o.estado === e).length] as const
  )
  const max = Math.max(1, ...filas.map(([, n]) => n))

  return (
    <Card className="gap-4 p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl">Tus ofertas</h2>
          <p className="text-muted-foreground">
            {todas.length} ofertas, según su estado
          </p>
        </div>
        <Link
          href="/plataforma/mis-ofertas"
          className={buttonVariants({ variant: "outline" })}
        >
          Ver mis ofertas
        </Link>
      </div>
      <ul className="flex flex-col gap-3">
        {filas.map(([estado, n]) => (
          <li
            key={estado}
            className="grid grid-cols-[120px_minmax(0,1fr)_24px] items-center gap-3"
          >
            <span>
              <EstadoBadge estado={estado} />
            </span>
            <span aria-hidden className="h-3 rounded-full bg-muted">
              <i
                className="fill-in block h-full rounded-full bg-primary"
                style={{ width: `${(n / max) * 100}%` }}
              />
            </span>
            <b className="text-right">{n}</b>
          </li>
        ))}
      </ul>
    </Card>
  )
}
