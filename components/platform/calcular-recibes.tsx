"use client"

import { useState } from "react"

import { Button } from "@/components/ui/button"
import { Input, Label, Field, Select } from "@/components/ui/input"
import {
  Sheet,
  SheetBody,
  SheetContent,
  SheetFooter,
  SheetClose,
  SheetTrigger,
} from "@/components/ui/sheet"
import { formatCOP } from "@/lib/format"
import { useTipoCliente, type TipoCliente } from "@/lib/session"

/** Comisión mínima de Serrano por tipo de cliente y zona del inmueble. El cliente puede ofrecer una mayor. */
export const COMISIONES = {
  propietario: { urbano: 0.05, rural: 0.03 },
  inmobiliaria: { urbano: 0.0333, rural: 0.02 },
}
/** Derechos notariales de la escritura (≈ 0,3 % + IVA y recaudos): total 0,54 % del valor. Por costumbre, mitad vendedor y mitad comprador. */
export const NOTARIALES = 0.0054
/** Retención en la fuente: 1 % del valor, la asume el vendedor y se descuenta de su impuesto de renta. */
export const RETENCION = 0.01
export const PRECIO_BASE = 1_250_000_000

export function gastosVendedor(
  comision: number = COMISIONES.propietario.urbano
) {
  const notariales = NOTARIALES / 2
  return {
    comision,
    notariales,
    retencion: RETENCION,
    total: comision + notariales + RETENCION,
  }
}

export function CalcularRecibes() {
  const [texto, setTexto] = useState(PRECIO_BASE.toLocaleString("es-CO"))
  const precio = Number(texto.replace(/\D/g, "")) || 0
  const tipoCuenta = useTipoCliente()
  const [tipoElegido, setTipo] = useState<TipoCliente>()
  const tipo = tipoElegido ?? tipoCuenta
  /* La zona la debe definir el backend según la geolocalización del inmueble;
     sin backend, en la demo siempre es urbano. */
  const zona: keyof (typeof COMISIONES)[TipoCliente] = "urbano"
  /* Vacío: la comisión mínima que corresponde. */
  const [otra, setOtra] = useState("")
  const minima = COMISIONES[tipo][zona]
  const pedida = Number(otra.replace(",", ".")) / 100
  const baja = otra !== "" && pedida < minima
  const alta = otra !== "" && pedida > 0.2
  const g = gastosVendedor(otra === "" || baja || alta ? minima : pedida)
  const gastos = precio * g.total
  const pct = (n: number) =>
    (n * 100).toLocaleString("es-CO", { maximumFractionDigits: 2 })
  return (
    <Sheet>
      <SheetTrigger
        render={
          <Button
            variant="outline"
            className="mt-auto w-full"
            aria-haspopup="dialog"
          />
        }
      >
        Calcular con otro precio
      </SheetTrigger>
      <SheetContent title="¿Cuánto recibirías?">
        <SheetBody>
          <Field>
            <Label htmlFor="calc-precio">Precio de venta</Label>
            <Input
              id="calc-precio"
              inputMode="numeric"
              value={texto ? `$ ${texto}` : ""}
              onChange={(e) => {
                const n = Number(e.target.value.replace(/\D/g, ""))
                setTexto(n ? n.toLocaleString("es-CO") : "")
              }}
            />
          </Field>
          <Field>
            <Label htmlFor="calc-tipo">Tipo de cliente</Label>
            <Select
              id="calc-tipo"
              value={tipo}
              onChange={(e) => setTipo(e.target.value as TipoCliente)}
            >
              <option value="propietario">Propietario</option>
              <option value="inmobiliaria">Inmobiliaria</option>
            </Select>
          </Field>
          <Field>
            <Label htmlFor="calc-comision">Comisión mayor (opcional)</Label>
            <Input
              id="calc-comision"
              inputMode="decimal"
              placeholder={`${pct(minima)} %`}
              aria-invalid={baja || alta ? true : undefined}
              aria-describedby={
                baja || alta ? "calc-comision-error" : undefined
              }
              value={otra}
              onChange={(e) =>
                setOtra(e.target.value.replace(/[^\d.,]/g, "").slice(0, 5))
              }
            />
            {(baja || alta) && (
              <span
                id="calc-comision-error"
                role="alert"
                className="text-sm text-destructive"
              >
                {baja ? `La mínima es ${pct(minima)} %.` : "Máximo 20 %."}
              </span>
            )}
          </Field>
          <div
            className="flex flex-col gap-3 rounded-xl bg-accent p-5"
            aria-live="polite"
          >
            <span className="text-muted-foreground">Recibirías aprox.</span>
            <b className="text-[32px] leading-none">
              {formatCOP(precio - gastos)}
            </b>
            <div aria-hidden className="flex h-3 overflow-hidden rounded-md">
              <i
                className="bg-primary"
                style={{ width: `${100 - g.total * 100}%` }}
              />
              <i
                className="bg-[#CDD2D7]"
                style={{ width: `${g.total * 100}%` }}
              />
            </div>
            <div className="flex justify-between gap-3 text-[14px]">
              <span>Recibes {pct(1 - g.total)} %</span>
              <span>
                Gastos {pct(g.total)} %: {formatCOP(gastos)}
              </span>
            </div>
          </div>
          <dl className="flex flex-col text-[15px]">
            {[
              [
                "Comisión de Serrano",
                g.comision,
                `Mínima para ${tipo}, inmueble ${zona}. Puedes ofrecer una mayor.`,
              ],
              [
                "Gastos notariales (escrituración y papeleo)",
                g.notariales,
                "Es la mitad: el total es " +
                  pct(NOTARIALES) +
                  " % y la otra mitad la paga el comprador.",
              ],
              [
                "Retención en la fuente",
                g.retencion,
                "La paga el vendedor; es un anticipo de tu impuesto de renta.",
              ],
            ].map(([k, v, d]) => (
              <div
                key={k as string}
                className="flex flex-col gap-0.5 border-t border-border py-3 first:border-t-0"
              >
                <div className="flex items-baseline justify-between gap-3">
                  <dt className="font-semibold">{k as string}</dt>
                  <dd className="font-bold whitespace-nowrap">
                    {pct(v as number)} % · {formatCOP(precio * (v as number))}
                  </dd>
                </div>
                <span className="text-sm text-muted-foreground">
                  {d as string}
                </span>
              </div>
            ))}
          </dl>
          <p className="text-sm text-muted-foreground">
            Los gastos notariales (derechos notariales de la escritura) se pagan
            por costumbre mitad vendedor y mitad comprador. El impuesto de
            registro y la beneficencia los paga el comprador. El valor final lo
            confirma tu asesor.
          </p>
        </SheetBody>
        <SheetFooter>
          <SheetClose render={<Button className="max-sm:w-full" />}>
            Listo
          </SheetClose>
        </SheetFooter>
      </SheetContent>
    </Sheet>
  )
}
