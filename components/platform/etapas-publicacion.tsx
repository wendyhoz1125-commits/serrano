import { Timeline } from "@/components/platform/parts"
import { Check } from "lucide-react"
import { ETAPAS_PUBLICACION } from "@/lib/etapas"
import { cn } from "@/lib/utils"

/** Las 5 etapas para publicar, en lista. */
export function EtapasPublicacion({
  actual,
}: {
  /** Etapa en curso (0 a 4); 5 si ya está publicado. */
  actual: number
}) {
  return (
    <Timeline
      items={ETAPAS_PUBLICACION.map((e, k) => ({
        state: k < actual ? "done" : k === actual ? "now" : "todo",
        title: e.titulo,
        text: e.texto,
      }))}
    />
  )
}

/** Las mismas 5 etapas en una línea, para el inicio. */
export function EtapasPublicacionLinea({ actual }: { actual: number }) {
  return (
    <ol aria-label="Etapas" className="flex">
      {ETAPAS_PUBLICACION.map((e, k) => {
        const hecha = k < actual
        const ahora = k === actual
        return (
          <li
            key={e.titulo}
            aria-current={ahora ? "step" : undefined}
            className={cn(
              "relative flex flex-1 flex-col items-center gap-1 text-center text-[14px] text-muted-foreground",
              hecha && "text-success",
              ahora && "text-primary",
              k < ETAPAS_PUBLICACION.length - 1 &&
                "after:absolute after:top-[14px] after:right-[calc(-50%+18px)] after:left-[calc(50%+18px)] after:h-[3px] after:rounded-sm after:bg-border",
              hecha && "after:bg-success"
            )}
          >
            <span
              style={{ animationDelay: `${450 + k * 90}ms` }}
              className={cn(
                "pop-in relative z-10 flex size-[30px] items-center justify-center rounded-full border border-border bg-background text-[14px] font-bold text-secondary",
                hecha && "border-success bg-success text-background",
                ahora &&
                  "border-primary bg-primary text-primary-foreground shadow-[0_0_0_4px_rgb(26_28_30/0.12)]"
              )}
            >
              {hecha ? (
                <Check aria-hidden className="size-4" strokeWidth={3} />
              ) : (
                k + 1
              )}
            </span>
            <b className="font-semibold max-sm:hidden">{e.titulo}</b>
          </li>
        )
      })}
    </ol>
  )
}
