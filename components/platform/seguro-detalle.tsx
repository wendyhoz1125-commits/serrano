"use client"

import Link from "@/components/site/link"
import { Check, FileText, MessageCircle, Upload } from "lucide-react"
import { useSearchParams } from "next/navigation"
import { Suspense, useState } from "react"

import { DesistirDialog } from "@/components/platform/desistir-dialog"
import {
  Avatar,
  BackLink,
  Banner,
  Note,
  PageHead,
  Rows,
  Timeline,
} from "@/components/platform/parts"
import { Badge } from "@/components/ui/badge"
import { Button, buttonVariants } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { formatCOP } from "@/lib/format"
import {
  cambiarEstadoSeguro,
  desistirSeguro,
  esActiva,
  motivosDesistirSeguro,
  estadoSeguro,
  useSolicitudSeguro,
  type SolicitudSeguro,
} from "@/lib/seguros"
import { cn } from "@/lib/utils"

const LISTA = "/plataforma/proteccion"

/** Opciones de ejemplo que trae la asesora (valores de demostración). */
const opciones = [
  {
    nombre: "Aseguradora A",
    prima: "$ 96.000",
    deducible: "10 % de la pérdida",
    coberturas: ["Incendio y terremoto", "Daños por agua", "Robo", "Responsabilidad civil"],
    recomendada: true,
  },
  {
    nombre: "Aseguradora B",
    prima: "$ 88.000",
    deducible: "15 % de la pérdida",
    coberturas: ["Incendio y terremoto", "Daños por agua", "Robo"],
    recomendada: false,
  },
  {
    nombre: "Aseguradora C",
    prima: "$ 112.000",
    deducible: "5 % de la pérdida",
    coberturas: ["Incendio y terremoto", "Daños por agua", "Robo", "Responsabilidad civil", "Asistencia en el hogar"],
    recomendada: false,
  },
]

const polizaPorDefecto = {
  numero: "HG-5582-1930",
  aseguradora: "Aseguradora A",
  vigencia: "20 nov. 2026 – 20 nov. 2027",
  pago: "$ 96.000 al mes",
  proximo: "20 de diciembre",
}

function Bloque({
  titulo,
  texto,
  children,
}: {
  titulo: string
  texto?: string
  children?: React.ReactNode
}) {
  return (
    <Card className="gap-4">
      <div>
        <h2 className="text-[22px]">{titulo}</h2>
        {texto && <p className="mt-1 text-[14px]">{texto}</p>}
      </div>
      {children}
    </Card>
  )
}

/** Lo que la persona ya envió: todo completo salvo lo que falta. */
function Requisitos({ falta }: { falta?: string }) {
  const items = [
    "Tus datos como tomador",
    "Datos del inmueble",
    "Valor y protección",
    "Fotos del inmueble",
    "Autorización de datos",
  ]
  return (
    <ul className="flex flex-col">
      {items.map((t) => {
        const pendiente = falta && t === "Fotos del inmueble"
        return (
          <li
            key={t}
            className="flex items-baseline justify-between gap-3 border-t border-border py-2 first:border-t-0"
          >
            {pendiente ? <b>{t} (fachada y cocina)</b> : t}
            <span className={pendiente ? "font-semibold text-foreground" : "text-muted-foreground"}>
              {pendiente ? "Falta" : "✓ Completo"}
            </span>
          </li>
        )
      })}
    </ul>
  )
}

function Estado({ s }: { s: SolicitudSeguro }) {
  const e = s.estado
  const items: React.ComponentProps<typeof Timeline>["items"] = [
    { state: "done", title: "Solicitud enviada", text: s.enviada === "hoy" ? "Hoy" : s.enviada },
    {
      state: e === "falta" ? "alert" : e === "cotizacion" && s.nueva ? "now" : "done",
      title: "Revisión de tus datos",
      text:
        e === "falta"
          ? "En pausa: esperamos lo que te falta"
          : e === "cotizacion" && s.nueva
            ? "Tu asesora revisa que todo esté completo"
            : "Completa",
    },
    {
      state: e === "falta" || (e === "cotizacion" && s.nueva) ? "todo" : e === "cotizacion" ? "now" : "done",
      title: "Cotización con aseguradoras",
      text:
        e === "cotizacion" && !s.nueva
          ? "En curso: 1 de 3 aseguradoras ya respondió"
          : e === "lista" || e === "activa"
            ? "3 aseguradoras respondieron"
            : "Pedimos opciones a 3 aseguradoras",
    },
    {
      state: e === "lista" ? "now" : e === "activa" ? "done" : "todo",
      title: "Eliges una opción",
      text: e === "lista" ? "En curso: elige antes del 5 de diciembre" : "Comparas precios y coberturas",
    },
    {
      state: e === "activa" ? "done" : "todo",
      title: "Pagas y se activa tu póliza",
      text: e === "activa" ? "Tu póliza está activa" : "La descargas desde tu cuenta",
    },
  ]
  return (
    <Bloque titulo="Estado de tu solicitud">
      <Timeline items={items} />
    </Bloque>
  )
}

/** Te falta algo: mensaje de la asesora y subir lo que pidió. */
function Falta({ s }: { s: SolicitudSeguro }) {
  const [fotos, setFotos] = useState<File[]>([])
  const [intento, setIntento] = useState(false)
  const listo = fotos.length >= 2
  return (
    <>
      <Banner
        tone="warn"
        title="Te falta un paso para cotizar"
        action={
          <a href="#subir" className={buttonVariants()}>
            Subir fotos
          </a>
        }
      >
        {s.falta
          ? `Debes ${s.falta.que}. Apenas lo hagas, tu asesora pide las opciones a las aseguradoras.`
          : "Tu asesora necesita un dato más para cotizar."}
      </Banner>
      <Bloque titulo="Lo que falta" texto="Esto es lo único que necesitamos de ti por ahora.">
        {s.falta && (
          <Note title={`Mensaje de Laura, tu asesora · ${s.falta.pedido}`}>
            {s.falta.mensaje}
          </Note>
        )}
        <Requisitos falta="fotos" />
        <label
          id="subir"
          className="flex cursor-pointer scroll-mt-6 flex-col items-center gap-2 rounded-xl border-2 border-dashed border-input px-6 py-8 text-center transition-colors hover:border-primary hover:bg-accent"
        >
          <span className="flex size-12 items-center justify-center rounded-full bg-accent">
            <Upload aria-hidden className="size-6" />
          </span>
          <b>Elige o arrastra tus fotos aquí</b>
          <span className="text-[14px] text-muted-foreground">
            JPG o PNG, hasta 10 MB cada una. Necesitamos 2: la fachada y la cocina.
          </span>
          <input
            type="file"
            accept="image/jpeg,image/png"
            multiple
            className="sr-only"
            onChange={(e) => setFotos(Array.from(e.target.files ?? []))}
          />
        </label>
        {fotos.length > 0 && (
          <ul className="flex flex-col" aria-live="polite">
            {fotos.map((f) => (
              <li
                key={f.name}
                className="flex items-center justify-between gap-3 border-t border-border py-2 first:border-t-0"
              >
                <span className="truncate">{f.name}</span>
                <Check aria-hidden className="size-4 shrink-0 text-success" />
              </li>
            ))}
          </ul>
        )}
        {intento && !listo && (
          <span role="alert" className="text-[14px] font-semibold text-destructive">
            Sube las 2 fotos para enviarlas.
          </span>
        )}
        <div className="flex justify-end max-sm:flex-col">
          <Button
            onClick={() => {
              setIntento(true)
              if (listo) cambiarEstadoSeguro(s.id, "cotizacion")
            }}
          >
            Enviar fotos
          </Button>
        </div>
      </Bloque>
    </>
  )
}

function Lista({ s }: { s: SolicitudSeguro }) {
  return (
    <>
      <Banner tone="ok" title="Tu cotización está lista">
        Tienes 3 opciones. Elige la que prefieras; si tienes dudas, llama a tu
        asesora. Las opciones valen hasta el 5 de diciembre.
      </Banner>
      <Bloque
        titulo="Elige tu opción"
        texto={`Todas cubren ${s.proteccion.toLowerCase()} por ${formatCOP(s.valor)}.`}
      >
        <div className="grid gap-4 grid-cols-[repeat(auto-fit,minmax(220px,1fr))]">
          {opciones.map((o) => (
            <article
              key={o.nombre}
              className={cn(
                "flex flex-col gap-3.5 rounded-xl p-4 ring-1 ring-foreground/10",
                o.recomendada && "ring-2 ring-primary"
              )}
            >
              <div className="flex items-start justify-between gap-2">
                <b className="text-[17px]">{o.nombre}</b>
                {o.recomendada && <Badge variant="info">Recomendada</Badge>}
              </div>
              <div>
                <b className="font-heading text-[28px] leading-tight">{o.prima}</b>
                <span className="block text-[14px] text-muted-foreground">
                  al mes · IVA incluido
                </span>
              </div>
              <Rows items={[["Deducible", o.deducible]]} />
              <ul className="flex flex-col">
                {o.coberturas.map((c) => (
                  <li
                    key={c}
                    className="flex items-baseline justify-between gap-3 border-t border-border py-1.5 text-[14px] first:border-t-0"
                  >
                    {c}
                    <Check aria-hidden className="size-4 shrink-0 text-success" />
                  </li>
                ))}
              </ul>
              <Button
                className="mt-auto"
                variant={o.recomendada ? "default" : "outline"}
                onClick={() => cambiarEstadoSeguro(s.id, "activa")}
              >
                Elegir esta opción
              </Button>
              <button
                type="button"
                className="flex w-fit cursor-pointer items-center gap-1.5 text-[14px] font-semibold underline"
              >
                <FileText aria-hidden className="size-4" />
                Ver condiciones (PDF)
              </button>
            </article>
          ))}
        </div>
        <span className="text-[14px] text-muted-foreground">
          Valores de ejemplo. El precio final lo confirma la aseguradora.
        </span>
      </Bloque>
    </>
  )
}

function Activa({ s }: { s: SolicitudSeguro }) {
  const p = s.poliza ?? polizaPorDefecto
  return (
    <>
      <Banner tone="ok" title="Tu póliza está activa">
        {s.inmueble} está protegido desde el inicio de la vigencia.
      </Banner>
      <Bloque titulo="Tu póliza">
        <Rows
          items={[
            ["Número de póliza", p.numero],
            ["Aseguradora", p.aseguradora],
            ["Vigencia", p.vigencia],
            ["Pago", p.pago],
            ["Próximo pago", p.proximo],
          ]}
        />
        <div className="flex flex-wrap gap-3 max-sm:flex-col">
          <Button>
            <FileText aria-hidden />
            Descargar póliza
          </Button>
          <Button variant="outline">Ver mis pagos</Button>
        </div>
      </Bloque>
      <Bloque
        titulo="¿Tuviste un daño o un robo?"
        texto="Avísale a tu asesora y te guía para hacer la reclamación con la aseguradora."
      >
        <Button variant="outline" className="w-fit max-sm:w-full">
          Reportar un siniestro
        </Button>
      </Bloque>
    </>
  )
}

function Detalle() {
  const id = useSearchParams().get("id")
  const s = useSolicitudSeguro(id)
  const [desistir, setDesistir] = useState(false)

  if (!s) {
    return (
      <>
        <PageHead title="Solicitud de seguro" actions={<BackLink href={LISTA}>Mis seguros</BackLink>} />
        <Card className="items-center gap-2 p-8 text-center">
          <h2 className="text-xl">No encontramos esta solicitud</h2>
          <p className="text-muted-foreground">Revisa el enlace o vuelve a Mis seguros.</p>
          <Link href={LISTA} className={buttonVariants()}>
            Ir a Mis seguros
          </Link>
        </Card>
      </>
    )
  }

  const e = estadoSeguro[s.estado]
  return (
    <>
      <PageHead
        title={s.titulo}
        subtitle={`Solicitud ${s.id} · enviada ${s.enviada === "hoy" ? "hoy" : `el ${s.enviada}`}`}
        actions={
          <>
            <Badge variant={e.variante}>{e.texto}</Badge>
            <BackLink href={LISTA}>Mis seguros</BackLink>
          </>
        }
      />
      <div className="grid items-start gap-7 lg:grid-cols-[minmax(0,1fr)_340px]">
        <div key={s.estado} className="step-in flex flex-col gap-5">
          {s.estado === "falta" && <Falta s={s} />}
          {s.estado === "cotizacion" && (
            <>
              <Banner tone="info" title="Estamos cotizando tu seguro">
                Pedimos opciones a 3 aseguradoras. Tu asesora te llama en máximo
                2 días hábiles{s.horario ? `, ${s.horario.toLowerCase()}` : ""}.
              </Banner>
              <Bloque titulo="Lo que falta" texto="No te falta nada. Tu solicitud está completa.">
                <Requisitos />
              </Bloque>
            </>
          )}
          {s.estado === "lista" && <Lista s={s} />}
          {s.estado === "activa" && <Activa s={s} />}
          {s.estado === "cerrada" && (
            <Banner
              tone="info"
              title="Esta solicitud se cerró"
              action={
                <Link href="/plataforma/proteccion/cotizar" className={buttonVariants()}>
                  Cotizar otra vez
                </Link>
              }
            >
              No se contrató ninguna póliza. Puedes pedir una nueva cotización
              cuando quieras.
            </Banner>
          )}
          {s.estado === "cerrada" && s.cierre && (
            <Bloque titulo="Motivo del cierre">
              <Rows
                items={[
                  ["Quién la cerró", "Tú (desististe)"],
                  ["Fecha", s.cierre.fecha === "hoy" ? "Hoy" : s.cierre.fecha],
                  ["Motivo que diste", s.cierre.motivo],
                ]}
              />
            </Bloque>
          )}
          {s.estado !== "cerrada" && <Estado s={s} />}
        </div>

        <aside className="flex flex-col gap-4">
          <Card className="gap-3 p-5">
            <span className="text-[14px] text-muted-foreground">Tu asesora</span>
            <div className="flex items-center gap-3">
              <Avatar initials="LG" />
              <div className="flex flex-col">
                <b>Laura Gómez</b>
                <span className="text-[14px] text-muted-foreground">
                  Asesora de seguros de Serrano
                </span>
              </div>
            </div>
            <Button variant="outline" className="w-fit">
              <MessageCircle aria-hidden />
              Escribir
            </Button>
            <span className="text-[14px] text-muted-foreground">
              Lunes a viernes, 8:00 a. m. a 6:00 p. m.
            </span>
          </Card>
          <Card className="gap-2 p-5">
            <h3 className="text-lg">Tu solicitud</h3>
            <Rows
              items={[
                ["Seguro", s.titulo],
                ["Inmueble", s.inmueble],
                ["Valor a asegurar", formatCOP(s.valor)],
                ["Protección", s.proteccion],
                ...(s.horario ? ([["Te llamamos", s.horario]] as [string, string][]) : []),
              ]}
            />
            {esActiva(s.estado) && (
              <button
                type="button"
                onClick={() => setDesistir(true)}
                className="cursor-pointer self-center pt-1 font-semibold underline"
              >
                Desistir de esta solicitud
              </button>
            )}
          </Card>
        </aside>
      </div>
      <DesistirDialog
        key={s.id}
        open={desistir}
        onOpenChange={setDesistir}
        detalle={`${s.titulo} · ${s.inmueble} · ${s.id}`}
        texto="Tu asesora deja de cotizarla y queda cerrada. No se puede reabrir: si cambias de opinión, haces una solicitud nueva."
        motivos={motivosDesistirSeguro}
        onConfirm={(m) => desistirSeguro(s.id, m)}
      />
    </>
  )
}

export function SeguroDetalle() {
  return (
    <Suspense fallback={null}>
      <Detalle />
    </Suspense>
  )
}
