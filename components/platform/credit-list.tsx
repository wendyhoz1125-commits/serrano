"use client"

import Link from "@/components/site/link"
import { Landmark, ShieldCheck, TriangleAlert } from "lucide-react"
import { useSearchParams } from "next/navigation"
import { Suspense, useState } from "react"

import { DesistirDialog, Motivo } from "@/components/platform/desistir-dialog"
import { Note, PageHead } from "@/components/platform/parts"
import { Badge } from "@/components/ui/badge"
import { Button, buttonVariants } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import {
  desistirCredito,
  esActivaCredito,
  estadoCredito,
  etapasCredito,
  motivosDesistirCredito,
  useSolicitudes,
  type SolicitudCredito,
} from "@/lib/creditos"
import { formatCOP } from "@/lib/format"
import { cn } from "@/lib/utils"

type Filtro = "todas" | "curso" | "cambios" | "aprobadas" | "cerradas"

const filtros: [Filtro, string][] = [
  ["todas", "Todas"],
  ["curso", "Revisión"],
  ["cambios", "Correcciones"],
  ["aprobadas", "Aprobadas"],
  ["cerradas", "Cerradas"],
]

function coincide(s: SolicitudCredito, f: Filtro) {
  if (f === "todas") return true
  if (f === "curso") return s.estado === "estudio" || s.estado === "borrador"
  if (f === "cambios") return s.estado === "cambios"
  if (f === "aprobadas")
    return s.estado === "aprobada" || s.estado === "desembolsada"
  return s.estado === "cerrada" || s.estado === "no_aprobada"
}

function Tarjeta({
  s,
  onDesistir,
}: {
  s: SolicitudCredito
  onDesistir: () => void
}) {
  const e = estadoCredito[s.estado]
  const ver =
    s.estado === "borrador"
      ? "/plataforma/creditos/nueva"
      : `/plataforma/creditos/solicitud?id=${encodeURIComponent(s.id)}`
  const accion =
    s.estado === "borrador"
      ? "Continuar mi solicitud"
      : s.estado === "cambios"
        ? "Hacer los cambios"
        : s.estado === "aprobada" && !s.elegida
          ? "Elegir una opción"
          : s.estado === "no_aprobada"
            ? "Pedir un monto menor"
            : s.estado === "cerrada"
              ? "Pedir otra vez"
              : "Ver detalle"
  /* Si la acción ya lleva al detalle, no se repite el botón. */
  const terminada = s.estado === "cerrada" || s.estado === "no_aprobada"
  return (
    <Card className="lift gap-4 p-5">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <span className="text-sm text-muted-foreground">{s.id}</span>
          <h2 className="mt-0.5 text-xl">{s.titulo}</h2>
          <span className="text-sm text-muted-foreground">{s.detalle}</span>
        </div>
        <Badge variant={e.variante}>{e.texto}</Badge>
      </div>
      <div className="flex items-baseline justify-between gap-4 border-t border-border pt-3">
        <span className="text-muted-foreground">Monto y plazo</span>
        <b>
          {formatCOP(s.monto)} a {s.plazo} años
        </b>
      </div>
      {s.estado === "borrador" && (
        <Motivo titulo="Te falta terminarla">
          Quedó guardada. Si no la terminas, te recordamos por correo.
        </Motivo>
      )}
      {s.estado === "cambios" && s.cambios && (
        <div
          role="alert"
          className="flex gap-3 rounded-lg border-l-4 border-destructive bg-accent px-4 py-3"
        >
          <TriangleAlert
            aria-hidden
            className="mt-0.5 size-5 shrink-0 text-destructive"
          />
          <div className="flex flex-col gap-0.5 text-[14px]">
            <b>
              Te pedimos {s.cambios.length}{" "}
              {s.cambios.length === 1 ? "cambio" : "cambios"} para continuar
            </b>
            <span>{s.cambios.map((c) => c.titulo).join(" · ")}</span>
          </div>
        </div>
      )}
      {s.estado === "no_aprobada" && s.respuesta && (
        <Motivo titulo={`Motivo: ${s.respuesta.motivo.toLowerCase()}`}>
          La entidad respondió el {s.respuesta.fecha}. Con tus ingresos puedes
          pedir hasta {formatCOP(s.respuesta.puedes)}.
        </Motivo>
      )}
      {s.estado === "cerrada" && s.cierre && (
        <Motivo
          titulo={`Motivo: desististe ${s.cierre.fecha === "hoy" ? "hoy" : `el ${s.cierre.fecha}`}`}
        >
          «{s.cierre.motivo}».
        </Motivo>
      )}
      <ol aria-label="Avance" className="grid grid-cols-4 gap-2">
        {etapasCredito.map((t, k) => {
          const hecha = k + 1 < s.etapa
          const ahora = k + 1 === s.etapa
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
              {ahora && s.estado === "no_aprobada"
                ? `${t} · rechazada`
                : ahora && s.estado === "cerrada"
                  ? `${t} · aquí se cerró`
                  : t}
            </li>
          )
        })}
      </ol>
      <div
        data-recorrido={
          esActivaCredito(s.estado) ? "acciones-solicitud" : undefined
        }
        className="flex flex-wrap gap-2 max-sm:flex-col"
      >
        <Link
          href={terminada ? "/plataforma/creditos/nueva" : ver}
          className={buttonVariants({
            variant: s.estado === "cerrada" ? "outline" : "default",
          })}
        >
          {accion}
        </Link>
        {terminada && (
          <Link href={ver} className={buttonVariants({ variant: "outline" })}>
            Ver detalle
          </Link>
        )}
        {esActivaCredito(s.estado) && (
          <Button variant="outline" onClick={onDesistir}>
            Desistir
          </Button>
        )}
      </div>
    </Card>
  )
}

const documentos = [
  "Cédula de ciudadanía",
  "Certificado laboral",
  "Extractos de 3 meses",
  "Declaración de renta, si la presentas",
]

/** Primera vez: todavía no hay solicitudes. */
function Vacia() {
  return (
    <>
      <PageHead
        title="Solicitudes de crédito"
        subtitle="Aquí verás el estado de cada solicitud."
      />
      <div className="grid grid-cols-1 items-start gap-7 lg:grid-cols-[minmax(0,1fr)_340px]">
        <div className="flex flex-col gap-4">
          <Card className="items-center gap-5 px-8 py-12 text-center">
            <span className="flex size-16 items-center justify-center rounded-full bg-success-soft text-success">
              <Landmark aria-hidden className="size-8" />
            </span>
            <div className="flex max-w-[560px] flex-col gap-2">
              <h2 className="text-2xl">Aún no tienes solicitudes de crédito</h2>
              <p>
                Pide tu crédito de vivienda desde tu cuenta, en 6 pasos y sin
                costo. Un asesor la gestiona con varias entidades y tú eliges.
                Te contacta en máximo 2 días hábiles.
              </p>
            </div>
            <div className="flex flex-wrap justify-center gap-3">
              <Link
                href="/plataforma/creditos/nueva"
                className={buttonVariants()}
              >
                Solicitar mi primer crédito
              </Link>
              <Link
                href="/plataforma/creditos/opciones"
                className={buttonVariants({ variant: "outline" })}
              >
                Conocer las opciones de crédito
              </Link>
            </div>
          </Card>
          <Card className="gap-4 p-5">
            <h3 className="text-xl">Cómo funciona</h3>
            <ol className="grid gap-5 sm:grid-cols-3">
              {[
                [
                  "Cuéntanos de ti",
                  "Tus datos, tus ingresos y el crédito que necesitas.",
                ],
                [
                  "Sube tus documentos",
                  "Se revisan solos y te decimos si hay algo por corregir.",
                ],
                [
                  "Elige entre varias entidades",
                  "Tu asesor te trae las opciones y tú aceptas una.",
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
          <Note title="Consulta sin costo y sin compromiso">
            Tus datos solo los usa Serrano y la entidad financiera que estudia
            tu crédito.
          </Note>
          <Card className="gap-2 p-5">
            <h3 className="text-lg">Ten a la mano</h3>
            <ul className="flex flex-col">
              {documentos.map((t) => (
                <li
                  key={t}
                  className="border-t border-border py-2 first:border-t-0"
                >
                  {t}
                </li>
              ))}
            </ul>
            <span className="text-sm text-muted-foreground">
              Los subes al solicitar. Si te falta alguno, la guardas y sigues
              después.
            </span>
          </Card>
        </aside>
      </div>
    </>
  )
}

/** Vista principal: todas las solicitudes de crédito de la persona. */
function Contenido() {
  const todas = useSolicitudes()
  /* Demo: con ?vacia se ve la pantalla de la primera vez, sin solicitudes. */
  const vacia = useSearchParams().has("vacia")
  const [f, setF] = useState<Filtro>("todas")
  const [desistir, setDesistir] = useState<SolicitudCredito | null>(null)
  if (vacia || todas.length === 0) return <Vacia />
  const lista = todas.filter((s) => coincide(s, f))
  const kpis: [string, number][] = [
    ["Solicitudes", todas.length],
    ["Revisión", todas.filter((s) => s.estado === "estudio").length],
    ["Correcciones", todas.filter((s) => s.estado === "cambios").length],
    ["Aprobadas", todas.filter((s) => s.estado === "aprobada").length],
  ]

  return (
    <>
      <PageHead
        title="Solicitudes de crédito"
        subtitle="Sigue el estado de cada solicitud."
        actions={
          <Link href="/plataforma/creditos/nueva" className={buttonVariants()}>
            Nueva solicitud
          </Link>
        }
      />
      <div className="grid grid-cols-1 items-start gap-7 lg:grid-cols-[minmax(0,1fr)_340px]">
        <div className="flex flex-col gap-4">
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
            {kpis.map(([k, n]) => (
              <Card key={k} className="gap-0.5 p-4">
                <span className="text-sm text-muted-foreground">{k}</span>
                <b className="font-heading text-3xl leading-tight">{n}</b>
              </Card>
            ))}
          </div>
          <div
            role="tablist"
            aria-label="Filtrar solicitudes"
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
          {lista.length ? (
            lista.map((s) => (
              <Tarjeta key={s.id} s={s} onDesistir={() => setDesistir(s)} />
            ))
          ) : (
            <Card className="items-center gap-2 p-8 text-center">
              <h2 className="text-xl">No hay solicitudes aquí</h2>
              <p className="text-muted-foreground">
                Cambia el filtro o pide un crédito nuevo.
              </p>
            </Card>
          )}
        </div>
        <aside className="flex flex-col gap-4">
          <Card className="gap-3 p-5">
            <h3 className="text-lg">¿Necesitas otro crédito?</h3>
            <p className="text-muted-foreground">
              Solicítalo en 6 pasos, sin costo y sin compromiso. Un asesor te
              contacta en máximo 2 días hábiles.
            </p>
            <Link
              href="/plataforma/creditos/nueva"
              className={buttonVariants()}
            >
              Nueva solicitud
            </Link>
            <Link
              href="/plataforma/creditos/opciones"
              className="w-fit font-semibold underline"
            >
              Conocer las opciones de crédito
            </Link>
          </Card>
          <Note title="Tus datos están protegidos">
            Solo los usa Serrano y la entidad financiera que estudia tu crédito.
          </Note>
          <Card className="gap-2 p-5">
            <h3 className="flex items-center gap-2 text-lg">
              <ShieldCheck aria-hidden className="size-5" />
              Documentos para solicitar
            </h3>
            <ul className="flex flex-col">
              {documentos.map((t) => (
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
      {desistir && (
        <DesistirDialog
          key={desistir.id}
          open
          onOpenChange={(v) => !v && setDesistir(null)}
          detalle={`${desistir.titulo} · ${desistir.id}`}
          texto="Dejamos de estudiarla y queda cerrada. No se puede reabrir: si cambias de opinión, haces una solicitud nueva."
          motivos={motivosDesistirCredito}
          onConfirm={(m) => desistirCredito(desistir.id, m)}
        />
      )}
    </>
  )
}

export function CreditList() {
  return (
    <Suspense fallback={null}>
      <Contenido />
    </Suspense>
  )
}
