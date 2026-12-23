"use client"

import { useId, useState } from "react"

import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogFooter,
} from "@/components/ui/dialog"

/**
 * Confirmación para desistir de una solicitud (créditos y seguros).
 * Motivo opcional con radios simples; el botón de confirmar es el principal (no rojo), como en la lámina.
 */
export function DesistirDialog({
  open,
  onOpenChange,
  detalle,
  texto,
  motivos,
  onConfirm,
}: {
  open: boolean
  onOpenChange: (v: boolean) => void
  /** Qué solicitud es, por ejemplo "Seguro de hogar · SG-20261106-0026". */
  detalle: string
  texto: string
  motivos: string[]
  onConfirm: (motivo: string) => void
}) {
  const [motivo, setMotivo] = useState(motivos[0])
  const name = useId()
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent title="¿Desistir de esta solicitud?" description={detalle}>
        <p>{texto}</p>
        <fieldset className="flex flex-col gap-2.5">
          <legend className="mb-2.5 font-semibold">
            ¿Por qué desistes? (opcional)
          </legend>
          {motivos.map((m) => (
            <label
              key={m}
              className="flex cursor-pointer items-center gap-2.5 text-sm"
            >
              <input
                type="radio"
                name={name}
                value={m}
                checked={motivo === m}
                onChange={() => setMotivo(m)}
                className="size-4 cursor-pointer accent-primary"
              />
              {m}
            </label>
          ))}
        </fieldset>
        <DialogFooter className="gap-2">
          <DialogClose render={<Button variant="outline" />}>
            Seguir con mi solicitud
          </DialogClose>
          <Button
            onClick={() => {
              onConfirm(motivo)
              onOpenChange(false)
            }}
          >
            Sí, desistir
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

/** Caja con el motivo de un cierre o de una respuesta negativa. */
export function Motivo({
  titulo,
  children,
}: {
  titulo: string
  children?: React.ReactNode
}) {
  return (
    <div className="flex items-start gap-3 rounded-lg border border-border bg-muted px-4 py-3">
      <span
        aria-hidden
        className="mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full border-2 border-foreground text-[11px] font-bold"
      >
        i
      </span>
      <div className="flex flex-col gap-0.5 text-[14px]">
        <b className="text-[15px]">{titulo}</b>
        {children && <span className="text-muted-foreground">{children}</span>}
      </div>
    </div>
  )
}
