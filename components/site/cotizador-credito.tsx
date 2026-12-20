"use client"

import { CircleAlert } from "lucide-react"
import { useState } from "react"

import { Cotizador, Pregunta } from "@/components/site/cotizadores"
import Link from "@/components/site/link"
import { Button, buttonVariants } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import {
  campoOscuro,
  Field,
  Input,
  Label,
  PhoneInput,
  Select,
} from "@/components/ui/input"
import { formatCOP } from "@/lib/format"
import { useNombre } from "@/lib/session"
import { cn } from "@/lib/utils"

/* Cotización inicial de crédito. Tasas, porcentajes y mínimos son de ejemplo: los confirma la entidad. */

type Para = "vivienda" | "leasing" | "libre"

const condiciones = {
  vivienda: {
    nombre: "Crédito hipotecario",
    tasa: 0.12,
    financia: 0.7,
    montoMin: 30_000_000,
    plazos: ["5", "10", "15", "20", "25", "30"],
    plazo: "20",
  },
  leasing: {
    nombre: "Leasing habitacional",
    tasa: 0.125,
    financia: 0.8,
    montoMin: 30_000_000,
    plazos: ["5", "10", "15", "20"],
    plazo: "15",
  },
  libre: {
    nombre: "Libre inversión",
    tasa: 0.22,
    financia: 1,
    montoMin: 5_000_000,
    plazos: ["1", "3", "5", "7"],
    plazo: "5",
  },
}
const VALOR_MIN = 70_000_000
const INGRESOS_MIN = 2_000_000

function cuotaMensual(monto: number, tasaAnual: number, anos: number) {
  const i = Math.pow(1 + tasaAnual, 1 / 12) - 1
  return (monto * i) / (1 - Math.pow(1 + i, -12 * anos))
}

const pesos = (x: number) => formatCOP(Math.round(x / 1000) * 1000)
const millones = (x: number) => `$ ${x / 1_000_000} millones`
const soloDigitos = (s: string) => s.replace(/\D/g, "")

/* Sobre la franja oscura, el rojo solo se lee como fondo: el mensaje va en blanco sobre `destructive-strong`. */
const campo = cn(
  campoOscuro,
  "aria-invalid:border-2 aria-invalid:border-destructive aria-invalid:hover:border-destructive"
)

function Campo({
  id,
  label,
  error,
  className,
  children,
}: {
  id: string
  label: string
  error?: string
  className?: string
  children: React.ReactNode
}) {
  return (
    <Field className={cn("min-w-0 gap-1.5", className)}>
      <Label htmlFor={id} className="text-white">
        {label}
      </Label>
      {children}
      {error && (
        <span
          id={`${id}-nota`}
          role="alert"
          className="flex w-fit gap-1.5 rounded-md bg-destructive-strong px-2 py-1 text-sm font-semibold text-white"
        >
          <CircleAlert aria-hidden className="mt-0.5 size-4 flex-none" />
          {error}
        </span>
      )}
    </Field>
  )
}

export function CotizadorCredito() {
  const sesion = useNombre()
  const [para, setPara] = useState<Para>("vivienda")
  const [valor, setValor] = useState("")
  const [monto, setMonto] = useState("")
  const [plazo, setPlazo] = useState(condiciones.vivienda.plazo)
  const [ingresos, setIngresos] = useState("")
  const [nombre, setNombre] = useState("")
  const [correo, setCorreo] = useState("")
  const [celular, setCelular] = useState("")
  const [acepta, setAcepta] = useState(false)
  const [intento, setIntento] = useState(false)

  const c = condiciones[para]
  const libre = para === "libre"
  const tope = Math.floor(Number(valor) * c.financia)

  const errores: Record<string, string> = {}
  if (!libre && Number(valor) < VALOR_MIN)
    errores.valor = `No puede ser menos de ${millones(VALOR_MIN)}.`
  if (Number(monto) < c.montoMin)
    errores.monto = `No puede ser menos de ${millones(c.montoMin)}.`
  else if (!libre && !errores.valor && Number(monto) > tope)
    errores.monto = `Máximo ${pesos(tope)} (${c.financia * 100} % del valor).`
  if (Number(ingresos) < INGRESOS_MIN)
    errores.ingresos = `No pueden ser menos de ${millones(INGRESOS_MIN)}.`
  if (!sesion) {
    if (nombre.trim().length < 3) errores.nombre = "Escribe tu nombre."
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(correo.trim()))
      errores.correo = "Escribe un correo válido."
    if (soloDigitos(celular).length !== 10)
      errores.celular = "Escribe un celular de 10 dígitos."
    if (!acepta) errores.acepta = "Acepta la política para continuar."
  }

  const listo = intento && Object.keys(errores).length === 0
  const cuota = listo ? cuotaMensual(Number(monto), c.tasa, Number(plazo)) : 0
  const alcanza = cuota <= Number(ingresos) * 0.3

  /* El error sale mientras se escribe; un campo vacío solo se marca al pedir la cotización. */
  const escrito: Record<string, string> = {
    valor,
    monto,
    ingresos,
    nombre,
    correo,
    celular,
  }
  const ver = (k: string) => (intento || escrito[k] ? errores[k] : undefined)
  const atributos = (k: string) => ({
    id: `cot-${k}`,
    "aria-invalid": ver(k) ? true : undefined,
    "aria-describedby": ver(k) ? `cot-${k}-nota` : undefined,
  })
  const dinero = (v: string, set: (x: string) => void) => ({
    inputMode: "numeric" as const,
    autoComplete: "off",
    placeholder: "$ 0",
    className: campo,
    value: v ? formatCOP(Number(v)) : "",
    onChange: (e: React.ChangeEvent<HTMLInputElement>) =>
      set(soloDigitos(e.target.value).slice(0, 11)),
  })

  function cambiarTipo(v: Para) {
    setPara(v)
    setPlazo(condiciones[v].plazo)
    setIntento(false)
  }

  function cotizar(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setIntento(true)
    const primero = Object.keys(errores)[0]
    if (primero)
      document
        .querySelector<HTMLElement>(
          primero === "acepta" ? "[data-cot-acepta]" : `#cot-${primero}`
        )
        ?.focus()
  }

  const acceso = "/acceso?modo=login&volver=/plataforma/creditos/nueva"

  return (
    <Cotizador
      alinearArriba
      titulo="¿Cuánto pagaría de cuota?"
      texto="Completa estos datos y te damos una cotización inicial."
      resultado={
        <>
          <div>
            <p className="text-xs font-semibold tracking-[0.06em] uppercase">
              Tu cuota sería cerca de
            </p>
            <p className="mt-1 text-[28px] leading-tight font-bold">
              {listo ? pesos(cuota) : "$ —"}{" "}
              <small className="text-sm font-medium">al mes</small>
            </p>
          </div>
          {listo ? (
            <>
              <dl className="text-sm">
                {[
                  ["Te prestan", pesos(Number(monto))],
                  ...(libre
                    ? []
                    : [
                        ["Cuota inicial", pesos(Number(valor) - Number(monto))],
                      ]),
                  ["Plazo", `${plazo} ${plazo === "1" ? "año" : "años"}`],
                  ["Ingresos sugeridos", pesos(cuota / 0.3)],
                ].map(([k, v]) => (
                  <div
                    key={k}
                    className="flex justify-between gap-3 border-t border-[#d5d9dd] py-2 whitespace-nowrap"
                  >
                    <dt>{k}</dt>
                    <dd className="font-bold">{v}</dd>
                  </div>
                ))}
              </dl>
              <p className="text-sm font-semibold">
                {alcanza
                  ? "✓ Con tus ingresos, la cuota se ve posible."
                  : "La cuota supera el 30 % de tus ingresos. Prueba con menos monto o más plazo."}
              </p>
              <Link
                href={sesion ? "/plataforma/creditos/nueva" : acceso}
                className={cn(buttonVariants(), "w-full")}
              >
                Solicita crédito
              </Link>
            </>
          ) : (
            <p className="text-sm">
              Completa los datos y pulsa «Ver cotización».
            </p>
          )}
          <p className="text-center text-xs text-[#50555a]">
            Valor aproximado, lo confirma la entidad.
          </p>
        </>
      }
    >
      <form
        noValidate
        onSubmit={cotizar}
        className="@container flex flex-col gap-6"
      >
        <fieldset className="flex min-w-0 gap-0.5 rounded-lg border border-white/25 bg-black/45 p-0.5">
          <legend className="sr-only">Tipo de crédito</legend>
          {(
            [
              ["vivienda", "Hipotecario"],
              ["leasing", "Leasing"],
              ["libre", "Libre inversión"],
            ] as const
          ).map(([v, l]) => (
            <label
              key={v}
              className="flex min-h-9 flex-auto cursor-pointer items-center justify-center rounded-md px-1 text-sm font-semibold whitespace-nowrap text-[#e4e7ea] hover:bg-white/15 has-checked:bg-white has-checked:text-[#1a1c1e] has-focus-visible:outline-3 has-focus-visible:outline-offset-2 has-focus-visible:outline-white sm:px-3 @max-[270px]:text-xs"
            >
              <input
                type="radio"
                name="para"
                checked={para === v}
                onChange={() => cambiarTipo(v)}
                className="sr-only"
              />
              {l}
            </label>
          ))}
        </fieldset>

        <Pregunta titulo="Tu crédito">
          <div className="grid items-start gap-4 @md:grid-cols-2">
            {!libre && (
              <Campo
                id="cot-valor"
                label="Valor del inmueble"
                error={ver("valor")}
              >
                <Input {...atributos("valor")} {...dinero(valor, setValor)} />
              </Campo>
            )}
            <Campo id="cot-monto" label="Monto a prestar" error={ver("monto")}>
              <Input {...atributos("monto")} {...dinero(monto, setMonto)} />
            </Campo>
            <Campo id="cot-plazo" label="Plazo">
              <Select
                key={para}
                id="cot-plazo"
                value={plazo}
                onChange={(e) => setPlazo(e.target.value)}
                className={campo}
              >
                {c.plazos.map((a) => (
                  <option key={a} value={a}>
                    {a} {a === "1" ? "año" : "años"}
                  </option>
                ))}
              </Select>
            </Campo>
            <Campo
              id="cot-ingresos"
              label="Ingresos al mes"
              className={libre ? "@md:col-span-2" : undefined}
              error={ver("ingresos")}
            >
              <Input
                {...atributos("ingresos")}
                {...dinero(ingresos, setIngresos)}
              />
            </Campo>
          </div>
        </Pregunta>

        {!sesion && (
          <Pregunta titulo="Tus datos">
            <div className="grid items-start gap-4 @md:grid-cols-2">
              <Campo
                id="cot-nombre"
                label="Nombre completo"
                error={ver("nombre")}
                className="@md:col-span-2"
              >
                <Input
                  {...atributos("nombre")}
                  autoComplete="name"
                  value={nombre}
                  onChange={(e) => setNombre(e.target.value)}
                  className={campo}
                />
              </Campo>
              <Campo id="cot-correo" label="Correo" error={ver("correo")}>
                <Input
                  {...atributos("correo")}
                  type="email"
                  autoComplete="email"
                  value={correo}
                  onChange={(e) => setCorreo(e.target.value)}
                  className={campo}
                />
              </Campo>
              <Campo id="cot-celular" label="Celular" error={ver("celular")}>
                <PhoneInput
                  {...atributos("celular")}
                  campo={campo}
                  value={celular}
                  onChange={(e) => setCelular(e.target.value)}
                />
              </Campo>
            </div>
            <div className="mt-4 flex items-center gap-2.5">
              <Checkbox
                id="cot-acepta"
                data-cot-acepta
                checked={acepta}
                onCheckedChange={(v) => setAcepta(v === true)}
                aria-invalid={ver("acepta") ? true : undefined}
                className="border-white data-checked:border-white data-checked:bg-white data-checked:text-[#1a1c1e]"
              />
              <label
                htmlFor="cot-acepta"
                className="text-sm whitespace-nowrap text-white"
              >
                {/* En pantallas muy angostas se acorta para no pasar a dos renglones. */}
                Acepto <span className="@max-[340px]:sr-only">la </span>
                <Link
                  href="/politica-de-datos"
                  target="_blank"
                  className="font-semibold underline"
                >
                  <span className="@max-[340px]:sr-only">política de </span>
                  tratamiento de datos
                </Link>
              </label>
            </div>
            {ver("acepta") && (
              <p
                role="alert"
                className="mt-1.5 flex w-fit gap-1.5 rounded-md bg-destructive-strong px-2 py-1 text-sm font-semibold text-white"
              >
                <CircleAlert aria-hidden className="mt-0.5 size-4 flex-none" />
                {ver("acepta")}
              </p>
            )}
          </Pregunta>
        )}

        <Button type="submit" className="w-full cursor-pointer sm:w-fit">
          Ver cotización
        </Button>
      </form>
    </Cotizador>
  )
}
