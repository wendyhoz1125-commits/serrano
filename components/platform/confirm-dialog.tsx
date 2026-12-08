"use client"

import { Rows } from "@/components/platform/parts"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogFooter,
} from "@/components/ui/dialog"

/**
 * Confirmación antes de una decisión que no se puede deshacer (retirar, aceptar o rechazar una oferta).
 * En móvil sale desde abajo; el foco entra en el botón que no cambia nada.
 */
export function ConfirmDialog({
  open,
  onOpenChange,
  titulo,
  texto,
  filas,
  cancelar,
  confirmar,
  destructiva,
  onConfirm,
}: {
  open: boolean
  onOpenChange: (v: boolean) => void
  titulo: string
  texto: string
  filas: [string, React.ReactNode][]
  cancelar: string
  confirmar: string
  destructiva?: boolean
  onConfirm: () => void
}) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        title={titulo}
        description={texto}
        className="max-sm:top-auto max-sm:bottom-0 max-sm:left-0 max-sm:w-full max-sm:max-w-none max-sm:translate-x-0 max-sm:translate-y-0 max-sm:rounded-t-2xl max-sm:rounded-b-none max-sm:data-[ending-style]:translate-y-full max-sm:data-[ending-style]:scale-100 max-sm:data-[starting-style]:translate-y-full max-sm:data-[starting-style]:scale-100"
      >
        <Rows items={filas} />
        <DialogFooter>
          <DialogClose render={<Button variant="outline" />}>
            {cancelar}
          </DialogClose>
          <Button
            variant={destructiva ? "destructive" : "default"}
            onClick={() => {
              onOpenChange(false)
              onConfirm()
            }}
          >
            {confirmar}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
