"use client"

import { useState } from "react"

import {
  BackLink,
  Banner,
  Note,
  OfertableCard,
  PageHead,
  Rows,
} from "@/components/platform/parts"
import { ContactAdvisorButton } from "@/components/platform/contact-advisor-button"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { guardarMarca, useMarcas } from "@/lib/avance"
import { liquidacion, type Cierre } from "@/lib/cierre"
import { formatCOP } from "@/lib/format"

const demo =
  "w-fit cursor-pointer text-left text-sm text-muted-foreground underline"

/** Marcas de la liquidación de cada compra. */
export const marcasLiquidacion = (id: string) => ({
  validada: `${id}:liq-validada`,
  comprador: `${id}:liq-comprador`,
  vendedor: `${id}:liq-vendedor`,
  ajuste: `${id}:liq-ajuste`,
})

/** ¿Los costos están validados por el asesor y aceptados por las dos partes? */
export function useLiquidacionLista(id: string) {
  const marcas = useMarcas()
  const m = marcasLiquidacion(id)
  return (
    marcas.includes(m.validada) &&
    marcas.includes(m.comprador) &&
    marcas.includes(m.vendedor)
  )
}

/** Liquidación de costos: el asesor la valida y comprador y vendedor la aceptan antes de pagar el saldo. */
export function Liquidacion({ c }: { c: Cierre }) {
  const marcas = useMarcas()
  const m = marcasLiquidacion(c.oferta.id)
  const validada = marcas.includes(m.validada)
  const comprador = marcas.includes(m.comprador)
  const vendedor = marcas.includes(m.vendedor)
  const version = marcas.includes(m.ajuste) ? 2 : 1
  const [comentando, setComentando] = useState(false)
  const [nota, setNota] = useState("")
  const filas = liquidacion(c)
  const estado = !validada
    ? "Por validar"
    : comprador && vendedor
      ? "Aceptada por ambos"
      : "Costos validados"

  return (
    <>
      <PageHead
        title="Liquidación de costos"
        subtitle={`${c.item.name} · versión ${version} · ${estado}`}
        actions={
          <BackLink href={`/plataforma/mis-ofertas/${c.oferta.id}`}>
            Volver a mi compra
          </BackLink>
        }
      />
      {!validada ? (
        <Banner tone="info" title="Tu asesor la está validando">
          Es obligatorio: nada avanza hasta que el asesor apruebe los costos.
          Responde en 2 días hábiles; si no responde, se reasigna y avisamos al
          administrador.
        </Banner>
      ) : comprador && vendedor ? (
        <Banner tone="ok" title="Costos aceptados por ambos">
          Ya puedes pagar tu saldo, 2 días hábiles antes de la firma.
        </Banner>
      ) : (
        <Banner tone="ok" title="El asesor validó los costos">
          Revisa quién paga qué.{" "}
          {comprador
            ? "Tú ya aceptaste; falta el vendedor."
            : "Falta que aceptes tú y el vendedor."}
        </Banner>
      )}
      <div className="grid items-start gap-7 lg:grid-cols-[minmax(0,1fr)_340px]">
        <Card className="gap-5">
          <h2 className="text-[24px]">Quién paga qué</h2>
          <Rows
            items={filas.map((f) => [
              `${f.concepto} · ${f.quien}`,
              f.valor === null
                ? (f.nota ?? "—")
                : `${formatCOP(f.valor)}${f.nota ? ` (${f.nota.toLowerCase()})` : ""}`,
            ])}
          />
          {comentando ? (
            <div className="flex flex-col gap-3">
              <label htmlFor="liq-nota" className="font-semibold">
                ¿Qué debe ajustar el asesor?
              </label>
              <textarea
                id="liq-nota"
                value={nota}
                onChange={(e) => setNota(e.target.value)}
                rows={3}
                className="w-full resize-y rounded-lg border border-input bg-background px-3 py-2 text-base outline-none hover:border-primary focus:border-primary focus:ring-[3px] focus:ring-ring/40"
              />
              <div className="flex flex-wrap gap-3 max-sm:flex-col">
                <Button
                  disabled={!nota.trim()}
                  onClick={() => {
                    guardarMarca(m.ajuste)
                    setComentando(false)
                  }}
                >
                  Enviar al asesor
                </Button>
                <Button variant="outline" onClick={() => setComentando(false)}>
                  Cancelar
                </Button>
              </div>
            </div>
          ) : (
            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border pt-5 max-sm:flex-col-reverse max-sm:items-stretch">
              <ContactAdvisorButton />
              <div className="flex flex-wrap gap-3 max-sm:flex-col-reverse">
                <Button
                  variant="outline"
                  disabled={!validada}
                  onClick={() => setComentando(true)}
                >
                  Pedir un ajuste
                </Button>
                <Button
                  disabled={!validada || comprador}
                  onClick={() => guardarMarca(m.comprador)}
                >
                  {comprador ? "Aceptaste ✓" : "Aceptar los costos"}
                </Button>
              </div>
            </div>
          )}
          {!validada && (
            <button
              type="button"
              className={demo}
              onClick={() => guardarMarca(m.validada)}
            >
              Demostración: simular que el asesor validó los costos
            </button>
          )}
          {validada && !vendedor && (
            <button
              type="button"
              className={demo}
              onClick={() => guardarMarca(m.vendedor)}
            >
              Demostración: simular que el vendedor aceptó
            </button>
          )}
        </Card>
        <aside className="flex flex-col gap-5">
          <OfertableCard
            o={c.item}
            extra={[["Precio acordado", formatCOP(c.acordado)]]}
          />
          <Note title="Queda cada versión">
            Si pides un ajuste, el asesor corrige los costos y vuelven a
            validarse. Guardamos cada versión.
          </Note>
        </aside>
      </div>
    </>
  )
}
