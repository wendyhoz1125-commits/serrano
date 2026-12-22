"use client"

import { Camera } from "lucide-react"
import { useState } from "react"

import { RadioTiles } from "@/components/platform/parts"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogFooter,
} from "@/components/ui/dialog"
import {
  hayFotografo,
  SESION_INICIAL,
  textoSesion,
  type SesionFotos,
} from "@/lib/fotos"

/** Cuándo le sirve al dueño. El día exacto se acuerda después con el fotógrafo. */
function CamposSesion({
  valor,
  onChange,
}: {
  valor: SesionFotos
  onChange: (s: SesionFotos) => void
}) {
  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-col gap-2">
        <b>Qué día te sirve</b>
        <RadioTiles
          label="Qué día te sirve"
          value={valor.dia}
          onChange={(dia) => onChange({ ...valor, dia })}
          cols={2}
          options={[
            { value: "semana", title: "Entre semana" },
            { value: "sabado", title: "Sábado" },
          ]}
        />
      </div>
      <div className="flex flex-col gap-2">
        <b>En qué jornada</b>
        <RadioTiles
          label="En qué jornada"
          value={valor.jornada}
          onChange={(jornada) => onChange({ ...valor, jornada })}
          cols={2}
          options={[
            { value: "manana", title: "Mañana" },
            { value: "tarde", title: "Tarde" },
          ]}
        />
      </div>
    </div>
  )
}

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
  const hay = hayFotografo(ciudad)
  return (
    <section
      aria-label="Fotógrafo de Serrano"
      className="flex flex-col gap-4 rounded-xl border border-border p-5"
    >
      <div className="flex flex-wrap items-center gap-4">
        <span className="flex size-11 shrink-0 items-center justify-center rounded-full bg-accent">
          <Camera aria-hidden className="size-5" />
        </span>
        <div className="flex min-w-0 flex-1 basis-56 flex-col gap-0.5">
          <b>
            {hay
              ? "Un fotógrafo de Serrano las toma gratis"
              : `Todavía no hay fotógrafo en ${ciudad.split(",")[0]}`}
          </b>
          <span className="text-muted-foreground">
            {hay
              ? "No frena la publicación: tu inmueble sale en la web y agregamos las fotos después."
              : "Puedes subir tus fotos. Te avisamos cuando llegue el servicio."}
          </span>
        </div>
        {hay && (
          <Button
            type="button"
            variant="outline"
            onClick={() => onChange(valor ? null : SESION_INICIAL)}
            className="max-sm:w-full"
          >
            {valor ? "Quitar sesión" : "Pedir sesión de fotos"}
          </Button>
        )}
      </div>
      {hay && valor && (
        <>
          <CamposSesion valor={valor} onChange={onChange} />
          <p role="status" className="text-[14px] text-muted-foreground">
            Te escribimos por WhatsApp para acordar el día exacto.
          </p>
        </>
      )}
    </section>
  )
}

/** Pedir, cambiar o cancelar la sesión desde el listado de inmuebles. */
export function DialogoFotos({
  nombre,
  sesion,
  onClose,
  onPedir,
  onCancelar,
}: {
  nombre: string
  sesion?: SesionFotos
  onClose: () => void
  onPedir: (s: SesionFotos) => void
  onCancelar: () => void
}) {
  const [valor, setValor] = useState<SesionFotos>(sesion ?? SESION_INICIAL)
  return (
    <Dialog open onOpenChange={(v) => !v && onClose()}>
      <DialogContent
        title={sesion ? "Cambiar la sesión de fotos" : "Pedir sesión de fotos"}
        description={`Un fotógrafo de Serrano va a «${nombre}». Es gratis y no frena la publicación.`}
      >
        {sesion && <p>La pediste {textoSesion(sesion)}.</p>}
        <CamposSesion valor={valor} onChange={setValor} />
        <p className="text-[14px] text-muted-foreground">
          Te escribimos por WhatsApp para acordar el día exacto.
        </p>
        <DialogFooter>
          {sesion ? (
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
            onClick={() => {
              onPedir(valor)
              onClose()
            }}
          >
            {sesion ? "Guardar cambios" : "Pedir sesión"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
