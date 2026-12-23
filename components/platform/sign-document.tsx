"use client"

import { BotonFirma } from "@/components/platform/boton-firma"
import { ContactAdvisorButton } from "@/components/platform/contact-advisor-button"
import { ShieldCheck } from "lucide-react"

import {
  EstadoBadge,
  BackLink,
  Banner,
  DocRow,
  Firmante,
  Note,
  OfertableCard,
  PageHead,
  Timeline,
} from "@/components/platform/parts"
import { Card } from "@/components/ui/card"
import { useCierre } from "@/lib/avance"
import type { Cierre } from "@/lib/cierre"
import { formatCOP } from "@/lib/format"

/** Firma digital de la promesa con un proveedor de firma electrónica. */
export function SignDocument({ c: inicial }: { c: Cierre }) {
  const c = useCierre(inicial)
  const base = `/plataforma/cierre/${c.oferta.id}`

  return (
    <>
      <PageHead
        title="Firmar la promesa y pagar el 10 %"
        subtitle={`Promesa de compraventa · ${c.item.name}`}
        actions={
          <>
            <EstadoBadge estado="aceptada" />
            <BackLink href="/plataforma/mis-ofertas">Mis ofertas</BackLink>
          </>
        }
      />

      <Banner tone="info" title="Firmas y pagas en el mismo proceso">
        {`Ya apartaste el inmueble con el 1 % (${formatCOP(c.apartado)}). Firmas la promesa y de una vez pagas el 10 % (${formatCOP(c.primerPago)}).`}
      </Banner>

      <div className="grid items-start gap-7 lg:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]">
        <Card className="gap-5">
          <div>
            <h2 className="text-2xl">Promesa de compraventa</h2>
            <p className="text-[14px]">
              Es el documento donde comprador y vendedor se comprometen a firmar
              las escrituras. Se firma de forma digital y, en el mismo proceso,
              pagas el 10 %.
            </p>
          </div>

          <DocRow
            archivo="Promesa de compraventa.pdf"
            detalle="12 páginas · preparado por el asesor de Serrano"
          />

          <Note title="Después de firmar, pagas el 10 %">
            Al terminar la firma te llevamos a pagar el 10 % (
            {formatCOP(c.primerPago)}) con PSE o tarjeta.
          </Note>

          <div className="flex flex-col gap-2.5">
            <b>Quiénes firman</b>
            <Firmante
              ini="CR"
              nombre="Camila Rodríguez"
              rol="Compradora · tú"
              estado="pendiente"
              cuando="Falta tu firma"
            />
            <Firmante
              ini="ET"
              nombre="Edgar Torres"
              rol="Vendedor"
              estado="firmo"
              cuando="Hoy, 10:05 a. m."
            />
          </div>

          <div
            role="note"
            className="flex gap-3 rounded-lg border-l-4 border-primary bg-accent px-4 py-3.5"
          >
            <ShieldCheck aria-hidden className="mt-0.5 size-5 shrink-0" />
            <div className="flex flex-col gap-0.5">
              <b>Firmas en un sitio seguro</b>
              <span className="text-[14px]">
                Te llevamos a la página del proveedor de firma electrónica. Al
                terminar, vuelves aquí y el documento queda guardado en tu
                cuenta.
              </span>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border pt-5">
            <ContactAdvisorButton />
            <BotonFirma
              href={`${base}/pago`}
              marca={`${c.oferta.id}:promesa-firmada`}
            >
              Firmar y continuar al pago
            </BotonFirma>
          </div>
        </Card>

        <aside className="flex flex-col gap-5">
          <OfertableCard
            o={c.item}
            extra={[
              ["Precio acordado", formatCOP(c.acordado)],
              ["Apartado (1 %)", `${formatCOP(c.apartado)} ✓`],
              ["Pago del 10 %", `${formatCOP(c.primerPago)} · por pagar`],
            ]}
          />
          <Card className="gap-3 p-5">
            <h3 className="text-xl">Cómo se firma</h3>
            <Timeline
              items={[
                {
                  state: "now",
                  title: "Revisa el documento",
                  text: "Léelo completo antes de firmar",
                },
                {
                  state: "todo",
                  title: "Firma",
                  text: "Verificas tu identidad y firmas con un código al celular",
                },
                {
                  state: "todo",
                  title: "Paga el 10 %",
                  text: "Con PSE o tarjeta, en la pasarela de pagos",
                },
              ]}
            />
          </Card>
        </aside>
      </div>
    </>
  )
}
