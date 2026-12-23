import { Check } from "lucide-react"

import { Card } from "@/components/ui/card"
import { cn } from "@/lib/utils"

/** Avance de un formulario por pasos: en una sola línea. Si no caben todos los nombres, solo se lee el actual. */
export function Pasos({
  pasos,
  paso,
  label = "Pasos para crear",
}: {
  pasos: string[]
  paso: number
  label?: string
}) {
  /* Con más de 5, en el celular se quitan las líneas para que quepan los números y el actual. */
  const muchos = pasos.length > 5
  return (
    <Card className="@container px-5 py-3">
      <ol
        aria-label={label}
        className={cn("flex items-center gap-3", muchos && "@max-md:gap-1")}
      >
        {pasos.map((p, k) => {
          const hecho = k < paso
          const actual = k === paso
          return (
            <li
              key={p}
              aria-current={actual ? "step" : undefined}
              className={cn(
                "flex items-center gap-2 text-sm text-muted-foreground",
                muchos && "@max-md:after:hidden",
                muchos && actual && "@max-md:pr-1.5",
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
              <span
                className={cn(
                  muchos && "@max-[275px]:sr-only",
                  !actual &&
                    (muchos ? "@max-[940px]:sr-only" : "max-md:sr-only")
                )}
              >
                {p}
              </span>
            </li>
          )
        })}
      </ol>
    </Card>
  )
}
