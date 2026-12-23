"use client"

import { useState } from "react"

import { Banner, DocRow } from "@/components/platform/parts"
import { conIdentidad } from "@/components/site/access-modal"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Checkbox } from "@/components/ui/checkbox"
import { guardarMarca, useMarcas } from "@/lib/avance"

const promesa = {
  titulo: "Te toca: firmar la promesa de compra",
  texto: "Revisa el documento y fírmalo de forma digital.",
  archivo: "Promesa de compraventa.pdf",
  detalle: "12 páginas · preparado por el asesor de Serrano",
  boton: "Firmar la promesa",
  listo: "Firmaste la promesa",
  sigue: "Falta que el comprador la firme y pague el 10 %. Te avisamos.",
}

const contrato = {
  titulo: "Te toca: firmar el contrato de la unidad",
  texto: "Es el contrato de tu proyecto con los datos de esta venta.",
  archivo: "Contrato de la unidad.pdf",
  detalle: "18 páginas · con la unidad, el precio y el plan de pagos",
  boton: "Firmar el contrato",
  listo: "Firmaste el contrato de la unidad",
  sigue: "Falta la firma del comprador. Después empieza a pagar las cuotas.",
}

/** Marca de que el vendedor ya firmó el documento de esa etapa. */
export const marcaFirmaVendedor = (ofertaId: string, etapa: 3 | 4) =>
  `vendedor:${ofertaId}:${etapa === 3 ? "promesa" : "escrituras"}`

/** Marca de que la constructora entregó la unidad. */
export const marcaUnidadEntregada = (ofertaId: string) =>
  `vendedor:${ofertaId}:unidad-entregada`

/** Firma digital del vendedor de la promesa o, en un proyecto, del contrato de la unidad. */
export function FirmaVendedor({
  ofertaId,
  proyecto,
}: {
  ofertaId: string
  proyecto?: boolean
}) {
  const t = proyecto ? contrato : promesa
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
      <label className="flex items-start gap-3 text-sm">
        <Checkbox
          checked={revisado}
          onCheckedChange={(v) => setRevisado(v === true)}
          aria-label="Revisé el documento"
        />
        <span>Revisé el documento y estoy de acuerdo.</span>
      </label>
      <div className="flex justify-end border-t border-border pt-5 max-sm:flex-col">
        <Button
          disabled={!revisado}
          onClick={() => conIdentidad(() => guardarMarca(marca))}
        >
          {t.boton}
        </Button>
      </div>
    </Card>
  )
}
