"use client"

import Link from "@/components/site/link"

import { AvisoDesistimiento } from "@/components/platform/desistimiento"
import { FlujoOferta } from "@/components/platform/flujo-oferta"
import { BackLink, Banner, PageHead } from "@/components/platform/parts"
import { buttonVariants } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import {
  estadoDesistimiento,
  estadoLiquidacion,
  marcaFirma,
  useCierre,
  useMarcas,
  useOfertaConAvance,
  type Paso,
} from "@/lib/avance"
import { liquidacion, type Cierre } from "@/lib/cierre"
import { etapaComprador } from "@/lib/etapas"
import { formatCOP } from "@/lib/format"

/** Cada pantalla del cierre solo se abre cuando el paso anterior ya está hecho. */
export function ExigePaso({
  c: inicial,
  paso,
  children,
}: {
  c: Cierre
  /** Lo que debe estar hecho: un pago, la firma de la promesa o los costos aceptados. */
  paso: Paso | "firma" | "costos"
  children: React.ReactNode
}) {
  const c = useCierre(inicial)
  const o = useOfertaConAvance(c.oferta)
  const marcas = useMarcas()
  const firmada = o.promesaPagada || marcas.includes(marcaFirma(o.id))
  const costos =
    o.saldoPagado || (o.promesaPagada && estadoLiquidacion(o.id, marcas).lista)
  const desiste =
    !o.escriturado && estadoDesistimiento(o.id, marcas, !!o.apartadoPagado)
  const hecho = {
    firma: firmada,
    costos,
    apartado: o.apartadoPagado,
    promesa: o.promesaPagada,
    saldo: o.saldoPagado,
    escrituras: o.escriturado,
  }
  /* Con un desistimiento pedido no se paga ni se firma nada más. */
  if (desiste)
    return (
      <>
        <PageHead
          title="Tu compra está en pausa"
          subtitle={`${c.item.name} · ${c.item.city}`}
          actions={
            <BackLink href="/plataforma/mis-ofertas">Mis ofertas</BackLink>
          }
        />
        <AvisoDesistimiento
          estado={desiste}
          href={`/plataforma/desistir/${o.id}`}
        />
      </>
    )
  if (hecho[paso]) return children

  /* Lo que toca hacer ahora: el primer paso que falta. */
  const sigue = !o.apartadoPagado
    ? {
        titulo: "Primero aparta el inmueble",
        falta: "Falta el apartado (1 %)",
        texto: `La promesa de compra y el pago del 10 % se abren cuando pagues el apartado de ${formatCOP(c.apartado)}.`,
        ruta: "apartado",
        boton: "Apartar con el 1 %",
      }
    : firmada && !o.promesaPagada
      ? {
          titulo: "Primero paga el 10 %",
          falta: "Falta el pago de la promesa (10 %)",
          texto: `Ya firmaste la promesa. El siguiente paso se abre cuando pagues ${formatCOP(c.primerPago)}.`,
          ruta: "pago",
          boton: "Pagar el 10 %",
        }
      : !o.promesaPagada
        ? {
            titulo: "Primero firma la promesa",
            falta: "Falta la promesa de compra (10 %)",
            texto: `El pago de ${formatCOP(c.primerPago)} y los pasos que siguen se abren cuando firmes.`,
            ruta: "promesa",
            boton: "Firmar la promesa y pagar el 10 %",
          }
        : !costos
          ? {
              titulo: "Primero acepta los costos",
              falta: "Falta la liquidación de costos",
              texto:
                "El saldo se paga cuando el asesor valida los costos y los aceptan comprador y vendedor.",
              ruta: "liquidacion",
              boton: "Ver la liquidación de costos",
            }
          : !o.saldoPagado
            ? {
                titulo: "Primero paga el saldo",
                falta: "Falta tu saldo",
                texto: `La cita en la notaría se abre cuando pagues ${formatCOP(liquidacion(c).aPagar)}: tu saldo y tus gastos.`,
                ruta: "saldo",
                boton: "Pagar el saldo",
              }
            : {
                titulo: "Aún no se firman las escrituras",
                falta: "Falta la firma en la notaría",
                texto:
                  "Verás las escrituras firmadas después de la cita en la notaría.",
                ruta: "escrituras",
                boton: "Ver la cita en la notaría",
              }

  return (
    <>
      <PageHead
        title={sigue.titulo}
        subtitle={`${c.item.name} · ${c.item.city}`}
        actions={
          <BackLink href="/plataforma/mis-ofertas">Mis ofertas</BackLink>
        }
      />
      <Banner tone="info" title={sigue.falta}>
        {sigue.texto}
      </Banner>
      <div className="flex flex-wrap gap-3 max-sm:w-full max-sm:flex-col">
        <Link
          href={`/plataforma/cierre/${c.oferta.id}/${sigue.ruta}`}
          className={buttonVariants()}
        >
          {sigue.boton}
        </Link>
      </div>
      <Card>
        <h3 className="text-2xl">Etapas de tu compra</h3>
        <FlujoOferta actual={etapaComprador(o)} rol="comprador" />
      </Card>
    </>
  )
}
