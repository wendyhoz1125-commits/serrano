"use client"

import Link from "@/components/site/link"
import { FlujoOferta } from "@/components/platform/flujo-oferta"
import { Banknote, Landmark, Layers } from "lucide-react"
import { useEffect, useState } from "react"

import {
  BackLink,
  Field,
  MoneyInput,
  Note,
  OfertableCard,
  PageHead,
  RadioTiles,
  ResultCard,
  Rows,
  Stepper,
} from "@/components/platform/parts"
import { conIdentidad } from "@/components/site/access-modal"
import { Button, buttonVariants } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Checkbox } from "@/components/ui/checkbox"
import { Select } from "@/components/ui/input"
import { formatCOP } from "@/lib/format"
import { guardarUnidad } from "@/lib/proyecto-compra"
import {
  avisarSiSeLibera,
  bloqueoOferta,
  guardarOfertaMia,
  quiereAvisoLibera,
  type Bloqueo,
} from "@/lib/negociacion"
import {
  diferenciaPct,
  formaPagoLabel,
  type FormaPago,
  type Ofertable,
} from "@/lib/ofertas"

const pasos = ["Tu oferta", "Confirmar", "Listo"]

const diasVigencia = ["3 días", "5 días", "7 días", "10 días"]
const plazosEscrituras = [
  "En 30 días",
  "En 45 días",
  "En 60 días",
  "En 90 días",
]

/** Hacer una oferta: tu oferta → confirmar → oferta enviada. */
export function OfferWizard({ o }: { o: Ofertable }) {
  const [paso, setPaso] = useState(0)
  const [bloqueo, setBloqueo] = useState<Bloqueo>(null)
  const [avisado, setAvisado] = useState(false)
  /* eslint-disable react-hooks/set-state-in-effect -- lectura única de localStorage al montar */
  useEffect(() => {
    setBloqueo(bloqueoOferta(o.id))
    setAvisado(quiereAvisoLibera(o.id))
  }, [o.id])
  /* eslint-enable react-hooks/set-state-in-effect */
  const proyecto = o.kind === "proyecto"
  const tipologias = o.tipologias ?? []
  const [tipoIdx, setTipoIdx] = useState(0)
  const [torre, setTorre] = useState(1)
  const [piso, setPiso] = useState(1)
  const tipo = proyecto ? tipologias[tipoIdx] : undefined
  /** En un proyecto el precio de referencia es el de la tipología elegida. */
  const precio = tipo ? tipo.price : o.price
  const unidad = tipo
    ? `${tipo.name} · ${(o.torres ?? 0) > 0 ? `Torre ${torre}, piso ${piso}` : "Casa"}`
    : undefined
  const [montoEditado, setMonto] = useState<number | null>(null)
  const monto =
    montoEditado ?? Math.round((precio * 0.955) / 1_000_000) * 1_000_000
  const [pago, setPago] = useState<FormaPago>("credito")
  const [financiaEditado, setFinancia] = useState<number | null>(null)
  const financia =
    financiaEditado ?? Math.round((precio * 0.7) / 1_000_000) * 1_000_000
  const [credito, setCredito] = useState("Tengo una preaprobación")
  const [escrituras, setEscrituras] = useState("En 60 días")
  const [vigencia, setVigencia] = useState("5 días")
  const [mensaje, setMensaje] = useState(
    "Estamos muy interesados. Podemos firmar la promesa esta misma semana."
  )
  const [acepta, setAcepta] = useState(false)
  const [intento, setIntento] = useState(false)

  const errorMonto = monto <= 0 ? "Escribe cuánto quieres ofrecer." : undefined
  const errorFinancia =
    pago !== "contado" && financia > monto
      ? "No puede ser más que tu oferta."
      : undefined
  const puedeContinuar = !errorMonto && !errorFinancia
  const cuotaInicial = Math.max(monto - (pago === "contado" ? 0 : financia), 0)
  const verb = o.kind === "proyecto" ? "este proyecto" : "este inmueble"

  const resumenPago =
    pago === "contado"
      ? "De contado"
      : `${formaPagoLabel[pago]} · financias ${formatCOP(financia)}`

  if (paso === 2) {
    return (
      <>
        <PageHead
          title="Oferta enviada"
          subtitle="Ya le avisamos al vendedor."
        />
        <Stepper steps={pasos} now={2} />
        <ResultCard
          title="Enviaste tu oferta"
          chip={`Vale hasta el ${vigencia === "3 días" ? "12" : vigencia === "5 días" ? "13" : vigencia === "7 días" ? "15" : "18"} de noviembre`}
          actions={
            <>
              {proyecto && (
                <Link
                  href={`/plataforma/compra-proyecto/${o.id}`}
                  onClick={() =>
                    guardarUnidad(o.id, {
                      nombre: unidad ?? o.name,
                      precio: monto,
                    })
                  }
                  className={buttonVariants()}
                >
                  Separar esta unidad
                </Link>
              )}
              <Link
                href="/plataforma/mis-ofertas/of-001"
                className={buttonVariants({
                  variant: proyecto ? "outline" : "default",
                })}
              >
                Ver mis ofertas
              </Link>
              <Link
                href="/financiacion"
                className={buttonVariants({ variant: "outline" })}
              >
                Simular mi crédito
              </Link>
            </>
          }
        >
          {formatCOP(monto)} por {o.name}
          {unidad ? ` (${unidad})` : ""}. <b>Todavía no hay acuerdo:</b> el
          vendedor la recibe y entra en revisión.
        </ResultCard>
        <div className="grid grid-cols-[repeat(auto-fit,minmax(min(100%,max(320px,calc(50%_-_10px))),1fr))] gap-5">
          <Card>
            <h3 className="text-2xl">Qué sigue</h3>
            <FlujoOferta actual={0} rol="comprador" />
          </Card>
          <Card>
            <h3 className="text-2xl">Mientras tanto</h3>
            <ul className="flex flex-col gap-2.5">
              {[
                "Te avisamos por correo y WhatsApp",
                "Puedes retirar tu oferta cuando quieras",
                "Puedes simular tu crédito",
              ].map((t) => (
                <li
                  key={t}
                  className="flex items-baseline justify-between gap-3 border-t border-border pt-2.5 first:border-t-0 first:pt-0"
                >
                  {t}
                  <span aria-hidden className="font-bold text-success">
                    ✓
                  </span>
                </li>
              ))}
            </ul>
          </Card>
        </div>
      </>
    )
  }

  return (
    <>
      <PageHead
        title="Hacer una oferta"
        subtitle={`Paso ${paso + 1} de 3 · ${o.name}`}
        actions={
          <BackLink
            href={
              o.kind === "proyecto" ? `/proyectos/${o.id}` : `/ventas/${o.id}`
            }
          >
            Volver a la ficha
          </BackLink>
        }
      />
      <Stepper steps={pasos} now={paso} />

      <div className="grid items-start gap-7 lg:grid-cols-[minmax(0,1fr)_340px]">
        {paso === 0 ? (
          <Card key="p0" className="step-in gap-6">
            <div>
              <h2 className="text-[24px]">¿Cuánto quieres ofrecer?</h2>
              <p className="mt-1 text-[14px]">
                Cuéntale al vendedor tu oferta y cómo piensas pagarla.
              </p>
            </div>
            {bloqueo && (
              <div
                role="alert"
                className="flex flex-col gap-2 rounded-lg border border-destructive px-4 py-3.5"
              >
                <b className="text-destructive">
                  {bloqueo === "propio"
                    ? "No puedes ofertar por tu propio inmueble"
                    : bloqueo === "apartado"
                      ? "Este inmueble ya tiene el apartado pagado"
                      : "Ya tienes una oferta abierta por este inmueble"}
                </b>
                <span className="text-[14px]">
                  {bloqueo === "propio"
                    ? "Puedes ver las ofertas que recibiste en Mis inmuebles y proyectos."
                    : bloqueo === "apartado"
                      ? "No recibe ofertas mientras tanto. Si se libera, te avisamos."
                      : "Solo puede haber una oferta abierta por persona. Retírala o espera la respuesta para hacer otra."}
                </span>
                {bloqueo === "apartado" &&
                  (avisado ? (
                    <b role="status" className="text-success">
                      Listo: te avisamos si se libera.
                    </b>
                  ) : (
                    <Button
                      variant="outline"
                      size="sm"
                      className="self-start"
                      onClick={() => {
                        avisarSiSeLibera(o.id)
                        setAvisado(true)
                      }}
                    >
                      Avisarme si se libera
                    </Button>
                  ))}
                {bloqueo === "abierta" && (
                  <Link
                    href="/plataforma/mis-ofertas"
                    className="font-semibold underline"
                  >
                    Ver mis ofertas
                  </Link>
                )}
              </div>
            )}

            {proyecto && (
              <div className="flex flex-col gap-5">
                <div>
                  <b className="text-lg">¿Por cuál inmueble ofertas?</b>
                  <p className="mt-0.5 text-[14px] text-muted-foreground">
                    Elige la tipología
                    {(o.torres ?? 0) > 0 ? ", la torre y el piso" : ""}. Así el
                    vendedor sabe exactamente a qué unidad te refieres.
                  </p>
                </div>
                <div className="grid grid-cols-[repeat(auto-fit,minmax(min(100%,max(220px,calc(33%_-_14px))),1fr))] gap-5">
                  <Field label="Tipología">
                    {(id) => (
                      <Select
                        id={id}
                        value={String(tipoIdx)}
                        onChange={(e) => {
                          setTipoIdx(Number(e.target.value))
                          setMonto(null)
                          setFinancia(null)
                        }}
                      >
                        {tipologias.map((t, i) => (
                          <option key={t.name} value={i}>
                            {t.name} · {t.area} m² · {t.beds} hab.
                          </option>
                        ))}
                      </Select>
                    )}
                  </Field>
                  {(o.torres ?? 0) > 0 && (
                    <>
                      <Field label="Torre">
                        {(id) => (
                          <Select
                            id={id}
                            value={String(torre)}
                            onChange={(e) => setTorre(Number(e.target.value))}
                          >
                            {Array.from(
                              { length: o.torres ?? 1 },
                              (_, k) => k + 1
                            ).map((t) => (
                              <option key={t} value={t}>
                                Torre {t}
                              </option>
                            ))}
                          </Select>
                        )}
                      </Field>
                      <Field label="Piso">
                        {(id) => (
                          <Select
                            id={id}
                            value={String(piso)}
                            onChange={(e) => setPiso(Number(e.target.value))}
                          >
                            {Array.from(
                              { length: o.pisos ?? 1 },
                              (_, k) => k + 1
                            ).map((t) => (
                              <option key={t} value={t}>
                                Piso {t}
                              </option>
                            ))}
                          </Select>
                        )}
                      </Field>
                    </>
                  )}
                </div>
                {tipo && (
                  <p className="text-[14px] text-muted-foreground">
                    {tipo.description} Precio de la tipología:{" "}
                    <b className="text-foreground">{formatCOP(tipo.price)}</b>.
                  </p>
                )}
              </div>
            )}

            <Field
              label="Tu oferta"
              error={intento ? errorMonto : undefined}
              hint={
                monto > 0
                  ? `${diferenciaPct(monto, precio)} (${formatCOP(precio)}).`
                  : undefined
              }
            >
              {(id) => (
                <MoneyInput
                  id={id}
                  value={monto}
                  onChange={setMonto}
                  invalid={intento && !!errorMonto}
                />
              )}
            </Field>

            <div className="flex flex-col gap-2.5">
              <b>¿Cómo vas a pagar?</b>
              <RadioTiles
                label="Forma de pago"
                value={pago}
                onChange={setPago}
                options={[
                  {
                    value: "contado",
                    title: "De contado",
                    text: "Con recursos propios.",
                    icon: <Banknote aria-hidden />,
                  },
                  {
                    value: "credito",
                    title: "Con crédito",
                    text: "Hipotecario o de vivienda.",
                    icon: <Landmark aria-hidden />,
                  },
                  {
                    value: "mixto",
                    title: "Mixto",
                    text: "Parte propia y parte crédito.",
                    icon: <Layers aria-hidden />,
                  },
                ]}
              />
            </div>

            {pago !== "contado" && (
              <>
                <div className="grid grid-cols-[repeat(auto-fit,minmax(min(100%,max(320px,calc(50%_-_10px))),1fr))] gap-5">
                  <Field
                    label="Cuánto financias"
                    error={intento ? errorFinancia : undefined}
                    hint={`Tu cuota inicial sería ${formatCOP(cuotaInicial)}.`}
                  >
                    {(id) => (
                      <MoneyInput
                        id={id}
                        value={financia}
                        onChange={setFinancia}
                        invalid={intento && !!errorFinancia}
                      />
                    )}
                  </Field>
                  <Field label="¿Ya tienes el crédito?">
                    {(id) => (
                      <Select
                        id={id}
                        value={credito}
                        onChange={(e) => setCredito(e.target.value)}
                      >
                        <option>Tengo una preaprobación</option>
                        <option>Lo estoy tramitando</option>
                        <option>Todavía no lo he pedido</option>
                      </Select>
                    )}
                  </Field>
                </div>
                <Link
                  href="/financiacion"
                  className="w-fit font-semibold underline"
                >
                  Simular mi crédito
                </Link>
              </>
            )}

            <div className="grid grid-cols-[repeat(auto-fit,minmax(min(100%,max(320px,calc(50%_-_10px))),1fr))] gap-5">
              <Field label="Fecha deseada de escrituras">
                {(id) => (
                  <Select
                    id={id}
                    value={escrituras}
                    onChange={(e) => setEscrituras(e.target.value)}
                  >
                    {plazosEscrituras.map((p) => (
                      <option key={p}>{p}</option>
                    ))}
                  </Select>
                )}
              </Field>
              <Field
                label="Tu oferta vale por"
                hint="Después de ese plazo se vence sola."
              >
                {(id) => (
                  <Select
                    id={id}
                    value={vigencia}
                    onChange={(e) => setVigencia(e.target.value)}
                  >
                    {diasVigencia.map((p) => (
                      <option key={p}>{p}</option>
                    ))}
                  </Select>
                )}
              </Field>
            </div>

            <Field label="Mensaje para el vendedor (opcional)">
              {(id) => (
                <textarea
                  id={id}
                  value={mensaje}
                  onChange={(e) => setMensaje(e.target.value)}
                  rows={3}
                  className="w-full resize-y rounded-lg border border-input bg-background px-3 py-2 text-base outline-none hover:border-primary focus:border-primary focus:ring-[3px] focus:ring-ring/40"
                />
              )}
            </Field>

            <div className="flex items-center justify-between gap-3 border-t border-border pt-5 max-sm:flex-col-reverse max-sm:items-stretch">
              <Link
                href={
                  o.kind === "proyecto"
                    ? `/proyectos/${o.id}`
                    : `/ventas/${o.id}`
                }
                className={buttonVariants({ variant: "outline" })}
              >
                Cancelar
              </Link>
              <Button
                disabled={!!bloqueo}
                onClick={() => {
                  setIntento(true)
                  if (puedeContinuar) setPaso(1)
                }}
              >
                Continuar
              </Button>
            </div>
          </Card>
        ) : (
          <Card key="p1" className="step-in gap-6">
            <div>
              <h2 className="text-[24px]">Revisa tu oferta</h2>
              <p className="mt-1 text-[14px]">
                Después de enviarla pasa a revisión, con el asesor de Serrano.
              </p>
            </div>

            {[
              ...(unidad
                ? [
                    [
                      "Inmueble",
                      [
                        ["Proyecto", o.name],
                        ["Unidad", unidad],
                      ],
                    ],
                  ]
                : []),
              [
                "Tu oferta",
                [
                  ["Oferta", formatCOP(monto)],
                  ["Precio publicado", formatCOP(precio)],
                  [
                    "Diferencia",
                    diferenciaPct(monto, precio).replace(" que el precio", ""),
                  ],
                ],
              ],
              [
                "Cómo pagas",
                [
                  ["Forma de pago", resumenPago],
                  ...(pago !== "contado"
                    ? [["Cuota inicial", formatCOP(cuotaInicial)]]
                    : []),
                ],
              ],
              [
                "Condiciones",
                [
                  ["Escrituras", escrituras],
                  ["Vigencia", vigencia],
                  ["Mensaje", mensaje.trim() ? "Incluido" : "Sin mensaje"],
                ],
              ],
            ].map(([titulo, filas]) => (
              <section
                key={titulo as string}
                className="rounded-xl border border-border p-5"
              >
                <div className="mb-1 flex items-center justify-between">
                  <b className="text-lg">{titulo as string}</b>
                  <button
                    type="button"
                    onClick={() => setPaso(0)}
                    className="cursor-pointer font-semibold underline"
                  >
                    Cambiar
                  </button>
                </div>
                <Rows items={filas as [string, string][]} />
              </section>
            ))}

            <label className="flex items-start gap-3">
              <Checkbox
                checked={acepta}
                onCheckedChange={(v) => setAcepta(v === true)}
                aria-label="Acepto las condiciones de la oferta"
              />
              <span>
                Entiendo que la oferta no es un compromiso de compra hasta que
                el vendedor la acepte y firmemos. Al continuar aceptas los{" "}
                <a
                  href="/terminos-de-uso/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-semibold underline"
                >
                  términos de uso
                </a>
                .
              </span>
            </label>

            <div className="flex items-center justify-between gap-3 border-t border-border pt-5 max-sm:flex-col-reverse max-sm:items-stretch">
              <Button variant="outline" onClick={() => setPaso(0)}>
                ← Atrás
              </Button>
              <Button
                disabled={!acepta}
                onClick={() =>
                  conIdentidad(() => {
                    guardarOfertaMia(o.id)
                    setPaso(2)
                  })
                }
              >
                Enviar oferta
              </Button>
            </div>
          </Card>
        )}

        <aside className="flex flex-col gap-5 lg:sticky lg:top-6">
          <OfertableCard
            o={o}
            extra={unidad ? [["Tu unidad", unidad]] : undefined}
          />
          <Note title="Todavía no es una compra">
            Tu oferta solo se concreta cuando el vendedor la acepta. Puedes
            retirarla antes de que responda a {verb}.
          </Note>
        </aside>
      </div>
    </>
  )
}
