"use client"

import Link from "@/components/site/link"
import { useState } from "react"

import { DayPicker, HourPicker } from "@/components/platform/day-picker"
import {
  Avatar,
  BackLink,
  Field,
  Note,
  PageHead,
  ResultCard,
  Rows,
} from "@/components/platform/parts"
import { Button, buttonVariants } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import {
  horasLibres,
  hora12,
  nombreCorto,
  nombreDia,
  visitaDeCuenta,
  type Visita,
} from "@/lib/agenda"
import { useTipoCliente } from "@/lib/session"

const MAX = 3

/** Proponer otra hora a quien pidió la visita: hasta 3 horas libres de la agenda. */
export function ProposeTime({ v: solicitud }: { v: Visita }) {
  const v = visitaDeCuenta(solicitud, useTipoCliente() === "constructora")
  const [dia, setDia] = useState<number | null>(11)
  const [elegidas, setElegidas] = useState<{ dia: number; hora: string }[]>([])
  const [mensaje, setMensaje] = useState(
    "Ese día a esa hora no puedo. ¿Te sirve esta otra?"
  )
  const [enviada, setEnviada] = useState(false)
  const primero = v.quien.split(" ")[0]

  function alternar(h: string) {
    if (!dia) return
    setElegidas((l) => {
      const ya = l.some((x) => x.dia === dia && x.hora === h)
      if (ya) return l.filter((x) => !(x.dia === dia && x.hora === h))
      return l.length >= MAX ? l : [...l, { dia, hora: h }]
    })
  }

  if (enviada) {
    return (
      <>
        <PageHead
          title="Propuesta enviada"
          subtitle={`Para ${v.quien}`}
          actions={
            <BackLink href="/plataforma/agenda">Volver a la agenda</BackLink>
          }
        />
        <ResultCard
          title="Le enviaste tu propuesta"
          chip={`${elegidas.length} ${elegidas.length === 1 ? "horario" : "horarios"} propuestos`}
          actions={
            <Link href="/plataforma/agenda" className={buttonVariants()}>
              Volver a la agenda
            </Link>
          }
        >
          {primero} elige una de tus horas.{" "}
          <b>La visita no se confirma sola:</b> queda confirmada cuando la
          acepte.
        </ResultCard>
      </>
    )
  }

  return (
    <>
      <PageHead
        title="Proponer otra hora"
        subtitle={`Para la solicitud de ${v.quien} · ${v.inmueble}`}
        actions={
          <BackLink href="/plataforma/agenda">Volver a la agenda</BackLink>
        }
      />
      <div className="grid items-start gap-7 lg:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]">
        <Card className="gap-6">
          <div>
            <h2 className="text-[24px]">Elige otro día y otra hora</h2>
            <p className="mt-1 text-[14px]">
              Solo aparecen los horarios libres de tu agenda. {primero} elige si
              le sirve.
            </p>
          </div>
          <div className="grid gap-8 md:grid-cols-[minmax(0,360px)_minmax(0,1fr)]">
            <DayPicker value={dia} onChange={setDia} />
            <div className="flex flex-col gap-3">
              <b>
                {dia
                  ? nombreDia(dia).replace(/^./, (c) => c.toUpperCase())
                  : "Elige un día"}
              </b>
              {dia && (
                <>
                  <span className="text-sm text-muted-foreground">
                    Elige una o más horas
                  </span>
                  <HourPicker
                    horas={horasLibres(dia)}
                    value={elegidas
                      .filter((x) => x.dia === dia)
                      .map((x) => x.hora)}
                    onToggle={alternar}
                  />
                  <span className="text-sm text-muted-foreground">
                    Puedes proponer hasta {MAX} horas.
                  </span>
                </>
              )}
              {elegidas.length > 0 && (
                <ul className="mt-2 flex flex-col gap-1 border-t border-border pt-3 text-[14px]">
                  {elegidas.map((x) => (
                    <li
                      key={`${x.dia}-${x.hora}`}
                      className="flex justify-between gap-3"
                    >
                      <span>{nombreCorto(x.dia)}</span>
                      <b>{hora12(x.hora)}</b>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
          <Field label={`Mensaje para ${primero} (opcional)`}>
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
          <div className="flex items-center justify-between gap-3 border-t border-border pt-5 max-sm:flex-col-reverse max-sm:items-stretch">
            <Link
              href="/plataforma/agenda"
              className={buttonVariants({ variant: "outline" })}
            >
              ← Volver
            </Link>
            <Button
              disabled={elegidas.length === 0}
              onClick={() => setEnviada(true)}
            >
              Enviar propuesta
            </Button>
          </div>
        </Card>
        <aside className="flex flex-col gap-5">
          <Card className="gap-3 p-5">
            <div className="flex items-center gap-3">
              <Avatar initials={v.iniciales} />
              <b className="text-lg">{v.quien}</b>
            </div>
            <h3 className="text-xl">Lo que pidió</h3>
            <Rows
              items={[
                ["Día", nombreCorto(v.dia)],
                ["Hora", hora12(v.hora)],
                ["Personas", String(v.personas)],
              ]}
            />
          </Card>
          <Note title="La visita no se confirma sola">
            {primero} elige una de tus horas. Cuando la acepte, la visita queda
            confirmada.
          </Note>
        </aside>
      </div>
    </>
  )
}
