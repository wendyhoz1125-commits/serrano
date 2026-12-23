"use client"

import { ChevronLeft, ChevronRight } from "lucide-react"

import { Button } from "@/components/ui/button"
import { HOY, MES, hayHorarios, hora12 } from "@/lib/agenda"
import { cn } from "@/lib/utils"

/** Calendario del mes para elegir un día: los días sin horarios se ven en gris. */
export function DayPicker({
  value,
  onChange,
  disponible = hayHorarios,
}: {
  value: number | null
  onChange: (d: number) => void
  /** Qué días tienen horas libres; por defecto, los de las visitas. */
  disponible?: (d: number) => boolean
}) {
  const dias = Array.from({ length: 30 }, (_, k) => k + 1)
  return (
    <div
      role="group"
      aria-label="Elige un día"
      className="flex flex-col gap-3.5"
    >
      <div className="flex items-center justify-between gap-3">
        <Button variant="outline" size="sm" aria-label="Mes anterior" disabled>
          <ChevronLeft aria-hidden />
        </Button>
        <b className="font-heading text-xl font-semibold">{MES}</b>
        <Button variant="outline" size="sm" aria-label="Mes siguiente" disabled>
          <ChevronRight aria-hidden />
        </Button>
      </div>
      <div className="grid grid-cols-7 gap-1.5">
        {["L", "M", "M", "J", "V", "S", "D"].map((d, k) => (
          <span
            key={k}
            aria-hidden
            className="pb-1 text-center text-sm font-semibold text-muted-foreground"
          >
            {d}
          </span>
        ))}
        {Array.from({ length: 6 }, (_, k) => (
          <span key={`b${k}`} />
        ))}
        {dias.map((d) => {
          const ok = disponible(d)
          const sel = value === d
          return (
            <button
              key={d}
              type="button"
              disabled={!ok}
              aria-pressed={sel}
              aria-current={d === HOY ? "date" : undefined}
              onClick={() => onChange(d)}
              className={cn(
                "flex h-11 cursor-pointer items-center justify-center rounded-lg border border-border bg-background font-semibold transition-colors hover:border-primary",
                !ok &&
                  "cursor-not-allowed border-border bg-muted font-medium text-muted-foreground hover:border-border",
                d === HOY && "shadow-[inset_0_-3px_0_var(--primary)]",
                sel &&
                  "border-primary bg-primary text-primary-foreground hover:border-primary"
              )}
            >
              {d}
            </button>
          )
        })}
      </div>
      <div className="flex flex-wrap gap-4 text-sm text-muted-foreground">
        <span className="inline-flex items-center gap-1.5">
          <i className="size-3.5 rounded border border-border bg-background" />
          Con horarios
        </span>
        <span className="inline-flex items-center gap-1.5">
          <i className="size-3.5 rounded border-2 border-primary bg-primary" />
          Elegido
        </span>
        <span className="inline-flex items-center gap-1.5">
          <i className="size-3.5 rounded border border-border bg-muted" />
          No disponible
        </span>
      </div>
    </div>
  )
}

/** Horas libres de un día: se elige una (o varias, si se pasa `max`). */
export function HourPicker({
  horas,
  value,
  onToggle,
}: {
  horas: string[]
  value: string[]
  onToggle: (h: string) => void
}) {
  return (
    <div role="group" aria-label="Horarios" className="flex flex-wrap gap-2">
      {horas.map((h) => {
        const on = value.includes(h)
        return (
          <button
            key={h}
            type="button"
            aria-pressed={on}
            onClick={() => onToggle(h)}
            className={cn(
              "cursor-pointer rounded-lg border border-border bg-background px-3 py-1.5 text-sm font-semibold transition-colors hover:border-primary",
              on && "border-primary bg-primary text-primary-foreground"
            )}
          >
            {hora12(h)}
          </button>
        )
      })}
    </div>
  )
}
