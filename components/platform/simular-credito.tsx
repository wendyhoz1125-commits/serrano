"use client"

import { useState } from "react"

import {
  ErroresDeCampos,
  Field,
  MoneyInput,
  Select,
  type ErroresCampos,
} from "@/components/platform/campos"
import { Ayuda, Segmentado, Valor } from "@/components/platform/formulario"
import { Opcional, Rows } from "@/components/platform/parts"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogFooter,
} from "@/components/ui/dialog"
import { Label } from "@/components/ui/input"
import { condicionesCredito, cuotaMensual } from "@/lib/creditos"
import { formatCOP } from "@/lib/format"

const tipos = { vivienda: "Hipotecario", leasing: "Leasing" }
type Tipo = keyof typeof tipos

const aMiles = (n: number) => formatCOP(Math.round(n / 1000) * 1000)

/**
 * Simulador de crédito en una ventana, con los datos de la oferta ya puestos.
 * Calcula mientras se escribe y no saca a la persona del formulario.
 */
export function SimularCredito({
  valor,
  financia,
  onUsar,
  onClose,
}: {
  /** Lo que ofrece por el inmueble. */
  valor: number
  financia: number
  /** Lleva el monto simulado a la oferta. Sin esto, la ventana solo informa. */
  onUsar?: (monto: number) => void
  onClose: () => void
}) {
  const [tipo, setTipo] = useState<Tipo>("vivienda")
  const [monto, setMonto] = useState(financia)
  const [plazo, setPlazo] = useState(condicionesCredito.vivienda.plazo)
  const [ingresos, setIngresos] = useState(0)

  const c = condicionesCredito[tipo]
  const tope = Math.floor(valor * c.financia)
  const errores: ErroresCampos = {}
  if (monto < c.montoMin)
    errores["sc-monto"] = `No puede ser menos de ${formatCOP(c.montoMin)}.`
  else if (monto > tope)
    errores["sc-monto"] =
      `Máximo ${formatCOP(tope)}, el ${c.financia * 100} % de tu oferta.`
  const listo = !errores["sc-monto"]
  const cuota = listo ? cuotaMensual(monto, c.tasa, Number(plazo)) : 0

  return (
    <Dialog open onOpenChange={(v) => !v && onClose()}>
      <DialogContent
        title="Simula tu crédito"
        description="Calculamos la cuota con los datos de tu oferta."
        className="max-h-[calc(100dvh-32px)] max-w-[560px] overflow-y-auto max-sm:p-5"
      >
        <ErroresDeCampos value={errores}>
          <div className="flex flex-col gap-3.5">
            <Field>
              <Label>Tipo de crédito</Label>
              <Segmentado
                label="Tipo de crédito"
                value={tipos[tipo]}
                onChange={(l) => {
                  const t: Tipo = l === tipos.leasing ? "leasing" : "vivienda"
                  setTipo(t)
                  setPlazo(condicionesCredito[t].plazo)
                }}
                options={[tipos.vivienda, tipos.leasing]}
              />
            </Field>
            <div className="grid gap-x-4 gap-y-3.5 sm:grid-cols-2">
              <Field>
                <Label htmlFor="sc-valor">Tu oferta</Label>
                <Valor id="sc-valor">{formatCOP(valor)}</Valor>
              </Field>
              <Field campo="sc-monto">
                <Label htmlFor="sc-monto">Cuánto financias</Label>
                <MoneyInput id="sc-monto" value={monto} onChange={setMonto} />
              </Field>
              <Field>
                <Label htmlFor="sc-plazo">Plazo</Label>
                <Select
                  id="sc-plazo"
                  value={plazo}
                  onChange={(e) => setPlazo(e.target.value)}
                >
                  {c.plazos.map((a) => (
                    <option key={a} value={a}>
                      {a} años
                    </option>
                  ))}
                </Select>
              </Field>
              <Field>
                <Label htmlFor="sc-ingresos">
                  Ingresos al mes
                  <Opcional />
                </Label>
                <MoneyInput
                  id="sc-ingresos"
                  value={ingresos}
                  onChange={setIngresos}
                />
                <Ayuda>Para saber si la cuota te alcanza.</Ayuda>
              </Field>
            </div>
          </div>
        </ErroresDeCampos>

        <div
          aria-live="polite"
          className="flex flex-col gap-1 rounded-xl bg-accent px-4 py-3.5"
        >
          <span className="text-sm text-muted-foreground">
            Tu cuota sería cerca de
          </span>
          <p className="text-[24px] leading-tight font-bold">
            {listo ? aMiles(cuota) : "$ —"}{" "}
            <small className="text-sm font-medium">al mes</small>
          </p>
          {listo && (
            <Rows
              items={[
                ["Cuota inicial", formatCOP(valor - monto)],
                ["Ingresos sugeridos", aMiles(cuota / 0.3)],
              ]}
            />
          )}
          {listo && ingresos > 0 && (
            <p className="text-sm font-semibold">
              {cuota <= ingresos * 0.3
                ? "✓ Con tus ingresos, la cuota se ve posible."
                : "La cuota supera el 30 % de tus ingresos. Prueba con menos monto o más plazo."}
            </p>
          )}
          <span className="text-sm text-muted-foreground">
            Valor aproximado, lo confirma la entidad.
          </span>
        </div>

        <DialogFooter className="border-t border-border pt-4">
          <DialogClose
            render={<Button variant={onUsar ? "outline" : "default"} />}
          >
            Cerrar
          </DialogClose>
          {onUsar && (
            <Button
              disabled={!listo}
              onClick={() => {
                onUsar(monto)
                onClose()
              }}
            >
              Usar este monto
            </Button>
          )}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
