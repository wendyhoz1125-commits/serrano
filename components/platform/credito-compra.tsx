"use client"

import Link from "@/components/site/link"

import { Rows } from "@/components/platform/parts"
import { Badge } from "@/components/ui/badge"
import { buttonVariants } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import {
  diasParaCredito,
  estadoCredito,
  useCreditoCompra,
} from "@/lib/creditos"
import { formatCOP } from "@/lib/format"

/** El crédito de una compra: su estado y el botón que toca, desde que aceptan la oferta. */
export function CreditoCompra({
  id,
  monto,
  escrituras,
  principal,
}: {
  id: string
  monto: number
  /** "En 45 días"; sin dato en proyectos, donde se pide antes de la entrega. */
  escrituras?: string
  /** El crédito es lo que toca hacer ahora. */
  principal?: boolean
}) {
  const { s, listo, href, boton } = useCreditoCompra(id)
  const e = s && estadoCredito[s.estado]
  return (
    <Card className="gap-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h3 className="text-2xl">Tu crédito</h3>
        <Badge variant={e?.variante ?? "secondary"}>
          {listo && s?.estado === "aprobada"
            ? "Aceptado"
            : (e?.texto ?? "Pendiente")}
        </Badge>
      </div>
      <p>
        {listo
          ? `Lo elegiste con ${s!.elegida!.entidad}. El banco lo gira directo al vendedor después del registro.`
          : s
            ? "La solicitud está unida a esta compra."
            : "Pídelo desde ya: la solicitud nace con el inmueble y el monto de esta compra."}
      </p>
      <Rows
        items={[
          ["Monto", formatCOP(s?.elegida?.monto ?? s?.monto ?? monto)],
          ...(listo
            ? ([["Tasa", s!.elegida!.tasa]] as [string, string][])
            : ([
                [
                  "Debe estar aprobado",
                  escrituras
                    ? "15 días antes de las escrituras"
                    : "Antes de la entrega",
                ],
                ...(escrituras
                  ? [
                      [
                        "Tiempo para tramitarlo",
                        `Unos ${diasParaCredito(escrituras)} días`,
                      ],
                    ]
                  : []),
              ] as [string, string][])),
        ]}
      />
      <Link
        href={href}
        className={buttonVariants({
          variant: principal && !listo ? "default" : "outline",
          className: "w-fit max-sm:w-full",
        })}
      >
        {boton}
      </Link>
    </Card>
  )
}
