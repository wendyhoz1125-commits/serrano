"use client"

import { Plus, X } from "lucide-react"
import { useRouter } from "next/navigation"
import { useState } from "react"

import { HourPicker } from "@/components/platform/day-picker"
import Link from "@/components/site/link"
import { Button, buttonVariants } from "@/components/ui/button"
import { Input, PhoneInput, Select } from "@/components/ui/input"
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

const dias = Array.from({ length: 30 }, (_, k) => k + 1).filter(hayHorarios)
const MAX_ACOMPANANTES = 3
const vacia = (): DatosPersona => ({
  nombre: "",
  correo: "",
  identificacion: "",
  telefono: "",
})
const completa = (p: DatosPersona) =>
  p.nombre.trim() &&
  /.+@.+\..+/.test(p.correo.trim()) &&
  p.identificacion.trim() &&
  p.telefono.trim()

function Persona({
  titulo,
  p,
  onChange,
  onQuitar,
}: {
  titulo: string
  p: DatosPersona
  onChange: (p: DatosPersona) => void
  onQuitar?: () => void
}) {
  const campo = (k: keyof DatosPersona) => ({
    value: p[k],
    onChange: (e: React.ChangeEvent<HTMLInputElement>) =>
      onChange({ ...p, [k]: e.target.value }),
  })
  return (
    <fieldset className="flex flex-col gap-3 rounded-lg border border-border p-4">
      <legend className="flex w-full items-center justify-between px-1">
        <b>{titulo}</b>
        {onQuitar && (
          <button
            type="button"
            onClick={onQuitar}
            aria-label={`Quitar a ${titulo}`}
            className="flex cursor-pointer items-center gap-1 text-sm font-semibold underline"
          >
            <X aria-hidden className="size-3.5" />
            Quitar
          </button>
        )}
      </legend>
      <label className="flex flex-col gap-1.5">
        Nombre completo
        <Input autoComplete="off" {...campo("nombre")} />
      </label>
      <label className="flex flex-col gap-1.5">
        Correo electrónico
        <Input type="email" autoComplete="off" {...campo("correo")} />
      </label>
      <label className="flex flex-col gap-1.5">
        Número de identificación
        <Input
          inputMode="numeric"
          autoComplete="off"
          {...campo("identificacion")}
        />
      </label>
      <label className="flex flex-col gap-1.5">
        Teléfono
        <PhoneInput {...campo("telefono")} />
      </label>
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
  const [dia, setDia] = useState(dias[0])
  const [hora, setHora] = useState<string | null>(null)
  const [personas, setPersonas] = useState<DatosPersona[]>([vacia()])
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
      <label className="flex flex-col gap-1.5">
        <b>Día</b>
        <Select
          value={String(dia)}
          onChange={(e) => {
            setDia(Number(e.target.value))
            setHora(null)
          }}
        >
          {dias.map((d) => (
            <option key={d} value={d}>
              {nombreDia(d).replace(/^./, (c) => c.toUpperCase())}
            </option>
          ))}
        </Select>
      </label>
      <div className="flex flex-col gap-1.5">
        <b>Hora</b>
        <HourPicker
          horas={horasLibres(dia)}
          value={hora ? [hora] : []}
          onToggle={setHora}
        />
      </div>

      {personas.map((p, i) => (
        <Persona
          key={i}
          titulo={i === 0 ? "Tus datos" : `Acompañante ${i}`}
          p={p}
          onChange={(n) =>
            setPersonas((a) => a.map((x, k) => (k === i ? n : x)))
          }
          onQuitar={
            i > 0
              ? () => setPersonas((a) => a.filter((_, k) => k !== i))
              : undefined
          }
        />
      ))}
      {personas.length <= MAX_ACOMPANANTES && (
        <Button
          type="button"
          variant="outline"
          className="w-full"
          onClick={() => setPersonas((a) => [...a, vacia()])}
        >
          <Plus aria-hidden />
          Añadir acompañante ({personas.length - 1} de {MAX_ACOMPANANTES})
        </Button>
      )}

      <Button type="submit" className="w-full" disabled={!listo}>
        Agendar visita
      </Button>
      <p className="text-sm text-muted-foreground">
        Cada visita dura 45 minutos. Compartimos estos datos con quien atiende.
      </p>
    </form>
  )
}
