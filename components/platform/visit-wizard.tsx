"use client"

import Link from "@/components/site/link"
import { Clock, MapPin, CalendarDays } from "lucide-react"
import { useEffect, useState } from "react"

import { CampoTipologia } from "@/components/platform/campo-tipologia"
import { DayPicker, HourPicker } from "@/components/platform/day-picker"
import {
  BackLink,
  Field,
  Note,
  OfertableCard,
  PageHead,
  ResultCard,
  Rows,
  Stepper,
  Timeline,
} from "@/components/platform/parts"
import { Button, buttonVariants } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Checkbox } from "@/components/ui/checkbox"
import { PhoneInput } from "@/components/ui/input"
import {
  CLAVE_AGENDA_PENDIENTE,
  CODIGO_VISITA,
  atiendeDueno,
  avisarHorarios,
  exigeCodigo,
  guardarVisita,
  horasCercanas,
  horasLibres,
  hora12,
  nombreDia,
  quitarVisita,
  quiereAviso,
  resultadoVisita,
  visitaAbierta,
  type AgendaPendiente,
  type Opcion,
  type ResultadoVisita,
  type Visita,
  asistentes,
} from "@/lib/agenda"
import { bloqueoOferta, type Bloqueo } from "@/lib/negociacion"
import type { Ofertable } from "@/lib/ofertas"
import { PLAZOS } from "@/lib/plazos"

/** Guarda la visita según quién atiende y devuelve cómo quedó. */
function registrar(
  o: Ofertable,
  dia: number,
  hora: string,
  personas: number,
  tipologia?: string
): ResultadoVisita {
  const r = resultadoVisita(o.id, dia, hora)
  const nombre = localStorage.getItem("serrano:nombre") || "Camila Rodríguez"
  guardarVisita({
    id: `mia-${o.id}`,
    dia,
    hora,
    tipo: "voy",
    estado: r === "confirmada" ? "confirmada" : "pendiente",
    quien: o.name,
    iniciales: o.name
      .split(" ")
      .slice(-2)
      .map((x) => x[0])
      .join("")
      .toUpperCase(),
    inmueble: o.name,
    inmuebleId: o.id,
    tipologia,
    personas,
    asistentes: asistentes(nombre, personas),
    corto: o.name.split(" ").at(-1) ?? o.name,
  })
  return r
}

const pasos = ["Día y hora", "Confirmar", "Listo"]

/** Agendar una visita: día y hora → confirmar → solicitud enviada. */
export function VisitWizard({ o }: { o: Ofertable }) {
  const [paso, setPaso] = useState(0)
  const [dia, setDia] = useState<number | null>(10)
  const [hora, setHora] = useState<string | null>("10:30")
  const [tipologia, setTipologia] = useState("")
  const [personas, setPersonas] = useState(2)
  const [telefono, setTelefono] = useState("300 555 0142")
  const [mensaje, setMensaje] = useState(
    o.kind === "proyecto"
      ? "Voy con mi pareja. Nos interesa ver el apartamento modelo."
      : "Voy con mi pareja. Nos interesa ver el jardín interior y la zona de garaje."
  )
  const [acepta, setAcepta] = useState(false)
  const [resultado, setResultado] = useState<ResultadoVisita>("solicitada")
  const [opciones, setOpciones] = useState<Opcion[]>([])
  const [abierta, setAbierta] = useState<Visita>()
  const [bloqueo, setBloqueo] = useState<Bloqueo>(null)
  const [necesitaCodigo, setNecesitaCodigo] = useState(false)
  const [codigo, setCodigo] = useState("")
  const [errorCodigo, setErrorCodigo] = useState("")
  const [avisado, setAvisado] = useState(false)

  /* El día y la hora ya se eligieron en la ficha: se pasa directo a confirmar. */
  /* eslint-disable react-hooks/set-state-in-effect -- lectura única de localStorage al montar */
  useEffect(() => {
    try {
      const raw = localStorage.getItem(CLAVE_AGENDA_PENDIENTE)
      if (!raw) return
      const p = JSON.parse(raw) as AgendaPendiente
      if (p.id !== o.id) return
      localStorage.removeItem(CLAVE_AGENDA_PENDIENTE)
      if (visitaAbierta(o.id)) return
      setDia(p.dia)
      setHora(p.hora)
      setTipologia(p.tipologia ?? "")
      /* En un proyecto falta la tipología si se guardó antes de pedirla. */
      if (o.kind !== "proyecto" || p.tipologia) setPaso(1)
    } catch {}
  }, [o.id, o.kind])

  useEffect(() => {
    const b = bloqueoOferta(o.id)
    setAbierta(visitaAbierta(o.id))
    setBloqueo(b === "abierta" ? null : b)
    setNecesitaCodigo(exigeCodigo())
    setAvisado(quiereAviso(o.id))
  }, [o.id])

  function terminar(d: number, h: string, n: number) {
    const r = registrar(o, d, h, n, tipologia || undefined)
    setDia(d)
    setHora(h)
    setResultado(r)
    setOpciones(r === "propuesta" ? horasCercanas(d, h) : [])
    setPaso(2)
  }

  function elegirOpcion(op: Opcion) {
    quitarVisita(`mia-${o.id}`)
    setDia(op.dia)
    setHora(op.hora)
    setResultado(
      registrar(o, op.dia, op.hora, personas, tipologia || undefined) ===
        "confirmada"
        ? "confirmada"
        : "solicitada"
    )
    setOpciones([])
  }

  function solicitar() {
    if (!dia || !hora) return
    if (necesitaCodigo && codigo.trim() !== CODIGO_VISITA) {
      setErrorCodigo(
        "El código no es correcto. Revisa el mensaje que te enviamos."
      )
      return
    }
    terminar(dia, hora, personas)
  }
  /* eslint-enable react-hooks/set-state-in-effect */
  const ficha = o.kind === "proyecto" ? `/proyectos/${o.id}` : `/ventas/${o.id}`
  const sala = o.kind === "proyecto" ? "la sala de ventas" : "el inmueble"
  const libres = dia ? horasLibres(dia) : []

  const cuando = dia && hora ? `${nombreDia(dia)}, ${hora12(hora)}` : ""

  if (paso === 2) {
    const propuesta = resultado === "propuesta" && opciones.length > 0
    const confirmada = resultado === "confirmada"
    return (
      <>
        <PageHead
          title={
            propuesta
              ? "Elige otra hora"
              : confirmada
                ? "Visita confirmada"
                : "Visita solicitada"
          }
          subtitle={
            propuesta
              ? "El asesor no está libre a la hora que pediste."
              : confirmada
                ? "El asesor ya la confirmó."
                : "Ya le avisamos a quien atiende."
          }
        />
        <Stepper steps={pasos} now={2} />
        {propuesta && (
          <Card className="gap-4">
            <h3 className="text-2xl">Las 3 horas libres más cercanas</h3>
            <div className="flex flex-wrap gap-3 max-sm:flex-col">
              {opciones.map((op) => (
                <Button
                  key={`${op.dia}-${op.hora}`}
                  variant="outline"
                  onClick={() => elegirOpcion(op)}
                >
                  {nombreDia(op.dia).replace(/^./, (c) => c.toUpperCase())},{" "}
                  {hora12(op.hora)}
                </Button>
              ))}
            </div>
          </Card>
        )}
        {!propuesta && (
          <ResultCard
            title={
              confirmada ? "Tu visita está confirmada" : "Solicitaste tu visita"
            }
            chip={`${o.name} · ${o.city}`}
            actions={
              <>
                <Link href="/plataforma/agenda" className={buttonVariants()}>
                  Ver mi agenda
                </Link>
                <Link
                  href={ficha}
                  className={buttonVariants({ variant: "outline" })}
                >
                  Seguir viendo
                </Link>
              </>
            }
          >
            {cuando}
            {tipologia && ` · ${tipologia}`}.{" "}
            {confirmada ? (
              <>
                <b>Confirmada por el asesor.</b> Te recordamos{" "}
                {PLAZOS.recordatorioVisita}, con la dirección exacta.
              </>
            ) : (
              <>
                <b>Todavía no está confirmada:</b> el dueño responde en 1 día
                hábil; si no responde, la atiende el asesor.
              </>
            )}
          </ResultCard>
        )}
        <div className="grid grid-cols-[repeat(auto-fit,minmax(min(100%,max(320px,calc(50%_-_10px))),1fr))] gap-5">
          <Card>
            <h3 className="text-2xl">Qué sigue</h3>
            <Timeline
              items={[
                {
                  state: "done",
                  title: "Solicitud enviada",
                  text: "Hoy, 8 de noviembre",
                },
                confirmada
                  ? {
                      state: "done" as const,
                      title: "Visita confirmada",
                      text: "El asesor tenía la hora libre",
                    }
                  : {
                      state: "now" as const,
                      title: "Quien atiende la confirma",
                      text: "El dueño responde en 1 día hábil; si no, el asesor",
                    },
                ...(confirmada
                  ? []
                  : [
                      {
                        state: "todo" as const,
                        title: "Visita confirmada",
                        text: "Te avisamos y recibes la dirección exacta",
                      },
                    ]),
                { state: "todo", title: "La visita", text: cuando },
              ]}
            />
          </Card>
          <Card>
            <h3 className="text-2xl">Mientras tanto</h3>
            <ul className="flex flex-col gap-2.5">
              {[
                "Te avisamos por correo y WhatsApp",
                "Puedes cambiar o cancelar hasta 2 horas antes, sin costo",
                "Si no pueden ese día, te proponen otro",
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
        title="Agendar visita"
        subtitle={`Paso ${paso + 1} de 3 · ${o.name}`}
        actions={<BackLink href={ficha}>Volver a la ficha</BackLink>}
      />
      <Stepper steps={pasos} now={paso} />

      <div className="grid items-start gap-7 lg:grid-cols-[minmax(0,1fr)_340px]">
        {paso === 0 ? (
          <Card className="gap-6">
            <div>
              <h2 className="text-[24px]">
                {o.tipologias
                  ? "Elige la tipología, el día y la hora"
                  : "Elige el día y la hora"}
              </h2>
              <p className="mt-1 text-[14px]">
                Estos son los horarios que dejó disponibles quien muestra {sala}
                . Cada visita dura 45 minutos.
              </p>
            </div>
            {abierta && (
              <p role="alert" className="font-semibold text-destructive">
                Ya tienes una visita a este inmueble: {nombreDia(abierta.dia)},{" "}
                {hora12(abierta.hora)} Cancélala o espera a que se haga para
                pedir otra.{" "}
                <Link href="/plataforma/agenda" className="underline">
                  Ver mi agenda
                </Link>
              </p>
            )}
            {bloqueo && (
              <p role="alert" className="font-semibold text-destructive">
                {bloqueo === "propio"
                  ? "Es tu publicación: las visitas las piden los compradores."
                  : "Este inmueble está apartado: no recibe visitas mientras tanto."}
              </p>
            )}
            {o.tipologias && (
              <div className="md:max-w-[360px]">
                <Field label="Tipología que quieres conocer">
                  {(id) => (
                    <CampoTipologia
                      id={id}
                      tipologias={o.tipologias!}
                      value={tipologia}
                      onChange={setTipologia}
                    />
                  )}
                </Field>
              </div>
            )}
            <div className="grid gap-8 md:grid-cols-[minmax(0,360px)_minmax(0,1fr)]">
              <DayPicker
                value={dia}
                onChange={(d) => {
                  setDia(d)
                  setHora(null)
                }}
              />
              <div className="flex flex-col gap-3">
                <b>
                  {dia
                    ? nombreDia(dia).replace(/^./, (c) => c.toUpperCase())
                    : "Elige un día"}
                </b>
                {dia && (
                  <>
                    <span className="text-sm text-muted-foreground">
                      Elige una hora
                    </span>
                    <HourPicker
                      horas={libres}
                      value={hora ? [hora] : []}
                      onToggle={(h) => setHora(h)}
                    />
                    <span className="text-sm text-muted-foreground">
                      Las horas que ya fueron tomadas no aparecen.
                    </span>
                  </>
                )}
                <div className="mt-2 flex flex-col gap-2 border-t border-border pt-3">
                  <span className="text-sm text-muted-foreground">
                    ¿No ves un día que te sirva?
                  </span>
                  {avisado ? (
                    <b role="status" className="text-success">
                      Listo: te avisamos cuando se abran más horarios.
                    </b>
                  ) : (
                    <Button
                      variant="outline"
                      size="sm"
                      className="self-start"
                      onClick={() => {
                        avisarHorarios(o.id)
                        setAvisado(true)
                      }}
                    >
                      Avisarme cuando se abran
                    </Button>
                  )}
                </div>
              </div>
            </div>
            <div className="flex items-center justify-between gap-3 border-t border-border pt-5 max-sm:flex-col-reverse max-sm:items-stretch">
              <Link
                href={ficha}
                className={buttonVariants({ variant: "outline" })}
              >
                Cancelar
              </Link>
              <Button
                disabled={
                  !dia ||
                  !hora ||
                  (!!o.tipologias && !tipologia) ||
                  !!abierta ||
                  !!bloqueo
                }
                onClick={() => setPaso(1)}
              >
                Continuar
              </Button>
            </div>
          </Card>
        ) : (
          <Card className="gap-6">
            <div>
              <h2 className="text-[24px]">Confirma tu solicitud</h2>
              <p className="mt-1 text-[14px]">
                Revisa los datos de la visita y cuéntale a quien atiende quién
                va.
              </p>
            </div>
            <section className="rounded-xl border border-border p-5">
              <div className="mb-1 flex items-center justify-between">
                <b className="text-lg">
                  {tipologia ? "Tipología, día y hora" : "Día y hora"}
                </b>
                <button
                  type="button"
                  onClick={() => setPaso(0)}
                  className="cursor-pointer font-semibold underline"
                >
                  Cambiar
                </button>
              </div>
              <Rows
                items={[
                  ...(tipologia
                    ? ([["Tipología", tipologia]] as [string, string][])
                    : []),
                  ["Día", dia ? nombreDia(dia) : ""],
                  ["Hora", hora ? `${hora12(hora)} · dura 45 minutos` : ""],
                  [
                    "Dónde",
                    `${o.city.split(",")[0]}. La dirección exacta se comparte al confirmarse.`,
                  ],
                ]}
              />
            </section>
            <div className="grid grid-cols-[repeat(auto-fit,minmax(min(100%,max(320px,calc(50%_-_10px))),1fr))] gap-5">
              <Field label="Personas que van" hint="Contándote a ti.">
                {() => (
                  <div className="flex w-fit items-center rounded-lg border border-input">
                    <button
                      type="button"
                      aria-label="Una persona menos"
                      disabled={personas <= 1}
                      onClick={() => setPersonas((p) => p - 1)}
                      className="size-9 cursor-pointer text-lg font-bold disabled:opacity-40"
                    >
                      −
                    </button>
                    <b className="w-10 text-center">{personas}</b>
                    <button
                      type="button"
                      aria-label="Una persona más"
                      disabled={personas >= 6}
                      onClick={() => setPersonas((p) => p + 1)}
                      className="size-9 cursor-pointer text-lg font-bold disabled:opacity-40"
                    >
                      +
                    </button>
                  </div>
                )}
              </Field>
              <Field label="Teléfono para avisarte" hint="Es el de tu cuenta.">
                {(id) => (
                  <PhoneInput
                    id={id}
                    value={telefono}
                    onChange={(e) => setTelefono(e.target.value)}
                  />
                )}
              </Field>
            </div>
            <Field
              label="Mensaje (opcional)"
              hint="Quien atiende lo lee antes de confirmar."
            >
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
            {necesitaCodigo && (
              <Field
                label="Código de confirmación"
                hint="Tuviste 2 inasistencias: confirma cada cita nueva con el código que enviamos a tu celular (de prueba: 482913)."
                error={errorCodigo}
              >
                {(id) => (
                  <input
                    id={id}
                    inputMode="numeric"
                    value={codigo}
                    aria-invalid={!!errorCodigo}
                    onChange={(e) => {
                      setCodigo(e.target.value)
                      setErrorCodigo("")
                    }}
                    className="h-8 w-40 rounded-lg border border-input bg-background px-3 text-sm outline-none hover:border-primary focus:border-primary focus:ring-[3px] focus:ring-ring/40 aria-invalid:border-destructive"
                  />
                )}
              </Field>
            )}
            <label className="flex items-start gap-3">
              <Checkbox
                checked={acepta}
                onCheckedChange={(v) => setAcepta(v === true)}
                aria-label="Acepto compartir mis datos con quien atiende"
              />
              <span>
                Acepto que Serrano comparta mi nombre y mi teléfono con quien
                atiende la visita.
              </span>
            </label>
            <div className="flex items-center justify-between gap-3 border-t border-border pt-5 max-sm:flex-col-reverse max-sm:items-stretch">
              <Button variant="outline" onClick={() => setPaso(0)}>
                ← Atrás
              </Button>
              <Button
                disabled={!acepta || !telefono.trim()}
                onClick={solicitar}
              >
                Solicitar visita
              </Button>
            </div>
          </Card>
        )}

        <aside className="flex flex-col gap-5 lg:sticky lg:top-6">
          <OfertableCard o={o} />
          <Note
            title={
              atiendeDueno(o.id)
                ? "No queda confirmada todavía"
                : "La confirma el asesor"
            }
          >
            {atiendeDueno(o.id)
              ? "El dueño la acepta, propone otra hora o la rechaza en 1 día hábil; si no responde, pasa al asesor. Te avisamos por correo y WhatsApp."
              : "Si el asesor tiene la hora libre, se confirma sola; si no, te proponemos las 3 horas libres más cercanas."}
          </Note>
          {paso === 1 && cuando && (
            <Card className="gap-2 p-5">
              <h3 className="text-xl">Tu visita</h3>
              <ul className="flex flex-col gap-1.5 font-semibold">
                <li className="flex items-center gap-2">
                  <CalendarDays aria-hidden className="size-4" />
                  {dia && nombreDia(dia)}
                </li>
                <li className="flex items-center gap-2">
                  <Clock aria-hidden className="size-4" />
                  {hora && hora12(hora)}
                </li>
                <li className="flex items-center gap-2">
                  <MapPin aria-hidden className="size-4" />
                  {o.city.split(",")[0]}
                </li>
              </ul>
            </Card>
          )}
        </aside>
      </div>
    </>
  )
}
