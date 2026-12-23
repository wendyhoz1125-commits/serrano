import { Select } from "@/components/ui/input"
import { TODAS_TIPOLOGIAS } from "@/lib/agenda"
import type { Typology } from "@/lib/data"

/** Qué tipología del proyecto quiere conocer en la visita. */
export function CampoTipologia({
  tipologias,
  value,
  onChange,
  ...props
}: {
  tipologias: Typology[]
  value: string
  onChange: (v: string) => void
  id?: string
  "aria-label"?: string
}) {
  return (
    <Select {...props} value={value} onChange={(e) => onChange(e.target.value)}>
      <option value="">Elige una tipología</option>
      {tipologias.map((t) => (
        <option key={t.name} value={t.name}>
          {t.name} · {t.area} m² · {t.beds} hab.
        </option>
      ))}
      <option value={TODAS_TIPOLOGIAS}>{TODAS_TIPOLOGIAS}</option>
    </Select>
  )
}
