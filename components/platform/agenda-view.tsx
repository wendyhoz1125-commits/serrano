"use client"

import Link from "@/components/site/link"
import { ChevronLeft, ChevronRight, Info } from "lucide-react"
import { useEffect, useMemo, useState, useSyncExternalStore } from "react"

import {
  Asistentes,
  Avatar,
  Banner,
  PageHead,
  Rows,
} from "@/components/platform/parts"
import { ConfirmDialog } from "@/components/platform/confirm-dialog"
import { Sheet, SheetBody, SheetContent } from "@/components/ui/sheet"
import { Badge } from "@/components/ui/badge"
import { Button, buttonVariants } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Select } from "@/components/ui/input"
import {
  DIAS_CORTOS,
  HOY,
  MES,
  hora12,
  idx,
  leerAgenda,
  leerVisitas,
  minutos,
  nombreCorto,
  nombreDia,
  visitasIniciales,
  type Visita,
  asistentes,
  MINUTOS_AVISO,
  minutosHasta,
  quitarVisita,
  registrarInasistencia,
} from "@/lib/agenda"
import { getOfertable } from "@/lib/ofertas"
import { leerSesion } from "@/lib/session"
import { cn } from "@/lib/utils"
import { PLAZOS } from "@/lib/plazos"

type Vista = "dia" | "semana" | "mes"
type Filtro = "todas" | "atiendo" | "voy"

const RH = 68
const H0 = 8
const H1 = 18

const estilo = (v: Visita) =>
  v.tipo === "atiendo"
    ? v.estado === "confirmada"
      ? "border-primary bg-primary text-primary-foreground"
      : "border-dashed border-primary bg-background text-foreground"
    : v.estado === "confirmada"
      ? "border-[#9fa5ab] bg-[#e3e6e9] text-[#2a2d30]"
      : "border-dashed border-[#6e747a] bg-muted text-foreground"

const hrefDe = (v: Visita) =>
  v.tipo === "voy" && v.detalle
    ? `/plataforma/agenda/visitas/${v.detalle}`
    : undefined

function Tabs<T extends string>({
  items,
  value,
  onChange,
  label,
  full,
}: {
  items: [T, string][]
  value: T
  onChange: (v: T) => void
  label: string
  full?: boolean
}) {
  return (
    <div
      role="tablist"
      aria-label={label}
      className={cn(
        "inline-flex overflow-hidden rounded-lg border-2 border-input",
        full && "w-full"
      )}
    >
      {items.map(([v, t]) => (
        <button
          key={v}
          type="button"
          role="tab"
          aria-selected={v === value}
          onClick={() => onChange(v)}
          className={cn(
            "cursor-pointer px-4 py-2 font-semibold whitespace-nowrap",
            full && "flex-1 px-2.5",
            v === value
              ? "bg-primary text-primary-foreground"
              : "bg-background hover:bg-accent"
          )}
        >
          {t}
        </button>
      ))}
    </div>
  )
}

function Evento({
  v,
  pick,
  onPick,
  largo,
}: {
  v: Visita
  pick: boolean
  onPick: (v: Visita) => void
  largo?: boolean
}) {
  const top = ((minutos(v.hora) - H0 * 60) / 60) * RH
  const etiqueta =
    v.estado === "pendiente"
      ? v.tipo === "voy"
        ? "Visito · pendiente"
        : "Pendiente"
      : v.tipo === "atiendo"
        ? "Recibo"
        : "Visito"
  const href = hrefDe(v)
  const cls = cn(
    "absolute right-1 left-1 flex flex-col overflow-hidden rounded-lg border-2 px-2 py-1 text-left text-sm leading-tight",
    estilo(v),
    pick && "shadow-[0_0_0_3px_#fff,0_0_0_5px_var(--primary)]"
  )
  const style = { top, height: (45 / 60) * RH - 3 }
  const contenido = largo ? (
    <>
      <b className="truncate">
        {v.quien} · {v.inmueble}
      </b>
      <span className="truncate">
        {v.estado === "pendiente"
          ? "Por confirmar"
          : v.tipo === "atiendo"
            ? "Recibo · Confirmada"
            : "Visito · Confirmada"}{" "}
        · {hora12(v.hora)}
      </span>
    </>
  ) : (
    <>
      <b className="truncate">{v.corto}</b>
      <span className="truncate">{etiqueta}</span>
    </>
  )
  if (href)
    return (
      <Link href={href} className={cls} style={style}>
        {contenido}
      </Link>
    )
  return (
    <button
      type="button"
      onClick={() => onPick(v)}
      className={cn(cls, "cursor-pointer")}
      style={style}
    >
      {contenido}
    </button>
  )
}

const horas = Array.from({ length: H1 - H0 }, (_, k) => H0 + k)
const etiquetaHora = (h: number) =>
  h < 12 ? `${h} a. m.` : h === 12 ? "12 m." : `${h - 12} p. m.`

/** Cuadrícula por horas de uno o varios días (día y semana). */
function Cuadricula({
  dias,
  visitas,
  pickId,
  onPick,
  largo,
}: {
  dias: number[]
  visitas: Visita[]
  pickId: string | null
  onPick: (v: Visita) => void
  largo?: boolean
}) {
  const cols = `64px repeat(${dias.length}, minmax(0, 1fr))`
  return (
    <div
      role="grid"
      className="overflow-hidden rounded-xl border border-border bg-background"
    >
      <div
        className="grid border-b-2 border-border bg-muted"
        style={{ gridTemplateColumns: cols }}
      >
        <span />
        {dias.map((d) => (
          <span
            key={d}
            className={cn(
              "flex flex-col gap-0.5 border-l border-border px-2 py-2.5 text-center",
              idx(d) === 6 && "text-muted-foreground"
            )}
          >
            <small className="text-sm font-semibold text-muted-foreground">
              {DIAS_CORTOS[idx(d)]}
            </small>
            <b className="text-lg">{d}</b>
          </span>
        ))}
      </div>
      <div
        className="grid"
        style={{ gridTemplateColumns: cols, height: (H1 - H0) * RH }}
      >
        <div className="flex flex-col">
          {horas.map((h, k) => (
            <span
              key={h}
              style={{ height: RH }}
              className={cn(
                "box-border border-border pt-1 pr-2 text-right text-sm text-muted-foreground",
                k > 0 && "border-t"
              )}
            >
              {etiquetaHora(h)}
            </span>
          ))}
        </div>
        {dias.map((d) => (
          <div
            key={d}
            className={cn(
              "relative border-l border-border",
              idx(d) === 6 && "bg-[#f6f7f8]"
            )}
            style={{
              backgroundImage:
                "linear-gradient(to bottom, var(--border) 1px, transparent 1px)",
              backgroundSize: `100% ${RH}px`,
            }}
          >
            {visitas
              .filter((v) => v.dia === d)
              .map((v) => (
                <Evento
                  key={v.id}
                  v={v}
                  pick={pickId === v.id}
                  onPick={onPick}
                  largo={largo}
                />
              ))}
          </div>
        ))}
      </div>
    </div>
  )
}

function Mes({
  visitas,
  onDia,
}: {
  visitas: Visita[]
  onDia: (d: number) => void
}) {
  const celdas: { n: number; otro: boolean }[] = [
    ...[26, 27, 28, 29, 30, 31].map((n) => ({ n, otro: true })),
    ...Array.from({ length: 30 }, (_, k) => ({ n: k + 1, otro: false })),
    ...[1, 2, 3, 4, 5, 6].map((n) => ({ n, otro: true })),
  ]
  return (
    <div
      role="grid"
      aria-label={MES}
      className="overflow-hidden rounded-xl border border-border bg-background"
    >
      <div className="grid grid-cols-7 border-b-2 border-border bg-muted">
        {DIAS_CORTOS.map((d) => (
          <span
            key={d}
            className="px-2 py-2.5 text-center text-sm font-semibold text-muted-foreground"
          >
            {d}
          </span>
        ))}
      </div>
      <div className="grid grid-cols-7">
        {celdas.map((c, k) => {
          const lista = c.otro ? [] : visitas.filter((v) => v.dia === c.n)
          return (
            <div
              key={k}
              className={cn(
                "flex min-h-[116px] min-w-0 flex-col gap-1 border-t border-l border-border p-2 first:border-l-0 [&:nth-child(7n+1)]:border-l-0",
                c.otro && "bg-muted text-muted-foreground",
                !c.otro && idx(c.n) === 6 && "bg-[#f6f7f8]"
              )}
            >
              <button
                type="button"
                disabled={c.otro}
                onClick={() => onDia(c.n)}
                className={cn(
                  "flex size-7 cursor-pointer items-center justify-center rounded-full text-[14px] font-semibold disabled:cursor-default",
                  !c.otro && c.n === HOY && "bg-primary text-primary-foreground"
                )}
              >
                {c.n}
              </button>
              {lista.slice(0, 2).map((v) => (
                <button
                  key={v.id}
                  type="button"
                  onClick={() => onDia(c.n)}
                  className={cn(
                    "block cursor-pointer truncate rounded-md border-2 px-1.5 py-0.5 text-left text-sm leading-tight",
                    estilo(v)
                  )}
                >
                  {v.hora} {v.tipo === "voy" ? `Visito · ${v.corto}` : v.corto}
                </button>
              ))}
              {lista.length > 2 && (
                <button
                  type="button"
                  onClick={() => onDia(c.n)}
                  className="w-fit cursor-pointer text-sm font-semibold underline"
                >
                  +{lista.length - 2} más
                </button>
              )}
            </div>
          )
        })}
      </div>
    </div>
  )
}

function Solicitud({
  v,
  pick,
  onVer,
  onAceptar,
}: {
  v: Visita
  pick: boolean
  onVer: () => void
  onAceptar: () => void
}) {
  return (
    <article
      data-recorrido="solicitud"
      onClick={onVer}
      className={cn(
        "flex cursor-pointer flex-col gap-2.5 rounded-xl border border-border bg-background p-3.5 transition-[background-color,border-color,box-shadow,transform] duration-150 hover:border-primary/60 hover:bg-accent/50 active:translate-y-px active:bg-accent",
        pick && "border-primary bg-accent/40 shadow-[0_0_0_2px_var(--primary)]"
      )}
    >
      <button
        type="button"
        onClick={onVer}
        className="flex cursor-pointer items-center gap-3 text-left"
        aria-label={`Ver la solicitud de ${v.quien}`}
      >
        <Avatar initials={v.iniciales} size={40} />
        <span className="flex min-w-0 flex-col">
          <b>{v.quien}</b>
          <span className="truncate text-[14px] text-muted-foreground">
            {v.inmueble}
          </span>
        </span>
      </button>
      <div className="flex flex-wrap gap-x-4 gap-y-1 text-sm font-semibold">
        <span>{nombreCorto(v.dia)}</span>
        <span>{hora12(v.hora)}</span>
      </div>
      <div className="flex gap-3">
        <Button
          size="sm"
          onClick={(e) => {
            e.stopPropagation()
            onAceptar()
          }}
        >
          Aceptar
        </Button>
        <Link
          href={`/plataforma/agenda/proponer/${v.id}`}
          onClick={(e) => e.stopPropagation()}
          className="inline-flex h-8 items-center rounded-lg border border-input px-3 text-sm font-medium hover:bg-accent"
        >
          Otra hora
        </Link>
      </div>
    </article>
  )
}

/** Primer día de la semana que se muestra para un día dado. */
const semanaDe = (d: number) => Math.max(2, 9 + 7 * Math.floor((d - 9) / 7))

const consulta = "(max-width: 1023px)"
/** true en móvil y tablet (menos de 1024 px), donde el detalle abre en una hoja inferior. */
function useMovil() {
  return useSyncExternalStore(
    (cb) => {
      const m = window.matchMedia(consulta)
      m.addEventListener("change", cb)
      return () => m.removeEventListener("change", cb)
    },
    () => window.matchMedia(consulta).matches,
    () => false
  )
}

/** Agenda: calendario a la izquierda y solicitudes por confirmar a la derecha. */
export function AgendaView() {
  const movil = useMovil()
  const [visitas, setVisitas] = useState<Visita[]>(visitasIniciales)
  const [vista, setVista] = useState<Vista>("semana")
  const [dia, setDia] = useState(10)
  const [semana, setSemana] = useState(9)
  const [filtro, setFiltro] = useState<Filtro>("todas")
  const [tab, setTab] = useState<"pendientes" | "proximas">("pendientes")
  const [pickId, setPickId] = useState<string | null>("r1")
  const [detalle, setDetalle] = useState<string | null>(null)
  const [aCancelar, setACancelar] = useState<Visita | null>(null)
  const [simularTarde, setSimularTarde] = useState(false)
  const esTarde = (v: Visita) =>
    simularTarde || minutosHasta(v.dia, v.hora) < MINUTOS_AVISO
  const [aviso, setAviso] = useState<{
    tono: "ok" | "info"
    titulo: string
    texto: string
  } | null>(null)

  /* Visitas pedidas desde las fichas: se suman y el calendario abre en la última. */
  /* eslint-disable react-hooks/set-state-in-effect -- lectura única de localStorage al montar */
  useEffect(() => {
    setVisitas(leerAgenda(leerSesion().tipo === "constructora"))
    const mias = leerVisitas()
    const ultima = mias.at(-1)
    if (!ultima) return
    setPickId(ultima.id)
    setDia(ultima.dia)
    setSemana(semanaDe(ultima.dia))
  }, [])
  /* eslint-enable react-hooks/set-state-in-effect */

  const visibles = useMemo(
    () => visitas.filter((v) => filtro === "todas" || v.tipo === filtro),
    [visitas, filtro]
  )
  const pendientes = visitas.filter(
    (v) => v.tipo === "atiendo" && v.estado === "pendiente"
  )
  const proximas = visitas
    .filter((v) => v.estado === "confirmada" && v.dia >= HOY)
    .sort((a, b) => a.dia - b.dia || minutos(a.hora) - minutos(b.hora))
    .slice(0, 5)
  const sel = detalle ? visitas.find((v) => v.id === detalle) : undefined

  const diasSemana = Array.from({ length: 7 }, (_, k) => semana + k).filter(
    (d) => d <= 30
  )
  const rango =
    vista === "dia"
      ? nombreDia(dia).replace(/^./, (c) => c.toUpperCase())
      : vista === "semana"
        ? `${semana} – ${Math.min(semana + 6, 30)} nov. 2026`
        : MES

  function aceptar(v: Visita) {
    setVisitas((l) =>
      l.map((x) => (x.id === v.id ? { ...x, estado: "confirmada" } : x))
    )
    setDetalle(null)
    setAviso({
      tono: "ok",
      titulo: "Aceptaste la visita",
      texto: `${v.quien} ya recibió la confirmación con la dirección exacta. Le recordamos ${PLAZOS.recordatorioVisita}.`,
    })
  }
  function cancelarMia(v: Visita) {
    const tarde = esTarde(v)
    quitarVisita(v.id)
    if (tarde) registrarInasistencia()
    setVisitas((l) => l.filter((x) => x.id !== v.id))
    setDetalle(null)
    setSimularTarde(false)
    setAviso({
      tono: "info",
      titulo: "Cancelaste la visita",
      texto: tarde
        ? "Faltaban menos de 2 horas, así que cuenta como inasistencia. Con 2 inasistencias, cada cita nueva se confirma con un código."
        : "Quien atiende ya fue avisado. Cancelar con tiempo no tiene ninguna consecuencia.",
    })
  }
  function rechazar(v: Visita) {
    setVisitas((l) => l.filter((x) => x.id !== v.id))
    setDetalle(null)
    setAviso({
      tono: "info",
      titulo: "Rechazaste la solicitud",
      texto: `${v.quien} ya fue avisado. Puede pedir otra hora.`,
    })
  }
  function elegir(v: Visita) {
    setPickId(v.id)
    if ((v.tipo === "atiendo" && v.estado === "pendiente") || v.asistentes) {
      setDetalle(v.id)
      setDia(v.dia)
      setSemana(semanaDe(v.dia))
    }
  }
  function mover(delta: number) {
    if (vista === "dia") setDia((d) => Math.min(30, Math.max(1, d + delta)))
    else if (vista === "semana")
      setSemana((s) => Math.min(30, Math.max(2, s + 7 * delta)))
  }

  const contenido = sel && (
    <>
      <div className="flex items-center gap-3.5">
        <Avatar initials={sel.iniciales} size={52} />
        <div className="flex flex-col">
          <b className="text-xl">{sel.quien}</b>
          <span className="text-muted-foreground">
            {sel.asistentes ? "Visita que pediste" : "Cuenta verificada"}
          </span>
        </div>
      </div>
      <div>
        {sel.estado === "confirmada" ? (
          <Badge variant="success">Confirmada</Badge>
        ) : (
          <Badge>Por confirmar</Badge>
        )}
      </div>
      <Rows
        items={[
          ["Inmueble", sel.inmueble],
          ...(sel.tipologia
            ? ([["Tipología", sel.tipologia]] as [string, string][])
            : []),
          ["Día", nombreCorto(sel.dia)],
          ["Hora", hora12(sel.hora)],
        ]}
      />
      <Asistentes
        personas={sel.asistentes ?? asistentes(sel.quien, sel.personas)}
      />
      {sel.mensaje && (
        <div className="flex flex-col gap-1.5 rounded-lg border border-border bg-muted px-4 py-3.5">
          <b>Su mensaje</b>
          <p className="text-[14px]">“{sel.mensaje}”</p>
        </div>
      )}
      {sel.asistentes ? (
        <>
          <p className="text-[14px] text-muted-foreground">
            {sel.estado === "confirmada"
              ? "Confirmada. Te recordamos " +
                PLAZOS.recordatorioVisita +
                ", con la dirección exacta."
              : "Todavía no está confirmada: el dueño responde en 1 día hábil; si no, la atiende el asesor."}
          </p>
          <Link
            href={`/plataforma/${getOfertable(sel.inmuebleId ?? "")?.kind === "proyecto" ? "proyectos" : "ventas"}/${sel.inmuebleId}`}
            className={buttonVariants({ variant: "outline" })}
          >
            Ver la ficha
          </Link>
          <Button variant="ghost" onClick={() => setACancelar(sel)}>
            Cancelar visita
          </Button>
          <button
            type="button"
            aria-pressed={simularTarde}
            onClick={() => setSimularTarde((s) => !s)}
            className="cursor-pointer text-left text-[14px] text-muted-foreground underline"
          >
            Demostración: simular que faltan menos de 2 horas
          </button>
        </>
      ) : (
        <>
          <div
            role="note"
            className="flex gap-3 rounded-lg border-l-4 border-primary bg-accent px-4 py-3.5"
          >
            <Info aria-hidden className="mt-0.5 size-5 shrink-0" />
            <div className="flex flex-col gap-0.5">
              <b>Sin cruces</b>
              <span className="text-[14px]">
                A las {hora12(sel.hora)} tienes libre. Responde en{" "}
                {PLAZOS.visita}; si no, la atiende el asesor.
              </span>
            </div>
          </div>
          <div className="flex flex-col gap-3">
            <Button onClick={() => aceptar(sel)}>Aceptar visita</Button>
            <Link
              href={`/plataforma/agenda/proponer/${sel.id}`}
              className="inline-flex h-9 items-center justify-center rounded-lg border border-input px-4 text-sm font-medium hover:bg-accent"
            >
              Proponer otra hora
            </Link>
            <Button variant="ghost" onClick={() => rechazar(sel)}>
              No puedo atender
            </Button>
          </div>
        </>
      )}
    </>
  )

  return (
    <>
      <PageHead
        title="Agenda"
        subtitle="Tus visitas y las solicitudes por confirmar, en un solo lugar."
      />

      <ConfirmDialog
        open={aCancelar !== null}
        onOpenChange={(v) => !v && setACancelar(null)}
        titulo="¿Cancelar la visita?"
        texto={
          aCancelar && esTarde(aCancelar)
            ? "Faltan menos de 2 horas: cancelar ahora cuenta como inasistencia."
            : "Faltan más de 2 horas: cancelar no tiene ninguna consecuencia."
        }
        filas={[
          ["Inmueble", aCancelar?.inmueble ?? ""],
          [
            "Cuándo",
            aCancelar
              ? `${nombreCorto(aCancelar.dia)}, ${hora12(aCancelar.hora)}`
              : "",
          ],
        ]}
        cancelar="Mantener visita"
        confirmar="Sí, cancelar"
        destructiva
        onConfirm={() => aCancelar && cancelarMia(aCancelar)}
      />

      {aviso && (
        <Banner tone={aviso.tono} title={aviso.titulo}>
          {aviso.texto}
        </Banner>
      )}

      <div className="flex flex-wrap items-center gap-x-4 gap-y-3">
        <Tabs<Vista>
          label="Vista"
          value={vista}
          onChange={setVista}
          items={[
            ["dia", "Día"],
            ["semana", "Semana"],
            ["mes", "Mes"],
          ]}
        />
        <div className="flex flex-wrap items-center gap-3">
          <Button
            variant="outline"
            size="sm"
            aria-label="Anterior"
            disabled={vista === "mes"}
            onClick={() => mover(-1)}
          >
            <ChevronLeft aria-hidden />
          </Button>
          <Button
            variant="outline"
            size="sm"
            aria-label="Siguiente"
            disabled={vista === "mes"}
            onClick={() => mover(1)}
          >
            <ChevronRight aria-hidden />
          </Button>
          <b className="px-1.5 font-heading text-xl font-semibold sm:min-w-[200px]">
            {rango}
          </b>
          <Button
            variant="outline"
            size="sm"
            onClick={() => {
              setDia(HOY)
              setSemana(2)
            }}
          >
            Hoy
          </Button>
        </div>
        <div className="ml-auto w-[200px] max-sm:w-full">
          <Select
            aria-label="Qué visitas ver"
            value={filtro}
            onChange={(e) => setFiltro(e.target.value as Filtro)}
          >
            <option value="todas">Todas las visitas</option>
            <option value="atiendo">Las que hago</option>
            <option value="voy">Las que haré</option>
          </Select>
        </div>
      </div>

      <div className="grid items-start gap-5 xl:grid-cols-[minmax(0,1fr)_310px]">
        <section
          aria-label="Calendario"
          className="flex min-w-0 flex-col gap-3.5"
        >
          {vista === "mes" ? (
            <Mes
              visitas={visibles}
              onDia={(d) => {
                setDia(d)
                setVista("dia")
              }}
            />
          ) : (
            <Cuadricula
              dias={vista === "dia" ? [dia] : diasSemana}
              visitas={visibles}
              pickId={pickId}
              onPick={elegir}
              largo={vista === "dia"}
            />
          )}
          <div
            aria-label="Leyenda"
            className="flex flex-wrap gap-4 text-sm text-muted-foreground"
          >
            <span className="inline-flex items-center gap-1.5">
              <i className="size-3.5 rounded border-2 border-primary bg-primary" />
              Las que hago
            </span>
            <span className="inline-flex items-center gap-1.5">
              <i className="size-3.5 rounded border-2 border-[#9fa5ab] bg-[#e3e6e9]" />
              Las que haré
            </span>
            <span className="inline-flex items-center gap-1.5">
              <i className="size-3.5 rounded border-2 border-dashed border-primary bg-background" />
              Pendiente de confirmar (borde punteado)
            </span>
          </div>
        </section>

        <aside
          aria-label="Solicitudes por confirmar"
          className="flex flex-col gap-4 xl:sticky xl:top-6"
        >
          {sel && !movil ? (
            <Card className="gap-4 p-[18px]">
              <button
                type="button"
                onClick={() => setDetalle(null)}
                className="w-fit cursor-pointer font-semibold underline"
              >
                ← Todas las solicitudes
              </button>
              {contenido}
            </Card>
          ) : (
            <Card className="gap-3.5 p-[18px]">
              <Tabs<"pendientes" | "proximas">
                full
                label="Panel de visitas"
                value={tab}
                onChange={setTab}
                items={[
                  ["pendientes", `Pendientes (${pendientes.length})`],
                  ["proximas", "Próximas"],
                ]}
              />
              {tab === "pendientes" ? (
                <>
                  <span className="text-sm text-muted-foreground">
                    Aceptas, propones otra hora o rechazas desde aquí. Toca una
                    para ver el detalle.
                  </span>
                  {pendientes.length === 0 && (
                    <p className="py-4 text-center text-muted-foreground">
                      No tienes solicitudes por responder.
                    </p>
                  )}
                  {pendientes.map((v) => (
                    <Solicitud
                      key={v.id}
                      v={v}
                      pick={pickId === v.id}
                      onVer={() => {
                        setPickId(v.id)
                        setDetalle(v.id)
                        setDia(v.dia)
                        setSemana(semanaDe(v.dia))
                      }}
                      onAceptar={() => aceptar(v)}
                    />
                  ))}
                </>
              ) : (
                <ul className="flex flex-col">
                  {proximas.map((v) => (
                    <li
                      key={v.id}
                      className="flex items-baseline justify-between gap-3 border-t border-border py-2.5 first:border-t-0"
                    >
                      <span className="flex flex-col">
                        <b>{v.quien}</b>
                        <span className="text-sm text-muted-foreground">
                          {v.tipo === "atiendo" ? "Recibo" : "Visito"} ·{" "}
                          {v.inmueble}
                        </span>
                      </span>
                      <span className="text-right text-sm font-semibold">
                        {nombreCorto(v.dia)}
                        <br />
                        {hora12(v.hora)}
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </Card>
          )}
        </aside>
      </div>
      <Sheet
        open={!!sel && movil}
        onOpenChange={(o) => {
          if (!o) setDetalle(null)
        }}
      >
        <SheetContent
          title={sel ? sel.quien : "Solicitud"}
          className="max-lg:max-h-[88dvh] max-lg:rounded-t-2xl"
        >
          <SheetBody>{contenido}</SheetBody>
        </SheetContent>
      </Sheet>
    </>
  )
}
