"use client"

import { CalendarDays } from "lucide-react"
import { useRouter } from "next/navigation"
import { useRef, useState } from "react"

import { CampoTipologia } from "@/components/platform/campo-tipologia"
import { DayPicker } from "@/components/platform/day-picker"
import { abrirAcceso } from "@/components/site/access-modal"
import { Button } from "@/components/ui/button"
import {
  CLAVE_AGENDA_PENDIENTE,
  hayHorarios,
  hora12,
  horasLibres,
  nombreDia,
  type AgendaPendiente,
} from "@/lib/agenda"
import { getOfertable } from "@/lib/ofertas"
import { useNombre } from "@/lib/session"

const primerDia =
  Array.from({ length: 30 }, (_, k) => k + 1).find(hayHorarios) ?? 1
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
 * Solo pide día y hora; el resto se confirma en la página de la visita, sin volver a elegirlos.
 * Sin sesión, antes abre la ventana de inicio de sesión.
 */
export function AgendaRapida({
  id,
  destino,
}: {
  id: string
  /** Con sesión iniciada: página a la que se va al agendar. */
  destino?: string
}) {
  const router = useRouter()
  const sesion = useNombre()
  const tipologias = getOfertable(id)?.tipologias
  const [tipologia, setTipologia] = useState("")
  const n = tipologias ? 1 : 0
  const calendario = useRef<HTMLDetailsElement>(null)
  const [dia, setDia] = useState(primerDia)
  const [hora, setHora] = useState<string | null>(null)

  function agendar(e: React.FormEvent) {
    e.preventDefault()
    if (!hora || (tipologias && !tipologia)) return
    const pendiente: AgendaPendiente = {
      id,
      dia,
      hora,
      ...(tipologias && { tipologia }),
    }
    try {
      localStorage.setItem(CLAVE_AGENDA_PENDIENTE, JSON.stringify(pendiente))
    } catch {}
    const ruta = destino ?? `/plataforma/visita/${id}`
    if (sesion) router.push(ruta)
    else abrirAcceso("login", ruta)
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
          {tipologias
            ? "Elige la tipología que quieres conocer, el día y la hora. Es en la sala de ventas."
            : "Elige el día y la hora en el inmueble."}
        </p>
      </div>

      {tipologias && (
        <Grupo titulo="1. Tipología">
          <CampoTipologia
            aria-label="Tipología que quieres conocer"
            tipologias={tipologias}
            value={tipologia}
            onChange={setTipologia}
          />
        </Grupo>
      )}

      <Grupo titulo={`${n + 1}. Día`}>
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

      <Grupo titulo={`${n + 2}. Hora`}>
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

      <Button
        type="submit"
        className="w-full"
        disabled={!hora || (!!tipologias && !tipologia)}
      >
        Agendar visita
      </Button>
      <p className="text-sm text-muted-foreground">
        Dura 45 minutos. En el siguiente paso confirmas quiénes van.
      </p>
    </form>
  )
}
