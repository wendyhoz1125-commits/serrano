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
import { useNombre } from "@/lib/session"
import { cn } from "@/lib/utils"

/* Cotización inicial de seguro. Tasas y mínimos son de ejemplo: los confirma la aseguradora. */

type Seguro = "hogar" | "incendio" | "vida"
type Proteccion = "inmueble" | "contenidos" | "ambos"

/* Prima mensual sobre el valor asegurado. */
const TASA = {
  hogar: 0.000375,
  contenidos: 0.0006,
  incendio: 0.000225,
  vida: 0.0005,
}
const VALOR_MIN = 70_000_000
const CONTENIDOS_MIN = 10_000_000
const SALDO_MIN = 20_000_000

const cubre: Record<Seguro, string> = {
  hogar: "Te ayuda a reparar tu casa y a reponer lo que hay dentro.",
  incendio:
    "Te ayuda a reconstruir si un incendio o un desastre natural daña tu inmueble.",
  vida: "Paga lo que debas del crédito y tu familia se queda sin esa deuda.",
}

const ciudades = [
  "Bucaramanga",
  "Floridablanca",
  "Girón",
  "Piedecuesta",
  "Bogotá",
  "Medellín",
  "Cali",
  "Otra ciudad",
]

export function CotizadorSeguro() {
  const sesion = useNombre()
  const contacto = useContacto(sesion)
  const [seguro, setSeguro] = useState<Seguro>("hogar")
  const [proteccion, setProteccion] = useState<Proteccion>("ambos")
  const [tipo, setTipo] = useState("Casa")
  const [ciudad, setCiudad] = useState("Bucaramanga")
  const [valor, setValor] = useState("")
  const [contenidos, setContenidos] = useState("")
  const [saldo, setSaldo] = useState("")
  const [anos, setAnos] = useState("15")
  const [intento, setIntento] = useState(false)

  const vida = seguro === "vida"
  const hogar = seguro === "hogar"
  const conInmueble = !vida && !(hogar && proteccion === "contenidos")
  const conContenidos = hogar && proteccion !== "inmueble"

  const errores: Record<string, string> = {}
  if (conInmueble && Number(valor) < VALOR_MIN)
    errores.valor = `No puede ser menos de ${millones(VALOR_MIN)}.`
  if (conContenidos && Number(contenidos) < CONTENIDOS_MIN)
    errores.contenidos = `No puede ser menos de ${millones(CONTENIDOS_MIN)}.`
  if (vida && Number(saldo) < SALDO_MIN)
    errores.saldo = `No puede ser menos de ${millones(SALDO_MIN)}.`
  Object.assign(errores, contacto.errores)

  const listo = intento && Object.keys(errores).length === 0
  const asegurado = vida
    ? Number(saldo)
    : (conInmueble ? Number(valor) : 0) +
      (conContenidos ? Number(contenidos) : 0)
  const mes = vida
    ? Number(saldo) * TASA.vida
    : (conInmueble ? Number(valor) * TASA[hogar ? "hogar" : "incendio"] : 0) +
      (conContenidos ? Number(contenidos) * TASA.contenidos : 0)

  const { ver, atributos } = avisos(
    errores,
    { valor, contenidos, saldo, ...contacto.escrito },
    intento
  )

  function cambiarSeguro(v: Seguro) {
    setSeguro(v)
    setIntento(false)
  }

  function cotizar(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setIntento(true)
    enfocarPrimero(errores)
  }

  const solicitud = `/plataforma/proteccion/cotizar?seguro=${seguro}`
  const acceso = `/acceso?modo=login&volver=${encodeURIComponent(solicitud)}`
  /* Con un solo campo de valor en la fila, ocupa todo el ancho. */
  const valorSolo = !(conInmueble && conContenidos)

  return (
    <Cotizador
      titulo="¿Cuánto me costaría un seguro?"
      texto="Completa estos datos y te damos una cotización inicial."
      resultado={
        <>
          <div>
            <p className="text-xs font-semibold tracking-[0.06em] uppercase">
              Pagarías cerca de
            </p>
            <p className="mt-1 text-[28px] leading-tight font-bold">
              {listo ? pesos(mes) : "$ —"}{" "}
              <small className="text-sm font-medium">al mes</small>
            </p>
          </div>
          {listo ? (
            <>
              <dl className="text-sm">
                {[
                  ["Valor asegurado", pesos(asegurado)],
                  ["Al año", pesos(mes * 12)],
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
              <p className="text-sm">{cubre[seguro]}</p>
              <Link
                href={sesion ? solicitud : acceso}
                hrefPlataforma={solicitud}
                className={cn(buttonVariants(), "w-full")}
              >
                Solicita seguro
              </Link>
            </>
          ) : (
            <p className="text-sm">
              Completa los datos y pulsa «Ver cotización».
            </p>
          )}
          <p className="text-center text-xs text-[#50555a]">
            Valor aproximado, lo confirma la aseguradora.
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
          titulo="Tipo de seguro"
          name="seguro"
          valor={seguro}
          onChange={cambiarSeguro}
          opciones={[
            ["hogar", "Hogar"],
            ["incendio", "Desastres"],
            ["vida", "Vida deudor"],
          ]}
        />

        <Pregunta titulo={vida ? "Tu crédito" : "Tu inmueble"}>
          <div className="grid items-start gap-4 @md:grid-cols-2">
            {!vida && (
              <>
                <Campo id="cot-tipo" label="Tipo de inmueble">
                  <Select
                    id="cot-tipo"
                    value={tipo}
                    onChange={(e) => setTipo(e.target.value)}
                    className={campo}
                  >
                    <option value="Casa">Casa</option>
                    <option value="Apartamento">Apartamento</option>
                    <option value="Otro">Otro</option>
                  </Select>
                </Campo>
                <Campo id="cot-ciudad" label="Ciudad">
                  <Select
                    id="cot-ciudad"
                    value={ciudad}
                    onChange={(e) => setCiudad(e.target.value)}
                    className={campo}
                  >
                    {ciudades.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </Select>
                </Campo>
              </>
            )}
            {hogar && (
              <Campo
                id="cot-proteccion"
                label="Qué proteger"
                className="@md:col-span-2"
              >
                <Select
                  id="cot-proteccion"
                  value={proteccion}
                  onChange={(e) => setProteccion(e.target.value as Proteccion)}
                  className={campo}
                >
                  <option value="ambos">Inmueble y contenidos</option>
                  <option value="inmueble">Solo el inmueble</option>
                  <option value="contenidos">Solo los contenidos</option>
                </Select>
              </Campo>
            )}
            {conInmueble && (
              <Campo
                id="cot-valor"
                label="Valor del inmueble"
                error={ver("valor")}
                className={valorSolo ? "@md:col-span-2" : undefined}
              >
                <Input {...atributos("valor")} {...dinero(valor, setValor)} />
              </Campo>
            )}
            {conContenidos && (
              <Campo
                id="cot-contenidos"
                label="Valor de contenidos"
                error={ver("contenidos")}
                className={valorSolo ? "@md:col-span-2" : undefined}
              >
                <Input
                  {...atributos("contenidos")}
                  {...dinero(contenidos, setContenidos)}
                />
              </Campo>
            )}
            {vida && (
              <>
                <Campo
                  id="cot-saldo"
                  label="Saldo del crédito"
                  error={ver("saldo")}
                >
                  <Input {...atributos("saldo")} {...dinero(saldo, setSaldo)} />
                </Campo>
                <Campo id="cot-anos" label="Años que faltan">
                  <Select
                    id="cot-anos"
                    value={anos}
                    onChange={(e) => setAnos(e.target.value)}
                    className={campo}
                  >
                    {["5", "10", "15", "20", "25", "30"].map((a) => (
                      <option key={a} value={a}>
                        {a} años
                      </option>
                    ))}
                  </Select>
                </Campo>
              </>
            )}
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
