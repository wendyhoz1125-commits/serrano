"use client"

import { Check, Tag, X } from "lucide-react"
import {
  AvisoDesistimiento,
  EnlaceDesistir,
} from "@/components/platform/desistimiento"
import { ConfirmDialog } from "@/components/platform/confirm-dialog"
import {
  FirmaVendedor,
  marcaFirmaVendedor,
  marcaUnidadEntregada,
} from "@/components/platform/firma-vendedor"
import { FlujoOferta } from "@/components/platform/flujo-oferta"
import { NotariaVendedor } from "@/components/platform/notaria"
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
import { conIdentidad } from "@/components/site/access-modal"
import { MAX_CONTRAOFERTAS } from "@/lib/negociacion"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Select } from "@/components/ui/input"
import {
  avanceCierre,
  borrarMarcas,
  claveVenta,
  conRespuestas,
  estadoDesistimiento,
  guardarMarca,
  responderOferta,
  useMarcas,
} from "@/lib/avance"
import { etapaVendedor, textoEtapa } from "@/lib/etapas"
import { getProject } from "@/lib/data"
import { formatCOP } from "@/lib/format"
import { montos } from "@/lib/proyecto-compra"
import { diferenciaPct, formaPagoLabel, type Publicacion } from "@/lib/ofertas"

type Respuesta = "aceptar" | "contraofertar" | "rechazar"
type Hecho = null | "aceptada" | "contraoferta" | "rechazada"

/** Oferta recibida (lado del vendedor): aceptar, contraofertar o rechazar. */
export function OwnerOffer({
  p: base,
  ofertaId,
}: {
  p: Publicacion
  ofertaId: string
}) {
  const marcas = useMarcas()
  /* La respuesta queda guardada: la lista, el inicio y esta pantalla dicen lo mismo. */
  const p = conRespuestas(base, marcas)
  const o = p.ofertas.find((x) => x.id === ofertaId)!
  const clave = claveVenta(p.id, o.id)
  const gastadas = o.contras?.vendedor ?? 0
  const sinContras = gastadas >= MAX_CONTRAOFERTAS
  const [resp, setResp] = useState<Respuesta>(
    sinContras ? "aceptar" : "contraofertar"
  )
  const [contra, setContra] = useState(
    Math.round((o.monto + o.precioRef) / 2 / 5_000_000) * 5_000_000
  )
  const [plazo, setPlazo] = useState("En 45 días")
  const [confirma, setConfirma] = useState(false)
  const hecho: Hecho =
    o.respuesta ?? (o.estado === "aceptada" ? "aceptada" : null)
  const proyecto = p.tipo === "proyecto"
  const volver = `/plataforma/vender/ofertas/${p.id}`
  const etapa = etapaVendedor(o)
  const abierta = o.estado === "nueva" || o.estado === "contraoferta"

  /* En proyectos solo se firma el contrato de la unidad: no hay promesa ni notaría por aquí. */
  const etapaFirma = etapa === 3 || (etapa === 4 && !proyecto) ? etapa : null
  const firmado =
    etapaFirma !== null && marcas.includes(marcaFirmaVendedor(o.id, etapaFirma))
  const firmoEscrituras = etapa === 4 && firmado
  const marcaEntrega = marcaUnidadEntregada(o.id)
  const vendida = proyecto
    ? etapa === 4 && marcas.includes(marcaEntrega)
    : firmoEscrituras &&
      !avanceCierre(o.id, !!o.financia && o.pago !== "contado", marcas).actual
  const hrefDesistir = `/plataforma/desistir/vendedor/${p.id}/${o.id}`
  const desiste =
    o.estado === "aceptada" && !proyecto && !firmoEscrituras
      ? estadoDesistimiento(clave, marcas, (o.etapa ?? 2) >= 3)
      : null
  const firma = desiste ? null : etapaFirma === 3 ? (
    <FirmaVendedor ofertaId={o.id} proyecto={proyecto} />
  ) : etapaFirma === 4 ? (
    <NotariaVendedor p={p} o={o} />
  ) : null

  const plan = proyecto ? getProject(p.id)?.plan : undefined
  const cobros = plan ? montos(o.monto, plan) : null

  /* Las otras ofertas que siguen vivas; al aceptar se cierran las del mismo inmueble o unidad. */
  const activas = p.ofertas.filter(
    (x) => x.id !== o.id && ["nueva", "contraoferta"].includes(x.estado)
  )
  const seCierran = activas.filter((x) => !proyecto || x.unidad === o.unidad)
  const nombre = o.comprador.split(" ")[0]

  /* El aviso cuenta en qué va la oferta; si ya firmaste, lo reemplaza el de la firma. */
  const aviso: {
    tone: "ok" | "info"
    title: string
    text: string
  } | null =
    hecho === "contraoferta"
      ? {
          tone: "ok",
          title: "Enviaste tu contraoferta",
          text: `Le propusiste ${formatCOP(o.contraMonto ?? contra)}. ${o.comprador} tiene 3 días para responder; te avisamos cuando lo haga.`,
        }
      : hecho === "rechazada"
        ? {
            tone: "info",
            title: "Rechazaste la oferta",
            text: `${o.comprador} ya fue avisado.${activas.length ? " Las demás ofertas siguen abiertas." : ""}`,
          }
        : o.estado === "cerrada"
          ? {
              tone: "info",
              title: "Esta oferta se cerró",
              text: `Sacaste la publicación de la web. Ya le avisamos a ${o.comprador} y no se cobró nada.`,
            }
          : o.estado === "espera"
            ? {
                tone: "info",
                title: "Esta oferta está en espera",
                text: `Aceptaste la de ${o.esperaA}. Si no paga ${proyecto ? "la separación" : "el apartado"} en 3 días hábiles, esta se reactiva y puedes responderla.`,
              }
            : hecho !== "aceptada" || firmado
              ? null
              : etapa === 3
                ? {
                    tone: "ok",
                    title: proyecto ? "Separación pagada" : "Apartado recibido",
                    text: proyecto
                      ? `${o.comprador} pagó ${formatCOP(cobros!.separacion)} a la fiducia. La unidad quedó bloqueada; el proyecto sigue publicado.`
                      : `${o.comprador} pagó el 1 % (${formatCOP(Math.round(o.monto * 0.01))}). El inmueble ya no está en venta.`,
                  }
                : etapa === 4
                  ? {
                      tone: "ok",
                      title: proyecto
                        ? vendida
                          ? "Entregaste la unidad"
                          : "Contrato firmado"
                        : "Promesa firmada y 10 % pagado",
                      text: proyecto
                        ? vendida
                          ? "Quedó escriturada, registrada y con acta de entrega."
                          : `${o.comprador} paga la cuota inicial a la fiducia. Te avisamos si se atrasa.`
                        : `${o.comprador} pagó ${formatCOP(Math.round(o.monto * 0.1))}. Siguen los costos del cierre y la firma en la notaría.`,
                    }
                  : {
                      tone: "ok",
                      title: "Aceptaste la oferta",
                      text: `${o.comprador} ya recibió la confirmación. ${proyecto ? `Tiene 3 días hábiles para pagar la separación (${formatCOP(cobros!.separacion)}). Hasta entonces la unidad sigue disponible.` : "Falta que pague el apartado (1 %). Te avisamos cuando llegue."}`,
                    }

  return (
    <>
      <PageHead
        title="Oferta recibida"
        subtitle={`${p.nombre} · de ${o.comprador}${abierta && !hecho ? ` · ${o.plazo.toLowerCase()}` : ""}`}
        actions={
          <>
            <EstadoBadge
              estado={
                desiste
                  ? desiste === "desistida"
                    ? "desistida"
                    : "desistimiento"
                  : vendida
                    ? "vendida"
                    : o.estado
              }
            />
            {o.estado === "aceptada" &&
              !proyecto &&
              !firmoEscrituras &&
              !desiste && <EnlaceDesistir href={hrefDesistir} />}
            <BackLink href={volver}>
              {proyecto ? "Ofertas del proyecto" : "Ofertas del inmueble"}
            </BackLink>
          </>
        }
      />

      {desiste && <AvisoDesistimiento estado={desiste} href={hrefDesistir} />}

      {aviso && !desiste && (
        <Banner tone={aviso.tone} title={aviso.title}>
          {aviso.text}
        </Banner>
      )}

      {o.respuesta && !desiste && (
        <button
          type="button"
          onClick={() => borrarMarcas(`${clave}:`)}
          className="w-fit cursor-pointer text-left text-sm text-muted-foreground underline"
        >
          Demostración: dejar la oferta sin responder
        </button>
      )}

      {firmado && firma}

      <div className="grid items-start gap-7 lg:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)]">
        <div className="flex flex-col gap-5">
          {!firmado && firma}

          {proyecto && etapa === 4 && cobros && plan && (
            <Card className="gap-4">
              <h2 className="text-2xl">Pagos de la unidad</h2>
              <Rows
                items={[
                  ["Separación", `${formatCOP(cobros.separacion)} · pagada`],
                  [
                    `Cuotas de ${formatCOP(cobros.cuota)}`,
                    `${vendida ? plan.cuotas : (o.cuotasPagadas ?? 0)} de ${plan.cuotas} pagadas`,
                  ],
                  [
                    "Saldo al recibir",
                    `${formatCOP(cobros.entrega)}${vendida ? " · pagado" : ""}`,
                  ],
                ]}
              />
              {!vendida && (
                <button
                  type="button"
                  onClick={() => guardarMarca(marcaEntrega)}
                  className="w-fit cursor-pointer text-left text-sm text-muted-foreground underline"
                >
                  Demostración: simular que terminó la obra y se entregó
                </button>
              )}
            </Card>
          )}

          <Card className="gap-4">
            <div className="flex items-center gap-4">
              <Avatar initials={o.iniciales} size={52} />
              <div className="flex flex-col">
                <b className="text-xl">{o.comprador}</b>
                <span className="text-muted-foreground">
                  Cuenta verificada · visitó el inmueble el 4 de nov.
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
                [
                  proyecto ? "Saldo al recibir" : "Forma de pago",
                  formaPagoLabel[o.pago],
                ],
                ...(o.financia
                  ? ([["Financia", formatCOP(o.financia)]] as [
                      string,
                      string,
                    ][])
                  : []),
                ...(proyecto
                  ? []
                  : ([["Escrituras", o.escrituras]] as [string, string][])),
              ]}
            />
            {o.mensaje && (
              <div className="flex flex-col gap-1.5 rounded-lg border border-border bg-muted px-4 py-3.5">
                <b>Su mensaje</b>
                <p className="text-[14px]">“{o.mensaje}”</p>
              </div>
            )}
          </Card>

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
                  ...(sinContras
                    ? []
                    : [
                        {
                          value: "contraofertar" as const,
                          title: "Contraofertar",
                          text: `Contraoferta ${gastadas + 1} de ${MAX_CONTRAOFERTAS}.`,
                          icon: <Tag aria-hidden />,
                        },
                      ]),
                  {
                    value: "rechazar",
                    title: "Rechazar",
                    text: "No te interesa.",
                    icon: <X aria-hidden />,
                  },
                ]}
              />
              {sinContras && (
                <p role="note" className="text-[14px] text-muted-foreground">
                  Ya enviaste las {MAX_CONTRAOFERTAS} contraofertas: ahora solo
                  puedes aceptar o rechazar. Si no respondes, la oferta vence.
                </p>
              )}
              {resp === "contraofertar" && (
                <div className="grid gap-5 md:grid-cols-2">
                  <Field label="Tu contraoferta">
                    {(id) => (
                      <MoneyInput id={id} value={contra} onChange={setContra} />
                    )}
                  </Field>
                  {!proyecto && (
                    <Field
                      label="Escrituras"
                      hint={
                        o.financia
                          ? "Paga con crédito: necesita al menos 45 días para tramitarlo."
                          : undefined
                      }
                    >
                      {(id) => (
                        <Select
                          id={id}
                          value={plazo}
                          onChange={(e) => setPlazo(e.target.value)}
                        >
                          {!o.financia && <option>En 30 días</option>}
                          <option>En 45 días</option>
                          <option>En 60 días</option>
                          <option>En 90 días</option>
                        </Select>
                      )}
                    </Field>
                  )}
                </div>
              )}
              <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border pt-5">
                <ContactAdvisorButton />
                <Button
                  disabled={resp === "contraofertar" && contra <= 0}
                  onClick={() => {
                    if (resp === "rechazar") setConfirma(true)
                    else
                      conIdentidad(() =>
                        resp === "contraofertar"
                          ? responderOferta(clave, "contraoferta", contra)
                          : setConfirma(true)
                      )
                  }}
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

          {etapa !== null && !desiste && (
            <Card className="gap-4">
              <div>
                <h2 className="text-2xl">{textoEtapa(etapa, proyecto)}</h2>
                <p className="text-[14px]">
                  Abre una etapa para ver qué hace cada parte.
                </p>
              </div>
              <FlujoOferta
                actual={vendida ? 5 : etapa}
                rol="vendedor"
                proyecto={proyecto}
              />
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
                ["Otras ofertas activas", `${activas.length}`],
              ]}
            />
          </Card>
          {abierta && !hecho && (
            <Note title="Se vence sola">
              Si no respondes antes de que termine el plazo (
              {o.plazo.toLowerCase()}), la oferta se cierra y {nombre} puede
              hacer otra.
            </Note>
          )}
        </aside>
      </div>

      <ConfirmDialog
        open={confirma}
        onOpenChange={setConfirma}
        titulo={`¿${resp === "rechazar" ? "Rechazar" : "Aceptar"} la oferta de ${o.comprador}?`}
        texto={
          resp === "rechazar"
            ? `Le avisamos y esta oferta se cierra: no podrás volver a abrirla.${activas.length ? " Las demás ofertas siguen abiertas." : ""}`
            : `${
                seCierran.length === 0
                  ? ""
                  : seCierran.length === 1
                    ? `La otra oferta activa, de ${seCierran[0].comprador}, queda en espera: si ${nombre} paga ${proyecto ? "la separación" : "el apartado"} se rechaza sola. `
                    : `Las otras ${seCierran.length} ofertas activas quedan en espera: si ${nombre} paga ${proyecto ? "la separación" : "el apartado"} se rechazan solas. `
              }${proyecto ? `La unidad se bloquea cuando ${nombre} pague la separación (${formatCOP(cobros!.separacion)}); el resto del proyecto sigue en venta.` : `${nombre} debe pagar el apartado (1 %) para reservar el inmueble.`}`
        }
        filas={[
          ["Oferta", formatCOP(o.monto)],
          resp === "rechazar"
            ? [
                "Frente a tu precio",
                diferenciaPct(o.monto, o.precioRef).replace(
                  " que el precio",
                  ""
                ),
              ]
            : proyecto
              ? ["Unidad", o.unidad ?? ""]
              : ["Escrituras", o.escrituras],
        ]}
        cancelar="Seguir revisando"
        confirmar={resp === "rechazar" ? "Rechazar oferta" : "Aceptar oferta"}
        destructiva={resp === "rechazar"}
        onConfirm={() =>
          responderOferta(clave, resp === "rechazar" ? "rechazada" : "aceptada")
        }
      />
    </>
  )
}
