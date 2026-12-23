"use client"

import { Camera } from "lucide-react"
import { useState } from "react"

import { DayPicker, HourPicker } from "@/components/platform/day-picker"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogFooter,
} from "@/components/ui/dialog"
import { nombreDia } from "@/lib/agenda"
import {
  DURACION_SESION,
  hayFotografo,
  horasFotos,
  textoSesion,
  type SesionFotos,
} from "@/lib/fotos"
import { usePubCambios } from "@/lib/publicaciones"

/** Bloque del formulario (crear y editar): pide la sesión o avisa si la ciudad no tiene fotógrafo. */
export function PedirFotos({
  ciudad,
  valor,
  onChange,
}: {
  ciudad: string
  valor: SesionFotos | null
  onChange: (s: SesionFotos | null) => void
}) {
  const [abierto, setAbierto] = useState(false)
  const hay = hayFotografo(ciudad)
  return (
    <section
      aria-label="Fotógrafo de Serrano"
      className="flex flex-wrap items-center gap-4 rounded-xl border border-border p-5"
    >
      <span className="flex size-11 shrink-0 items-center justify-center rounded-full bg-accent">
        <Camera aria-hidden className="size-5" />
      </span>
      <div
        aria-live="polite"
        className="flex min-w-0 flex-1 basis-56 flex-col gap-0.5"
      >
        <b>
          {!hay
            ? `Todavía no hay fotógrafo en ${ciudad.split(",")[0]}`
            : valor
              ? "Sesión con un fotógrafo de Serrano"
              : "Un fotógrafo de Serrano las toma gratis"}
        </b>
        <span className="text-muted-foreground">
          {!hay
            ? "Puedes subir tus fotos. Te avisamos cuando llegue el servicio."
            : valor
              ? `Para el ${textoSesion(valor)} Queda reservada al enviar la publicación.`
              : "Elige el día y la hora. No frena la publicación: agregamos las fotos después."}
        </span>
      </div>
      {hay && (
        <div className="flex gap-2 max-sm:w-full max-sm:flex-col">
          {valor && (
            <Button
              type="button"
              variant="ghost"
              onClick={() => onChange(null)}
            >
              Quitar sesión
            </Button>
          )}
          <Button
            type="button"
            variant="outline"
            onClick={() => setAbierto(true)}
          >
            {valor ? "Cambiar día u hora" : "Pedir sesión de fotos"}
          </Button>
        </div>
      )}
      {abierto && (
        <DialogoFotos
          sesion={valor ?? undefined}
          onClose={() => setAbierto(false)}
          onPedir={onChange}
        />
      )}
    </section>
  )
}

/** Agenda del fotógrafo, igual a la de las visitas: calendario y horas libres. */
export function DialogoFotos({
  id,
  nombre,
  sesion,
  onClose,
  onPedir,
  onCancelar,
}: {
  /** La publicación, si ya existe. */
  id?: string
  nombre?: string
  sesion?: SesionFotos
  onClose: () => void
  onPedir: (s: SesionFotos) => void
  onCancelar?: () => void
}) {
  const { fotos } = usePubCambios()
  const [dia, setDia] = useState<number | null>(sesion?.dia ?? null)
  const [hora, setHora] = useState<string | null>(sesion?.hora ?? null)
  const propias = Object.entries(fotos)
    .filter(([k]) => k !== id)
    .map(([, s]) => s)
  const horas = (d: number) => horasFotos(d, propias)
  const igual = !!sesion && sesion.dia === dia && sesion.hora === hora
  return (
    <Dialog open onOpenChange={(v) => !v && onClose()}>
      <DialogContent
        className="max-h-[calc(100dvh-32px)] max-w-[720px] overflow-y-auto"
        title={
          sesion ? "Cambiar la sesión de fotos" : "Agendar sesión de fotos"
        }
        description={`Un fotógrafo de Serrano va a ${nombre ? `«${nombre}»` : "tu inmueble"}. Es gratis y dura ${DURACION_SESION}.`}
      >
        {sesion && <p>Ahora está para el {textoSesion(sesion)}</p>}
        <div className="grid gap-6 md:grid-cols-[minmax(0,360px)_minmax(0,1fr)]">
          <DayPicker
            value={dia}
            disponible={(d) => horas(d).length > 0}
            onChange={(d) => {
              setDia(d)
              setHora(null)
            }}
          />
          <div className="flex flex-col gap-3">
            <b className="first-letter:uppercase">
              {dia ? nombreDia(dia) : "Elige un día"}
            </b>
            {dia ? (
              <>
                <span className="text-sm text-muted-foreground">
                  Elige una hora
                </span>
                <HourPicker
                  horas={horas(dia)}
                  value={hora ? [hora] : []}
                  onToggle={setHora}
                />
                <span className="text-sm text-muted-foreground">
                  Las horas que ya fueron tomadas no aparecen.
                </span>
              </>
            ) : (
              <span className="text-sm text-muted-foreground">
                Estos son los días y las horas libres del fotógrafo.
              </span>
            )}
          </div>
        </div>
        <DialogFooter className="border-t border-border pt-4">
          {onCancelar && sesion ? (
            <Button
              variant="outline"
              onClick={() => {
                onCancelar()
                onClose()
              }}
            >
              Cancelar sesión
            </Button>
          ) : (
            <DialogClose render={<Button variant="outline" />}>
              Ahora no
            </DialogClose>
          )}
          <Button
            disabled={!dia || !hora || igual}
            onClick={() => {
              if (!dia || !hora) return
              onPedir({ dia, hora })
              onClose()
            }}
          >
            {sesion ? "Guardar cambios" : "Agendar sesión"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
