"use client"

import Link from "@/components/site/link"
import { FlujoOferta } from "@/components/platform/flujo-oferta"
import { ContactAdvisorButton } from "@/components/platform/contact-advisor-button"
import { useState } from "react"

import {
  BackLink,
  Banner,
  OfertableCard,
  PageHead,
  ResultCard,
  Rows,
  Timeline,
} from "@/components/platform/parts"
import { Badge } from "@/components/ui/badge"
import { Button, buttonVariants } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { formatCOP } from "@/lib/format"
import {
  diferenciaPct,
  formaPagoLabel,
  getOfertable,
  type EstadoMiOferta,
  type MiOferta,
} from "@/lib/ofertas"
import { etapaComprador } from "@/lib/etapas"
import { cn } from "@/lib/utils"

/** Cuadro que compara tu oferta con la contraoferta: lo que cambió va resaltado. */
function Comparar({ o }: { o: MiOferta }) {
  const c = o.contra!
  const filas: [string, string, string][] = [
    ["Precio", formatCOP(o.monto), formatCOP(c.monto)],
    ["Forma de pago", formaPagoLabel[o.pago], formaPagoLabel[o.pago]],
    [
      "Financias",
      o.financia ? formatCOP(o.financia) : "—",
      o.financia ? formatCOP(o.financia) : "—",
    ],
    ["Escrituras", o.escrituras, c.escrituras],
  ]
  return (
    <div
      role="table"
      aria-label="Tu oferta y la contraoferta"
      className="overflow-hidden rounded-xl border border-border"
    >
      <div
        role="row"
        className="grid grid-cols-[1.1fr_1fr_1fr] gap-3 bg-muted px-4 py-3 font-bold"
      >
        <span role="columnheader" />
        <span role="columnheader">Tu oferta</span>
        <span role="columnheader">Contraoferta</span>
      </div>
      {filas.map(([k, a, b]) => (
        <div
          key={k}
          role="row"
          className="grid grid-cols-[1.1fr_1fr_1fr] items-center gap-3 border-t border-border px-4 py-3"
        >
          <span role="cell" className="text-muted-foreground">
            {k}
          </span>
          <span role="cell">{a}</span>
          <span
            role="cell"
            className={cn(
              a !== b && "w-fit rounded-md bg-accent px-2 py-1 font-bold"
            )}
          >
            {b}
          </span>
        </div>
      ))}
    </div>
  )
}


/** Estado de una oferta del comprador: enviada, contraoferta o aceptada. */
export function BuyerOffer({ o }: { o: MiOferta }) {
  const item = getOfertable(o.ofertableId)!
  const [estado, setEstado] = useState<EstadoMiOferta | "retirada">(o.estado)
  const monto = estado === "aceptada" && o.contra ? o.contra.monto : o.monto

  const ficha =
    item.kind === "proyecto" ? `/proyectos/${item.id}` : `/ventas/${item.id}`

  if (estado === "retirada") {
    return (
      <>
        <PageHead
          title="Oferta retirada"
          subtitle={item.name}
          actions={
            <BackLink href="/plataforma/mis-ofertas">Mis ofertas</BackLink>
          }
        />
        <Banner tone="info" title="Retiraste tu oferta">
          El dueño ya fue avisado. Puedes hacer una oferta nueva cuando quieras.
        </Banner>
        <div className="flex flex-wrap gap-3 max-sm:w-full max-sm:flex-col">
          <Link
            href={`/plataforma/oferta/${item.id}`}
            className={buttonVariants()}
          >
            Hacer otra oferta
          </Link>
          <Link href={ficha} className={buttonVariants({ variant: "outline" })}>
            Volver a la ficha
          </Link>
        </div>
      </>
    )
  }

  if (estado === "aceptada" && o.promesaPagada) {
    const base = `/plataforma/cierre/${o.id}`
    const dias = (o.contra?.escrituras ?? o.escrituras).replace("En ", "")
    return (
      <>
        <PageHead
          title="Compra en curso"
          subtitle={`${item.name} · ${item.city}`}
          actions={
            <>
              <Badge variant="success">Promesa firmada</Badge>
              <BackLink href="/plataforma/mis-ofertas">Mis ofertas</BackLink>
            </>
          }
        />
        <ResultCard
          title="Firmaste la promesa y pagaste el 10 %"
          chip="Pago de la promesa del 12 de noviembre"
          actions={
            <>
              <Link href="/financiacion" className={buttonVariants()}>
                Continuar con mi crédito
              </Link>
              <Link
                href={`${base}/escrituras`}
                className={buttonVariants({ variant: "outline" })}
              >
                Firmar escrituras y pagar el saldo
              </Link>
            </>
          }
        >
          {formatCOP(monto)} con escrituras en {dias}.{" "}
          <b>El inmueble ya está apartado a tu nombre.</b> Ahora falta tu
          crédito, el seguro y las escrituras.
        </ResultCard>
        <div className="grid gap-5 md:grid-cols-2">
          <Card>
            <h3 className="text-2xl">Lo que sigue</h3>
            <FlujoOferta actual={etapaComprador(o)} rol="comprador" />
          </Card>
          <Card>
            <h3 className="text-2xl">Haz ahora</h3>
            <ul className="flex flex-col gap-2.5">
              {[
                "Completar la solicitud de crédito",
                "Cotizar el seguro del inmueble",
                "Firmar las escrituras y pagar el saldo",
              ].map((t) => (
                <li
                  key={t}
                  className="border-t border-border pt-2.5 first:border-t-0 first:pt-0"
                >
                  {t}
                </li>
              ))}
            </ul>
          </Card>
        </div>
      </>
    )
  }

  if (estado === "aceptada") {
    return (
      <>
        <PageHead
          title="Oferta aceptada"
          subtitle={`${item.name} · ${item.city}`}
          actions={
            <>
              <Badge variant="success">Acuerdo</Badge>
              <BackLink href="/plataforma/mis-ofertas">Mis ofertas</BackLink>
            </>
          }
        />
        <ResultCard
          title="Llegaron a un acuerdo"
          chip="Acuerdo del 9 de noviembre"
          actions={
            <>
              <Link
                href={`/plataforma/cierre/${o.id}/${o.apartadoPagado ? "promesa" : "apartado"}`}
                className={buttonVariants()}
              >
                {o.apartadoPagado
                  ? "Firmar y pagar el 10 %"
                  : "Apartar con el 1 %"}
              </Link>
              <ContactAdvisorButton />
            </>
          }
        >
          {formatCOP(monto)} con escrituras en{" "}
          {(o.contra?.escrituras ?? o.escrituras).replace("En ", "")}.{" "}
          {o.apartadoPagado ? (
            <>
              <b>Ya apartaste el inmueble con el 1 %.</b> Falta firmar la
              promesa: la firmas y pagas el 10 % en el mismo proceso.
            </>
          ) : (
            <>
              <b>Primero apartas el inmueble con el 1 %.</b> Después firmas la
              promesa y pagas el 10 %.
            </>
          )}
        </ResultCard>
        <div className="grid gap-5 md:grid-cols-2">
          <Card>
            <h3 className="text-2xl">Lo que sigue</h3>
            <FlujoOferta actual={etapaComprador(o)} rol="comprador" />
          </Card>
          <Card>
            <h3 className="text-2xl">Haz ahora</h3>
            <ul className="flex flex-col gap-2.5">
              {[
                ...(o.apartadoPagado ? [] : ["Apartar el inmueble con el 1 %"]),
                "Firmar la promesa y pagar el 10 % en el mismo proceso",
                "Completar la solicitud de crédito",
                "Cotizar el seguro del inmueble",
              ].map((t) => (
                <li
                  key={t}
                  className="border-t border-border pt-2.5 first:border-t-0 first:pt-0"
                >
                  {t}
                </li>
              ))}
            </ul>
          </Card>
        </div>
      </>
    )
  }

  if (estado === "contraoferta" && o.contra) {
    return (
      <>
        <PageHead
          title={`Visita · ${item.name}`}
          subtitle="El dueño respondió tu oferta."
          actions={
            <>
              <Badge>Responde en 3 días</Badge>
              <BackLink href="/plataforma/mis-ofertas">Mis ofertas</BackLink>
            </>
          }
        />
        <Banner tone="info" title="El dueño te hizo una contraoferta">
          Cambió el precio y el plazo de las escrituras. Puedes aceptarla, hacer
          otra oferta o retirarte.
        </Banner>
        <div className="grid items-start gap-7 lg:grid-cols-[minmax(0,1fr)_340px]">
          <Card className="gap-5">
            <h2 className="text-2xl">Compara</h2>
            <Comparar o={o} />
            <div className="flex flex-col gap-1.5 rounded-lg border border-border bg-muted px-4 py-3.5">
              <b>Mensaje del dueño</b>
              <p className="text-[14px]">“{o.contra.mensaje}”</p>
            </div>
            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border pt-5">
              <Button variant="ghost" onClick={() => setEstado("retirada")}>
                Retirar mi oferta
              </Button>
              <div className="flex flex-wrap gap-3 max-sm:w-full max-sm:flex-col">
                <Link
                  href={`/plataforma/oferta/${item.id}`}
                  className={buttonVariants({ variant: "outline" })}
                >
                  Hacer otra oferta
                </Link>
                <Button onClick={() => setEstado("aceptada")}>
                  Aceptar contraoferta
                </Button>
              </div>
            </div>
          </Card>
          <aside className="flex flex-col gap-5">
            <OfertableCard o={item} />
            <Card className="gap-3 p-5">
              <h3 className="text-xl">Historial</h3>
              <Timeline
                items={[
                  {
                    state: "done",
                    title: "Tu oferta",
                    text: `${formatCOP(o.monto)} · ${o.enviada.replace(" de noviembre", " nov.")}`,
                  },
                  {
                    state: "now",
                    title: "Contraoferta",
                    text: `${formatCOP(o.contra.monto)} · hoy`,
                  },
                ]}
              />
            </Card>
          </aside>
        </div>
      </>
    )
  }

  /* Enviada: esperando respuesta */
  return (
    <>
      <PageHead
        title="Tu oferta"
        subtitle={`${item.name} · ${item.city}`}
        actions={
          <>
            <Badge>Esperando respuesta</Badge>
            <BackLink href="/plataforma/mis-ofertas">Mis ofertas</BackLink>
          </>
        }
      />
      <Banner tone="info" title="Enviaste tu oferta">
        Pasa a revisión y vale hasta el {o.vigencia}. Te avisamos por correo y WhatsApp cuando
        responda.
      </Banner>
      <div className="grid items-start gap-7 lg:grid-cols-[minmax(0,1fr)_340px]">
        <div className="flex flex-col gap-5">
          <Card>
            <h3 className="text-2xl">Tu oferta</h3>
            <Rows
              items={[
                ["Oferta", formatCOP(o.monto)],
                ["Frente al precio", diferenciaPct(o.monto, item.price)],
                ["Forma de pago", formaPagoLabel[o.pago]],
                ["Escrituras", o.escrituras],
                ["Enviada", o.enviada],
              ]}
            />
            <div className="flex flex-wrap gap-3 pt-2 max-sm:w-full max-sm:flex-col">
              <Button variant="outline" onClick={() => setEstado("retirada")}>
                Retirar mi oferta
              </Button>
              <ContactAdvisorButton />
            </div>
          </Card>
        </div>
        <aside className="flex flex-col gap-5">
          <OfertableCard o={item} />
          <Card className="gap-3 p-5">
            <h3 className="text-xl">Qué sigue</h3>
            <FlujoOferta actual={etapaComprador(o)} rol="comprador" />
          </Card>
        </aside>
      </div>
    </>
  )
}
