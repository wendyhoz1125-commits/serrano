"use client"

import { useRouter } from "next/navigation"
import { useState } from "react"

import {
  AvisoErrores,
  ErroresDeCampos,
  Field,
  MoneyInput,
  Select,
  useMarcas as useMarcasCampos,
  type ErroresCampos,
} from "@/components/platform/campos"
import {
  Ayuda,
  Datos,
  g2,
  g3,
  Resumen,
  Seccion,
  Segmentado,
  Valor,
} from "@/components/platform/formulario"
import {
  BackLink,
  Banner,
  Note,
  OfertableCard,
  Opcional,
  PageHead,
} from "@/components/platform/parts"
import { Pasos } from "@/components/platform/pasos"
import { conIdentidad } from "@/components/site/access-modal"
import Link from "@/components/site/link"
import { Button, buttonVariants } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Checkbox } from "@/components/ui/checkbox"
import { Label } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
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

const formas: [FormaPago, string][] = [
  ["contado", "Pagas el saldo con recursos propios."],
  ["credito", "Lo pides antes de la entrega."],
  ["mixto", "Una parte con recursos propios y otra con crédito."],
]
const modos = { precio: "Precio publicado", oferta: "Ofrecer otro precio" }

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

  const tipo = (tipologias.find((t) => t.name === tipoElegido) ?? tipologias[0])
    ?.name
  /* Si en esa torre no queda ninguna de la tipología, muestra las de otra torre. */
  const deTipo = libres.filter((u) => u.tipologia === tipo)
  const torres = [...new Set(deTipo.map((u) => u.torre))].sort((a, b) => a - b)
  const enTorre = torres.includes(torre) ? torre : torres[0]
  const deTorre = deTipo.filter((u) => u.torre === enTorre)
  const unidad = deTorre.find((u) => u.apto === apto) ?? deTorre[0]
  const ficha = `/proyectos/${o.id}`
  const publicado = unidad?.precio ?? 0
  const monto =
    modo === "precio"
      ? publicado
      : (montoEditado ?? Math.round((publicado * 0.97) / 1_000_000) * 1_000_000)
  const pendientes: ErroresCampos =
    monto <= plan.separacion
      ? { "cu-monto": "Escribe un valor mayor que la separación." }
      : {}
  const { errores, marcar, limpiar } = useMarcasCampos(pendientes)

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
      <Pasos label="Pasos de la compra" pasos={pasos} paso={paso} />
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

      <div className="grid items-start gap-5 lg:grid-cols-[minmax(0,1fr)_300px]">
        {paso === 0 ? (
          <Card key="p0" className="step-in min-w-0 gap-5 p-5 sm:p-6">
            <div className="flex flex-col gap-1">
              <h2 className="text-2xl leading-tight">
                ¿Qué apartamento quieres?
              </h2>
              <p className="text-muted-foreground">
                Elige la tipología, la torre y el número. Hay {libres.length}{" "}
                disponibles de {o.unidades?.length}.
              </p>
            </div>

            <ErroresDeCampos value={errores}>
              <Seccion titulo="Apartamento">
                <div className={g3}>
                  <Field>
                    <Label htmlFor="cu-tipo">Tipología</Label>
                    <Select
                      id="cu-tipo"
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
                  </Field>
                  <Field>
                    <Label htmlFor="cu-torre">Torre</Label>
                    <Select
                      id="cu-torre"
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
                  </Field>
                  <Field>
                    <Label htmlFor="cu-apto">Apartamento</Label>
                    <Select
                      id="cu-apto"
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
                    {o.pisosAltos && (
                      <Ayuda>
                        Desde el piso {o.pisosAltos.desde} cuesta más.
                      </Ayuda>
                    )}
                  </Field>
                </div>
              </Seccion>

              <Seccion titulo="Precio">
                <Field>
                  <Label>¿A qué precio?</Label>
                  <Segmentado
                    label="Precio"
                    value={modos[modo]}
                    onChange={(l) =>
                      setModo(l === modos.precio ? "precio" : "oferta")
                    }
                    options={[modos.precio, modos.oferta]}
                  />
                  <Ayuda>
                    {modo === "precio"
                      ? "Lo separas de una vez."
                      : "La constructora la acepta, contraoferta o rechaza."}
                  </Ayuda>
                </Field>
                <div className={g3}>
                  <Field>
                    <Label htmlFor="cu-publicado">Precio publicado</Label>
                    <Valor id="cu-publicado">{formatCOP(publicado)}</Valor>
                  </Field>
                  {modo === "oferta" && (
                    <>
                      <Field campo="cu-monto">
                        <Label htmlFor="cu-monto">Valor que ofreces</Label>
                        <MoneyInput
                          id="cu-monto"
                          value={monto}
                          onChange={setMonto}
                        />
                        {monto > 0 && (
                          <Ayuda>
                            {diferenciaPct(monto, publicado)} publicado.
                          </Ayuda>
                        )}
                      </Field>
                      <Field>
                        <Label htmlFor="cu-vigencia">Tu oferta vale por</Label>
                        <Select
                          id="cu-vigencia"
                          value={vigencia}
                          onChange={(e) => setVigencia(e.target.value)}
                        >
                          {VIGENCIAS.map((p) => (
                            <option key={p}>{p}</option>
                          ))}
                        </Select>
                        <Ayuda>Después se vence sola.</Ayuda>
                      </Field>
                    </>
                  )}
                </div>
              </Seccion>

              <Seccion titulo="Plan de pago">
                <div className={g2}>
                  <Field>
                    <Label htmlFor="cu-inicial">Cuota inicial</Label>
                    <Select
                      id="cu-inicial"
                      value={String(inicial)}
                      onChange={(e) => setInicial(Number(e.target.value))}
                    >
                      {opcionesInicial(plan).map((x) => (
                        <option key={x} value={String(x)}>
                          {pct(x)} del precio
                        </option>
                      ))}
                    </Select>
                    <Ayuda>
                      Mínimo el {pct(plan.cuotaInicial)}, en {plan.cuotas}{" "}
                      cuotas.
                    </Ayuda>
                  </Field>
                  <Field>
                    <Label>¿Cómo pagas el saldo al recibir?</Label>
                    <Segmentado
                      label="Pago del saldo"
                      value={formaPagoLabel[pago]}
                      onChange={(l) =>
                        setPago(
                          formas.find(([f]) => formaPagoLabel[f] === l)![0]
                        )
                      }
                      options={formas.map(([f]) => formaPagoLabel[f])}
                    />
                    <Ayuda>{formas.find(([f]) => f === pago)![1]}</Ayuda>
                  </Field>
                </div>
                {modo === "oferta" && (
                  <Field>
                    <Label htmlFor="cu-mensaje">
                      Mensaje para la constructora
                      <Opcional />
                    </Label>
                    <Textarea
                      id="cu-mensaje"
                      value={mensaje}
                      onChange={(e) => setMensaje(e.target.value)}
                    />
                  </Field>
                )}
              </Seccion>
            </ErroresDeCampos>

            <AvisoErrores errores={errores} />

            <div className="flex items-center justify-between gap-3 border-t border-border pt-5 max-sm:flex-col-reverse max-sm:items-stretch">
              <Link
                href={ficha}
                className={buttonVariants({ variant: "ghost" })}
              >
                Cancelar
              </Link>
              <Button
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
              <h2 className="text-2xl leading-tight">
                {modo === "precio" ? "Revisa tu compra" : "Revisa tu oferta"}
              </h2>
              <p className="text-muted-foreground">
                {modo === "precio"
                  ? "Después pagas la separación. El apartamento se bloquea cuando llega el pago."
                  : "La constructora puede aceptarla, contraofertar o rechazarla."}
              </p>
            </div>
            <div className="flex flex-col gap-3">
              <Resumen titulo="Apartamento" paso={0} ir={setPaso}>
                <Datos
                  items={[
                    ["Proyecto", o.name],
                    ["Apartamento", nombre],
                    ["Entrega", o.entrega ?? ""],
                  ]}
                />
              </Resumen>
              <Resumen titulo="Precio" paso={0} ir={setPaso}>
                <Datos
                  items={
                    modo === "precio"
                      ? [["Precio publicado", formatCOP(monto)]]
                      : [
                          ["Valor que ofreces", formatCOP(monto)],
                          ["Precio publicado", formatCOP(publicado)],
                          ["Vale por", vigencia],
                          ["Mensaje", mensaje.trim() || "Sin mensaje"],
                        ]
                  }
                />
              </Resumen>
              <Resumen titulo="Plan de pago" paso={0} ir={setPaso}>
                <Datos
                  items={[
                    ["Separación", formatCOP(v.separacion)],
                    [
                      `Resto de la cuota inicial (${pct(inicial)})`,
                      `${plan.cuotas} cuotas de ${formatCOP(v.cuota)}`,
                    ],
                    [
                      "Saldo al recibir",
                      `${formatCOP(v.entrega)} · ${formaPagoLabel[pago].toLowerCase()}`,
                    ],
                  ]}
                />
              </Resumen>
            </div>

            <label className="flex items-start gap-3 text-sm">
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
              <Button variant="ghost" onClick={() => setPaso(0)}>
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

        <aside className="flex flex-col gap-4 lg:sticky lg:top-6">
          <OfertableCard
            o={o}
            extra={[
              ["Apartamento", nombre],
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
