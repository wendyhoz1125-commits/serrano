"use client"

import { CalendarDays } from "lucide-react"
import { useRouter } from "next/navigation"
import { useRef, useState } from "react"

import { DayPicker } from "@/components/platform/day-picker"
import Link from "@/components/site/link"
import { Button, buttonVariants } from "@/components/ui/button"
import { Input, PhoneInput } from "@/components/ui/input"
import {
  CLAVE_AGENDA_PENDIENTE,
  hayHorarios,
  hora12,
  horasLibres,
  nombreDia,
  type AgendaPendiente,
  type DatosPersona,
} from "@/lib/agenda"
import { getOfertable } from "@/lib/ofertas"
import { cn } from "@/lib/utils"

const primerDia =
  Array.from({ length: 30 }, (_, k) => k + 1).find(hayHorarios) ?? 1
const MAX_ACOMPANANTES = 2
const vacia = (): DatosPersona => ({
  nombre: "",
  correo: "",
  identificacion: "",
  telefono: "",
})
/* A quien agenda se le piden todos los datos; a cada acompañante, nombre e identificación. */
const completa = (p: DatosPersona, i: number) =>
  p.nombre.trim() &&
  p.identificacion.trim() &&
  (i > 0 || (/.+@.+\..+/.test(p.correo.trim()) && p.telefono.trim()))

const mayuscula = (s: string) => s.replace(/^./, (c) => c.toUpperCase())

function Grupo({
  titulo,
  children,
}: {
  titulo: React.ReactNode
  children: React.ReactNode
}) {
  return (
    <fieldset className="flex min-w-0 flex-col gap-2">
      <legend className="mb-2 text-sm font-bold">{titulo}</legend>
      {children}
    </fieldset>
  )
}

/**
 * Formulario para agendar una visita dentro de la ficha, sin abrir otra página.
 * Al agendar se pide iniciar sesión o registrarse; al volver, la visita queda agendada.
 */
export function AgendaRapida({
  id,
  destino,
}: {
  id: string
  /** Con sesión iniciada: al agendar se va a esta página en vez de pedir la cuenta. */
  destino?: string
}) {
  const router = useRouter()
  const sala =
    getOfertable(id)?.kind === "proyecto"
      ? "en la sala de ventas"
      : "en el inmueble"
  const calendario = useRef<HTMLDetailsElement>(null)
  const [dia, setDia] = useState(primerDia)
  const [hora, setHora] = useState<string | null>(null)
  const [personas, setPersonas] = useState<DatosPersona[]>([vacia()])
  const acompanantes = personas.length - 1
  const cambiaPersona = (i: number, k: keyof DatosPersona, v: string) =>
    setPersonas((a) => a.map((x, n) => (n === i ? { ...x, [k]: v } : x)))
  const campo = (i: number, k: keyof DatosPersona) => ({
    value: personas[i][k],
    onChange: (e: React.ChangeEvent<HTMLInputElement>) =>
      cambiaPersona(i, k, e.target.value),
  })
  const [pide, setPide] = useState(false)

  const listo = !!hora && personas.every(completa)
  const volver = encodeURIComponent(`/plataforma/visita/${id}`)

  function agendar(e: React.FormEvent) {
    e.preventDefault()
    if (!listo || !hora) return
    const pendiente: AgendaPendiente = { id, dia, hora, personas }
    try {
      localStorage.setItem(CLAVE_AGENDA_PENDIENTE, JSON.stringify(pendiente))
    } catch {}
    if (destino) router.push(destino)
    else setPide(true)
  }

  if (pide) {
    return (
      <div className="flex flex-col gap-4">
        <div
          role="note"
          className="flex flex-col gap-2 rounded-lg border-2 border-silver bg-accent px-5 py-[18px]"
        >
          <b className="font-heading text-xl leading-tight">Un último paso</b>
          <span>
            Para completar el agendamiento debes iniciar sesión o registrarte.
            Cuando lo hagas, tu visita para el {hora && nombreDia(dia)}, a las{" "}
            {hora && hora12(hora)}, queda agendada.
          </span>
        </div>
        <Link
          href={`/acceso?volver=${volver}`}
          className={cn(buttonVariants(), "w-full")}
        >
          Crear cuenta
        </Link>
        <Link
          href={`/acceso?modo=login&volver=${volver}`}
          className={cn(buttonVariants({ variant: "outline" }), "w-full")}
        >
          Iniciar sesión
        </Link>
        <button
          type="button"
          onClick={() => setPide(false)}
          className="mx-auto w-fit cursor-pointer font-semibold underline"
        >
          Cambiar los datos
        </button>
      </div>
    )
  }

  return (
    <form
      aria-label="Agendar visita"
      className="flex flex-col gap-4"
      onSubmit={agendar}
    >
      <div>
        <h3 className="text-2xl">Agenda tu visita</h3>
        <p className="mt-1 text-muted-foreground">
          Elige el día y la hora {sala}.
        </p>
      </div>

      <Grupo titulo="1. Día">
        <details ref={calendario} data-autoclose className="relative">
          <summary className="flex min-h-10 cursor-pointer list-none items-center justify-between gap-3 rounded-lg border border-input pr-1 pl-3 text-sm marker:hidden hover:border-primary [&::-webkit-details-marker]:hidden">
            {mayuscula(nombreDia(dia))}
            <span className="flex size-8 items-center justify-center rounded-md bg-primary text-primary-foreground">
              <CalendarDays aria-hidden className="size-4" />
              <span className="sr-only">Abrir calendario</span>
            </span>
          </summary>
          <div className="absolute inset-x-0 top-full z-40 mt-2 rounded-lg bg-popover p-3 text-popover-foreground shadow-md ring-1 ring-foreground/10">
            <DayPicker
              value={dia}
              onChange={(d) => {
                setDia(d)
                setHora(null)
                calendario.current?.removeAttribute("open")
              }}
            />
          </div>
        </details>
      </Grupo>

      <Grupo titulo="2. Hora">
        <div className="grid grid-cols-4 gap-1.5">
          {horasLibres(dia).map((h) => (
            <button
              key={h}
              type="button"
              aria-pressed={hora === h}
              onClick={() => setHora(h)}
              className="min-h-9 cursor-pointer rounded-lg border border-border px-1 text-xs font-semibold whitespace-nowrap transition-colors hover:border-primary aria-pressed:border-primary aria-pressed:bg-primary aria-pressed:text-primary-foreground"
            >
              {hora12(h)}
            </button>
          ))}
        </div>
      </Grupo>

      <Grupo titulo="3. Tus datos">
        <Input
          aria-label="Nombre completo"
          placeholder="Nombre completo"
          autoComplete="name"
          {...campo(0, "nombre")}
        />
        <Input
          type="email"
          aria-label="Correo electrónico"
          placeholder="Correo electrónico"
          autoComplete="email"
          {...campo(0, "correo")}
        />
        <Input
          inputMode="numeric"
          aria-label="Número de identificación"
          placeholder="Identificación"
          autoComplete="off"
          {...campo(0, "identificacion")}
        />
        <PhoneInput aria-label="Teléfono" {...campo(0, "telefono")} />
      </Grupo>

      <Grupo
        titulo={
          <>
            Acompañantes{" "}
            <small className="ml-1 font-normal text-muted-foreground">
              máximo {MAX_ACOMPANANTES}
            </small>
          </>
        }
      >
        <div className="grid grid-cols-[2fr_1fr_1fr] gap-1.5">
          {["Voy solo", "1", "2"].map((l, n) => (
            <button
              key={l}
              type="button"
              aria-pressed={acompanantes === n}
              onClick={() =>
                setPersonas((a) =>
                  Array.from({ length: n + 1 }, (_, k) => a[k] ?? vacia())
                )
              }
              className="min-h-9 cursor-pointer rounded-lg border border-border text-sm font-semibold transition-colors hover:border-primary aria-pressed:border-primary aria-pressed:bg-primary aria-pressed:text-primary-foreground"
            >
              {l}
            </button>
          ))}
        </div>
        {personas.slice(1).map((_, k) => (
          <fieldset key={k} className="mt-1 flex flex-col gap-2">
            <legend className="mb-1.5 text-sm font-semibold">
              Acompañante {k + 1}
            </legend>
            <Input
              aria-label={`Nombre completo del acompañante ${k + 1}`}
              placeholder="Nombre completo"
              autoComplete="off"
              {...campo(k + 1, "nombre")}
            />
            <Input
              inputMode="numeric"
              aria-label={`Número de identificación del acompañante ${k + 1}`}
              placeholder="Identificación"
              autoComplete="off"
              {...campo(k + 1, "identificacion")}
            />
          </fieldset>
        ))}
      </Grupo>

      <Button type="submit" className="w-full" disabled={!listo}>
        Agendar visita
      </Button>
      <p className="text-sm text-muted-foreground">
        La visita dura 45 minutos. Compartimos estos datos con quien atiende.
      </p>
    </form>
  )
}
