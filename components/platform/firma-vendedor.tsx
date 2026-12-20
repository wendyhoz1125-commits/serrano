"use client"

import { useState } from "react"

import { Banner, DocRow } from "@/components/platform/parts"
import { conIdentidad } from "@/components/site/access-modal"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Checkbox } from "@/components/ui/checkbox"
import { guardarMarca, useMarcas } from "@/lib/avance"

const t = {
  titulo: "Te toca: firmar la promesa de compra",
  texto: "Revisa el documento y fírmalo de forma digital.",
  archivo: "Promesa de compraventa.pdf",
  detalle: "12 páginas · preparado por el asesor de Serrano",
  boton: "Firmar la promesa",
  listo: "Firmaste la promesa",
  sigue: "Falta que el comprador la firme y pague el 10 %. Te avisamos.",
}

/** Marca de que el vendedor ya firmó el documento de esa etapa. */
export const marcaFirmaVendedor = (ofertaId: string, etapa: 3 | 4) =>
  `vendedor:${ofertaId}:${etapa === 3 ? "promesa" : "escrituras"}`

/** Firma digital del vendedor en la etapa de la promesa. */
export function FirmaVendedor({ ofertaId }: { ofertaId: string }) {
  const marca = marcaFirmaVendedor(ofertaId, 3)
  const firmado = useMarcas().includes(marca)
  const [revisado, setRevisado] = useState(false)

  if (firmado) {
    return (
      <Banner tone="ok" title={t.listo}>
        {t.sigue}
      </Banner>
    )
  }

  return (
    <Card className="gap-4">
      <div>
        <h2 className="text-2xl">{t.titulo}</h2>
        <p className="text-[14px]">{t.texto}</p>
      </div>
      <DocRow archivo={t.archivo} detalle={t.detalle} />
      <label className="flex items-start gap-3">
        <Checkbox
          checked={revisado}
          onCheckedChange={(v) => setRevisado(v === true)}
          aria-label="Revisé el documento"
        />
        <span>Revisé el documento y estoy de acuerdo.</span>
      </label>
      <div className="flex justify-end border-t border-border pt-5 max-sm:flex-col">
        <Button disabled={!revisado} onClick={() => conIdentidad(() => guardarMarca(marca))}>
          {t.boton}
        </Button>
      </div>
    </Card>
  )
}
