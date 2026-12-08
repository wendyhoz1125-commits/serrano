"use client"

import Link from "@/components/site/link"

import { FlujoOferta } from "@/components/platform/flujo-oferta"
import { BackLink, Banner, PageHead } from "@/components/platform/parts"
import { buttonVariants } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { useOfertaConAvance, type Paso } from "@/lib/avance"
import type { Cierre } from "@/lib/cierre"
import { etapaComprador } from "@/lib/etapas"
import { formatCOP } from "@/lib/format"

/** Cada pantalla del cierre solo se abre cuando el paso anterior ya está hecho. */
export function ExigePaso({
  c,
  paso,
  children,
}: {
  c: Cierre
  /** El paso que debe estar hecho. */
  paso: Paso
  children: React.ReactNode
}) {
  const o = useOfertaConAvance(c.oferta)
  const hecho = {
    apartado: o.apartadoPagado,
    promesa: o.promesaPagada,
    saldo: o.saldoPagado,
    escrituras: o.escriturado,
  }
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
    : !o.promesaPagada
      ? {
          titulo: "Primero firma la promesa",
          falta: "Falta la promesa de compra (10 %)",
          texto: `El saldo y la cita en la notaría se abren cuando firmes la promesa y pagues ${formatCOP(c.primerPago)}.`,
          ruta: "promesa",
          boton: "Firmar la promesa y pagar el 10 %",
        }
      : !o.saldoPagado
        ? {
            titulo: "Primero paga el saldo",
            falta: "Falta el saldo (89 %)",
            texto: `La cita en la notaría se abre cuando pagues el saldo de ${formatCOP(c.saldo)}.`,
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
