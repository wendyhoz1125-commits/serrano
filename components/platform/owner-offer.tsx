"use client"

import { Check, Clock, Tag, X } from "lucide-react"
import { FlujoOferta } from "@/components/platform/flujo-oferta"
import { ContactAdvisorButton } from "@/components/platform/contact-advisor-button"
import { useState } from "react"

import {
  Avatar,
  BackLink,
  Banner,
  EstadoBadge,
  Field,
  MoneyInput,
  Note,
  PageHead,
  Rows,
} from "@/components/platform/parts"
import { RadioTiles } from "@/components/platform/parts"
import { Photo } from "@/components/photo"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Select } from "@/components/ui/input"
import { NOMBRES_ETAPAS, etapaVendedor } from "@/lib/etapas"
import { formatCOP } from "@/lib/format"
import {
  diferenciaPct,
  formaPagoLabel,
  type Oferta,
  type Publicacion,
} from "@/lib/ofertas"

type Respuesta = "aceptar" | "contraofertar" | "rechazar"
type Hecho = null | "aceptada" | "contraoferta" | "rechazada"

/** Oferta recibida (lado del dueño): aceptar, contraofertar o rechazar. */
export function OwnerOffer({ p, o }: { p: Publicacion; o: Oferta }) {
  const [resp, setResp] = useState<Respuesta>("contraofertar")
  const [contra, setContra] = useState(
    Math.round((o.monto + o.precioRef) / 2 / 5_000_000) * 5_000_000
  )
  const [plazo, setPlazo] = useState("En 45 días")
  const [hecho, setHecho] = useState<Hecho>(
    o.estado === "nueva" ? null : o.estado === "aceptada" ? "aceptada" : null
  )
  const proyecto = p.tipo === "proyecto"
  const volver = `/plataforma/vender/ofertas/${p.id}`
  const etapa = hecho === "aceptada" && o.estado !== "aceptada" ? 2 : etapaVendedor(o)
  const abierta = o.estado === "nueva" || o.estado === "contraoferta"

  return (
    <>
      <PageHead
        title="Oferta recibida"
        subtitle={`${p.nombre} · de ${o.comprador}`}
        actions={
          <>
            <EstadoBadge estado={o.estado} />
            <BackLink href={volver}>
              {proyecto ? "Ofertas del proyecto" : "Ofertas del inmueble"}
            </BackLink>
          </>
        }
      />

      {hecho && (
        <Banner
          tone={hecho === "rechazada" ? "info" : "ok"}
          title={
            hecho === "aceptada"
              ? "Aceptaste la oferta"
              : hecho === "contraoferta"
                ? "Enviaste tu contraoferta"
                : "Rechazaste la oferta"
          }
        >
          {hecho === "aceptada"
            ? `${o.comprador} ya recibió la confirmación. Sigue el apartado (1 %), la promesa de compra (10 %) y la entrega de escrituras.`
            : hecho === "contraoferta"
              ? `${o.comprador} tiene 3 días para responder. Te avisamos cuando lo haga.`
              : `${o.comprador} ya fue avisado. Las demás ofertas siguen abiertas.`}
        </Banner>
      )}

      <div className="grid items-start gap-7 lg:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)]">
        <div className="flex flex-col gap-5">
          <Card className="gap-4">
            <div className="flex items-center gap-4">
              <Avatar initials={o.iniciales} size={52} />
              <div className="flex flex-col">
                <b className="text-xl">{o.comprador}</b>
                <span className="text-muted-foreground">
                  Cuenta verificada · visitó el inmueble el 10 de nov.
                </span>
              </div>
            </div>
            <Rows
              items={[
                ["Oferta", <b key="a">{formatCOP(o.monto)}</b>],
                [
                  "Precio de referencia",
                  `${formatCOP(o.precioRef)} · ${diferenciaPct(o.monto, o.precioRef).replace(" que el precio", "")}`,
                ],
                ...(o.unidad
                  ? ([["Unidad", o.unidad]] as [string, string][])
                  : []),
                ["Forma de pago", formaPagoLabel[o.pago]],
                ...(o.financia
                  ? ([["Financia", formatCOP(o.financia)]] as [
                      string,
                      string,
                    ][])
                  : []),
                ["Escrituras", o.escrituras],
              ]}
            />
            {o.mensaje && (
              <div className="flex flex-col gap-1.5 rounded-lg border border-border bg-muted px-4 py-3.5">
                <b>Su mensaje</b>
                <p className="text-[14px]">“{o.mensaje}”</p>
              </div>
            )}
          </Card>

          {etapa !== null && (
            <Card className="gap-4">
              <div>
                <h2 className="text-2xl">
                  Etapa {etapa + 1} de 5 · {NOMBRES_ETAPAS[etapa]}
                </h2>
                <p className="text-[14px]">
                  Qué hace cada parte en cada etapa de la oferta.
                </p>
              </div>
              <FlujoOferta actual={etapa} rol="vendedor" />
            </Card>
          )}

          {abierta && !hecho && (
            <Card className="gap-5">
              <div>
                <h2 className="text-2xl">¿Qué quieres hacer?</h2>
                <p className="text-[14px]">
                  El asesor de Serrano te acompaña en la negociación.
                </p>
              </div>
              <RadioTiles<Respuesta>
                label="Respuesta"
                value={resp}
                onChange={setResp}
                options={[
                  {
                    value: "aceptar",
                    title: "Aceptar",
                    text: "Cierras el trato.",
                    icon: <Check aria-hidden />,
                  },
                  {
                    value: "contraofertar",
                    title: "Contraofertar",
                    text: "Propones otro precio.",
                    icon: <Tag aria-hidden />,
                  },
                  {
                    value: "rechazar",
                    title: "Rechazar",
                    text: "No te interesa.",
                    icon: <X aria-hidden />,
                  },
                ]}
              />
              {resp === "contraofertar" && (
                <div className="grid gap-5 md:grid-cols-2">
                  <Field label="Tu contraoferta">
                    {(id) => (
                      <MoneyInput id={id} value={contra} onChange={setContra} />
                    )}
                  </Field>
                  <Field label="Escrituras">
                    {(id) => (
                      <Select
                        id={id}
                        value={plazo}
                        onChange={(e) => setPlazo(e.target.value)}
                      >
                        <option>En 30 días</option>
                        <option>En 45 días</option>
                        <option>En 60 días</option>
                        <option>En 90 días</option>
                      </Select>
                    )}
                  </Field>
                </div>
              )}
              <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border pt-5">
                <ContactAdvisorButton />
                <Button
                  disabled={resp === "contraofertar" && contra <= 0}
                  onClick={() =>
                    setHecho(
                      resp === "aceptar"
                        ? "aceptada"
                        : resp === "rechazar"
                          ? "rechazada"
                          : "contraoferta"
                    )
                  }
                >
                  {resp === "aceptar"
                    ? "Aceptar oferta"
                    : resp === "rechazar"
                      ? "Rechazar oferta"
                      : "Enviar contraoferta"}
                </Button>
              </div>
            </Card>
          )}
        </div>

        <aside className="flex flex-col gap-5">
          <Card className="gap-3 p-5">
            <div className="flex items-center gap-4">
              <div className="relative size-[72px] shrink-0 overflow-hidden rounded-xl">
                <Photo tone={p.tone} label={p.nombre} />
              </div>
              <div className="min-w-0">
                <h3 className="font-heading text-xl leading-tight font-semibold">
                  {p.nombre}
                </h3>
                <span className="text-muted-foreground">{p.ciudad}</span>
              </div>
            </div>
            <Rows
              items={[
                [proyecto ? "Precio desde" : "Tu precio", formatCOP(p.precio)],
                ["Otras ofertas", `${p.ofertas.length - 1}`],
              ]}
            />
          </Card>
          {abierta && !hecho && (
            <Note title="Se vence sola">
              Si no respondes antes de que termine el plazo (
              {o.plazo.toLowerCase()}), la oferta se cierra y{" "}
              {o.comprador.split(" ")[0]} puede hacer otra.
            </Note>
          )}
          <div className="flex items-center gap-2 text-[14px] text-muted-foreground">
            <Clock aria-hidden className="size-4" />
            <Badge variant="secondary">{o.plazo}</Badge>
          </div>
        </aside>
      </div>
    </>
  )
}
