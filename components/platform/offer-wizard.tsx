"use client"

import Link from "@/components/site/link"
import { FlujoOferta } from "@/components/platform/flujo-oferta"
import { useEffect, useState } from "react"

import {
  AvisoErrores,
  ErroresDeCampos,
  Field,
  MoneyInput,
  Select,
  useMarcas,
  type ErroresCampos,
} from "@/components/platform/campos"
import {
  Ayuda,
  Datos,
  g2,
  Resumen,
  Seccion,
  Segmentado,
} from "@/components/platform/formulario"
import {
  BackLink,
  Note,
  OfertableCard,
  Opcional,
  PageHead,
  ResultCard,
} from "@/components/platform/parts"
import { Pasos } from "@/components/platform/pasos"
import { SimularCredito } from "@/components/platform/simular-credito"
import { conIdentidad } from "@/components/site/access-modal"
import { Button, buttonVariants } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Checkbox } from "@/components/ui/checkbox"
import { Label } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { borrarMarcas, guardarVigencia } from "@/lib/avance"
import { diasParaCredito } from "@/lib/creditos"
import { formatCOP } from "@/lib/format"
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
import { VIGENCIAS, venceEl } from "@/lib/plazos"

const pasos = ["Tu oferta", "Confirmar", "Listo"]

const formas: [FormaPago, string][] = [
  ["contado", "Pagas todo con recursos propios."],
  ["credito", "Hipotecario o de vivienda, con el banco que elijas."],
  ["mixto", "Una parte con recursos propios y otra con crédito."],
]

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
  const precio = o.price
  const [montoEditado, setMonto] = useState<number | null>(null)
  const monto =
    montoEditado ?? Math.round((precio * 0.955) / 1_000_000) * 1_000_000
  const [pago, setPago] = useState<FormaPago>("credito")
  const [financiaEditado, setFinancia] = useState<number | null>(null)
  const financia =
    financiaEditado ?? Math.floor((monto * 0.7) / 1_000_000) * 1_000_000
  const [credito, setCredito] = useState("Tengo una preaprobación")
  const [escrituras, setEscrituras] = useState("En 60 días")
  const [vigencia, setVigencia] = useState<string>("5 días")
  const [mensaje, setMensaje] = useState(
    "Estamos muy interesados. Podemos firmar la promesa esta misma semana."
  )
  const [acepta, setAcepta] = useState(false)
  const [simula, setSimula] = useState(false)

  const conCredito = pago !== "contado"
  const pendientes: ErroresCampos = {}
  if (monto <= 0) pendientes["of-monto"] = "Escribe cuánto quieres ofrecer."
  if (conCredito && financia > monto)
    pendientes["of-financia"] = "No puede ser más que tu oferta."
  /* Con 30 días no alcanza el tiempo para tramitar un crédito desde cero. */
  if (
    conCredito &&
    escrituras === "En 30 días" &&
    credito !== "Tengo una preaprobación"
  )
    pendientes["of-escrituras"] =
      "Con crédito, 30 días solo se puede si ya tienes una preaprobación. Elige 45 días o más."
  const { errores, marcar, limpiar } = useMarcas(pendientes)
  const cuotaInicial = Math.max(monto - (conCredito ? financia : 0), 0)

  if (paso === 2) {
    return (
      <>
        <PageHead
          title="Oferta enviada"
          subtitle="Ya le avisamos al vendedor."
        />
        <Pasos label="Pasos de la oferta" pasos={pasos} paso={2} />
        <ResultCard
          title="Enviaste tu oferta"
          chip={`Vale hasta el ${venceEl(vigencia)}`}
          actions={
            <>
              <Link
                href="/plataforma/mis-ofertas/of-001"
                className={buttonVariants()}
              >
                Ver mis ofertas
              </Link>
              {pago !== "contado" && (
                <Button variant="outline" onClick={() => setSimula(true)}>
                  Simular mi crédito
                </Button>
              )}
            </>
          }
        >
          {formatCOP(monto)} por {o.name}. <b>Todavía no hay acuerdo:</b> el
          vendedor la recibe y entra en revisión.
        </ResultCard>
        <div className="grid grid-cols-[repeat(auto-fit,minmax(min(100%,max(320px,calc(50%_-_10px))),1fr))] gap-5">
          <Card>
            <h3 className="text-lg">Qué sigue</h3>
            <FlujoOferta actual={0} rol="comprador" />
          </Card>
          <Card>
            <h3 className="text-lg">Mientras tanto</h3>
            <ul className="flex flex-col gap-2.5">
              {[
                "Te avisamos por correo y WhatsApp",
                "Puedes retirar tu oferta cuando quieras",
                ...(pago === "contado"
                  ? []
                  : ["Si la aceptan, pides el crédito unido a esta compra"]),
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
        {simula && (
          <SimularCredito
            valor={monto}
            financia={financia}
            onClose={() => setSimula(false)}
          />
        )}
      </>
    )
  }

  return (
    <>
      <PageHead
        title="Hacer una oferta"
        subtitle={`Paso ${paso + 1} de 3 · ${o.name}`}
        actions={
          <BackLink href={`/ventas/${o.id}`}>Volver a la ficha</BackLink>
        }
      />
      <Pasos label="Pasos de la oferta" pasos={pasos} paso={paso} />

      <div className="grid items-start gap-5 lg:grid-cols-[minmax(0,1fr)_300px]">
        {paso === 0 ? (
          <Card key="p0" className="step-in min-w-0 gap-5 p-5 sm:p-6">
            <div className="flex flex-col gap-1">
              <h2 className="text-2xl leading-tight">
                ¿Cuánto quieres ofrecer?
              </h2>
              <p className="text-muted-foreground">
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

            <ErroresDeCampos value={errores}>
              <Seccion titulo="Tu oferta">
                <div className={g2}>
                  <Field campo="of-monto">
                    <Label htmlFor="of-monto">Valor que ofreces</Label>
                    <MoneyInput
                      id="of-monto"
                      value={monto}
                      onChange={setMonto}
                    />
                    {monto > 0 && (
                      <Ayuda>{diferenciaPct(monto, precio)} publicado.</Ayuda>
                    )}
                  </Field>
                  <Field>
                    <Label htmlFor="of-vigencia">Tu oferta vale por</Label>
                    <Select
                      id="of-vigencia"
                      value={vigencia}
                      onChange={(e) => setVigencia(e.target.value)}
                    >
                      {VIGENCIAS.map((p) => (
                        <option key={p}>{p}</option>
                      ))}
                    </Select>
                    <Ayuda>
                      Vence sola el {venceEl(vigencia)} si no responden.
                    </Ayuda>
                  </Field>
                </div>
              </Seccion>

              <Seccion
                titulo="Forma de pago"
                accion={
                  conCredito && (
                    <button
                      type="button"
                      aria-haspopup="dialog"
                      onClick={() => setSimula(true)}
                      className="cursor-pointer text-sm font-medium underline underline-offset-4"
                    >
                      Simular mi crédito
                    </button>
                  )
                }
              >
                <Field>
                  <Label>¿Cómo vas a pagar?</Label>
                  <Segmentado
                    label="Forma de pago"
                    value={formaPagoLabel[pago]}
                    onChange={(l) =>
                      setPago(formas.find(([f]) => formaPagoLabel[f] === l)![0])
                    }
                    options={formas.map(([f]) => formaPagoLabel[f])}
                  />
                  <Ayuda>{formas.find(([f]) => f === pago)![1]}</Ayuda>
                </Field>
                {conCredito && (
                  <div className={g2}>
                    <Field campo="of-financia">
                      <Label htmlFor="of-financia">Cuánto financias</Label>
                      <MoneyInput
                        id="of-financia"
                        value={financia}
                        onChange={setFinancia}
                      />
                      <Ayuda>
                        Tu cuota inicial sería {formatCOP(cuotaInicial)}.
                      </Ayuda>
                    </Field>
                    <Field>
                      <Label htmlFor="of-credito">¿Ya tienes el crédito?</Label>
                      <Select
                        id="of-credito"
                        value={credito}
                        onChange={(e) => setCredito(e.target.value)}
                      >
                        <option>Tengo una preaprobación</option>
                        <option>Lo estoy tramitando</option>
                        <option>Todavía no lo he pedido</option>
                      </Select>
                    </Field>
                  </div>
                )}
              </Seccion>

              <Seccion titulo="Escrituras y mensaje">
                <div className={g2}>
                  <Field campo="of-escrituras">
                    <Label htmlFor="of-escrituras">
                      Fecha deseada de escrituras
                    </Label>
                    <Select
                      id="of-escrituras"
                      value={escrituras}
                      onChange={(e) => setEscrituras(e.target.value)}
                    >
                      {plazosEscrituras.map((p) => (
                        <option key={p}>{p}</option>
                      ))}
                    </Select>
                    {conCredito && (
                      <Ayuda>
                        El crédito debe estar aprobado 15 días antes: tendrías
                        unos {diasParaCredito(escrituras)} días para tramitarlo.
                      </Ayuda>
                    )}
                  </Field>
                  <Field>
                    <Label htmlFor="of-mensaje">
                      Mensaje para el vendedor
                      <Opcional />
                    </Label>
                    <Textarea
                      id="of-mensaje"
                      value={mensaje}
                      onChange={(e) => setMensaje(e.target.value)}
                    />
                  </Field>
                </div>
              </Seccion>
            </ErroresDeCampos>

            <AvisoErrores errores={errores} />

            <div className="flex items-center justify-between gap-3 border-t border-border pt-5 max-sm:flex-col-reverse max-sm:items-stretch">
              <Link
                href={`/ventas/${o.id}`}
                className={buttonVariants({ variant: "ghost" })}
              >
                Cancelar
              </Link>
              <Button
                disabled={!!bloqueo}
                onClick={() => {
                  if (Object.keys(pendientes).length) return marcar()
                  limpiar()
                  setPaso(1)
                }}
              >
                Continuar
              </Button>
            </div>
          </Card>
        ) : (
          <Card key="p1" className="step-in min-w-0 gap-5 p-5 sm:p-6">
            <div className="flex flex-col gap-1">
              <h2 className="text-2xl leading-tight">Revisa tu oferta</h2>
              <p className="text-muted-foreground">
                Después de enviarla pasa a revisión, con el asesor de Serrano.
              </p>
            </div>

            <div className="flex flex-col gap-3">
              <Resumen titulo="Tu oferta" paso={0} ir={setPaso}>
                <Datos
                  items={[
                    ["Valor que ofreces", formatCOP(monto)],
                    ["Precio publicado", formatCOP(precio)],
                    [
                      "Diferencia",
                      diferenciaPct(monto, precio).replace(
                        " que el precio",
                        ""
                      ),
                    ],
                  ]}
                />
              </Resumen>
              <Resumen titulo="Forma de pago" paso={0} ir={setPaso}>
                <Datos
                  items={[
                    ["Cómo pagas", formaPagoLabel[pago]],
                    ...((conCredito
                      ? [
                          ["Financias", formatCOP(financia)],
                          ["Cuota inicial", formatCOP(cuotaInicial)],
                          ["Tu crédito", credito],
                        ]
                      : []) as [string, string][]),
                  ]}
                />
              </Resumen>
              <Resumen titulo="Condiciones" paso={0} ir={setPaso}>
                <Datos
                  items={[
                    ["Escrituras", escrituras],
                    ["Vale por", `${vigencia}, hasta el ${venceEl(vigencia)}`],
                    ["Mensaje", mensaje.trim() || "Sin mensaje"],
                  ]}
                />
              </Resumen>
            </div>

            <label className="flex items-start gap-3 text-sm">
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
              <Button variant="ghost" onClick={() => setPaso(0)}>
                ← Atrás
              </Button>
              <Button
                disabled={!acepta}
                onClick={() =>
                  conIdentidad(() => {
                    guardarOfertaMia(o.id)
                    /* Es una oferta nueva: no arrastra lo que pasó con la anterior. */
                    borrarMarcas("of-001:")
                    guardarVigencia("of-001", vigencia)
                    setPaso(2)
                  })
                }
              >
                Enviar oferta
              </Button>
            </div>
          </Card>
        )}

        <aside className="flex flex-col gap-4 lg:sticky lg:top-6">
          <OfertableCard
            o={o}
            extra={[
              ["Tu oferta", monto > 0 ? formatCOP(monto) : "—"],
              ...((conCredito
                ? [
                    ["Financias", formatCOP(financia)],
                    ["Cuota inicial", formatCOP(cuotaInicial)],
                  ]
                : []) as [string, string][]),
            ]}
          />
          <Note title="Todavía no es una compra">
            Tu oferta solo se concreta cuando el vendedor la acepta. Puedes
            retirarla antes de que responda.
          </Note>
        </aside>
      </div>
      {simula && (
        <SimularCredito
          valor={monto || precio}
          financia={financia}
          onUsar={setFinancia}
          onClose={() => setSimula(false)}
        />
      )}
    </>
  )
}
