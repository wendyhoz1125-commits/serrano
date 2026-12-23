"use client"

import Link from "@/components/site/link"
import { FlujoOferta } from "@/components/platform/flujo-oferta"
import { ContactAdvisorButton } from "@/components/platform/contact-advisor-button"
import { CreditCard, Landmark, ShieldCheck, TriangleAlert } from "lucide-react"
import { useState } from "react"

import {
  Banner,
  BackLink,
  Field,
  MoneyInput,
  OfertableCard,
  PageHead,
  RadioTiles,
  ResultCard,
  GastosAgregados,
  Rows,
  Stepper,
  Timeline,
} from "@/components/platform/parts"
import { Button, buttonVariants } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Checkbox } from "@/components/ui/checkbox"
import { Input, PhoneInput, Select } from "@/components/ui/input"
import { guardarMarca, marcaPago, useCierre } from "@/lib/avance"
import { liquidacion, type Cierre } from "@/lib/cierre"
import { useCreditoCompra } from "@/lib/creditos"
import { formatCOP } from "@/lib/format"
import { PLAZOS } from "@/lib/plazos"
import { cn } from "@/lib/utils"

const pasos = ["Forma de pago", "Datos", "Listo"]

type Metodo = "pse" | "tarjeta"
type Etapa = "forma" | "datos" | "pasarela" | "recibido" | "fallido"

/* Solo se guardan los últimos 4 dígitos: el número completo lo recibe la pasarela. */
type Tarjeta = {
  ultimos: string
  titular: string
  vence: string
  cuotas: string
  valor: number
}

const tiposDoc = [
  "Cédula de ciudadanía",
  "Cédula de extranjería",
  "Pasaporte",
  "NIT",
]

/** Vencimiento de la tarjeta: solo dígitos, con la barra después del mes (11/25). */
function formatoVence(v: string) {
  let d = v.replace(/\D/g, "").slice(0, 4)
  /* El mes va de 01 a 12: un 2-9 al inicio se completa como 02-09. */
  if (d[0] > "1") d = "0" + d.slice(0, 3)
  if (d.length >= 2 && (d.slice(0, 2) === "00" || d.slice(0, 2) > "12"))
    d = d.slice(0, 1) + d.slice(2)
  return d.length > 2 ? `${d.slice(0, 2)}/${d.slice(2)}` : d
}

type Modo = "apartado" | "primer" | "saldo"

function Resumen({ c, modo }: { c: Cierre; modo: Modo }) {
  const saldo = modo === "saldo"
  const l = liquidacion(c)
  const monto = saldo
    ? l.aPagar
    : modo === "apartado"
      ? c.apartado
      : c.primerPago
  return (
    <Card className="gap-2.5 max-lg:order-first">
      <h3 className="text-xl">Lo que pagas hoy</h3>
      <b className="font-heading text-3xl font-semibold">{formatCOP(monto)}</b>
      <Rows
        items={[
          ...(saldo
            ? l.comprador.map(([k, n]) => [k, formatCOP(n)] as [string, string])
            : ([
                [
                  modo === "apartado"
                    ? "Apartado (1 %)"
                    : "Pago de la promesa (10 %)",
                  formatCOP(monto),
                ],
              ] as [string, string][])),
          ["Costo del pago", "$ 0"],
        ]}
      />
      {saldo && <GastosAgregados filas={l.gastos.comprador.filas} />}
      <span className="text-sm text-muted-foreground">
        {saldo
          ? c.credito
            ? `Tu crédito de ${formatCOP(c.credito)} no se paga aquí: el banco lo gira directo al vendedor después del registro.`
            : `Con este pago completas ${formatCOP(c.acordado)}: el 1 % y el 10 % ya los pagaste.`
          : modo === "apartado"
            ? `Después firmas la promesa y pagas el 10 % (${formatCOP(c.primerPago)}). El resto (${formatCOP(c.saldo)}) va después, con tu crédito o recursos propios.`
            : `Ya apartaste con el 1 % (${formatCOP(c.apartado)}). El saldo (${formatCOP(c.saldo)}) va después, con tu crédito o recursos propios.`}
      </span>
    </Card>
  )
}

function Seguro({ modo }: { modo: Modo }) {
  const saldo = modo === "saldo"
  return (
    <div
      role="note"
      className="flex gap-3 rounded-lg border-l-4 border-primary bg-accent px-4 py-3.5"
    >
      <ShieldCheck aria-hidden className="mt-0.5 size-5 shrink-0" />
      <div className="flex flex-col gap-0.5">
        <b>Pago seguro con pasarela de pagos</b>
        <span className="text-[14px]">
          El pago lo procesa una pasarela de pagos certificada. Serrano no ve ni
          guarda los datos de tu tarjeta ni de tu cuenta, y el pago queda
          protegido{" "}
          {saldo
            ? "hasta que se registre el inmueble a tu nombre"
            : "hasta que se firmen las escrituras"}
          .
        </span>
      </div>
    </div>
  )
}

function Metodos({
  value,
  onChange,
}: {
  value: Metodo
  onChange: (m: Metodo) => void
}) {
  return (
    <div className="flex flex-col gap-2.5">
      <b>¿Cómo quieres pagar?</b>
      <RadioTiles<Metodo>
        label="Forma de pago"
        value={value}
        onChange={onChange}
        options={[
          {
            value: "pse",
            title: "PSE",
            text: "Pagas desde tu cuenta bancaria.",
            icon: <Landmark aria-hidden />,
          },
          {
            value: "tarjeta",
            title: "Tarjeta",
            text: "Crédito o débito.",
            icon: <CreditCard aria-hidden />,
          },
        ]}
      />
    </div>
  )
}

/** Pago con pasarela (el 1 % del apartado, el 10 % de la promesa o el saldo): forma de pago → datos → pasarela → resultado. */
export function PaymentFlow({
  c: inicial,
  modo = "primer",
}: {
  c: Cierre
  modo?: Modo
}) {
  const c = useCierre(inicial)
  const saldo = modo === "saldo"
  const apartado = modo === "apartado"
  const monto = saldo
    ? liquidacion(c).aPagar
    : apartado
      ? c.apartado
      : c.primerPago
  const titulo = saldo
    ? "Pagar el saldo"
    : apartado
      ? "Apartar con el 1 %"
      : "Pagar el 10 %"
  const [etapa, setEtapa] = useState<Etapa>("forma")
  const [metodo, setMetodo] = useState<Metodo>("pse")
  const [intento, setIntento] = useState(false)
  const [acepta, setAcepta] = useState(false)
  const credito = useCreditoCompra(c.oferta.id)
  const base = `/plataforma/cierre/${c.oferta.id}`
  const referencia = saldo
    ? "Referencia SR-20261223-0187"
    : "Referencia SR-20261109-0412"

  /* Datos del pagador (los pide la pasarela) */
  const [nombres, setNombres] = useState("Camila")
  const [apellidos, setApellidos] = useState("Rodríguez")
  const [tipoDoc, setTipoDoc] = useState(tiposDoc[0])
  const [doc, setDoc] = useState("")
  const [correo, setCorreo] = useState("camila@correo.com")
  const [celular, setCelular] = useState("")
  const [persona, setPersona] = useState<"Natural" | "Jurídica">("Natural")
  const [banco, setBanco] = useState("")
  const [direccion, setDireccion] = useState("")
  const [ciudad, setCiudad] = useState("")

  /* Tarjetas: se puede repartir el valor entre varias */
  const [tarjetas, setTarjetas] = useState<Tarjeta[]>([])
  const [numero, setNumero] = useState("")
  const [titular, setTitular] = useState("")
  const [vence, setVence] = useState("")
  const [cvv, setCvv] = useState("")
  const [cuotas, setCuotas] = useState("1 cuota, sin interés")
  const asignado = tarjetas.reduce((s, t) => s + t.valor, 0)
  const falta = Math.max(monto - asignado, 0)
  const [valor, setValor] = useState(monto)
  const [errorTarjeta, setErrorTarjeta] = useState("")
  const [intentoTarjeta, setIntentoTarjeta] = useState(false)

  const digitos = numero.replace(/\D/g, "")
  const tarjetaValida =
    digitos.length >= 13 &&
    titular.trim() &&
    /^\d{2}\s?\/\s?\d{2}$/.test(vence) &&
    /^\d{3,4}$/.test(cvv)

  function agregarTarjeta() {
    setErrorTarjeta("")
    setIntentoTarjeta(true)
    if (!tarjetaValida) {
      setErrorTarjeta(
        "Completa el número, el nombre, el vencimiento y el código de seguridad."
      )
      return false
    }
    if (valor <= 0 || valor > falta) {
      setErrorTarjeta(`El valor debe estar entre $ 1 y ${formatCOP(falta)}.`)
      return false
    }
    setTarjetas((t) => [
      ...t,
      {
        ultimos: digitos.slice(-4),
        titular: titular.trim(),
        vence,
        cuotas,
        valor,
      },
    ])
    setNumero("")
    setTitular("")
    setVence("")
    setCvv("")
    setValor(falta - valor)
    setIntentoTarjeta(false)
    return true
  }

  const datosPagador =
    nombres.trim() &&
    apellidos.trim() &&
    doc.trim() &&
    /\S+@\S+\.\S+/.test(correo) &&
    celular.replace(/\D/g, "").length >= 10
  const completoPse = datosPagador && banco
  const completoTarjeta =
    datosPagador &&
    direccion.trim() &&
    ciudad.trim() &&
    falta === 0 &&
    tarjetas.length > 0

  const stepIndex = etapa === "forma" ? 0 : etapa === "recibido" ? 2 : 1

  if (etapa === "recibido") {
    return (
      <>
        <PageHead
          title="Pago recibido"
          subtitle={`${c.item.name} · ${c.item.city}`}
          actions={
            <BackLink href="/plataforma/mis-ofertas">Mis ofertas</BackLink>
          }
        />
        <Stepper steps={pasos} now={2} />
        <ResultCard title="Recibimos tu pago" chip={referencia}>
          {saldo ? (
            <>
              {formatCOP(monto)} por tu saldo y tus gastos.{" "}
              <b>Ya pagaste todo lo que te toca.</b>
              {c.credito > 0 &&
                ` Tu banco gira ${formatCOP(c.credito)} al vendedor después del registro.`}{" "}
              Sigue la firma de las escrituras en la notaría.
            </>
          ) : apartado ? (
            <>
              {formatCOP(monto)} por el apartado (1 %).{" "}
              <b>El inmueble queda apartado a tu nombre.</b> Ahora falta firmar
              la promesa y pagar el 10 %.
            </>
          ) : (
            <>
              {formatCOP(monto)} por el pago de la promesa (10 %).{" "}
              <b>Quedó firmada la promesa de compraventa.</b>
            </>
          )}
        </ResultCard>
        <div className="grid gap-5 md:grid-cols-2">
          <Card>
            <h3 className="text-2xl">Tu comprobante</h3>
            <Rows
              items={[
                [
                  "Fecha",
                  `${saldo ? "23 de diciembre" : "9 de noviembre"} de 2026, 11:42 a. m.`,
                ],
                ["Valor", formatCOP(monto)],
                [
                  "Forma de pago",
                  metodo === "pse"
                    ? "PSE"
                    : tarjetas.length > 1
                      ? `${tarjetas.length} tarjetas`
                      : "Tarjeta",
                ],
                ["Estado", "Aprobado"],
              ]}
            />
            <div className="flex flex-wrap gap-3 max-sm:w-full max-sm:flex-col">
              <Button variant="outline">Descargar comprobante</Button>
              <ContactAdvisorButton />
            </div>
          </Card>
          <Card>
            <h3 className="text-2xl">Lo que sigue</h3>
            <FlujoOferta actual={apartado ? 3 : 4} rol="comprador" />
            <div className="flex flex-wrap gap-3 max-sm:w-full max-sm:flex-col">
              {saldo ? (
                <Link href={`${base}/escrituras`} className={buttonVariants()}>
                  Ver la cita en la notaría
                </Link>
              ) : apartado ? (
                <>
                  <Link href={`${base}/promesa`} className={buttonVariants()}>
                    Firmar la promesa y pagar el 10 %
                  </Link>
                  <Link
                    href="/plataforma/mis-ofertas"
                    className={buttonVariants({ variant: "outline" })}
                  >
                    Ir a mis ofertas
                  </Link>
                </>
              ) : (
                <>
                  {c.credito > 0 && !credito.listo ? (
                    <Link href={credito.href} className={buttonVariants()}>
                      {credito.boton}
                    </Link>
                  ) : (
                    <Link
                      href={`${base}/liquidacion`}
                      className={buttonVariants()}
                    >
                      Ver la liquidación de costos
                    </Link>
                  )}
                  <Link
                    href="/plataforma/mis-ofertas"
                    className={buttonVariants({ variant: "outline" })}
                  >
                    Ir a mis ofertas
                  </Link>
                </>
              )}
            </div>
          </Card>
        </div>
      </>
    )
  }

  if (etapa === "pasarela") {
    return (
      <>
        <PageHead title={titulo} subtitle="Estás por salir de Serrano" />
        <Stepper steps={pasos} now={1} />
        <Card className="items-center gap-3 px-8 py-10 text-center">
          <span className="flex size-[72px] items-center justify-center rounded-full bg-accent">
            <ShieldCheck aria-hidden className="size-9" />
          </span>
          <h2 className="text-3xl">Te llevamos a la pasarela de pagos</h2>
          <p className="max-w-[640px] text-lg">
            Vas a pagar <b>{formatCOP(monto)}</b> en un sitio seguro.{" "}
            <b>No cierres esta ventana:</b> al terminar vuelves a Serrano y ves
            el resultado. Mientras el pago está en proceso, tu plazo se detiene
            y solo cuenta el pago confirmado.
          </p>
          <span className="rounded-full border border-border bg-accent px-4 py-1.5 font-semibold">
            {referencia}
          </span>
          <div className="mt-2 flex flex-wrap justify-center gap-3">
            <Button variant="outline" onClick={() => setEtapa("datos")}>
              Volver
            </Button>
            <Button
              onClick={() => {
                guardarMarca(
                  marcaPago(
                    c.oferta.id,
                    saldo ? "saldo" : apartado ? "apartado" : "promesa"
                  )
                )
                setEtapa("recibido")
              }}
            >
              Ir ahora a pagar
            </Button>
          </div>
          <button
            type="button"
            onClick={() => setEtapa("fallido")}
            className="mt-1 cursor-pointer text-sm text-muted-foreground underline"
          >
            Demostración: simular que el banco no aprueba
          </button>
        </Card>
        <div className="grid gap-5 md:grid-cols-2">
          <Card>
            <h3 className="text-2xl">Qué pasa ahora</h3>
            <Timeline
              items={[
                {
                  state: "done",
                  title: "Datos listos",
                  text: "Forma de pago y datos confirmados",
                },
                {
                  state: "now",
                  title: "Pagas en la pasarela",
                  text: "Autorizas con tu banco o tu tarjeta",
                },
                {
                  state: "todo",
                  title: "Vuelves a Serrano",
                  text: "Ves tu comprobante",
                },
              ]}
            />
          </Card>
          <Card>
            <h3 className="text-2xl">Para tu tranquilidad</h3>
            <ul className="flex flex-col gap-2.5">
              {[
                "Serrano no guarda tus datos de pago",
                "Si algo falla, no se cobra",
                saldo
                  ? `Paga hasta ${PLAZOS.saldo}`
                  : `Tienes ${apartado ? PLAZOS.apartado : PLAZOS.promesa} para completar el pago`,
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
        title={titulo}
        subtitle={`Paso ${stepIndex + 1} de 3 · ${c.item.name}`}
        actions={
          <BackLink href="/plataforma/mis-ofertas">Mis ofertas</BackLink>
        }
      />
      <Stepper steps={pasos} now={stepIndex} />

      {etapa === "fallido" && (
        <Banner tone="warn" title="No pudimos completar tu pago">
          La pasarela no recibió la aprobación de tu banco. No se hizo ningún
          cobro. Puedes intentarlo otra vez o usar otra forma de pago; tu plazo
          sigue corriendo. Si por error pagas dos veces, te devolvemos lo
          repetido.
        </Banner>
      )}

      <div className="grid items-start gap-7 lg:grid-cols-[minmax(0,1fr)_340px]">
        <Card className="gap-6">
          {etapa === "forma" || etapa === "fallido" ? (
            <>
              <div>
                <h2 className="text-[24px]">
                  {etapa === "fallido"
                    ? "Intenta de nuevo"
                    : saldo
                      ? "Paga el saldo"
                      : apartado
                        ? "Aparta el inmueble con el 1 %"
                        : "Paga el 10 % de tu compra"}
                </h2>
                <p className="mt-1 text-[14px]">
                  {etapa === "fallido"
                    ? `Tu proceso sigue abierto mientras el pago esté pendiente: te quedan 2 días hábiles del plazo de ${apartado ? "3" : "5"}. Puedes usar otro medio de pago.`
                    : saldo
                      ? "Es tu parte del saldo con recursos propios, más tus gastos de notaría, impuesto y registro. Paga antes de la cita, con PSE o con tarjeta."
                      : apartado
                        ? "La oferta fue aceptada. Con este primer pago del 1 % el inmueble queda apartado a tu nombre mientras firmas la promesa. Puedes pagar con PSE o con tarjeta."
                        : "Ya firmaste la promesa de compraventa. Con este pago del 10 % avanzas hacia las escrituras. Puedes pagar con PSE o con tarjeta."}
                </p>
              </div>
              <Metodos value={metodo} onChange={setMetodo} />
              <div className="flex items-center justify-between gap-3 border-t border-border pt-5 max-sm:flex-col-reverse max-sm:items-stretch">
                <ContactAdvisorButton />
                <Button onClick={() => setEtapa("datos")}>
                  {etapa === "fallido" ? "Volver a pagar" : "Continuar"}
                </Button>
              </div>
            </>
          ) : (
            <>
              <div>
                <h2 className="text-[24px]">
                  {metodo === "pse"
                    ? "Datos para pagar con PSE"
                    : "Datos de tu tarjeta"}
                </h2>
                <p className="mt-1 text-[14px]">
                  {metodo === "pse"
                    ? "Son los datos que pide la pasarela de pagos para identificarte y llevarte a tu banco."
                    : "Son los datos que pide la pasarela de pagos. Los llenas en campos seguros."}
                </p>
              </div>
              <Metodos value={metodo} onChange={setMetodo} />

              {metodo === "tarjeta" && (
                <section className="flex flex-col gap-3">
                  <b>Tarjetas de este pago</b>
                  <span className="text-[14px] text-muted-foreground">
                    Puedes pagar con una o varias tarjetas: reparte el valor
                    entre ellas.
                  </span>
                  {tarjetas.map((t, k) => (
                    <div
                      key={k}
                      className="flex items-center gap-3 rounded-xl border border-border px-4 py-3"
                    >
                      <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-accent">
                        <CreditCard aria-hidden className="size-5" />
                      </span>
                      <div className="flex min-w-0 flex-1 flex-col">
                        <b>Tarjeta •••• {t.ultimos}</b>
                        <span className="text-sm text-muted-foreground">
                          {t.titular} · vence {t.vence} ·{" "}
                          {t.cuotas.split(",")[0]}
                        </span>
                      </div>
                      <b className="font-heading text-lg">
                        {formatCOP(t.valor)}
                      </b>
                      <button
                        type="button"
                        onClick={() => {
                          setTarjetas((x) => x.filter((_, i) => i !== k))
                          setValor(falta + t.valor)
                        }}
                        className="cursor-pointer font-semibold underline"
                      >
                        Quitar
                      </button>
                    </div>
                  ))}
                  <div className="flex justify-between gap-3 text-[14px] text-muted-foreground">
                    <span>
                      Asignado {formatCOP(asignado)} de {formatCOP(monto)}
                    </span>
                    <b className="text-foreground">
                      {falta === 0 ? "Listo" : `Falta ${formatCOP(falta)}`}
                    </b>
                  </div>
                  <div
                    role="progressbar"
                    aria-valuemin={0}
                    aria-valuemax={100}
                    aria-valuenow={Math.round((asignado / monto) * 100)}
                    className="h-3.5 overflow-hidden rounded-full bg-border"
                  >
                    <i
                      className="block h-full bg-primary"
                      style={{ width: `${(asignado / monto) * 100}%` }}
                    />
                  </div>
                </section>
              )}

              {metodo === "tarjeta" && falta > 0 && (
                <section className="flex flex-col gap-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <b>
                      {tarjetas.length === 0
                        ? "Tarjeta de crédito o débito"
                        : `Tarjeta ${tarjetas.length + 1}`}
                    </b>
                    <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-success">
                      <ShieldCheck aria-hidden className="size-4" /> Campos
                      seguros de la pasarela de pagos
                    </span>
                  </div>
                  <Field
                    label="Número de la tarjeta"
                    error={
                      intentoTarjeta && digitos.length < 13
                        ? "Escribe el número completo de la tarjeta."
                        : undefined
                    }
                  >
                    {(id) => (
                      <Input
                        id={id}
                        inputMode="numeric"
                        autoComplete="off"
                        placeholder="0000 0000 0000 0000"
                        value={numero}
                        onChange={(e) => setNumero(e.target.value)}
                      />
                    )}
                  </Field>
                  <Field
                    label="Nombre como aparece en la tarjeta"
                    error={
                      intentoTarjeta && !titular.trim()
                        ? "Escribe el nombre de la tarjeta."
                        : undefined
                    }
                  >
                    {(id) => (
                      <Input
                        id={id}
                        autoComplete="off"
                        placeholder="Como está escrito en la tarjeta"
                        value={titular}
                        onChange={(e) => setTitular(e.target.value)}
                      />
                    )}
                  </Field>
                  <div className="grid gap-4 sm:grid-cols-3">
                    <Field
                      label="Vencimiento"
                      error={
                        intentoTarjeta && !/^\d{2}\/\d{2}$/.test(vence)
                          ? "Usa el formato 11/25."
                          : undefined
                      }
                    >
                      {(id) => (
                        <Input
                          id={id}
                          inputMode="numeric"
                          autoComplete="off"
                          placeholder="MM/AA"
                          maxLength={5}
                          value={vence}
                          onChange={(e) =>
                            setVence(formatoVence(e.target.value))
                          }
                        />
                      )}
                    </Field>
                    <Field
                      label="Código de seguridad"
                      error={
                        intentoTarjeta && !/^\d{3,4}$/.test(cvv)
                          ? "3 o 4 dígitos."
                          : undefined
                      }
                    >
                      {(id) => (
                        <Input
                          id={id}
                          inputMode="numeric"
                          autoComplete="off"
                          placeholder="3 o 4 dígitos"
                          value={cvv}
                          onChange={(e) => setCvv(e.target.value)}
                        />
                      )}
                    </Field>
                    <Field label="Cuotas">
                      {(id) => (
                        <Select
                          id={id}
                          value={cuotas}
                          onChange={(e) => setCuotas(e.target.value)}
                        >
                          <option>1 cuota, sin interés</option>
                          <option>3 cuotas</option>
                          <option>6 cuotas</option>
                          <option>12 cuotas</option>
                        </Select>
                      )}
                    </Field>
                  </div>
                  <Field
                    label="Valor a pagar con esta tarjeta"
                    hint="Es lo que falta por asignar."
                    error={
                      errorTarjeta.startsWith("El valor")
                        ? errorTarjeta
                        : undefined
                    }
                  >
                    {(id) => (
                      <MoneyInput id={id} value={valor} onChange={setValor} />
                    )}
                  </Field>
                  <Button
                    variant="outline"
                    className="w-fit"
                    onClick={agregarTarjeta}
                  >
                    Agregar esta tarjeta
                  </Button>
                  {errorTarjeta && !errorTarjeta.startsWith("El valor") && (
                    <p
                      role="alert"
                      className="flex items-center gap-2 font-semibold text-destructive"
                    >
                      <TriangleAlert aria-hidden className="size-4" />
                      {errorTarjeta}
                    </p>
                  )}
                </section>
              )}

              <section className="flex flex-col gap-4">
                <b>{metodo === "pse" ? "Tus datos" : "Datos del titular"}</b>
                {metodo === "pse" && (
                  <div className="grid gap-4 sm:grid-cols-2">
                    <Field label="Nombres">
                      {(id) => (
                        <Input
                          id={id}
                          value={nombres}
                          onChange={(e) => setNombres(e.target.value)}
                        />
                      )}
                    </Field>
                    <Field label="Apellidos">
                      {(id) => (
                        <Input
                          id={id}
                          value={apellidos}
                          onChange={(e) => setApellidos(e.target.value)}
                        />
                      )}
                    </Field>
                  </div>
                )}
                <div className="grid gap-4 sm:grid-cols-2">
                  <Field label="Tipo de documento">
                    {(id) => (
                      <Select
                        id={id}
                        value={tipoDoc}
                        onChange={(e) => setTipoDoc(e.target.value)}
                      >
                        {tiposDoc.map((t) => (
                          <option key={t}>{t}</option>
                        ))}
                      </Select>
                    )}
                  </Field>
                  <Field
                    label="Número de documento"
                    error={
                      intento && !doc.trim()
                        ? "Escribe tu número de documento."
                        : undefined
                    }
                  >
                    {(id) => (
                      <Input
                        id={id}
                        inputMode="numeric"
                        placeholder="Solo números"
                        value={doc}
                        onChange={(e) => setDoc(e.target.value)}
                        aria-invalid={(intento && !doc.trim()) || undefined}
                      />
                    )}
                  </Field>
                </div>
                <div className="grid gap-4 sm:grid-cols-2">
                  <Field
                    label="Correo electrónico"
                    hint="Aquí te llega el comprobante."
                    error={
                      intento && !/\S+@\S+\.\S+/.test(correo)
                        ? "Revisa tu correo."
                        : undefined
                    }
                  >
                    {(id) => (
                      <Input
                        id={id}
                        type="email"
                        value={correo}
                        onChange={(e) => setCorreo(e.target.value)}
                      />
                    )}
                  </Field>
                  <Field
                    label="Celular"
                    error={
                      intento && celular.replace(/\D/g, "").length < 10
                        ? "Escribe tu celular con 10 dígitos."
                        : undefined
                    }
                  >
                    {(id) => (
                      <PhoneInput
                        id={id}
                        placeholder="300 000 0000"
                        value={celular}
                        onChange={(e) => setCelular(e.target.value)}
                      />
                    )}
                  </Field>
                </div>
                {metodo === "tarjeta" && (
                  <div className="grid gap-4 sm:grid-cols-2">
                    <Field
                      label="Dirección de facturación"
                      error={
                        intento && !direccion.trim()
                          ? "Escribe la dirección."
                          : undefined
                      }
                    >
                      {(id) => (
                        <Input
                          id={id}
                          placeholder="Calle, carrera y número"
                          value={direccion}
                          onChange={(e) => setDireccion(e.target.value)}
                        />
                      )}
                    </Field>
                    <Field
                      label="Ciudad"
                      error={
                        intento && !ciudad.trim()
                          ? "Escribe la ciudad."
                          : undefined
                      }
                    >
                      {(id) => (
                        <Input
                          id={id}
                          value={ciudad}
                          onChange={(e) => setCiudad(e.target.value)}
                        />
                      )}
                    </Field>
                  </div>
                )}
                {metodo === "pse" && (
                  <div className="grid gap-4 sm:grid-cols-2">
                    <div
                      role="radiogroup"
                      aria-label="Tipo de persona"
                      className="flex flex-col gap-1.5"
                    >
                      <span className="font-semibold">Tipo de persona</span>
                      <div className="inline-flex w-fit overflow-hidden rounded-lg border-2 border-input">
                        {(["Natural", "Jurídica"] as const).map((p) => (
                          <button
                            key={p}
                            type="button"
                            role="radio"
                            aria-checked={persona === p}
                            onClick={() => setPersona(p)}
                            className={cn(
                              "cursor-pointer px-4 py-1.5 font-semibold",
                              persona === p
                                ? "bg-primary text-primary-foreground"
                                : "bg-background"
                            )}
                          >
                            {p}
                          </button>
                        ))}
                      </div>
                    </div>
                    <Field
                      label="Banco"
                      error={intento && !banco ? "Elige tu banco." : undefined}
                    >
                      {(id) => (
                        <Select
                          id={id}
                          value={banco}
                          onChange={(e) => setBanco(e.target.value)}
                          aria-invalid={(intento && !banco) || undefined}
                        >
                          <option value="">Selecciona tu banco</option>
                          <option>Banco de ejemplo A</option>
                          <option>Banco de ejemplo B</option>
                          <option>Banco de ejemplo C</option>
                        </Select>
                      )}
                    </Field>
                  </div>
                )}
              </section>

              {metodo === "pse" && (
                <div
                  role="note"
                  className="rounded-lg border-l-4 border-primary bg-accent px-4 py-3.5 text-[14px]"
                >
                  <b>Termina en el sitio de tu banco.</b> Al continuar te
                  llevamos a la página de tu banco para que autorices el pago.
                  Luego vuelves aquí.
                </div>
              )}

              <label className="flex items-start gap-3">
                <Checkbox
                  checked={acepta}
                  onCheckedChange={(v) => setAcepta(v === true)}
                  aria-label="Acepto las condiciones del pago"
                />
                <span>
                  {saldo
                    ? "Entiendo que el saldo hace parte del precio, que los gastos van aparte y que las"
                    : "Entiendo que este pago se descuenta del precio y que las"}{" "}
                  condiciones de devolución están en los{" "}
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
                <Button variant="outline" onClick={() => setEtapa("forma")}>
                  ← Atrás
                </Button>
                <Button
                  onClick={() => {
                    setIntento(true)
                    if (!acepta) return
                    if (metodo === "pse") {
                      if (completoPse) setEtapa("pasarela")
                      return
                    }
                    /* Si la tarjeta está llena pero no se pulsó «Agregar», se agrega sola. */
                    let ok = falta === 0 && tarjetas.length > 0
                    if (!ok && falta > 0 && tarjetaValida && valor === falta)
                      ok = agregarTarjeta()
                    if (ok && datosPagador && direccion.trim() && ciudad.trim())
                      setEtapa("pasarela")
                  }}
                >
                  Ir a pagar {formatCOP(monto)}
                </Button>
              </div>
              {intento && (
                <>
                  {!acepta && (
                    <p
                      role="alert"
                      className="flex items-center gap-2 font-semibold text-destructive"
                    >
                      <TriangleAlert aria-hidden className="size-4" />
                      Marca la casilla de condiciones para continuar.
                    </p>
                  )}
                  {acepta &&
                    !(metodo === "pse" ? completoPse : completoTarjeta) &&
                    !(metodo === "tarjeta" && tarjetaValida && falta > 0) && (
                      <p
                        role="alert"
                        className="flex items-center gap-2 font-semibold text-destructive"
                      >
                        <TriangleAlert aria-hidden className="size-4" />
                        {metodo === "tarjeta" && falta > 0
                          ? `Falta asignar ${formatCOP(falta)} a una tarjeta.`
                          : "Revisa los campos marcados."}
                      </p>
                    )}
                </>
              )}
            </>
          )}
        </Card>

        <aside className="flex flex-col gap-5 max-lg:contents lg:sticky lg:top-6">
          <Resumen c={c} modo={modo} />
          <Seguro modo={modo} />
          {etapa !== "forma" && (
            <OfertableCard
              o={c.item}
              extra={[["Precio acordado", formatCOP(c.acordado)]]}
            />
          )}
        </aside>
      </div>
    </>
  )
}
