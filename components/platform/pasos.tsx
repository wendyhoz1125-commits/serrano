import { Check } from "lucide-react"

import { Card } from "@/components/ui/card"
import { cn } from "@/lib/utils"

/** Avance de un formulario por pasos: en una sola línea. En el celular solo se lee el actual. */
export function Pasos({
  pasos,
  paso,
  label = "Pasos para crear",
}: {
  pasos: string[]
  paso: number
  label?: string
}) {
  return (
    <Card className="px-5 py-3">
      <ol aria-label={label} className="flex items-center gap-3">
        {pasos.map((p, k) => {
          const hecho = k < paso
          const actual = k === paso
          return (
            <li
              key={p}
              aria-current={actual ? "step" : undefined}
              className={cn(
                "flex items-center gap-2 text-sm text-muted-foreground",
                hecho && "text-success",
                actual && "font-medium text-foreground",
                k < pasos.length - 1 &&
                  "flex-1 after:h-px after:min-w-3 after:flex-1 after:bg-border",
                hecho && "after:bg-success"
              )}
            >
              <span
                className={cn(
                  "flex size-6 shrink-0 items-center justify-center rounded-full text-xs font-medium ring-1 ring-input",
                  hecho && "bg-success text-background ring-success",
                  actual && "bg-primary text-primary-foreground ring-primary"
                )}
              >
                {hecho ? (
                  <Check aria-hidden className="size-3.5" strokeWidth={2.5} />
                ) : (
                  k + 1
                )}
              </span>
              <span className={cn(!actual && "max-md:sr-only")}>{p}</span>
            </li>
          )
        })}
      </ol>
    </Card>
  )
}
