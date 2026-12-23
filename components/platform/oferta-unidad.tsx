"use client"

import { Banknote, Landmark, Layers, Tag, Wallet } from "lucide-react"
import { useRouter } from "next/navigation"
import { useState } from "react"

import {
  BackLink,
  Banner,
  Field,
  MoneyInput,
  Note,
  OfertableCard,
  PageHead,
  RadioTiles,
  Rows,
  Stepper,
} from "@/components/platform/parts"
import { conIdentidad } from "@/components/site/access-modal"
import Link from "@/components/site/link"
import { Button, buttonVariants } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Checkbox } from "@/components/ui/checkbox"
import { Select } from "@/components/ui/input"
import { borrarMarcas, useMarcas } from "@/lib/avance"
import { VIGENCIAS } from "@/lib/plazos"
import { formatCOP } from "@/lib/format"
import { bloqueoOferta } from "@/lib/negociacion"
import {
  diferenciaPct,
  formaPagoLabel,
  nombreUnidad,
  type FormaPago,
  type Ofertable,
} from "@/lib/ofertas"
import {
  avanceCompra,
  claveUnidad,
  disponibles,
  guardarCompra,
  idCompra,
  marcaCompra,
  montos,
  opcionesInicial,
  pct,
  rutaCompra,
  useCompras,
} from "@/lib/proyecto-compra"

const pasos = ["Apartamento y precio", "Confirmar"]
const grid =
  "grid grid-cols-[repeat(auto-fit,minmax(min(100%,max(220px,calc(33%_-_14px))),1fr))] gap-5"

type Modo = "precio" | "oferta"

/** Elegir una unidad del proyecto y separarla al precio publicado u ofrecer otro. */
export function OfertaUnidad({ o }: { o: Ofertable }) {
  const router = useRouter()
  const plan = o.plan!
  const compras = useCompras()
  const marcas = useMarcas()
  /* Puede comprar varias unidades del proyecto; las que ya tiene abiertas no se repiten. */
  const abiertas = Object.values(compras).filter(
    (c) => c.proyecto === o.id && !avanceCompra(c, plan, marcas).cerrada
  )
  const libres = disponibles(o).filter(
    (u) => !abiertas.some((c) => claveUnidad(c.unidad) === claveUnidad(u))
  )
  /* Solo las tipologías que todavía tienen unidades. */
  const tipologias = (o.tipologias ?? []).filter((t) =>
    libres.some((u) => u.tipologia === t.name)
  )
  const propio = bloqueoOferta(o.id) === "propio"

  const [paso, setPaso] = useState(0)
  const [tipoElegido, setTipo] = useState("")
  const [torre, setTorre] = useState(1)
  const [apto, setApto] = useState("")
  const [modo, setModo] = useState<Modo>("precio")
  const [montoEditado, setMonto] = useState<number | null>(null)
  const [inicial, setInicial] = useState(plan.cuotaInicial)
  const [pago, setPago] = useState<FormaPago>("credito")
  const [vigencia, setVigencia] = useState("5 días")
  const [mensaje, setMensaje] = useState("")
  const [acepta, setAcepta] = useState(false)
  const [intento, setIntento] = useState(false)

  const tipo = (tipologias.find((t) => t.name === tipoElegido) ?? tipologias[0])
    ?.name
  /* Si en esa torre no queda ninguna de la tipología, muestra las de otra torre. */
  const deTipo = libres.filter((u) => u.tipologia === tipo)
  const torres = [...new Set(deTipo.map((u) => u.torre))].sort((a, b) => a - b)
  const enTorre = torres.includes(torre) ? torre : torres[0]
  const deTorre = deTipo.filter((u) => u.torre === enTorre)
  const unidad = deTorre.find((u) => u.apto === apto) ?? deTorre[0]
  const ficha = `/proyectos/${o.id}`

  if (propio || !libres.length)
    return (
      <>
        <PageHead
          title="Comprar en el proyecto"
          subtitle={o.name}
          actions={<BackLink href={ficha}>Volver a la ficha</BackLink>}
        />
        <Banner
          tone="info"
          title={
            propio
              ? "No puedes comprar en tu propio proyecto"
              : "No quedan apartamentos disponibles"
          }
        >
          {propio
            ? "Puedes ver las ofertas que recibiste en Mis inmuebles y proyectos."
            : "Mira otros proyectos parecidos."}
        </Banner>
        <Link
          href={propio ? "/plataforma/vender" : "/plataforma/proyectos"}
          className={buttonVariants({ className: "w-fit max-sm:w-full" })}
        >
          {propio ? "Ver mis proyectos" : "Ver otros proyectos"}
        </Link>
      </>
    )

  const monto =
    modo === "precio"
      ? unidad.precio
      : (montoEditado ??
        Math.round((unidad.precio * 0.97) / 1_000_000) * 1_000_000)
  const errorMonto =
    monto <= plan.separacion
      ? "Escribe un valor mayor que la separación."
      : undefined
  const v = montos(monto, plan, inicial)
  const nombre = nombreUnidad(unidad)

  function confirmar() {
    const nueva = { proyecto: o.id, unidad }
    borrarMarcas(marcaCompra(idCompra(nueva)))
    guardarCompra({
      ...nueva,
      monto,
      cuotaInicial: inicial,
      pago,
      estado: modo === "precio" ? "acordada" : "enviada",
      vigencia,
      contras: { comprador: 0, vendedor: 0 },
    })
    router.push(rutaCompra(nueva))
  }

  return (
    <>
      <PageHead
        title="Comprar en el proyecto"
        subtitle={`Paso ${paso + 1} de 2 · ${o.name}`}
        actions={<BackLink href={ficha}>Volver a la ficha</BackLink>}
      />
      <Stepper steps={pasos} now={paso} />
      {paso === 0 && abiertas.length > 0 && (
        <Banner
          tone="info"
          title={`Ya tienes ${abiertas.length === 1 ? "una compra" : `${abiertas.length} compras`} en este proyecto`}
        >
          {abiertas.map((c) => nombreUnidad(c.unidad)).join("; ")}. Si eliges
          otro apartamento, lleva su propia separación, contrato y cuotas.{" "}
          <Link
            href={
              abiertas.length === 1
                ? rutaCompra(abiertas[0])
                : `/plataforma/compra-proyecto/${o.id}`
            }
            className="font-semibold underline"
          >
            {abiertas.length === 1 ? "Ver mi compra" : "Ver mis compras"}
          </Link>
        </Banner>
      )}

      <div className="grid items-start gap-7 lg:grid-cols-[minmax(0,1fr)_340px]">
        {paso === 0 ? (
          <Card key="p0" className="step-in gap-6">
            <div className="flex flex-col gap-5">
              <div>
                <h2 className="text-[24px]">¿Qué apartamento quieres?</h2>
                <p className="mt-1 text-[14px]">
                  Elige la tipología, la torre y el número. Hay {libres.length}{" "}
                  disponibles de {o.unidades?.length}.
                </p>
              </div>
              <div className={grid}>
                <Field label="Tipología">
                  {(id) => (
                    <Select
                      id={id}
                      value={tipo}
                      onChange={(e) => {
                        setTipo(e.target.value)
                        setMonto(null)
                      }}
                    >
                      {tipologias.map((t) => (
                        <option key={t.name} value={t.name}>
                          {t.name} · {t.area} m² · {t.beds} hab.
                        </option>
                      ))}
                    </Select>
                  )}
                </Field>
                <Field label="Torre">
                  {(id) => (
                    <Select
                      id={id}
                      value={String(enTorre)}
                      onChange={(e) => {
                        setTorre(Number(e.target.value))
                        setMonto(null)
                      }}
                    >
                      {torres.map((t) => (
                        <option key={t} value={t}>
                          Torre {t}
                        </option>
                      ))}
                    </Select>
                  )}
                </Field>
                <Field
                  label="Apartamento"
                  hint={
                    o.pisosAltos
                      ? `Desde el piso ${o.pisosAltos.desde} cuesta más.`
                      : undefined
                  }
                >
                  {(id) => (
                    <Select
                      id={id}
                      value={unidad.apto}
                      onChange={(e) => {
                        setApto(e.target.value)
                        setMonto(null)
                      }}
                    >
                      {deTorre.map((u) => (
                        <option key={u.apto} value={u.apto}>
                          {u.apto} · piso {u.piso}
                        </option>
                      ))}
                    </Select>
                  )}
                </Field>
              </div>
              <Rows
                items={[
                  ["Apartamento", nombre],
                  ["Precio publicado", formatCOP(unidad.precio)],
                ]}
              />
            </div>

            <div className="flex flex-col gap-2.5">
              <b>¿A qué precio?</b>
              <RadioTiles<Modo>
                label="Precio"
                cols={2}
                value={modo}
                onChange={setModo}
                options={[
                  {
                    value: "precio",
                    title: "Precio publicado",
                    text: "Lo separas de una vez.",
                    icon: <Wallet aria-hidden />,
                  },
                  {
                    value: "oferta",
                    title: "Ofrecer otro",
                    text: "La constructora responde.",
                    icon: <Tag aria-hidden />,
                  },
                ]}
              />
            </div>

            {modo === "oferta" && (
              <div className={grid}>
                <Field
                  label="Tu oferta"
                  error={intento ? errorMonto : undefined}
                  hint={`${diferenciaPct(monto, unidad.precio)}.`}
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
                      {VIGENCIAS.map((p) => (
                        <option key={p}>{p}</option>
                      ))}
                    </Select>
                  )}
                </Field>
              </div>
            )}

            <Field
              label="Cuota inicial"
              hint={`El proyecto pide mínimo el ${pct(plan.cuotaInicial)}, en ${plan.cuotas} cuotas.`}
            >
              {(id) => (
                <Select
                  id={id}
                  value={String(inicial)}
                  onChange={(e) => setInicial(Number(e.target.value))}
                >
                  {opcionesInicial(plan).map((x) => (
                    <option key={x} value={String(x)}>
                      {pct(x)} del precio
                    </option>
                  ))}
                </Select>
              )}
            </Field>

            <div className="flex flex-col gap-2.5">
              <b>¿Cómo pagas el saldo al recibir?</b>
              <RadioTiles<FormaPago>
                label="Pago del saldo"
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
                    text: "Lo pides antes de la entrega.",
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

            {modo === "oferta" && (
              <Field label="Mensaje para la constructora (opcional)">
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
            )}

            <div className="flex items-center justify-between gap-3 border-t border-border pt-5 max-sm:flex-col-reverse max-sm:items-stretch">
              <Link
                href={ficha}
                className={buttonVariants({ variant: "outline" })}
              >
                Cancelar
              </Link>
              <Button
                onClick={() => {
                  setIntento(true)
                  if (!errorMonto) setPaso(1)
                }}
              >
                Continuar
              </Button>
            </div>
          </Card>
        ) : (
          <Card key="p1" className="step-in gap-6">
            <div>
              <h2 className="text-[24px]">
                {modo === "precio" ? "Revisa tu compra" : "Revisa tu oferta"}
              </h2>
              <p className="mt-1 text-[14px]">
                {modo === "precio"
                  ? "Después pagas la separación. El apartamento se bloquea cuando llega el pago."
                  : "La constructora puede aceptarla, contraofertar o rechazarla."}
              </p>
            </div>
            {(
              [
                [
                  "Apartamento",
                  [
                    ["Proyecto", o.name],
                    ["Apartamento", nombre],
                    ["Entrega", o.entrega ?? ""],
                  ],
                ],
                [
                  "Precio",
                  modo === "precio"
                    ? [["Precio publicado", formatCOP(monto)]]
                    : [
                        ["Tu oferta", formatCOP(monto)],
                        ["Precio publicado", formatCOP(unidad.precio)],
                        ["Vigencia", vigencia],
                        [
                          "Mensaje",
                          mensaje.trim() ? "Incluido" : "Sin mensaje",
                        ],
                      ],
                ],
                [
                  "Plan de pago",
                  [
                    ["Separación", formatCOP(v.separacion)],
                    [
                      `Resto de la cuota inicial (${pct(inicial)})`,
                      `${plan.cuotas} cuotas de ${formatCOP(v.cuota)}`,
                    ],
                    [
                      "Saldo al recibir",
                      `${formatCOP(v.entrega)} · ${formaPagoLabel[pago].toLowerCase()}`,
                    ],
                  ],
                ],
              ] as [string, [string, string][]][]
            ).map(([titulo, filas]) => (
              <section
                key={titulo}
                className="rounded-xl border border-border p-5"
              >
                <div className="mb-1 flex items-center justify-between">
                  <b className="text-lg">{titulo}</b>
                  <button
                    type="button"
                    onClick={() => setPaso(0)}
                    className="cursor-pointer font-semibold underline"
                  >
                    Cambiar
                  </button>
                </div>
                <Rows items={filas} />
              </section>
            ))}

            <label className="flex items-start gap-3">
              <Checkbox
                checked={acepta}
                onCheckedChange={(x) => setAcepta(x === true)}
                aria-label="Acepto las condiciones"
              />
              <span>
                Entiendo que el apartamento sigue disponible para otras personas
                hasta que pague la separación. Al continuar aceptas los{" "}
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
                onClick={() => conIdentidad(confirmar)}
              >
                {modo === "precio" ? "Ir a la separación" : "Enviar oferta"}
              </Button>
            </div>
          </Card>
        )}

        <aside className="flex flex-col gap-5 lg:sticky lg:top-6">
          <OfertableCard
            o={o}
            extra={[
              ["Tu apartamento", nombre],
              ["Separación", formatCOP(v.separacion)],
              [`${plan.cuotas} cuotas de`, formatCOP(v.cuota)],
              ["Saldo al recibir", formatCOP(v.entrega)],
            ]}
          />
          <Note title="La separación hace parte del precio">
            Se descuenta de la cuota inicial y va a la fiducia del proyecto.
          </Note>
        </aside>
      </div>
    </>
  )
}
