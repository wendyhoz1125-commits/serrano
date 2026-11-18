import { Timeline } from "@/components/platform/parts"
import { ETAPAS } from "@/lib/etapas"

/** Las 5 etapas de una oferta, con lo que hace cada parte en cada una. */
export function FlujoOferta({
  actual,
  rol,
}: {
  /** Etapa en curso (0 a 4); 5 si ya terminó todo. */
  actual: number
  rol: "comprador" | "vendedor"
}) {
  return (
    <Timeline
      items={ETAPAS.map((e, k) => ({
        state: k < actual ? "done" : k === actual ? "now" : "todo",
        title: e.titulo,
        text: (
          <>
            {(["comprador", "vendedor"] as const).map((r) => (
              <span key={r} className="block">
                <b className="text-foreground">
                  {r === "comprador" ? "Comprador" : "Vendedor"}
                  {r === rol ? " (tú)" : ""}:
                </b>{" "}
                {e[r]}
              </span>
            ))}
          </>
        ),
      }))}
    />
  )
}
