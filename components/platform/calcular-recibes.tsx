"use client"

import { useState } from "react"

import { Button } from "@/components/ui/button"
import { Input, Label, Field } from "@/components/ui/input"
import { Sheet, SheetBody, SheetContent, SheetFooter, SheetClose, SheetTrigger } from "@/components/ui/sheet"
import { formatCOP } from "@/lib/format"

/* Valores de demostración: la comisión y los gastos reales los define Serrano. */
const GASTOS = 0.06
const PRECIO_BASE = 1_251_000_000

export function CalcularRecibes() {
  const [texto, setTexto] = useState(PRECIO_BASE.toLocaleString("es-CO"))
  const precio = Number(texto.replace(/\D/g, "")) || 0
  const gastos = precio * GASTOS
  return (
    <Sheet>
      <SheetTrigger
        render={<Button variant="outline" className="mt-auto w-full" aria-haspopup="dialog" />}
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
          <div className="flex flex-col gap-3 rounded-xl bg-accent p-5" aria-live="polite">
            <span className="text-muted-foreground">Recibirías aprox.</span>
            <b className="text-[32px] leading-none">{formatCOP(precio - gastos)}</b>
            <div aria-hidden className="flex h-3 overflow-hidden rounded-md">
              <i className="w-[94%] bg-primary" />
              <i className="w-[6%] bg-[#CDD2D7]" />
            </div>
            <div className="flex justify-between gap-3 text-[14px]">
              <span>Recibes 94 %</span>
              <span>Gastos 6 %: {formatCOP(gastos)}</span>
            </div>
          </div>
          <p className="text-sm text-muted-foreground">
            Estimado con comisión y gastos de escrituración. El valor final lo confirma tu asesor.
          </p>
        </SheetBody>
        <SheetFooter>
          <SheetClose render={<Button className="max-sm:w-full" />}>Listo</SheetClose>
        </SheetFooter>
      </SheetContent>
    </Sheet>
  )
}
