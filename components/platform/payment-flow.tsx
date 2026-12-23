"use client"

import Link from "@/components/site/link"
import { FlujoOferta } from "@/components/platform/flujo-oferta"
import { ContactAdvisorButton } from "@/components/platform/contact-advisor-button"
import { CreditCard, ShieldCheck, TriangleAlert } from "lucide-react"
import { useState } from "react"

import {
  AvisoErrores,
  Campo,
  ErroresDeCampos,
  Field,
  Input,
  MoneyInput,
  pedir,
  PhoneInput,
  Select,
  useMarcas,
  type ErroresCampos,
} from "@/components/platform/campos"
import {
  Ayuda,
  g2,
  g3,
  Opciones,
  Seccion,
  Segmentado,
} from "@/components/platform/formulario"
import {
  Banner,
  BackLink,
  OfertableCard,
  PageHead,
  ResultCard,
  GastosAgregados,
  Rows,
  Timeline,
} from "@/components/platform/parts"
import { Pasos } from "@/components/platform/pasos"
import { Button, buttonVariants } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Checkbox } from "@/components/ui/checkbox"
import { Label } from "@/components/ui/input"
import { guardarMarca, marcaPago, useCierre } from "@/lib/avance"
import { liquidacion, type Cierre } from "@/lib/cierre"
import { useCreditoCompra } from "@/lib/creditos"
import { formatCOP } from "@/lib/format"
import { PLAZOS } from "@/lib/plazos"

const pasos = ["Forma de pago", "Datos", "Listo"]

type Metodo = "pse" | "tarjeta"

const metodos: { value: Metodo; title: string; text: string }[] = [
  {
    value: "pse",
    title: "PSE",
    text: "Pagas desde tu cuenta bancaria.",
  },
  { value: "tarjeta", title: "Tarjeta", text: "Crédito o débito." },
]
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
    <Card className="gap-2.5 p-5 max-lg:order-first">
      <h3 className="text-lg font-semibold">Lo que pagas hoy</h3>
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
      className="flex gap-3 rounded-lg border-l-4 border-primary bg-accent px-4 py-3 text-sm"
    >
      <ShieldCheck aria-hidden className="mt-0.5 size-5 shrink-0" />
      <div className="flex flex-col gap-0.5">
        <b>Pago seguro con pasarela de pagos</b>
        <span>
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

  const digitos = numero.replace(/\D/g, "")
  const pendientesTarjeta: ErroresCampos = {
    ...(digitos.length < 13 && {
      "pg-numero": pedir(numero, "Escribe el número completo de la tarjeta."),
    }),
    ...(!titular.trim() && {
      "pg-titular": pedir(titular, "Escribe el nombre de la tarjeta."),
    }),
    ...(!/^\d{2}\/\d{2}$/.test(vence) && {
      "pg-vence": pedir(vence, "Usa el formato 11/25."),
    }),
    ...(!/^\d{3,4}$/.test(cvv) && {
      "pg-cvv": pedir(cvv, "Son 3 o 4 dígitos."),
    }),
    ...((valor <= 0 || valor > falta) && {
      "pg-valor": `El valor debe estar entre $ 1 y ${formatCOP(falta)}.`,
    }),
  }
  const tarjetaValida = !Object.keys(pendientesTarjeta).length
  const marcasTarjeta = useMarcas(pendientesTarjeta)

  const pendientes: ErroresCampos = {
    ...(metodo === "pse" && {
      ...(!nombres.trim() && {
        "pg-nombres": pedir(nombres, "Escribe tus nombres."),
      }),
      ...(!apellidos.trim() && {
        "pg-apellidos": pedir(apellidos, "Escribe tus apellidos."),
      }),
      ...(!banco && { "pg-banco": pedir(banco, "Elige tu banco.") }),
    }),
    ...(!doc.trim() && {
      "pg-doc": pedir(doc, "Escribe tu número de documento."),
    }),
    ...(!/\S+@\S+\.\S+/.test(correo) && {
      "pg-correo": pedir(correo, "Revisa tu correo."),
    }),
    ...(celular.replace(/\D/g, "").length < 10 && {
      "pg-celular": pedir(celular, "Escribe tu celular con 10 dígitos."),
    }),
    ...(metodo === "tarjeta" && {
      ...(!direccion.trim() && {
        "pg-direccion": pedir(direccion, "Escribe la dirección."),
      }),
      ...(!ciudad.trim() && {
        "pg-ciudad": pedir(ciudad, "Escribe la ciudad."),
      }),
    }),
  }
  const marcas = useMarcas(pendientes)
  const errores = {
    ...(metodo === "tarjeta" && falta > 0 && marcasTarjeta.errores),
    ...marcas.errores,
  }

  function agregarTarjeta() {
    if (!tarjetaValida) {
      marcasTarjeta.marcar()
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
    marcasTarjeta.limpiar()
    return true
  }

  function pagar() {
    setIntento(true)
    /* Si la tarjeta está llena pero no se pulsó «Agregar», se agrega sola. */
    let asignada = metodo === "pse" || falta === 0
    if (!asignada && (valor === falta || !tarjetaValida))
      asignada = agregarTarjeta()
    if (Object.keys(pendientes).length) return marcas.marcar()
    marcas.limpiar()
    if (asignada && acepta) setEtapa("pasarela")
  }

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
        <Pasos pasos={pasos} paso={2} label="Pasos del pago" />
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
        <Pasos pasos={pasos} paso={1} label="Pasos del pago" />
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
      <Pasos pasos={pasos} paso={stepIndex} label="Pasos del pago" />

      {etapa === "fallido" && (
        <Banner tone="warn" title="No pudimos completar tu pago">
          La pasarela no recibió la aprobación de tu banco. No se hizo ningún
          cobro. Puedes intentarlo otra vez o usar otra forma de pago; tu plazo
          sigue corriendo. Si por error pagas dos veces, te devolvemos lo
          repetido.
        </Banner>
      )}

      <div className="grid items-start gap-5 lg:grid-cols-[minmax(0,1fr)_300px]">
        <Card key={stepIndex} className="step-in min-w-0 gap-5 p-5 sm:p-6">
          {etapa === "forma" || etapa === "fallido" ? (
            <>
              <div className="flex flex-col gap-1">
                <h2 className="text-2xl leading-tight">
                  {etapa === "fallido"
                    ? "Intenta de nuevo"
                    : saldo
                      ? "Paga el saldo"
                      : apartado
                        ? "Aparta el inmueble con el 1 %"
                        : "Paga el 10 % de tu compra"}
                </h2>
                <p className="text-muted-foreground">
                  {etapa === "fallido"
                    ? `Tu proceso sigue abierto mientras el pago esté pendiente: te quedan 2 días hábiles del plazo de ${apartado ? "3" : "5"}. Puedes usar otro medio de pago.`
                    : saldo
                      ? "Es tu parte del saldo con recursos propios, más tus gastos de notaría, impuesto y registro. Paga antes de la cita, con PSE o con tarjeta."
                      : apartado
                        ? "La oferta fue aceptada. Con este primer pago del 1 % el inmueble queda apartado a tu nombre mientras firmas la promesa. Puedes pagar con PSE o con tarjeta."
                        : "Ya firmaste la promesa de compraventa. Con este pago del 10 % avanzas hacia las escrituras. Puedes pagar con PSE o con tarjeta."}
                </p>
              </div>
              <Seccion titulo="¿Cómo quieres pagar?">
                <Opciones
                  label="Forma de pago"
                  value={metodo}
                  onChange={setMetodo}
                  options={metodos}
                />
              </Seccion>
              <div className="flex items-center justify-between gap-3 border-t border-border pt-5 max-sm:flex-col-reverse max-sm:items-stretch">
                <ContactAdvisorButton />
                <Button onClick={() => setEtapa("datos")}>
                  {etapa === "fallido" ? "Volver a pagar" : "Continuar"}
                </Button>
              </div>
            </>
          ) : (
            <>
              <div className="flex flex-col gap-1">
                <h2 className="text-2xl leading-tight">
                  {metodo === "pse"
                    ? "Datos para pagar con PSE"
                    : "Datos de tu tarjeta"}
                </h2>
                <p className="text-muted-foreground">
                  {metodo === "pse"
                    ? "Son los datos que pide la pasarela de pagos para identificarte y llevarte a tu banco."
                    : "Son los datos que pide la pasarela de pagos. Los llenas en campos seguros."}
                </p>
              </div>
              <ErroresDeCampos value={errores}>
                <Field>
                  <Label>Forma de pago</Label>
                  <Segmentado
                    label="Forma de pago"
                    value={metodos.find((m) => m.value === metodo)!.title}
                    onChange={(t) =>
                      setMetodo(metodos.find((m) => m.title === t)!.value)
                    }
                    options={metodos.map((m) => m.title)}
                  />
                </Field>

                {metodo === "tarjeta" && (
                  <Seccion
                    titulo="Tarjetas de este pago"
                    accion={
                      <b className="text-sm">
                        {falta === 0 ? "Listo" : `Falta ${formatCOP(falta)}`}
                      </b>
                    }
                  >
                    {tarjetas.map((t, k) => (
                      <div
                        key={k}
                        className="flex flex-wrap items-center gap-x-3 gap-y-1 rounded-lg border border-border px-3.5 py-2.5 text-sm"
                      >
                        <CreditCard aria-hidden className="size-5 shrink-0" />
                        <div className="flex min-w-44 flex-1 flex-col">
                          <b>Tarjeta •••• {t.ultimos}</b>
                          <span className="text-muted-foreground">
                            {t.titular} · vence {t.vence} ·{" "}
                            {t.cuotas.split(",")[0]}
                          </span>
                        </div>
                        <b>{formatCOP(t.valor)}</b>
                        <button
                          type="button"
                          onClick={() => {
                            setTarjetas((x) => x.filter((_, i) => i !== k))
                            setValor(falta + t.valor)
                          }}
                          className="cursor-pointer font-medium underline underline-offset-4"
                        >
                          Quitar
                        </button>
                      </div>
                    ))}
                    <div
                      role="progressbar"
                      aria-label="Valor asignado a tarjetas"
                      aria-valuemin={0}
                      aria-valuemax={100}
                      aria-valuenow={Math.round((asignado / monto) * 100)}
                      className="h-2 overflow-hidden rounded-full bg-border"
                    >
                      <i
                        className="block h-full bg-primary"
                        style={{ width: `${(asignado / monto) * 100}%` }}
                      />
                    </div>
                    <Ayuda>
                      Asignado {formatCOP(asignado)} de {formatCOP(monto)}.
                      Puedes repartir el valor entre varias tarjetas.
                    </Ayuda>
                  </Seccion>
                )}

                {metodo === "tarjeta" && falta > 0 && (
                  <Seccion
                    titulo={
                      tarjetas.length === 0
                        ? "Tarjeta de crédito o débito"
                        : `Tarjeta ${tarjetas.length + 1}`
                    }
                    accion={
                      <span className="inline-flex items-center gap-1.5 text-sm font-medium text-success">
                        <ShieldCheck aria-hidden className="size-4 shrink-0" />{" "}
                        Campos seguros de la pasarela de pagos
                      </span>
                    }
                  >
                    <div className={g3}>
                      <Campo id="pg-numero" label="Número de la tarjeta">
                        <Input
                          id="pg-numero"
                          inputMode="numeric"
                          autoComplete="off"
                          placeholder="0000 0000 0000 0000"
                          value={numero}
                          onChange={(e) => setNumero(e.target.value)}
                        />
                      </Campo>
                      <Campo id="pg-titular" label="Nombre en la tarjeta">
                        <Input
                          id="pg-titular"
                          autoComplete="off"
                          placeholder="Como está escrito en ella"
                          value={titular}
                          onChange={(e) => setTitular(e.target.value)}
                        />
                      </Campo>
                      <Campo id="pg-vence" label="Vencimiento">
                        <Input
                          id="pg-vence"
                          inputMode="numeric"
                          autoComplete="off"
                          placeholder="MM/AA"
                          maxLength={5}
                          value={vence}
                          onChange={(e) =>
                            setVence(formatoVence(e.target.value))
                          }
                        />
                      </Campo>
                      <Campo id="pg-cvv" label="Código de seguridad">
                        <Input
                          id="pg-cvv"
                          inputMode="numeric"
                          autoComplete="off"
                          placeholder="3 o 4 dígitos"
                          value={cvv}
                          onChange={(e) => setCvv(e.target.value)}
                        />
                      </Campo>
                      <Campo id="pg-cuotas" label="Cuotas">
                        <Select
                          id="pg-cuotas"
                          value={cuotas}
                          onChange={(e) => setCuotas(e.target.value)}
                        >
                          <option>1 cuota, sin interés</option>
                          <option>3 cuotas</option>
                          <option>6 cuotas</option>
                          <option>12 cuotas</option>
                        </Select>
                      </Campo>
                      <Campo id="pg-valor" label="Valor con esta tarjeta">
                        <MoneyInput
                          id="pg-valor"
                          value={valor}
                          onChange={setValor}
                        />
                      </Campo>
                    </div>
                    <Button
                      variant="outline"
                      size="sm"
                      className="self-start"
                      onClick={agregarTarjeta}
                    >
                      Agregar esta tarjeta
                    </Button>
                  </Seccion>
                )}

                <Seccion
                  titulo={metodo === "pse" ? "Tus datos" : "Datos del titular"}
                >
                  <div className={g3}>
                    {metodo === "pse" && (
                      <>
                        <Campo id="pg-nombres" label="Nombres">
                          <Input
                            id="pg-nombres"
                            value={nombres}
                            onChange={(e) => setNombres(e.target.value)}
                          />
                        </Campo>
                        <Campo id="pg-apellidos" label="Apellidos">
                          <Input
                            id="pg-apellidos"
                            value={apellidos}
                            onChange={(e) => setApellidos(e.target.value)}
                          />
                        </Campo>
                      </>
                    )}
                    <Campo id="pg-tipodoc" label="Tipo de documento">
                      <Select
                        id="pg-tipodoc"
                        value={tipoDoc}
                        onChange={(e) => setTipoDoc(e.target.value)}
                      >
                        {tiposDoc.map((t) => (
                          <option key={t}>{t}</option>
                        ))}
                      </Select>
                    </Campo>
                    <Campo id="pg-doc" label="Número de documento">
                      <Input
                        id="pg-doc"
                        inputMode="numeric"
                        placeholder="Solo números"
                        value={doc}
                        onChange={(e) => setDoc(e.target.value)}
                      />
                    </Campo>
                    <Campo
                      id="pg-correo"
                      label="Correo electrónico"
                      ayuda="Aquí te llega el comprobante."
                    >
                      <Input
                        id="pg-correo"
                        type="email"
                        value={correo}
                        onChange={(e) => setCorreo(e.target.value)}
                      />
                    </Campo>
                    <Campo id="pg-celular" label="Celular">
                      <PhoneInput
                        id="pg-celular"
                        placeholder="300 000 0000"
                        value={celular}
                        onChange={(e) => setCelular(e.target.value)}
                      />
                    </Campo>
                    {metodo === "tarjeta" && (
                      <>
                        <Campo
                          id="pg-direccion"
                          label="Dirección de facturación"
                        >
                          <Input
                            id="pg-direccion"
                            placeholder="Calle, carrera y número"
                            value={direccion}
                            onChange={(e) => setDireccion(e.target.value)}
                          />
                        </Campo>
                        <Campo id="pg-ciudad" label="Ciudad">
                          <Input
                            id="pg-ciudad"
                            value={ciudad}
                            onChange={(e) => setCiudad(e.target.value)}
                          />
                        </Campo>
                      </>
                    )}
                  </div>
                </Seccion>

                {metodo === "pse" && (
                  <Seccion titulo="Tu banco">
                    <div className={g2}>
                      <Field>
                        <Label>Tipo de persona</Label>
                        <Segmentado
                          label="Tipo de persona"
                          value={persona}
                          onChange={setPersona}
                          options={["Natural", "Jurídica"]}
                        />
                      </Field>
                      <Campo
                        id="pg-banco"
                        label="Banco"
                        ayuda="Al continuar te llevamos a su página para que autorices el pago. Luego vuelves aquí."
                      >
                        <Select
                          id="pg-banco"
                          value={banco}
                          onChange={(e) => setBanco(e.target.value)}
                        >
                          <option value="">Selecciona tu banco</option>
                          <option>Banco de ejemplo A</option>
                          <option>Banco de ejemplo B</option>
                          <option>Banco de ejemplo C</option>
                        </Select>
                      </Campo>
                    </div>
                  </Seccion>
                )}
              </ErroresDeCampos>

              <label className="flex items-start gap-3 border-t border-border pt-5 text-sm">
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

              <AvisoErrores errores={errores} />
              {intento &&
                metodo === "tarjeta" &&
                falta > 0 &&
                tarjetaValida && (
                  <p
                    role="alert"
                    className="flex items-center gap-2 font-semibold text-destructive"
                  >
                    <TriangleAlert aria-hidden className="size-4" />
                    Falta asignar {formatCOP(falta)} a una tarjeta.
                  </p>
                )}
              {intento && !acepta && (
                <p
                  role="alert"
                  className="flex items-center gap-2 font-semibold text-destructive"
                >
                  <TriangleAlert aria-hidden className="size-4" />
                  Marca la casilla de condiciones para continuar.
                </p>
              )}

              <div className="flex items-center justify-between gap-3 border-t border-border pt-5 max-sm:flex-col-reverse max-sm:items-stretch">
                <Button variant="ghost" onClick={() => setEtapa("forma")}>
                  ← Atrás
                </Button>
                <Button onClick={pagar}>Ir a pagar {formatCOP(monto)}</Button>
              </div>
            </>
          )}
        </Card>

        <aside className="flex flex-col gap-4 max-lg:contents lg:sticky lg:top-6">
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
