"use client"

import { Ayuda, Opciones } from "@/components/platform/formulario"
import { Field, Label } from "@/components/ui/input"

/** El dueño la elige al crear y así queda en el contrato. No cambia la comisión ni el plazo. */
export function Exclusividad({
  valor,
  onChange,
}: {
  valor: "si" | "no"
  onChange: (v: "si" | "no") => void
}) {
  return (
    <Field className="gap-2">
      <Label>Exclusividad</Label>
      <Opciones
        label="Exclusividad"
        value={valor}
        onChange={onChange}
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
      <Ayuda>
        Queda así en el contrato que firmas. La comisión y el plazo son iguales.
        {valor === "si" &&
          " Mientras dure el contrato no puedes venderlo por fuera de Serrano."}
      </Ayuda>
    </Field>
  )
}
