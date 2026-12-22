import { ContactAdvisorButton } from "@/components/platform/contact-advisor-button"
import {
  BackLink,
  Banner,
  Note,
  OfertableCard,
  PageHead,
  Rows,
} from "@/components/platform/parts"
import Link from "@/components/site/link"
import { Badge } from "@/components/ui/badge"
import { buttonVariants } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { getProperty } from "@/lib/data"
import { formatCOP } from "@/lib/format"
import { PLAZOS } from "@/lib/plazos"
import { formaPagoLabel, getOfertable, type OfertaCerrada } from "@/lib/ofertas"

/** Oferta del comprador que se cerró sin acuerdo: rechazada o vencida, con su motivo. */
export function ClosedOffer({ o }: { o: OfertaCerrada }) {
  const item = getOfertable(o.ofertableId)!
  const inmueble = getProperty(o.ofertableId)
  const vencida = o.estado === "vencida"

  return (
    <>
      <PageHead
        title={vencida ? "Oferta vencida" : "Oferta no aceptada"}
        subtitle={`${item.name} · ${item.city}`}
        actions={
          <>
            <Badge variant="secondary">
              {vencida ? "Vencida" : "Rechazada"}
            </Badge>
            <BackLink href="/plataforma/mis-ofertas">Mis ofertas</BackLink>
          </>
        }
      />
      <Banner
        tone="warn"
        title={vencida ? "Tu oferta venció" : "El vendedor no aceptó tu oferta"}
      >
        {vencida
          ? `Motivo: ${o.motivo}. No se cobró nada.`
          : `Motivo: ${o.motivo}. La oferta quedó cerrada y no se cobró nada.`}
      </Banner>
      <div className="grid items-start gap-7 lg:grid-cols-[minmax(0,1fr)_340px]">
        <Card>
          <h3 className="text-2xl">Tu oferta</h3>
          <Rows
            items={[
              ["Oferta", formatCOP(o.monto)],
              ["Forma de pago", formaPagoLabel[o.pago]],
              ["Escrituras", o.escrituras],
              ["Enviada", o.enviada],
              [vencida ? "Venció" : "Respuesta", o.cerrada],
            ]}
          />
          {o.mensaje && (
            <div className="flex flex-col gap-1.5 rounded-lg border border-border bg-muted px-4 py-3.5">
              <b>Mensaje del vendedor</b>
              <p className="text-[14px]">“{o.mensaje}”</p>
            </div>
          )}
          {vencida && (
            <Note title="Cuándo vence una oferta">
              Si el vendedor no responde en el plazo que elegiste
              {o.vigencia ? ` (${o.vigencia})` : ""}, o si no respondes una
              contraoferta en {PLAZOS.contraoferta}.
            </Note>
          )}
          <div className="flex flex-wrap gap-3 pt-2 max-sm:w-full max-sm:flex-col">
            <Link
              href={`/plataforma/oferta/${item.id}`}
              className={buttonVariants()}
            >
              Hacer otra oferta
            </Link>
            {!vencida && (
              <Link
                href="/plataforma/ventas"
                className={buttonVariants({ variant: "outline" })}
              >
                Ver inmuebles parecidos
              </Link>
            )}
            <ContactAdvisorButton />
          </div>
        </Card>
        <aside className="flex flex-col gap-5">
          <OfertableCard
            o={item}
            extra={
              inmueble
                ? [
                    ["Área", `${inmueble.area} m²`],
                    ["Habitaciones", `${inmueble.beds}`],
                  ]
                : undefined
            }
          />
        </aside>
      </div>
    </>
  )
}
