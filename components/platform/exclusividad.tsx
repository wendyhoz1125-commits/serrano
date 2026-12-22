"use client"

import { RadioTiles } from "@/components/platform/parts"

/** El dueño elige al firmar. No cambia la comisión ni el plazo. */
export function Exclusividad({
  valor,
  onChange,
}: {
  valor: "si" | "no"
  onChange: (v: "si" | "no") => void
}) {
  return (
    <div className="flex flex-col gap-2">
      <b>Exclusividad</b>
      <RadioTiles
        label="Exclusividad"
        value={valor}
        onChange={onChange}
        cols={2}
        options={[
          {
            value: "no",
            title: "Sin exclusividad",
            text: "También puedes venderlo por otros medios",
          },
          {
            value: "si",
            title: "Con exclusividad",
            text: "Sale destacado, de primero en la búsqueda",
          },
        ]}
      />
      <p className="text-[14px] text-muted-foreground">
        La comisión y el plazo son iguales.
        {valor === "si" &&
          " Mientras dure el contrato no puedes venderlo por fuera de Serrano."}
      </p>
    </div>
  )
}
