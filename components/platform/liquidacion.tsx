"use client"

import { useState } from "react"

import {
  BackLink,
  Banner,
  GastosAgregados,
  Note,
  OfertableCard,
  PageHead,
  Rows,
} from "@/components/platform/parts"
import { ContactAdvisorButton } from "@/components/platform/contact-advisor-button"
import Link from "@/components/site/link"
import { Button, buttonVariants } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import {
  estadoLiquidacion,
  guardarMarca,
  useCierre,
  useMarcas,
} from "@/lib/avance"
import { liquidacion, valores, type Cierre, type Valores } from "@/lib/cierre"
import { formatCOP } from "@/lib/format"
import { COMISIONES } from "@/lib/gastos"
import type { Oferta, Publicacion } from "@/lib/ofertas"
import { useTipoCliente } from "@/lib/session"

const demo =
  "w-fit cursor-pointer text-left text-sm text-muted-foreground underline"

const pesos = (filas: [string, number][]) =>
  filas.map(([k, v]) => [k, formatCOP(v)] as [string, string])

/** Reparto del giro: el banco entrega el crédito y la fiduciaria, el resto. */
export function filasGiro(v: Valores, giro: number): [string, string][] {
  return [
    ["Recibes en total", formatCOP(giro)],
    ...(v.credito
      ? ([
          ["Del banco (crédito)", formatCOP(v.credito)],
          ["De la fiduciaria", formatCOP(giro - v.credito)],
        ] as [string, string][])
      : []),
  ]
}

/** Comprador: acepta los costos antes de pagar su saldo. */
export function Liquidacion({ c: inicial }: { c: Cierre }) {
  const c = useCierre(inicial)
  const base = `/plataforma/cierre/${c.oferta.id}`
  return (
    <PantallaCostos
      id={c.oferta.id}
      rol="comprador"
      nombre={c.item.name}
      v={c}
      porcentaje={COMISIONES.propietario.urbano}
      volver={
        <BackLink href={`/plataforma/mis-ofertas/${c.oferta.id}`}>
          Volver a mi compra
        </BackLink>
      }
      sigue={
        <Link href={`${base}/saldo`} className={buttonVariants()}>
          Pagar mi saldo
        </Link>
      }
      tarjeta={
        <OfertableCard
          o={c.item}
          extra={[["Precio acordado", formatCOP(c.acordado)]]}
        />
      }
    />
  )
}

/** Vendedor: acepta los costos y ve cuánto recibe. */
export function LiquidacionVendedor({ p, o }: { p: Publicacion; o: Oferta }) {
  const detalle = `/plataforma/vender/ofertas/${p.id}/${o.id}`
  return (
    <PantallaCostos
      id={o.id}
      rol="vendedor"
      nombre={o.unidad ? `${p.nombre} · ${o.unidad}` : p.nombre}
      v={valores(o.monto, o.pago, o.financia)}
      porcentaje={COMISIONES[useTipoCliente()].urbano}
      volver={<BackLink href={detalle}>Volver a la oferta</BackLink>}
      sigue={
        <Link href={detalle} className={buttonVariants()}>
          Ver la cita en la notaría
        </Link>
      }
    />
  )
}

/** Liquidación de costos: el asesor la valida y las dos partes la aceptan antes de pagar el saldo. */
function PantallaCostos({
  id,
  rol,
  nombre,
  v,
  porcentaje,
  volver,
  sigue,
  tarjeta,
}: {
  id: string
  rol: "comprador" | "vendedor"
  nombre: string
  v: Valores
  porcentaje: number
  volver: React.ReactNode
  /** Lo que se abre cuando ambos aceptan. */
  sigue: React.ReactNode
  tarjeta?: React.ReactNode
}) {
  const e = estadoLiquidacion(id, useMarcas())
  const [comentando, setComentando] = useState(false)
  const [nota, setNota] = useState("")
  const l = liquidacion(v, porcentaje)
  const compra = rol === "comprador"
  const otro = compra ? "vendedor" : "comprador"
  const aceptaste = e[rol]
  const estado = !e.validada
    ? "Por validar"
    : e.lista
      ? "Aceptada por ambos"
      : "Costos validados"

  return (
    <>
      <PageHead
        title="Liquidación de costos"
        subtitle={`${nombre} · versión ${e.version} · ${estado}`}
        actions={volver}
      />
      {!e.validada ? (
        <Banner
          tone="info"
          title={
            e.version === 2
              ? "Tu asesor está ajustando los costos"
              : "Tu asesor la está validando"
          }
        >
          Nada avanza hasta que el asesor apruebe los costos. Responde en 2 días
          hábiles.
        </Banner>
      ) : e.lista ? (
        <Banner tone="ok" title="Costos aceptados por ambos">
          {compra
            ? "Ya puedes pagar tu saldo, hasta 2 días hábiles antes de la firma."
            : "Sigue la firma de las escrituras en la notaría. El comprador paga su saldo antes de la cita."}
        </Banner>
      ) : (
        <Banner tone="ok" title="El asesor validó los costos">
          Revisa quién paga qué.{" "}
          {aceptaste
            ? `Tú ya aceptaste; falta el ${otro}.`
            : e[otro]
              ? `El ${otro} ya aceptó; faltas tú.`
              : `Falta que aceptes tú y el ${otro}.`}
        </Banner>
      )}
      <div className="grid items-start gap-7 lg:grid-cols-[minmax(0,1fr)_340px]">
        <Card className="gap-5">
          {compra ? (
            <>
              <div>
                <h2 className="text-[24px]">Pagas tú</h2>
                <Rows items={pesos(l.comprador)} />
                <GastosAgregados filas={l.gastos.comprador.filas} />
                <div className="border-t border-border">
                  <Rows items={[["Total a pagar", formatCOP(l.aPagar)]]} />
                </div>
              </div>
              {v.credito > 0 && (
                <Note title={`Tu crédito: ${formatCOP(v.credito)}`}>
                  No lo pagas por la pasarela: el banco lo gira directo al
                  vendedor después del registro.
                </Note>
              )}
              <div>
                <h2 className="text-[24px]">Paga el vendedor</h2>
                <Rows items={pesos(l.vendedor)} />
                <GastosAgregados filas={l.gastos.vendedor.filas} />
              </div>
            </>
          ) : (
            <>
              <div>
                <h2 className="text-[24px]">Cuánto recibes</h2>
                <Rows
                  items={[
                    ["Precio acordado", formatCOP(v.acordado)],
                    ...l.vendedor.map(
                      ([k, n]) => [k, `− ${formatCOP(n)}`] as [string, string]
                    ),
                  ]}
                />
                <GastosAgregados filas={l.gastos.vendedor.filas} descuento />
                <div className="border-t border-border">
                  <Rows items={filasGiro(v, l.giro)} />
                </div>
              </div>
              <div>
                <h2 className="text-[24px]">Gastos agregados del comprador</h2>
                <Rows items={pesos(l.gastos.comprador.filas)} />
              </div>
            </>
          )}
          {comentando ? (
            <div className="flex flex-col gap-3">
              <label htmlFor="liq-nota" className="font-semibold">
                ¿Qué debe ajustar el asesor?
              </label>
              <textarea
                id="liq-nota"
                value={nota}
                onChange={(ev) => setNota(ev.target.value)}
                rows={3}
                className="w-full resize-y rounded-lg border border-input bg-background px-3 py-2 text-base outline-none hover:border-primary focus:border-primary focus:ring-[3px] focus:ring-ring/40"
              />
              <div className="flex flex-wrap gap-3 max-sm:flex-col">
                <Button
                  disabled={!nota.trim()}
                  onClick={() => {
                    guardarMarca(e.marcas.ajuste)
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
                {e.lista ? (
                  sigue
                ) : (
                  <>
                    {e.version === 1 && (
                      <Button
                        variant="outline"
                        disabled={!e.validada}
                        onClick={() => setComentando(true)}
                      >
                        Pedir un ajuste
                      </Button>
                    )}
                    <Button
                      disabled={!e.validada || aceptaste}
                      onClick={() => guardarMarca(e.marcas[rol])}
                    >
                      {aceptaste ? "Aceptaste ✓" : "Aceptar los costos"}
                    </Button>
                  </>
                )}
              </div>
            </div>
          )}
          {!e.validada && (
            <button
              type="button"
              className={demo}
              onClick={() => guardarMarca(e.marcas.validada)}
            >
              Demostración: simular que el asesor validó los costos
            </button>
          )}
          {e.validada && !e[otro] && (
            <button
              type="button"
              className={demo}
              onClick={() => guardarMarca(e.marcas[otro])}
            >
              Demostración: simular que el {otro} aceptó
            </button>
          )}
        </Card>
        <aside className="flex flex-col gap-5">
          {tarjeta}
          <Note title="Queda cada versión">
            Si pides un ajuste, el asesor corrige los costos y ambos los aceptan
            otra vez. Guardamos cada versión.
          </Note>
        </aside>
      </div>
    </>
  )
}
