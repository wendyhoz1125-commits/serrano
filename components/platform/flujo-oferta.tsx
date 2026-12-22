import { ChevronDown } from "lucide-react"

import { Timeline } from "@/components/platform/parts"
import { ETAPAS, ETAPAS_PROYECTO } from "@/lib/etapas"

/** Las 5 etapas de una oferta, con lo que hace cada parte en cada una.
    Solo la etapa en curso se ve abierta; las demás se abren al pulsarlas. */
export function FlujoOferta({
  actual,
  rol,
  proyecto = false,
}: {
  /** Etapa en curso (0 a 4); 5 si ya terminó todo. */
  actual: number
  rol: "comprador" | "vendedor"
  /** Unidad de proyecto: separación, contrato y cuotas. */
  proyecto?: boolean
}) {
  return (
    <Timeline
      items={(proyecto ? ETAPAS_PROYECTO : ETAPAS).map((e, k) => {
        const partes = (["comprador", "vendedor"] as const).map((r) => (
          <span key={r} className="block">
            <b className="text-foreground">
              {r === "comprador" ? "Comprador" : "Vendedor"}
              {r === rol ? " (tú)" : ""}:
            </b>{" "}
            {e[r]}
          </span>
        ))
        return {
          state: k < actual ? "done" : k === actual ? "now" : "todo",
          title: e.titulo,
          text:
            k === actual ? (
              partes
            ) : (
              <details className="group">
                <summary
                  aria-label={`Qué hace cada parte en ${e.titulo}`}
                  className="flex min-h-7 w-fit cursor-pointer list-none items-center gap-1.5 rounded-sm font-semibold underline underline-offset-4 hover:text-foreground max-sm:min-h-11 [&::-webkit-details-marker]:hidden"
                >
                  Qué hace cada parte
                  <ChevronDown
                    aria-hidden
                    className="size-4 group-open:rotate-180"
                  />
                </summary>
                {partes}
              </details>
            ),
        }
      })}
    />
  )
}
