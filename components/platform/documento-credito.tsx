"use client"

import { Check, TriangleAlert, Upload } from "lucide-react"

import { buttonVariants } from "@/components/ui/button"
import { cn } from "@/lib/utils"

/** Un documento del crédito: se sube, se revisa solo y, si algo falla, dice exactamente qué corregir. */
export function DocumentoCredito({
  nombre,
  detalle,
  archivo,
  error,
  rechazado = false,
  campo,
  onArchivo,
}: {
  nombre: React.ReactNode
  detalle?: string
  /** Archivo que ya pasó la revisión. */
  archivo?: string
  error?: string
  /** Se subió, pero la revisión no lo aceptó. */
  rechazado?: boolean
  /** Marca para llevar a la persona al primer documento que falta. */
  campo?: string
  onArchivo: (archivo: string) => void
}) {
  return (
    <li
      data-campo-error={campo}
      className="flex flex-wrap items-center justify-between gap-3 border-t border-border py-3 first:border-t-0 first:pt-0"
    >
      <div className="flex min-w-0 flex-1 basis-52 flex-col">
        <b>{nombre}</b>
        {error ? (
          <span
            role="alert"
            className="flex items-start gap-1.5 text-[14px] font-semibold text-destructive"
          >
            <TriangleAlert aria-hidden className="mt-0.5 size-4 shrink-0" />
            {error}
          </span>
        ) : archivo ? (
          <span className="flex items-start gap-1.5 text-[14px] [overflow-wrap:anywhere] text-success">
            <Check aria-hidden className="mt-0.5 size-4 shrink-0" />
            Revisado · {archivo}
          </span>
        ) : (
          detalle && (
            <span className="text-[14px] text-muted-foreground">{detalle}</span>
          )
        )}
      </div>
      <label
        className={cn(
          buttonVariants({ variant: "outline" }),
          "cursor-pointer focus-within:ring-3 focus-within:ring-ring/50"
        )}
      >
        <Upload aria-hidden />
        {archivo || rechazado ? "Cambiar" : "Subir"}
        <input
          type="file"
          accept=".pdf,image/jpeg,image/png"
          className="sr-only"
          aria-label={`${archivo || rechazado ? "Cambiar" : "Subir"} ${typeof nombre === "string" ? nombre : "el documento"}`}
          onChange={(e) => {
            const f = e.target.files?.[0]
            if (f) onArchivo(f.name)
            e.target.value = ""
          }}
        />
      </label>
    </li>
  )
}
