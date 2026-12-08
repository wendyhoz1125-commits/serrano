import { ChevronDown, Plus } from "lucide-react"

import { cn } from "@/lib/utils"

/** Preguntas frecuentes con <details>: accesibles por teclado y sin JavaScript. */
export function Faq({
  items,
  abiertas = false,
  sueltas = false,
}: {
  items: [string, string][]
  abiertas?: boolean
  /** Cada pregunta en su propio recuadro; se abre una a la vez y empieza abierta la primera. */
  sueltas?: boolean
}) {
  const Icono = sueltas ? ChevronDown : Plus
  return (
    <div
      className={
        sueltas
          ? "flex flex-col gap-2"
          : "divide-y-2 divide-border rounded-xl border border-border"
      }
    >
      {items.map(([q, a], i) => (
        <details
          key={q}
          name={sueltas ? "faq" : undefined}
          open={abiertas || (sueltas && i === 0)}
          className={cn(
            "group px-5 py-1",
            sueltas && "rounded-lg border border-border open:border-input"
          )}
        >
          <summary className="flex min-h-14 cursor-pointer list-none items-center justify-between gap-4 font-semibold text-foreground marker:hidden [&::-webkit-details-marker]:hidden">
            <span className={cn(sueltas && "font-heading text-xl")}>{q}</span>
            <Icono
              aria-hidden
              className={cn(
                "size-5 flex-none transition-transform duration-150",
                sueltas ? "group-open:rotate-180" : "group-open:rotate-45"
              )}
            />
          </summary>
          <p className="pb-4 text-foreground">{a}</p>
        </details>
      ))}
    </div>
  )
}
