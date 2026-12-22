"use client"

import { useState } from "react"

import {
  avisos,
  Campo,
  campo,
  DatosContacto,
  dinero,
  enfocarPrimero,
  millones,
  pesos,
  Segmentado,
  useContacto,
} from "@/components/site/cotizador-campos"
import { Cotizador, Pregunta } from "@/components/site/cotizadores"
import Link from "@/components/site/link"
import { Button, buttonVariants } from "@/components/ui/button"
import { Input, Select } from "@/components/ui/input"
import { cuotaMensual, guardarSimulacion } from "@/lib/creditos"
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

export function CotizadorCredito() {
  const sesion = useNombre()
  const contacto = useContacto(sesion)
  const [para, setPara] = useState<Para>("vivienda")
  const [valor, setValor] = useState("")
  const [monto, setMonto] = useState("")
  const [plazo, setPlazo] = useState(condiciones.vivienda.plazo)
  const [ingresos, setIngresos] = useState("")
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
  Object.assign(errores, contacto.errores)

  const listo = intento && Object.keys(errores).length === 0
  const cuota = listo ? cuotaMensual(Number(monto), c.tasa, Number(plazo)) : 0
  const alcanza = cuota <= Number(ingresos) * 0.3

  const { ver, atributos } = avisos(
    errores,
    { valor, monto, ingresos, ...contacto.escrito },
    intento
  )

  function cambiarTipo(v: Para) {
    setPara(v)
    setPlazo(condiciones[v].plazo)
    setIntento(false)
  }

  function cotizar(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setIntento(true)
    enfocarPrimero(errores)
  }

  const acceso = "/acceso?modo=login&volver=/plataforma/creditos/nueva"

  return (
    <Cotizador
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
                onClick={() =>
                  guardarSimulacion({
                    tipoCredito: {
                      vivienda: "Crédito de vivienda",
                      leasing: "Leasing habitacional",
                      libre: "Libre inversión",
                    }[para],
                    monto: Number(monto),
                    valor: libre ? 0 : Number(valor),
                    plazo,
                  })
                }
                className={cn(buttonVariants(), "w-full")}
              >
                Solicitar este crédito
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
        <Segmentado
          titulo="Tipo de crédito"
          name="para"
          valor={para}
          onChange={cambiarTipo}
          opciones={[
            ["vivienda", "Hipotecario"],
            ["leasing", "Leasing"],
            ["libre", "Libre inversión"],
          ]}
        />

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
          <DatosContacto contacto={contacto} ver={ver} atributos={atributos} />
        )}

        <Button type="submit" className="w-full cursor-pointer sm:w-fit">
          Ver cotización
        </Button>
      </form>
    </Cotizador>
  )
}
