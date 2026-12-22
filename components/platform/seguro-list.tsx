"use client"

import Link from "@/components/site/link"
import {
  CircleAlert,
  FileText,
  Flame,
  HeartHandshake,
  Home,
  Plus,
  ShieldCheck,
} from "lucide-react"
import { useSearchParams } from "next/navigation"
import { Suspense, useState } from "react"

import { DesistirDialog, Motivo } from "@/components/platform/desistir-dialog"
import { Note, PageHead } from "@/components/platform/parts"
import { Badge } from "@/components/ui/badge"
import { Button, buttonVariants } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { formatCOP } from "@/lib/format"
import {
  desistirSeguro,
  esActiva,
  estadoSeguro,
  etapaSeguro,
  etapasSeguro,
  motivosDesistirSeguro,
  useSolicitudesSeguro,
  type SolicitudSeguro,
} from "@/lib/seguros"
import { cn } from "@/lib/utils"

const NUEVA = "/plataforma/proteccion/cotizar"
const detalle = (id: string) => `/plataforma/proteccion/solicitud?id=${id}`

const tipos = [
  {
    seguro: "hogar",
    Icon: Home,
    title: "Seguro de hogar",
    text: "Tu casa o apartamento y lo de dentro.",
  },
  {
    seguro: "vida",
    Icon: HeartHandshake,
    title: "Vida deudor",
    text: "Protege a tu familia de tu crédito.",
  },
  {
    seguro: "incendio",
    Icon: Flame,
    title: "Incendio y terremoto",
    text: "La estructura del inmueble.",
  },
]

function Encabezado({ s, numero }: { s: SolicitudSeguro; numero: string }) {
  const e = estadoSeguro[s.estado]
  return (
    <div className="flex items-start justify-between gap-3">
      <div className="min-w-0">
        <span className="text-sm text-muted-foreground">{numero}</span>
        <h3 className="mt-0.5 text-xl">{s.titulo}</h3>
        <span className="text-sm text-muted-foreground">{s.inmueble}</span>
      </div>
      <Badge variant={e.variante}>{e.texto}</Badge>
    </div>
  )
}

/** Solicitud en proceso: lo que falta, avance y su acción. */
function Activa({
  s,
  onDesistir,
}: {
  s: SolicitudSeguro
  onDesistir: () => void
}) {
  const etapa = etapaSeguro(s.estado)
  const accion =
    s.estado === "falta"
      ? "Completar ahora"
      : s.estado === "lista"
        ? "Ver opciones"
        : "Ver estado"
  return (
    <Card className="lift gap-4 p-5">
      <Encabezado
        s={s}
        numero={`${s.id} · enviada ${s.enviada === "hoy" ? "hoy" : `el ${s.enviada}`}`}
      />
      {s.estado === "falta" && s.falta && (
        <div className="flex items-start gap-3 rounded-xl border-2 border-primary px-4 py-3">
          <CircleAlert aria-hidden className="mt-0.5 size-5 shrink-0" />
          <div className="flex flex-col">
            <b>Te falta: {s.falta.que}</b>
            <span className="text-[14px] text-muted-foreground">
              Tu asesora lo necesita para pedir la cotización. Te lo pidió el{" "}
              {s.falta.pedido}.
            </span>
          </div>
        </div>
      )}
      <dl className="flex flex-col border-t border-border pt-2">
        {[
          ["Valor a asegurar", formatCOP(s.valor)],
          ["Protección", s.proteccion],
        ].map(([k, v]) => (
          <div
            key={k}
            className="flex items-baseline justify-between gap-4 py-1"
          >
            <dt className="text-muted-foreground">{k}</dt>
            <dd className="text-right font-semibold">{v}</dd>
          </div>
        ))}
      </dl>
      <ol aria-label="Avance" className="grid grid-cols-4 gap-2">
        {etapasSeguro.map((t, k) => {
          const hecha = k + 1 < etapa
          const ahora = k + 1 === etapa
          return (
            <li
              key={t}
              aria-current={ahora ? "step" : undefined}
              className={cn(
                "flex flex-col gap-1.5 text-sm text-muted-foreground",
                ahora && "font-semibold text-foreground"
              )}
            >
              <i
                aria-hidden
                className={cn(
                  "block h-1 rounded-full bg-border",
                  hecha && "bg-primary",
                  ahora && "bg-secondary"
                )}
              />
              {ahora && s.estado === "falta" ? `${t} · en pausa` : t}
            </li>
          )
        })}
      </ol>
      <div className="flex flex-wrap gap-3 max-sm:flex-col">
        <Link href={detalle(s.id)} className={buttonVariants()}>
          {accion}
        </Link>
        <Link
          href={detalle(s.id)}
          className={buttonVariants({ variant: "outline" })}
        >
          Ver detalle
        </Link>
        <Button variant="outline" onClick={onDesistir}>
          Desistir
        </Button>
      </div>
    </Card>
  )
}

/** Póliza vigente. */
function Aprobada({ s }: { s: SolicitudSeguro }) {
  const p = s.poliza
  return (
    <Card className="lift gap-4 p-5">
      <Encabezado s={s} numero={p ? `Póliza ${p.numero}` : s.id} />
      {p && (
        <dl className="flex flex-col border-t border-border pt-2">
          {[
            ["Aseguradora", p.aseguradora],
            ["Vigencia", p.vigencia],
            ["Pago", p.pago],
            ["Próximo pago", p.proximo],
          ].map(([k, v]) => (
            <div
              key={k}
              className="flex items-baseline justify-between gap-4 py-1"
            >
              <dt className="text-muted-foreground">{k}</dt>
              <dd className="text-right font-semibold">{v}</dd>
            </div>
          ))}
        </dl>
      )}
      <div className="flex flex-wrap gap-3 max-sm:flex-col">
        <Button variant="outline">
          <FileText aria-hidden />
          Descargar póliza
        </Button>
        <Link
          href={detalle(s.id)}
          className={buttonVariants({ variant: "outline" })}
        >
          Ver detalle
        </Link>
      </div>
    </Card>
  )
}

const tenAMano = [
  "Dirección y estrato del inmueble",
  "Área y año de construcción",
  "Valor comercial aproximado",
  "Valor de lo que hay dentro (si lo aseguras)",
]

/** Primera vez: todavía no hay solicitudes. */
function Vacia() {
  return (
    <>
      <PageHead
        title="Mis seguros"
        subtitle="Tus solicitudes y tus pólizas en un solo lugar."
      />
      <div className="grid grid-cols-1 items-start gap-7 lg:grid-cols-[minmax(0,1fr)_340px]">
        <div className="flex flex-col gap-4">
          <Card className="items-center gap-5 px-8 py-12 text-center">
            <span className="flex size-16 items-center justify-center rounded-full bg-success-soft text-success">
              <ShieldCheck aria-hidden className="size-8" />
            </span>
            <div className="flex max-w-[560px] flex-col gap-2">
              <h2 className="text-2xl">Aún no tienes solicitudes de seguro</h2>
              <p>
                Cotiza el seguro de tu inmueble desde tu cuenta, en 7 pasos y
                sin costo. Un asesor de Serrano compara opciones de varias
                aseguradoras y te llama en máximo 2 días hábiles.
              </p>
            </div>
            <div className="flex flex-wrap justify-center gap-3">
              <Link href={NUEVA} className={buttonVariants()}>
                Cotizar mi primer seguro
              </Link>
              <a
                href="/proteccion/"
                target="_blank"
                rel="noopener noreferrer"
                className={buttonVariants({ variant: "outline" })}
              >
                Conocer los seguros
              </a>
            </div>
          </Card>
          <Card className="gap-4 p-5">
            <h3 className="text-xl">Cómo funciona</h3>
            <ol className="grid gap-5 sm:grid-cols-3">
              {[
                [
                  "Cuéntanos de tu inmueble",
                  "Tus datos, el inmueble y lo que quieres proteger.",
                ],
                [
                  "Un asesor cotiza",
                  "Compara opciones de varias aseguradoras y te llama.",
                ],
                [
                  "Eliges y contratas",
                  "Pagas y descargas tu póliza desde tu cuenta.",
                ],
              ].map(([t, d], k) => (
                <li key={t} className="flex items-start gap-3">
                  <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-primary text-sm font-bold text-primary-foreground">
                    {k + 1}
                  </span>
                  <div className="flex flex-col gap-0.5">
                    <b>{t}</b>
                    <span className="text-sm text-muted-foreground">{d}</span>
                  </div>
                </li>
              ))}
            </ol>
          </Card>
        </div>
        <aside className="flex flex-col gap-4">
          <Note title="Cotizar no tiene costo">
            Contratas solo si alguna opción te sirve. Tus datos solo los usa
            Serrano y las aseguradoras que cotizan.
          </Note>
          <Card className="gap-2 p-5">
            <h3 className="text-lg">Ten a la mano</h3>
            <ul className="flex flex-col">
              {tenAMano.map((t) => (
                <li
                  key={t}
                  className="border-t border-border py-2 first:border-t-0"
                >
                  {t}
                </li>
              ))}
            </ul>
          </Card>
        </aside>
      </div>
    </>
  )
}

type Filtro = "todas" | "activas" | "aprobadas" | "cerradas"

const filtros: [Filtro, string][] = [
  ["todas", "Todas"],
  ["activas", "Activas"],
  ["aprobadas", "Aprobadas"],
  ["cerradas", "Cerradas"],
]

function Cerrada({ s }: { s: SolicitudSeguro }) {
  const seguro =
    s.titulo === "Vida deudor"
      ? "vida"
      : s.titulo === "Incendio y terremoto"
        ? "incendio"
        : "hogar"
  return (
    <Card className="lift gap-4 p-5">
      <Encabezado s={s} numero={`${s.id} · enviada el ${s.enviada}`} />
      {s.cierre && (
        <Motivo
          titulo={`Motivo: desististe ${s.cierre.fecha === "hoy" ? "hoy" : `el ${s.cierre.fecha}`}`}
        >
          «{s.cierre.motivo}».
        </Motivo>
      )}
      <div className="flex flex-wrap gap-3 max-sm:flex-col">
        <Link
          href={`${NUEVA}?seguro=${seguro}`}
          className={buttonVariants({ variant: "outline" })}
        >
          Cotizar otra vez
        </Link>
      </div>
    </Card>
  )
}

/** Mis seguros: contadores, filtros y una tarjeta por solicitud o póliza (como Solicitudes de crédito). */
function Contenido() {
  const todas = useSolicitudesSeguro()
  /* Demo: con ?vacia se ve la pantalla de la primera vez, sin solicitudes. */
  const vacia = useSearchParams().has("vacia")
  const [f, setF] = useState<Filtro>("todas")
  const [desistir, setDesistir] = useState<SolicitudSeguro | null>(null)
  if (vacia || todas.length === 0) return <Vacia />

  const activas = todas.filter((s) => esActiva(s.estado))
  const aprobadas = todas.filter(
    (s) => s.estado === "activa" || s.estado === "vencida"
  )
  const cerradas = todas.filter((s) => s.estado === "cerrada")
  const faltan = activas.filter((s) => s.estado === "falta")
  const kpis: [string, number][] = [
    ["Activas", activas.length],
    ["Incompletas", faltan.length],
    ["Aprobadas", aprobadas.length],
  ]
  const ver = (g: Filtro) => f === "todas" || f === g
  const vacio =
    (f === "activas" && !activas.length) ||
    (f === "aprobadas" && !aprobadas.length) ||
    (f === "cerradas" && !cerradas.length)

  return (
    <>
      <PageHead
        title="Mis seguros"
        subtitle="Sigue tus solicitudes y tus pólizas."
        actions={
          <Link href={NUEVA} className={buttonVariants()}>
            <Plus aria-hidden />
            Nueva solicitud
          </Link>
        }
      />
      <div className="grid grid-cols-1 items-start gap-7 lg:grid-cols-[minmax(0,1fr)_340px]">
        <div className="flex flex-col gap-4">
          <div className="grid grid-cols-3 gap-4">
            {kpis.map(([k, n]) => (
              <Card key={k} className="gap-0.5 p-4">
                <span className="text-sm text-muted-foreground">{k}</span>
                <b className="font-heading text-3xl leading-tight">{n}</b>
              </Card>
            ))}
          </div>
          <div
            role="tablist"
            aria-label="Filtrar seguros"
            className="inline-flex w-fit max-w-full gap-1 overflow-x-auto rounded-lg bg-muted p-1"
          >
            {filtros.map(([v, t]) => (
              <button
                key={v}
                type="button"
                role="tab"
                aria-selected={f === v}
                onClick={() => setF(v)}
                className={cn(
                  "h-7 shrink-0 cursor-pointer rounded-md px-3 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground",
                  f === v &&
                    "bg-background text-foreground shadow-[0_0_0_1px_var(--border)]"
                )}
              >
                {t}
              </button>
            ))}
          </div>
          {ver("activas") &&
            activas.map((s) => (
              <Activa key={s.id} s={s} onDesistir={() => setDesistir(s)} />
            ))}
          {ver("aprobadas") &&
            aprobadas.map((s) => <Aprobada key={s.id} s={s} />)}
          {ver("cerradas") && cerradas.map((s) => <Cerrada key={s.id} s={s} />)}
          {vacio && (
            <Card className="items-center gap-2 p-8 text-center">
              <h2 className="text-xl">No hay seguros aquí</h2>
              <p className="text-muted-foreground">
                Cambia el filtro o cotiza un seguro nuevo.
              </p>
            </Card>
          )}
        </div>
        <aside className="flex flex-col gap-4">
          <Card className="gap-3 p-5">
            <h3 className="text-lg">¿Quieres asegurar algo más?</h3>
            <p className="text-muted-foreground">
              Cotízalo en 7 pasos, sin costo y sin compromiso. Te llamamos en
              máximo 2 días hábiles.
            </p>
            <Link href={NUEVA} className={buttonVariants()}>
              Nueva solicitud
            </Link>
            <ul className="flex flex-col">
              {tipos.map(({ seguro, Icon, title }) => (
                <li
                  key={seguro}
                  className="border-t border-border first:border-t-0"
                >
                  <Link
                    href={`${NUEVA}?seguro=${seguro}`}
                    className="flex items-center gap-2.5 py-2 font-semibold hover:underline"
                  >
                    <Icon aria-hidden className="size-4" />
                    Cotizar {title.toLowerCase()}
                  </Link>
                </li>
              ))}
            </ul>
          </Card>
          {faltan[0]?.falta && (
            <div className="flex flex-col gap-3 rounded-xl border-2 border-primary bg-background p-4">
              <div className="flex flex-col">
                <b>Te falta un paso</b>
                <span className="text-[14px] text-muted-foreground">
                  {faltan[0].falta.que[0].toUpperCase() +
                    faltan[0].falta.que.slice(1)}{" "}
                  para tu {faltan[0].titulo.toLowerCase()} ·{" "}
                  {faltan[0].inmueble}.
                </span>
              </div>
              <Link href={detalle(faltan[0].id)} className={buttonVariants()}>
                Completar ahora
              </Link>
            </div>
          )}
          <Note title="Tus datos están protegidos">
            Solo los usa Serrano y las aseguradoras que cotizan tu seguro.
          </Note>
        </aside>
      </div>
      {desistir && (
        <DesistirDialog
          key={desistir.id}
          open
          onOpenChange={(v) => !v && setDesistir(null)}
          detalle={`${desistir.titulo} · ${desistir.inmueble} · ${desistir.id}`}
          texto="Tu asesora deja de cotizarla y queda cerrada. No se puede reabrir: si cambias de opinión, haces una solicitud nueva."
          motivos={motivosDesistirSeguro}
          onConfirm={(m) => desistirSeguro(desistir.id, m)}
        />
      )}
    </>
  )
}

export function SeguroList() {
  return (
    <Suspense fallback={null}>
      <Contenido />
    </Suspense>
  )
}
