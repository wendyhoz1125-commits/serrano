"use client"

import { useSearchParams } from "next/navigation"
import { useState } from "react"

import { ComprasProyecto } from "@/components/platform/compras-proyecto"
import { ConfirmDialog } from "@/components/platform/confirm-dialog"
import { ContactAdvisorButton } from "@/components/platform/contact-advisor-button"
import { CreditoCompra } from "@/components/platform/credito-compra"
import { FlujoOferta } from "@/components/platform/flujo-oferta"
import {
  BackLink,
  Banner,
  EstadoBadge,
  Field,
  GastosAgregados,
  MoneyInput,
  Note,
  OfertableCard,
  PageHead,
  Rows,
} from "@/components/platform/parts"
import { conIdentidad } from "@/components/site/access-modal"
import Link from "@/components/site/link"
import { Button, buttonVariants } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { guardarMarca, useMarcas } from "@/lib/avance"
import { gastosAgregados } from "@/lib/cierre"
import { formatCOP } from "@/lib/format"
import {
  MAX_CONTRAOFERTAS,
  avisarSiSeLibera,
  quiereAvisoLibera,
} from "@/lib/negociacion"
import {
  diferenciaPct,
  formaPagoLabel,
  nombreUnidad,
  type Ofertable,
} from "@/lib/ofertas"
import {
  avanceCompra,
  claveUnidad,
  guardarCompra,
  idCompra,
  marcaCompra,
  montos,
  pct,
  useCompras,
  type Compra,
} from "@/lib/proyecto-compra"

function Demo({
  children,
  onClick,
}: {
  children: React.ReactNode
  onClick: () => void
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="w-fit cursor-pointer text-left text-sm text-muted-foreground underline"
    >
      Demostración: {children}
    </button>
  )
}

const volver = <BackLink href="/plataforma/mis-ofertas">Mis ofertas</BackLink>

/** Compra de una unidad de proyecto: oferta → separación → contrato → cuotas → entrega. */
export function CompraProyecto({ o }: { o: Ofertable }) {
  const unidad = useSearchParams().get("unidad")
  const mias = Object.values(useCompras()).filter((x) => x.proyecto === o.id)
  const c = unidad
    ? mias.find((x) => claveUnidad(x.unidad) === unidad)
    : mias.length === 1
      ? mias[0]
      : undefined
  if (!c)
    return (
      <>
        <PageHead
          title={mias.length ? "Tus compras" : "Tu compra"}
          subtitle={o.name}
          actions={volver}
        />
        {mias.length ? (
          <ComprasProyecto proyecto={o.id} />
        ) : (
          <Banner tone="info" title="Todavía no has elegido un apartamento">
            Elige el apartamento, sepáralo al precio publicado u ofrece otro.
          </Banner>
        )}
        <Link
          href={`/plataforma/oferta/${o.id}`}
          className={buttonVariants({ className: "w-fit max-sm:w-full" })}
        >
          {mias.length
            ? "Comprar otro apartamento"
            : "Comprar en este proyecto"}
        </Link>
      </>
    )
  return <Detalle key={idCompra(c)} o={o} c={c} />
}

function Detalle({ o, c }: { o: Ofertable; c: Compra }) {
  const plan = o.plan!
  const id = idCompra(c)
  const marcas = useMarcas()
  const a = avanceCompra(c, plan, marcas)
  const v = montos(c.monto, plan, c.cuotaInicial)
  const gastos = gastosAgregados(c.monto).comprador
  const marcar = (k: string) => guardarMarca(marcaCompra(id, k))
  const cambiar = (x: Partial<Compra>) => guardarCompra({ ...c, ...x })
  const unidad = nombreUnidad(c.unidad)

  const [retirar, setRetirar] = useState(false)
  const [respondiendo, setRespondiendo] = useState(false)
  const [nueva, setNueva] = useState(0)
  const [avisado, setAvisado] = useState(false)

  const elegirOtra = (
    <Link href={`/plataforma/oferta/${o.id}`} className={buttonVariants()}>
      Elegir otra unidad
    </Link>
  )

  if (a.cerrada) {
    const [titulo, texto] = a.ocupada
      ? [
          "Esta unidad ya está separada",
          "Otra persona pagó la separación antes. No se te cobró nada: puedes elegir otra unidad o pedir que te avisemos si se libera.",
        ]
      : a.separacionVencida
        ? [
            "La unidad volvió a estar disponible",
            "No pagaste la separación en 3 días hábiles. No se te cobró nada.",
          ]
        : a.contratoVencido
          ? [
              "Venció el plazo del contrato",
              `No firmaste en 5 días hábiles y la unidad se liberó. La separación de ${formatCOP(v.separacion)} se devuelve según el contrato del proyecto.`,
            ]
          : c.estado === "rechazada"
            ? [
                "La constructora no aceptó tu oferta",
                "La unidad sigue disponible: puedes ofrecer otro precio o separarla al precio publicado.",
              ]
            : c.estado === "vencida"
              ? [
                  "Tu oferta venció",
                  `La constructora no respondió en ${c.vigencia}. Puedes hacer otra.`,
                ]
              : [
                  "Retiraste tu oferta",
                  "La constructora ya fue avisada. Puedes volver cuando quieras.",
                ]
    return (
      <>
        <PageHead
          title={titulo}
          subtitle={`${o.name} · ${unidad}`}
          actions={
            <>
              <EstadoBadge estado={a.insignia} />
              {volver}
            </>
          }
        />
        <Banner tone="info" title={titulo}>
          {texto}
        </Banner>
        <div className="flex flex-wrap gap-3 max-sm:flex-col">
          {elegirOtra}
          {a.ocupada &&
            (avisado || quiereAvisoLibera(id) ? (
              <b role="status" className="self-center text-success">
                Listo: te avisamos si se libera.
              </b>
            ) : (
              <Button
                variant="outline"
                onClick={() => {
                  avisarSiSeLibera(id)
                  setAvisado(true)
                }}
              >
                Avisarme si se libera
              </Button>
            ))}
          <ContactAdvisorButton />
        </div>
      </>
    )
  }

  const negociando = c.estado === "enviada" || c.estado === "contraoferta"
  const restan = MAX_CONTRAOFERTAS - c.contras.comprador

  const planFilas: [string, string][] = [
    ["Separación", formatCOP(v.separacion)],
    [
      `Resto de la cuota inicial (${pct(c.cuotaInicial)})`,
      `${plan.cuotas} cuotas de ${formatCOP(v.cuota)}`,
    ],
    [
      "Saldo al recibir",
      `${formatCOP(v.entrega)} · ${formaPagoLabel[c.pago].toLowerCase()}`,
    ],
  ]

  return (
    <>
      <PageHead
        title={negociando ? "Tu oferta por la unidad" : "Tu compra en proyecto"}
        subtitle={`${o.name} · ${unidad}`}
        actions={
          <>
            <EstadoBadge estado={a.insignia} />
            {volver}
          </>
        }
      />

      {c.estado === "enviada" && (
        <Banner tone="info" title="Enviaste tu oferta">
          La constructora tiene {c.vigencia} para responder. Mientras tanto la
          unidad sigue disponible para otras personas.
        </Banner>
      )}
      {c.estado === "contraoferta" && (
        <Banner tone="info" title="La constructora te hizo una contraoferta">
          Tienes 3 días para responder. Si la aceptas, separas la unidad con ese
          precio.
        </Banner>
      )}
      {a.mora >= 30 ? (
        <Banner tone="warn" title="30 días en mora">
          Con tu asesor armas un nuevo plan de pagos o se cierra la compra según
          el contrato del proyecto.
        </Banner>
      ) : a.mora > 0 ? (
        <Banner tone="warn" title={`Cuota en mora hace ${a.mora} días`}>
          Te avisamos al vencer, a los 5 y a los 15 días. Si llega a 30, armas
          un nuevo plan con tu asesor o se cierra la compra.
        </Banner>
      ) : null}
      {a.tiene("retraso") && !a.entregada && (
        <Banner tone="info" title="La constructora cambió la fecha de entrega">
          La obra tiene un retraso. Te avisamos y se aplica lo que dice el
          contrato del proyecto.
        </Banner>
      )}
      {a.entregada && (
        <Banner tone="ok" title="Recibiste tu unidad">
          Se firmó la escritura, quedó el registro a tu nombre y la entrega con
          acta firmada.
        </Banner>
      )}

      <div className="grid items-start gap-7 lg:grid-cols-[minmax(0,1fr)_340px]">
        <div className="flex flex-col gap-5">
          {negociando && (
            <Card className="gap-4">
              <h2 className="text-[24px]">
                {c.estado === "enviada"
                  ? "Esperas la respuesta"
                  : "Responde la contraoferta"}
              </h2>
              <Rows
                items={[
                  ["Precio publicado", formatCOP(c.unidad.precio)],
                  [
                    "Tu oferta",
                    `${formatCOP(c.monto)} · ${diferenciaPct(c.monto, c.unidad.precio)}`,
                  ],
                  ...(c.estado === "contraoferta" && c.contra
                    ? ([
                        ["Contraoferta", <b key="c">{formatCOP(c.contra)}</b>],
                      ] as [string, React.ReactNode][])
                    : []),
                ]}
              />
              {c.estado === "contraoferta" && respondiendo && (
                <div className="max-w-[360px]">
                  <Field
                    label="Tu nueva oferta"
                    hint={`Te ${restan === 1 ? "queda" : "quedan"} ${restan} de ${MAX_CONTRAOFERTAS}. ${nueva > 0 ? `${diferenciaPct(nueva, c.unidad.precio)}.` : ""}`}
                  >
                    {(id) => (
                      <MoneyInput id={id} value={nueva} onChange={setNueva} />
                    )}
                  </Field>
                </div>
              )}
              <div className="flex flex-wrap gap-3 max-sm:flex-col">
                {c.estado === "contraoferta" &&
                  (respondiendo ? (
                    <Button
                      disabled={nueva <= plan.separacion}
                      onClick={() =>
                        conIdentidad(() => {
                          cambiar({
                            estado: "enviada",
                            monto: nueva,
                            contras: {
                              ...c.contras,
                              comprador: c.contras.comprador + 1,
                            },
                          })
                          setRespondiendo(false)
                        })
                      }
                    >
                      Enviar oferta
                    </Button>
                  ) : (
                    <>
                      <Button
                        onClick={() =>
                          conIdentidad(() =>
                            cambiar({ estado: "acordada", monto: c.contra })
                          )
                        }
                      >
                        Aceptar contraoferta
                      </Button>
                      {restan > 0 && (
                        <Button
                          variant="outline"
                          onClick={() => {
                            setNueva(
                              Math.round(
                                (c.monto + (c.contra ?? c.monto)) / 2_000_000
                              ) * 1_000_000
                            )
                            setRespondiendo(true)
                          }}
                        >
                          Ofrecer otro precio
                        </Button>
                      )}
                    </>
                  ))}
                <Button variant="ghost" onClick={() => setRetirar(true)}>
                  Retirar mi oferta
                </Button>
              </div>
              {c.estado === "enviada" && (
                <div className="flex flex-col gap-1">
                  <Demo onClick={() => cambiar({ estado: "acordada" })}>
                    simular que la constructora acepta
                  </Demo>
                  {c.contras.vendedor < MAX_CONTRAOFERTAS && (
                    <Demo
                      onClick={() =>
                        cambiar({
                          estado: "contraoferta",
                          contra:
                            Math.round(
                              (c.monto + c.unidad.precio) / 2_000_000
                            ) * 1_000_000,
                          contras: {
                            ...c.contras,
                            vendedor: c.contras.vendedor + 1,
                          },
                        })
                      }
                    >
                      simular una contraoferta
                    </Demo>
                  )}
                  <Demo onClick={() => cambiar({ estado: "rechazada" })}>
                    simular que la rechaza
                  </Demo>
                  <Demo onClick={() => cambiar({ estado: "vencida" })}>
                    simular que venció el plazo
                  </Demo>
                </div>
              )}
            </Card>
          )}

          {!negociando && !a.entregada && (
            <Card className="gap-4">
              <h2 className="text-[24px]">
                {!a.separada
                  ? "Separa tu unidad"
                  : !a.firmado
                    ? "Firma el contrato"
                    : !a.cuotasListas
                      ? "Paga la cuota inicial"
                      : !a.costos
                        ? "Costos y cobros"
                        : "Escritura y entrega"}
              </h2>

              {!a.separada && (
                <>
                  <p>
                    Tienes 3 días hábiles para pagar {formatCOP(v.separacion)} a
                    la fiducia del proyecto.{" "}
                    <b>La unidad se bloquea cuando llega el pago:</b> hasta
                    entonces otra persona puede separarla.
                  </p>
                  <Rows
                    items={[
                      ["Precio acordado", formatCOP(c.monto)],
                      ...planFilas,
                    ]}
                  />
                  <div className="flex flex-wrap gap-3 max-sm:flex-col">
                    <Button onClick={() => conIdentidad(() => marcar("sep"))}>
                      Pagar la separación
                    </Button>
                    <ContactAdvisorButton />
                    <Button variant="ghost" onClick={() => setRetirar(true)}>
                      Ya no la quiero
                    </Button>
                  </div>
                  <div className="flex flex-col gap-1">
                    <Demo onClick={() => marcar("ocupada")}>
                      simular que otra persona separó la unidad
                    </Demo>
                    <Demo onClick={() => marcar("sep-vence")}>
                      simular que venció el plazo
                    </Demo>
                  </div>
                </>
              )}

              {a.separada && !a.firmado && (
                <>
                  <p>
                    La unidad quedó bloqueada a tu nombre con{" "}
                    {formatCOP(v.separacion)}. Firma el contrato de la
                    constructora de forma digital: tienes 5 días hábiles.
                  </p>
                  <div className="flex flex-wrap gap-3 max-sm:flex-col">
                    <Button
                      onClick={() => conIdentidad(() => marcar("contrato"))}
                    >
                      Firmar el contrato
                    </Button>
                    <ContactAdvisorButton />
                  </div>
                  <Demo onClick={() => marcar("contrato-vence")}>
                    simular que venció el plazo
                  </Demo>
                </>
              )}

              {a.firmado && !a.cuotasListas && (
                <>
                  <p>
                    Cada cuota es de {formatCOP(v.cuota)} y te la recordamos
                    antes de que venza. Llevas <b>{a.pagadas}</b> de{" "}
                    {plan.cuotas}.
                  </p>
                  <div className="flex flex-wrap gap-3 max-sm:flex-col">
                    <Button onClick={() => marcar(`cuota-${a.pagadas + 1}`)}>
                      Pagar la cuota {a.pagadas + 1}
                    </Button>
                  </div>
                  <div className="flex flex-col gap-1">
                    {[5, 15, 30].map((d) => (
                      <Demo
                        key={d}
                        onClick={() => marcar(`mora${d}-${a.pagadas}`)}
                      >
                        simular {d} días en mora
                      </Demo>
                    ))}
                    <Demo
                      onClick={() => {
                        for (let k = 1; k <= plan.cuotas; k++)
                          marcar(`cuota-${k}`)
                      }}
                    >
                      pagar las cuotas que faltan
                    </Demo>
                  </div>
                </>
              )}

              {a.cuotasListas && !a.costos && (
                <>
                  <p>
                    Terminaste la cuota inicial. Antes de la escritura, tu
                    asesor valida los costos y cobros: es obligatorio.
                  </p>
                  <ContactAdvisorButton />
                  <Demo onClick={() => marcar("costos")}>
                    simular que el asesor validó los costos
                  </Demo>
                </>
              )}

              {a.costos && (
                <>
                  <p>
                    Los costos ya están validados. Falta pagar el saldo y los
                    gastos agregados, firmar la escritura y recibir la unidad.
                    La constructora te informa la fecha.
                  </p>
                  <div>
                    <Rows items={[["Saldo", formatCOP(v.entrega)]]} />
                    <GastosAgregados filas={gastos.filas} />
                    <div className="border-t border-border">
                      <Rows
                        items={[
                          [
                            "Total al cerrar la compra",
                            formatCOP(v.entrega + gastos.total),
                          ],
                        ]}
                      />
                    </div>
                  </div>
                  <div className="flex flex-col gap-1">
                    <Demo onClick={() => marcar("retraso")}>
                      simular un retraso de obra
                    </Demo>
                    <Demo onClick={() => marcar("entregada")}>
                      simular la entrega
                    </Demo>
                  </div>
                </>
              )}
            </Card>
          )}

          <Card className="gap-3">
            <h3 className="text-2xl">Tu avance</h3>
            <FlujoOferta actual={a.etapa} rol="comprador" proyecto />
          </Card>
        </div>

        <aside className="flex flex-col gap-5">
          <OfertableCard
            o={o}
            extra={[
              ["Tu unidad", unidad],
              [
                negociando ? "Tu oferta" : "Precio acordado",
                formatCOP(c.monto),
              ],
              ...(negociando || a.separada ? planFilas : []),
            ]}
          />
          {c.pago !== "contado" && a.firmado && (
            <CreditoCompra id={id} monto={v.entrega} />
          )}
          {c.pago !== "contado" && (
            <Note title="Si pagas con crédito">
              Se pide antes de la entrega. Si te lo niegan, buscas otra entidad
              o se cierra según el contrato del proyecto.
            </Note>
          )}
        </aside>
      </div>

      <ConfirmDialog
        open={retirar}
        onOpenChange={setRetirar}
        titulo={negociando ? "¿Retirar tu oferta?" : "¿Dejar esta unidad?"}
        texto="No se te cobra nada y puedes elegir otra unidad cuando quieras."
        filas={[
          ["Proyecto", o.name],
          ["Unidad", unidad],
        ]}
        cancelar="Seguir con ella"
        confirmar={negociando ? "Retirar oferta" : "Dejar la unidad"}
        destructiva
        onConfirm={() => cambiar({ estado: "retirada" })}
      />
    </>
  )
}
