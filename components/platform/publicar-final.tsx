"use client"

import { Check, LoaderCircle } from "lucide-react"
import { useRouter } from "next/navigation"
import { useEffect, useState } from "react"

import { EtapasPublicacion } from "@/components/platform/etapas-publicacion"
import { Card } from "@/components/ui/card"
import { rutaPub, terminarValidacion } from "@/lib/publicaciones"
import { cn } from "@/lib/utils"

const revisiones = [
  "Matrícula sin otro anuncio",
  "Ubicación y comisión",
  "Documentos del inmueble",
  "Titular del inmueble",
]

/**
 * Lo que pasa al enviar (flujo 2): validación automática y, al terminar, la pantalla del contrato.
 * La publicación ya quedó guardada. Demostración: la validación siempre pasa.
 */
export function PublicarFinal({
  id,
  nombre,
  ciudad,
  proyecto,
}: {
  id: string
  nombre: string
  ciudad: string
  proyecto?: boolean
}) {
  const router = useRouter()
  const [listas, setListas] = useState(0)

  useEffect(() => {
    window.scrollTo({ top: 0 })
    const t = setInterval(() => setListas((n) => n + 1), 500)
    const fin = setTimeout(
      () => {
        terminarValidacion(id)
        router.replace(rutaPub("contrato", id))
      },
      500 * revisiones.length + 700
    )
    return () => {
      clearInterval(t)
      clearTimeout(fin)
    }
  }, [id, router])

  return (
    <div className="flex flex-col gap-6">
      <Card className="items-center gap-3.5 px-7 py-9 text-center">
        <span className="flex size-[72px] items-center justify-center rounded-full bg-accent">
          <LoaderCircle aria-hidden className="size-9 animate-spin" />
        </span>
        <h1 className="text-[28px]">
          Validando tu {proyecto ? "proyecto" : "inmueble"}
        </h1>
        <p className="max-w-[560px]">
          Validamos los datos y los documentos de forma automática. Al terminar
          firmas el contrato. Si sales, sigue en Mis inmuebles y proyectos.
        </p>
        <span className="rounded-full border border-border bg-accent px-4 py-1.5 font-semibold">
          {nombre} · {ciudad}
        </span>
      </Card>

      <div className="grid items-start gap-5 lg:grid-cols-2">
        <Card>
          <h2 className="text-xl">Etapas</h2>
          <EtapasPublicacion actual={2} />
        </Card>
        <Card className="gap-4">
          <h2 className="text-xl">Validación automática</h2>
          <ul aria-live="polite" className="flex flex-col">
            {revisiones.map((t, k) => (
              <li
                key={t}
                className="flex items-center justify-between gap-3 border-t border-border py-3 first:border-t-0"
              >
                <span className={cn(k >= listas && "text-muted-foreground")}>
                  {t}
                </span>
                {k < listas ? (
                  <Check
                    aria-hidden
                    className="size-4 text-success"
                    strokeWidth={3}
                  />
                ) : (
                  <LoaderCircle aria-hidden className="size-4 animate-spin" />
                )}
              </li>
            ))}
          </ul>
        </Card>
      </div>
    </div>
  )
}
