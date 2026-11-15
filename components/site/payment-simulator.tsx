"use client"

import { useState } from "react"

import { Label } from "@/components/ui/input"
import { Slider } from "@/components/ui/slider"
import { formatCOP } from "@/lib/format"

/** Simulador de plan de pagos: separación del 1 %, cuota inicial en cuotas mensuales y saldo final con crédito. */
export function PaymentSimulator({ price }: { price: number }) {
  const [pct, setPct] = useState(30)
  const [months, setMonths] = useState(30)

  const separation = price * 0.01
  const initial = price * (pct / 100)
  const monthly = Math.max(0, initial - separation) / months
  const balance = price - initial

  return (
    <div className="flex flex-col gap-4">
      <div>
        <Label>Cuota inicial: {pct} %</Label>
        <Slider
          min={10}
          max={50}
          step={5}
          value={pct}
          onValueChange={(v) => setPct(v as number)}
          aria-label="Porcentaje de cuota inicial"
        />
      </div>
      <div>
        <Label>Cuotas mensuales: {months} meses</Label>
        <Slider
          min={12}
          max={60}
          step={6}
          value={months}
          onValueChange={(v) => setMonths(v as number)}
          aria-label="Número de cuotas mensuales"
        />
      </div>
      <dl className="flex flex-col">
        {[
          ["Separación", formatCOP(separation)],
          [`Cuota inicial (${pct} %)`, formatCOP(initial)],
          [`${months} cuotas mensuales de`, formatCOP(monthly)],
          ["Saldo final, con tu crédito", formatCOP(balance)],
        ].map(([k, v]) => (
          <div
            key={k}
            className="flex items-baseline justify-between gap-4 border-t border-border py-3 first:border-t-0"
          >
            <dt>{k}</dt>
            <dd className="font-bold whitespace-nowrap">{v}</dd>
          </div>
        ))}
        <div className="flex items-baseline justify-between gap-4 border-t-2 border-foreground py-3">
          <dt>Precio total desde</dt>
          <dd className="text-xl font-bold whitespace-nowrap">{formatCOP(price)}</dd>
        </div>
      </dl>
      <p className="text-[13px] leading-snug text-muted-foreground">
        Simulación de ejemplo: los valores pueden cambiar según la unidad y la
        etapa del proyecto.
      </p>
    </div>
  )
}
