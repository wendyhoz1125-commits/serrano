"use client"

import Link from "@/components/site/link"
import { Clock, MapPin, CalendarDays } from "lucide-react"
import { useEffect, useState } from "react"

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
  guardarVisita,
  horasLibres,
  hora12,
  nombreDia,
  type AgendaPendiente,
  asistentes,
} from "@/lib/agenda"
import type { Ofertable } from "@/lib/ofertas"

const pasos = ["Día y hora", "Confirmar", "Listo"]

/** Agendar una visita: día y hora → confirmar → solicitud enviada. */
export function VisitWizard({ o }: { o: Ofertable }) {
  const [paso, setPaso] = useState(0)
  const [dia, setDia] = useState<number | null>(10)
  const [hora, setHora] = useState<string | null>("10:30")
  const [personas, setPersonas] = useState(2)
  const [telefono, setTelefono] = useState("300 555 0142")
  const [mensaje, setMensaje] = useState(
    "Voy con mi pareja. Nos interesa ver el jardín interior y la zona de garaje."
  )
  const [acepta, setAcepta] = useState(false)

  /* Visita pedida desde el sitio antes de iniciar sesión: al volver con la cuenta, queda agendada. */
  /* eslint-disable react-hooks/set-state-in-effect -- lectura única de localStorage al montar */
  useEffect(() => {
    try {
      const raw = localStorage.getItem(CLAVE_AGENDA_PENDIENTE)
      if (!raw) return
      const p = JSON.parse(raw) as AgendaPendiente
      if (p.id !== o.id) return
      localStorage.removeItem(CLAVE_AGENDA_PENDIENTE)
      guardarVisita({
        id: `mia-${o.id}-${p.dia}-${p.hora}`,
        dia: p.dia,
        hora: p.hora,
        tipo: "voy",
        estado: "pendiente",
        quien: o.name,
        iniciales: o.name
          .split(" ")
          .slice(-2)
          .map((x) => x[0])
          .join("")
          .toUpperCase(),
        inmueble: o.name,
        inmuebleId: o.id,
        personas: 1,
        asistentes: asistentes(
          localStorage.getItem("serrano:nombre") || "Camila Rodríguez",
          1
        ),
        corto: o.name.split(" ").at(-1) ?? o.name,
      })
      setDia(p.dia)
      setHora(p.hora)
      setPersonas(1)
      setPaso(2)
    } catch {}
  }, [o.id, o.name])
  /* eslint-enable react-hooks/set-state-in-effect */
  const ficha = o.kind === "proyecto" ? `/proyectos/${o.id}` : `/ventas/${o.id}`
  const sala = o.kind === "proyecto" ? "la sala de ventas" : "el inmueble"
  const libres = dia ? horasLibres(dia) : []

  const cuando = dia && hora ? `${nombreDia(dia)}, ${hora12(hora)}` : ""

  if (paso === 2) {
    return (
      <>
        <PageHead
          title="Visita solicitada"
          subtitle="Ya le avisamos a quien atiende."
        />
        <Stepper steps={pasos} now={2} />
        <ResultCard
          title="Solicitaste tu visita"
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
          {cuando}. <b>Todavía no está confirmada:</b> quien atiende debe
          aceptarla.
        </ResultCard>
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
                {
                  state: "now",
                  title: "Quien atiende la confirma",
                  text: "Suele responder en menos de 24 horas",
                },
                {
                  state: "todo",
                  title: "Visita confirmada",
                  text: "Te avisamos y recibes la dirección exacta",
                },
                { state: "todo", title: "La visita", text: cuando },
              ]}
            />
          </Card>
          <Card>
            <h3 className="text-2xl">Mientras tanto</h3>
            <ul className="flex flex-col gap-2.5">
              {[
                "Te avisamos por correo y WhatsApp",
                "Puedes cambiar o cancelar la solicitud",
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
              <h2 className="text-[24px]">Elige el día y la hora</h2>
              <p className="mt-1 text-[14px]">
                Estos son los horarios que dejó disponibles quien muestra {sala}
                . Cada visita dura 45 minutos.
              </p>
            </div>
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
              </div>
            </div>
            <div className="flex items-center justify-between gap-3 border-t border-border pt-5 max-sm:flex-col-reverse max-sm:items-stretch">
              <Link
                href={ficha}
                className={buttonVariants({ variant: "outline" })}
              >
                Cancelar
              </Link>
              <Button disabled={!dia || !hora} onClick={() => setPaso(1)}>
                Continuar
              </Button>
            </div>
          </Card>
        ) : (
          <Card className="gap-6">
            <div>
              <h2 className="text-[24px]">Confirma tu solicitud</h2>
              <p className="mt-1 text-[14px]">
                Revisa el día y la hora, y cuéntale a quien atiende quién va.
              </p>
            </div>
            <section className="rounded-xl border border-border p-5">
              <div className="mb-1 flex items-center justify-between">
                <b className="text-lg">Día y hora</b>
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
                onClick={() => setPaso(2)}
              >
                Solicitar visita
              </Button>
            </div>
          </Card>
        )}

        <aside className="flex flex-col gap-5 lg:sticky lg:top-6">
          <OfertableCard o={o} />
          <Note title="No queda confirmada todavía">
            Quien atiende debe aceptar tu solicitud. Te avisamos por correo y
            WhatsApp.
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
