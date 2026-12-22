"use client"

import Link from "@/components/site/link"
import { useState } from "react"

import {
  BackLink,
  Asistentes,
  Banner,
  OfertableCard,
  PageHead,
  Rows,
  Timeline,
} from "@/components/platform/parts"
import { Badge } from "@/components/ui/badge"
import { Button, buttonVariants } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import {
  hora12,
  nombreCorto,
  asistentes,
  nombreDia,
  quitarVisita,
  visitasIniciales,
  type VisitaComprador,
} from "@/lib/agenda"
import { getProperty } from "@/lib/data"
import { getOfertable } from "@/lib/ofertas"
import { cn } from "@/lib/utils"
import { PLAZOS } from "@/lib/plazos"

type Estado = VisitaComprador["estado"] | "cancelada"

/** Estado de una visita del comprador: confirmada, te proponen otra hora o no aceptada. */
export function VisitStatus({ v }: { v: VisitaComprador }) {
  const item = getOfertable(v.inmuebleId)!
  const [estado, setEstado] = useState<Estado>(v.estado)
  const [elegida, setElegida] = useState(0)
  const [dia, setDia] = useState(v.dia)
  const [hora, setHora] = useState(v.hora)
  const ficha =
    item.kind === "proyecto" ? `/proyectos/${item.id}` : `/ventas/${item.id}`

  /* También sale de la agenda: así se puede pedir otra visita al mismo inmueble. */
  function cancelar() {
    const enAgenda = visitasIniciales.find(
      (x) => x.detalle === v.id && x.inmuebleId === v.inmuebleId
    )
    if (enAgenda) quitarVisita(enAgenda.id)
    setEstado("cancelada")
  }

  if (estado === "cancelada") {
    return (
      <>
        <PageHead
          title="Solicitud cancelada"
          subtitle={item.name}
          actions={<BackLink href="/plataforma/agenda">Mi agenda</BackLink>}
        />
        <Banner tone="info" title="Cancelaste tu solicitud">
          Quien atiende ya fue avisado. Puedes pedir otra visita cuando quieras.
        </Banner>
        <div className="flex flex-wrap gap-3 max-sm:w-full max-sm:flex-col">
          <Link
            href={`/plataforma/visita/${item.id}`}
            className={buttonVariants()}
          >
            Pedir otra hora
          </Link>
          <Link href={ficha} className={buttonVariants({ variant: "outline" })}>
            Volver a la ficha
          </Link>
        </div>
      </>
    )
  }

  if (estado === "confirmada") {
    return (
      <>
        <PageHead
          title="Visita confirmada"
          subtitle={`${item.name} · ${item.city}`}
          actions={
            <>
              <Badge variant="success">Confirmada</Badge>
              <BackLink href="/plataforma/agenda">Mi agenda</BackLink>
            </>
          }
        />
        <Banner tone="ok" title="Tu visita está confirmada">
          {nombreDia(dia).replace(/^./, (c) => c.toUpperCase())}, {hora12(hora)}
          . Te recordamos {PLAZOS.recordatorioVisita}.
        </Banner>
        <div className="grid items-start gap-7 lg:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)]">
          <div className="flex flex-col gap-5">
            <Card>
              <h3 className="text-2xl">Detalles</h3>
              <Rows
                items={[
                  [
                    "Día",
                    `${nombreDia(dia).replace(/^./, (c) => c.toUpperCase())} de 2026`,
                  ],
                  ["Hora", `${hora12(hora)} · 45 minutos`],
                  [
                    "Dirección",
                    getProperty(v.inmuebleId)?.address ?? item.city,
                  ],
                  ["Te atiende", "Asesor de Serrano"],
                ]}
              />
              <Asistentes
                personas={asistentes("Camila Rodríguez", v.personas)}
              />
              <div className="flex flex-wrap gap-3 max-sm:w-full max-sm:flex-col">
                <Button variant="outline">Agregar al calendario</Button>
                <Button variant="outline">Cómo llegar</Button>
              </div>
            </Card>
            <Card>
              <h3 className="text-2xl">Antes de ir</h3>
              <ul className="flex flex-col gap-2.5">
                {[
                  "Lleva tu cédula",
                  "Llega 10 minutos antes",
                  "Si no puedes ir, avisa con tiempo para liberar el horario",
                ].map((t) => (
                  <li
                    key={t}
                    className="border-t border-border pt-2.5 first:border-t-0 first:pt-0"
                  >
                    {t}
                  </li>
                ))}
              </ul>
            </Card>
          </div>
          <aside className="flex flex-col gap-5">
            <OfertableCard o={item} />
            <Card className="gap-3 p-5">
              <h3 className="text-xl">¿Cambió algo?</h3>
              <p className="text-muted-foreground">
                Puedes cambiar el día o la hora, o cancelar la visita.
              </p>
              <Link
                href={`/plataforma/visita/${item.id}`}
                className={cn(buttonVariants({ variant: "outline" }), "w-full")}
              >
                Reprogramar
              </Link>
              <Button variant="ghost" onClick={cancelar}>
                Cancelar visita
              </Button>
            </Card>
          </aside>
        </div>
      </>
    )
  }

  if (estado === "propuesta" && v.estado === "propuesta") {
    return (
      <>
        <PageHead
          title={`Visita · ${item.name}`}
          subtitle="Quien atiende te propuso otra hora."
          actions={
            <>
              <Badge>Responde en 2 días</Badge>
              <BackLink href="/plataforma/agenda">Mi agenda</BackLink>
            </>
          }
        />
        <Banner tone="info" title="Ese día y esa hora no se pudo">
          Te ofrecen estos horarios. Elige el que te sirva y la visita queda
          confirmada.
        </Banner>
        <div className="grid items-start gap-7 lg:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]">
          <Card className="gap-5">
            <div>
              <h2 className="text-2xl">Elige una hora</h2>
              <p className="text-[14px]">
                Son los horarios libres de quien atiende. Cada visita dura 45
                minutos.
              </p>
            </div>
            <div
              role="radiogroup"
              aria-label="Horarios propuestos"
              className="grid gap-3 sm:grid-cols-2"
            >
              {v.opciones.map((o, k) => (
                <button
                  key={k}
                  type="button"
                  role="radio"
                  aria-checked={elegida === k}
                  onClick={() => setElegida(k)}
                  className={cn(
                    "flex cursor-pointer flex-col rounded-xl border border-border p-4 text-left transition-colors hover:border-primary",
                    elegida === k &&
                      "border-primary bg-accent shadow-[0_0_0_1px_var(--primary)]"
                  )}
                >
                  <b>
                    {nombreDia(o.dia).replace(/^./, (c) => c.toUpperCase())}
                  </b>
                  <span className="text-[14px] text-muted-foreground">
                    {hora12(o.hora)} · 45 minutos
                  </span>
                </button>
              ))}
            </div>
            <div className="flex flex-col gap-1.5 rounded-lg border border-border bg-muted px-4 py-3.5">
              <b>Mensaje de quien atiende</b>
              <p className="text-[14px]">“{v.mensaje}”</p>
            </div>
            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border pt-5">
              <Button variant="ghost" onClick={cancelar}>
                Cancelar solicitud
              </Button>
              <div className="flex flex-wrap gap-3 max-sm:w-full max-sm:flex-col">
                <Link
                  href={`/plataforma/visita/${item.id}`}
                  className={buttonVariants({ variant: "outline" })}
                >
                  Elegir otro día
                </Link>
                <Button
                  onClick={() => {
                    setDia(v.opciones[elegida].dia)
                    setHora(v.opciones[elegida].hora)
                    setEstado("confirmada")
                  }}
                >
                  Aceptar esta hora
                </Button>
              </div>
            </div>
          </Card>
          <aside className="flex flex-col gap-5">
            <OfertableCard o={item} />
            <Card className="gap-3 p-5">
              <h3 className="text-xl">Lo que pediste</h3>
              <Rows
                items={[
                  ["Día", nombreCorto(v.dia)],
                  ["Hora", hora12(v.hora)],
                ]}
              />
              <Asistentes
                personas={asistentes("Camila Rodríguez", v.personas)}
              />
              <span className="text-sm text-muted-foreground">
                Esta solicitud se cancela si no respondes en 2 días.
              </span>
            </Card>
          </aside>
        </div>
      </>
    )
  }

  /* No aceptada */
  return (
    <>
      <PageHead
        title={`Visita · ${item.name}`}
        subtitle="Quien atiende no pudo recibirte."
        actions={
          <>
            <Badge variant="secondary">No aceptada</Badge>
            <BackLink href="/plataforma/agenda">Mi agenda</BackLink>
          </>
        }
      />
      <Banner tone="warn" title="No pudieron atender tu solicitud">
        {nombreDia(v.dia).replace(/^./, (c) => c.toUpperCase())},{" "}
        {hora12(v.hora)}. No se cobra ni se pierde nada: puedes pedir otra hora
        cuando quieras.
      </Banner>
      <div className="grid items-start gap-7 lg:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]">
        <div className="flex flex-col gap-5">
          <Card className="gap-5">
            <h3 className="text-2xl">Qué puedes hacer</h3>
            {v.estado === "rechazada" && (
              <div className="flex flex-col gap-1.5 rounded-lg border border-border bg-muted px-4 py-3.5">
                <b>Mensaje de quien atiende</b>
                <p className="text-[14px]">“{v.mensaje}”</p>
              </div>
            )}
            <div className="grid gap-3 sm:grid-cols-2">
              <Link
                href={`/plataforma/visita/${item.id}`}
                className="flex flex-col rounded-xl border border-border p-4 hover:border-primary"
              >
                <b>Pedir otra hora</b>
                <span className="text-[14px] text-muted-foreground">
                  Ve los horarios libres desde el 23 de noviembre.
                </span>
              </Link>
              <Link
                href="/ventas"
                className="flex flex-col rounded-xl border border-border p-4 hover:border-primary"
              >
                <b>Ver otros inmuebles</b>
                <span className="text-[14px] text-muted-foreground">
                  Casas parecidas en Floridablanca.
                </span>
              </Link>
            </div>
            <div className="flex flex-wrap justify-end gap-3 border-t border-border pt-5">
              <Link
                href="/ventas"
                className={buttonVariants({ variant: "outline" })}
              >
                Seguir buscando
              </Link>
              <Link
                href={`/plataforma/visita/${item.id}`}
                className={buttonVariants()}
              >
                Pedir otra hora
              </Link>
            </div>
          </Card>
          <Card>
            <h3 className="text-2xl">Estado de tu solicitud</h3>
            <Timeline
              items={[
                {
                  state: "done",
                  title: "Solicitud enviada",
                  text: "Hoy, 8 de noviembre",
                },
                {
                  state: "done",
                  title: "Quien atiende respondió",
                  text: "Hoy, 9:40 a. m.",
                },
                {
                  state: "todo",
                  title: "No aceptada",
                  text: "Puedes pedir otra hora",
                },
              ]}
            />
          </Card>
        </div>
        <aside>
          <OfertableCard o={item} />
        </aside>
      </div>
    </>
  )
}
