"use client"

import Link from "@/components/site/link"
import { abrirChat } from "@/lib/conversaciones"
import {
  Camera,
  ChartColumn,
  CircleAlert,
  Eye,
  EyeOff,
  MessageCircle,
  MoreVertical,
  Pencil,
  Search,
  Tag,
  TriangleAlert,
} from "lucide-react"
import { useEffect, useMemo, useState } from "react"

import { ConfirmDialog } from "@/components/platform/confirm-dialog"
import { DialogoFotos } from "@/components/platform/sesion-fotos"
import { conIdentidad } from "@/components/site/access-modal"
import {
  abiertasDe,
  AVISO_DIAS,
  cancelarFotos,
  eliminarCreada,
  fechaCambio,
  mostrarPub,
  ocultarPub,
  pedirFotos,
  renovarPub,
  retirarPub,
  rutaPub,
  terminarValidacion,
  usePubCambios,
  usePublicaciones,
  volverABorrador,
} from "@/lib/publicaciones"
import { useTipoCliente } from "@/lib/session"

import { Photo } from "@/components/photo"
import { ComoFunciona, Reporte } from "@/components/platform/parts"
import { AutoCloseMenus } from "@/components/site/auto-close-menus"
import { Badge } from "@/components/ui/badge"
import { Button, buttonVariants } from "@/components/ui/button"
import { Tip } from "@/components/ui/tooltip"
import { Card } from "@/components/ui/card"
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogFooter,
} from "@/components/ui/dialog"
import { Input, Select } from "@/components/ui/input"
import { formatCOP } from "@/lib/format"
import { hayFotografo, textoSesion, type SesionFotos } from "@/lib/fotos"
import { textoPublicacion } from "@/lib/etapas"
import { estadoPublicacion, type Publicacion } from "@/lib/ofertas"
import { cn } from "@/lib/utils"

type Estado = Publicacion["estado"]

const POR_PAGINA = 10

const estados: Estado[] = [
  "Borrador",
  "En validación",
  "Firma de contrato",
  "Cambios solicitados",
  "Publicado",
  "Apartada",
  "Oculta",
  "Vencida",
  "Retirada",
  "Rechazado",
]

const esCreada = (p: Publicacion) => p.id.startsWith("creada-")

type Accion = {
  label: string
  href?: string
  /** Abre otro sitio (por ejemplo WhatsApp) en una pestaña nueva. */
  externo?: boolean
  /** Acción que cambia el estado en la misma pantalla (sin ir a otra página). */
  onClick?: () => void
  icon: React.ReactNode
  principal?: boolean
  peligro?: boolean
}

const ic = "size-[18px]"

type Cambios = {
  pedirOcultar: (p: Publicacion) => void
  mostrar: (id: string) => void
  pedirEliminar: (p: Publicacion) => void
  pedirRetirar: (p: Publicacion) => void
  pedirRenovar: (p: Publicacion) => void
  verHistorial: (p: Publicacion) => void
  sesionFotos: (p: Publicacion) => void
  sesiones: Record<string, SesionFotos>
  /** Las que no se firmaron a tiempo: «Continuar» lleva al contrato. */
  firmaVencida: string[]
}

/** Con una oferta aceptada no se puede editar, ocultar ni retirar: hay que desistir.
    En un proyecto la oferta es por una unidad: el resto sigue igual. */
const conOfertaAceptada = (p: Publicacion) =>
  p.tipo === "inmueble" && p.ofertas.some((o) => o.estado === "aceptada")

function acciones(
  p: Publicacion,
  {
    pedirOcultar,
    mostrar,
    pedirEliminar,
    pedirRetirar,
    pedirRenovar,
    verHistorial,
    sesionFotos,
    sesiones,
    firmaVencida: vencidas,
  }: Cambios
): Accion[] {
  const firmaVencida = vencidas.includes(p.id)
  const historial: Accion = {
    label: "Ver historial",
    onClick: () => verHistorial(p),
    icon: <Eye aria-hidden className={ic} />,
  }
  const renovar: Accion = {
    label: "Renovar contrato",
    onClick: () => pedirRenovar(p),
    icon: <Pencil aria-hidden className={ic} />,
  }
  const retirar: Accion = {
    label: "Retirar publicación",
    onClick: () => pedirRetirar(p),
    icon: <TriangleAlert aria-hidden className={ic} />,
    peligro: true,
  }
  /* Solo inmuebles, y solo donde el administrador habilitó el servicio. */
  const fotos: Accion[] =
    p.tipo === "inmueble" && hayFotografo(p.ciudad)
      ? [
          {
            label: sesiones[p.id]
              ? "Cambiar sesión de fotos"
              : "Pedir sesión de fotos",
            onClick: () => sesionFotos(p),
            icon: <Camera aria-hidden className={ic} />,
          },
        ]
      : []
  const bloqueada = conOfertaAceptada(p)
  const porVencer = p.contratoDias !== undefined && p.contratoDias <= AVISO_DIAS
  const ofertas = `/plataforma/vender/ofertas/${p.id}`
  const asesor: Accion = {
    label: "Contactar con un asesor",
    onClick: () => abrirChat(),
    icon: <MessageCircle aria-hidden className={ic} />,
  }
  switch (p.estado) {
    case "Cambios solicitados":
      return [
        {
          label: "Ver ajustes",
          href: `/plataforma/publicar/ajustes/${p.id}`,
          icon: <TriangleAlert aria-hidden className={ic} />,
          principal: true,
        },
        ...fotos,
        asesor,
      ]
    case "Borrador":
      return [
        {
          label: "Continuar",
          href: firmaVencida
            ? rutaPub("contrato", p.id)
            : p.tipo === "proyecto"
              ? "/plataforma/publicar/proyecto"
              : "/plataforma/publicar",
          icon: <Pencil aria-hidden className={ic} />,
          principal: true,
        },
        ...fotos,
        {
          label: "Eliminar borrador",
          onClick: () => pedirEliminar(p),
          icon: <TriangleAlert aria-hidden className={ic} />,
          peligro: true,
        },
      ]
    case "En validación":
      return [
        {
          label: "Ver estado",
          href: rutaPub("estado", p.id),
          icon: <Eye aria-hidden className={ic} />,
          principal: true,
        },
        ...fotos,
        asesor,
        {
          label: "Volver a borrador",
          onClick: () => volverABorrador(p.id),
          icon: <Pencil aria-hidden className={ic} />,
        },
      ]
    case "Firma de contrato":
      return [
        {
          label: "Firmar contrato",
          href: rutaPub("contrato", p.id),
          icon: <Pencil aria-hidden className={ic} />,
          principal: true,
        },
        {
          label: "Ver estado",
          href: rutaPub("estado", p.id),
          icon: <Eye aria-hidden className={ic} />,
        },
        ...fotos,
        asesor,
      ]
    case "Rechazado":
      return [
        {
          label: "Ver",
          href: `/plataforma/vender/no-aprobada/${p.id}`,
          icon: <Eye aria-hidden className={ic} />,
          principal: true,
        },
        {
          label: "Publicar de nuevo",
          href: "/plataforma/publicar",
          icon: <Pencil aria-hidden className={ic} />,
        },
        asesor,
      ]
    case "Apartada":
      return [
        {
          label: "Ver la venta",
          href: ofertas,
          icon: <Tag aria-hidden className={ic} />,
          principal: true,
        },
        asesor,
        historial,
      ]
    case "Vencida":
      return [{ ...renovar, principal: true }, historial]
    case "Retirada":
      return [
        {
          label: "Publicar de nuevo",
          href:
            p.tipo === "proyecto"
              ? "/plataforma/publicar/proyecto"
              : "/plataforma/publicar",
          icon: <Pencil aria-hidden className={ic} />,
          principal: true,
        },
        historial,
      ]
    case "Oculta":
      return [
        ...(bloqueada
          ? []
          : [
              {
                label: "Mostrar publicación",
                onClick: () => mostrar(p.id),
                icon: <Eye aria-hidden className={ic} />,
                principal: true,
              },
            ]),
        ...(p.ofertas.length > 0
          ? [
              {
                label: `Ver ofertas (${p.ofertas.length})`,
                href: ofertas,
                icon: <Tag aria-hidden className={ic} />,
              },
            ]
          : []),
        ...(bloqueada
          ? []
          : [
              {
                label: "Editar",
                href: `/plataforma/publicar/editar-${p.tipo === "proyecto" ? "proyecto" : "inmueble"}`,
                icon: <Pencil aria-hidden className={ic} />,
              },
              ...fotos,
              retirar,
            ]),
        historial,
      ]
    default:
      return [
        esCreada(p)
          ? {
              label: "Ver estado",
              href: rutaPub("estado", p.id),
              icon: <Eye aria-hidden className={ic} />,
            }
          : {
              label: "Ver estadísticas",
              href: `/plataforma/vender/estadisticas/${p.id}`,
              icon: <ChartColumn aria-hidden className={ic} />,
            },
        ...(p.ofertas.length > 0
          ? [
              {
                label: `Ver ofertas (${p.ofertas.length})`,
                href: ofertas,
                icon: <Tag aria-hidden className={ic} />,
                principal: true,
              },
            ]
          : []),
        ...(porVencer ? [renovar] : []),
        ...(bloqueada
          ? []
          : [
              {
                label: "Editar",
                href: `/plataforma/publicar/editar-${p.tipo === "proyecto" ? "proyecto" : "inmueble"}`,
                icon: <Pencil aria-hidden className={ic} />,
              },
              ...fotos,
              {
                label: "Ocultar publicación",
                onClick: () => pedirOcultar(p),
                icon: <EyeOff aria-hidden className={ic} />,
              },
              retirar,
            ]),
        historial,
      ]
  }
}

function Acciones({ p, cambios }: { p: Publicacion; cambios: Cambios }) {
  return (
    <details data-autoclose className="group/acc relative">
      <Tip label="Acciones" side="left">
        <summary
          aria-label={`Acciones de ${p.nombre}`}
          aria-haspopup="menu"
          className={cn(
            buttonVariants({ variant: "outline", size: "icon" }),
            "cursor-pointer list-none group-open/acc:border-primary [&::-webkit-details-marker]:hidden"
          )}
        >
          <MoreVertical aria-hidden className="size-4" />
        </summary>
      </Tip>
      <div
        role="menu"
        className="absolute top-full right-0 z-30 mt-2 flex min-w-[230px] flex-col gap-0.5 rounded-lg bg-popover p-1 text-popover-foreground shadow-md ring-1 ring-foreground/10"
      >
        {acciones(p, cambios).map((a) => {
          const clase = cn(
            "flex min-h-8 w-full cursor-pointer items-center gap-2 rounded-md px-2 text-left text-sm hover:bg-accent [&_svg]:size-4",
            a.peligro && "text-destructive"
          )
          return a.onClick ? (
            <button
              key={a.label}
              type="button"
              role="menuitem"
              onClick={(e) => {
                a.onClick?.()
                e.currentTarget.closest("details")?.removeAttribute("open")
              }}
              className={clase}
            >
              {a.icon}
              {a.label}
            </button>
          ) : (
            <Link
              key={a.label}
              href={a.href ?? "#"}
              role="menuitem"
              className={clase}
              {...(a.externo
                ? { target: "_blank", rel: "noopener noreferrer" }
                : {})}
            >
              {a.icon}
              {a.label}
            </Link>
          )
        })}
      </div>
    </details>
  )
}

/** "Llevas 3 de 7 pasos" → { hechos: 3, total: 7 } */
function progreso(p: Publicacion) {
  const m = p.texto.match(/(\d+) de (\d+) pasos/)
  return m ? { hechos: Number(m[1]), total: Number(m[2]) } : null
}

function detalle(p: Publicacion) {
  const etapa =
    p.estado === "Apartada"
      ? "Venta en curso"
      : p.estado === "Vencida" || p.estado === "Retirada"
        ? "Contrato terminado"
        : textoPublicacion(p.estado)
  return `${etapa ? `${etapa}. ` : ""}${resumen(p)}`
}

function resumen(p: Publicacion) {
  const nuevas = p.ofertas.filter((o) => o.estado === "nueva").length
  const aceptada = p.ofertas.find((o) => o.respuesta === "aceptada")
  if (aceptada && p.tipo === "inmueble")
    return `Aceptaste la oferta de ${aceptada.comprador}. Falta que pague el apartado (1 %).`
  if (p.estado === "Oculta")
    return "No aparece en la web. Puedes mostrarla cuando quieras."
  if (p.estado === "Vencida")
    return "El contrato venció y la publicación se ocultó. Renueva el contrato para publicarla de nuevo."
  if (p.estado === "Retirada")
    return "Retiraste la publicación y el contrato terminó, sin costo."
  if (p.estado !== "Publicado") return p.texto
  const partes = [p.texto.replace(/\.$/, "")]
  if (p.vistas) partes.push(`${p.vistas.toLocaleString("es-CO")} vistas`)
  if (p.ofertas.length)
    partes.push(
      `${p.ofertas.length} ofertas${nuevas ? ` (${nuevas} ${nuevas === 1 ? "nueva" : "nuevas"})` : ""}`
    )
  return partes.join(" · ") + "."
}

function Tarjeta({ p, cambios }: { p: Publicacion; cambios: Cambios }) {
  const nuevas = p.ofertas.filter((o) => o.estado === "nueva").length
  const prog = p.estado === "Borrador" ? progreso(p) : null
  const sesion = cambios.sesiones[p.id]
  const terminada =
    p.estado === "Rechazado" ||
    p.estado === "Vencida" ||
    p.estado === "Retirada"
  return (
    <Card className="relative cursor-pointer flex-row items-center gap-5 p-5 transition-[background-color,box-shadow,transform] duration-150 hover:bg-accent/50 hover:shadow-md hover:ring-foreground/30 active:translate-y-px active:bg-accent active:shadow-none has-[details[open]]:z-30 max-sm:flex-col max-sm:items-stretch">
      <div className="relative h-[88px] w-[112px] shrink-0 overflow-hidden rounded-xl max-sm:h-40 max-sm:w-full">
        <Photo tone={p.tone} label={p.nombre} />
      </div>
      <div className="flex min-w-0 flex-1 flex-col gap-1.5 sm:pr-12">
        <div className="flex flex-wrap items-center gap-2.5">
          <h2 className="text-xl">
            {/* Toda la tarjeta es un enlace a cómo se ve la ficha publicada; las nuevas abren su estado. */}
            <Link
              href={
                p.estado === "Rechazado"
                  ? `/plataforma/vender/no-aprobada/${p.id}`
                  : p.estado === "Apartada"
                    ? `/plataforma/vender/ofertas/${p.id}`
                    : esCreada(p) ||
                        p.estado === "Vencida" ||
                        p.estado === "Retirada"
                      ? rutaPub("estado", p.id)
                      : `/plataforma/${p.tipo === "proyecto" ? "proyectos" : "ventas"}/${p.id}`
              }
              className="after:absolute after:inset-0 after:rounded-xl focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
            >
              {p.nombre}
            </Link>
          </h2>
          <Badge variant={estadoPublicacion[p.estado].variante}>
            {estadoPublicacion[p.estado].texto}
          </Badge>
          {p.exclusiva && p.estado === "Publicado" && (
            <Badge variant="info">Destacado</Badge>
          )}
        </div>
        <span className="text-muted-foreground">
          {p.ciudad}
          {p.tipo === "proyecto" ? " · Proyecto" : ""} ·{" "}
          {p.precioDesde ? "Desde " : ""}
          {formatCOP(p.precio)}
        </span>
        <span>{detalle(p)}</span>
        {sesion && !terminada && (
          <span className="flex items-center gap-2 text-[14px] text-muted-foreground">
            <Camera aria-hidden className="size-4 shrink-0" />
            Sesión de fotos pedida, {textoSesion(sesion)}. Te escribimos para
            acordar el día.
          </span>
        )}
        {conOfertaAceptada(p) &&
          (p.estado === "Publicado" ||
            p.estado === "Oculta" ||
            p.estado === "Apartada") && (
            <span className="text-[14px] text-muted-foreground">
              Tiene una oferta aceptada: no puedes editar, ocultar ni retirar.
              Para salir del negocio debes desistir.
              {p.contratoDias !== undefined &&
                p.contratoDias <= AVISO_DIAS &&
                " El contrato se mantiene hasta que termine."}
            </span>
          )}
        {(p.estado === "Publicado" || p.estado === "Oculta") &&
          p.contratoDias !== undefined && (
            <span className="relative z-10 flex flex-wrap items-center gap-2 text-[14px] text-muted-foreground">
              {p.contratoDias <= AVISO_DIAS && (
                <Badge variant="info">
                  Contrato vence en {p.contratoDias} días
                </Badge>
              )}
              {p.contratoDias > AVISO_DIAS &&
                `Contrato vigente · vence en ${p.contratoDias} días`}
            </span>
          )}
        {prog && (
          <div
            role="progressbar"
            aria-valuenow={prog.hechos}
            aria-valuemin={0}
            aria-valuemax={prog.total}
            aria-label="Pasos completados"
            className="h-2 max-w-[320px] overflow-hidden rounded-full bg-border"
          >
            <i
              className="block h-full rounded-full bg-primary"
              style={{ width: `${(prog.hechos / prog.total) * 100}%` }}
            />
          </div>
        )}
        {p.estado === "Rechazado" && (
          <Link
            href={`/plataforma/vender/no-aprobada/${p.id}`}
            className={cn(
              buttonVariants({ variant: "outline", size: "sm" }),
              "relative z-10 mt-1 self-start"
            )}
          >
            Ver
          </Link>
        )}
        {p.ofertas.length > 0 && (
          <div className="relative z-10 mt-1 flex flex-wrap items-center gap-3 self-start">
            <Link
              href={`/plataforma/vender/ofertas/${p.id}`}
              className={buttonVariants({ size: "sm" })}
            >
              Ver ofertas ({p.ofertas.length})
            </Link>
            {nuevas > 0 && (
              <Badge variant="brand">
                {nuevas} {nuevas === 1 ? "nueva" : "nuevas"}
              </Badge>
            )}
          </div>
        )}
      </div>
      <div className="absolute top-3.5 right-3.5 z-20 [&:has(details[open])]:z-40">
        <Acciones p={p} cambios={cambios} />
      </div>
    </Card>
  )
}

export function MisPublicaciones() {
  const [estado, setEstado] = useState<"" | Estado>("")
  const [q, setQ] = useState("")
  const [pagina, setPagina] = useState(1)
  const [eliminadas, setEliminadas] = useState<string[]>([])
  const [aEliminar, setAEliminar] = useState<Publicacion | null>(null)
  const [aOcultar, setAOcultar] = useState<Publicacion | null>(null)
  const [aRetirar, setARetirar] = useState<Publicacion | null>(null)
  const [aRenovar, setARenovar] = useState<Publicacion | null>(null)
  const [conHistorial, setConHistorial] = useState<Publicacion | null>(null)
  const [conFotos, setConFotos] = useState<Publicacion | null>(null)
  const datos = usePubCambios()
  const tipo = useTipoCliente()
  const todas = usePublicaciones()
  const lista = useMemo(
    () => todas.filter((p) => !eliminadas.includes(p.id)),
    [todas, eliminadas]
  )
  /* Lo que se envió antes de salir de la página ya terminó de validarse. */
  useEffect(terminarValidacion, [])
  const cierra = (p: Publicacion | null): [string, string] => {
    const n = p ? abiertasDe(p) : 0
    return [
      "Visitas y ofertas abiertas",
      n
        ? `${n} se ${n === 1 ? "cierra" : "cierran"} y avisamos a cada persona`
        : "No hay ninguna",
    ]
  }
  const cambios: Cambios = {
    pedirOcultar: setAOcultar,
    mostrar: mostrarPub,
    pedirEliminar: setAEliminar,
    pedirRetirar: setARetirar,
    pedirRenovar: setARenovar,
    verHistorial: setConHistorial,
    sesionFotos: setConFotos,
    sesiones: datos.fotos,
    firmaVencida: datos.creadas.filter((c) => c.firmaVencida).map((c) => c.id),
  }

  const publicadas = lista.filter((p) => p.estado === "Publicado")
  const numeros: [string, number][] = [
    ["Publicados", publicadas.length],
    [
      "Vistas (últimos 30 días)",
      publicadas.reduce((t, p) => t + (p.vistas ?? 0), 0),
    ],
    ["Visitas agendadas", publicadas.reduce((t, p) => t + (p.visitas ?? 0), 0)],
    [
      "Ofertas activas",
      publicadas.reduce(
        (t, p) =>
          t +
          p.ofertas.filter(
            (o) => o.estado === "nueva" || o.estado === "contraoferta"
          ).length,
        0
      ),
    ],
  ]
  const items = useMemo(() => {
    const t = q.trim().toLowerCase()
    return lista.filter(
      (p) =>
        (!estado || p.estado === estado) &&
        (!t || `${p.nombre} ${p.ciudad}`.toLowerCase().includes(t))
    )
  }, [lista, estado, q])
  const totalPaginas = Math.max(1, Math.ceil(items.length / POR_PAGINA))
  const actual = Math.min(pagina, totalPaginas)
  const desde = (actual - 1) * POR_PAGINA
  const visibles = items.slice(desde, desde + POR_PAGINA)

  return (
    <>
      <AutoCloseMenus />

      <Dialog
        open={aEliminar !== null}
        onOpenChange={(abierto) => !abierto && setAEliminar(null)}
      >
        <DialogContent
          title="¿Eliminar este borrador?"
          description={`Se borra «${aEliminar?.nombre ?? ""}» y todo lo que llevas hecho. No se puede deshacer.`}
        >
          <DialogFooter>
            <DialogClose render={<Button variant="outline" />}>
              Cancelar
            </DialogClose>
            <Button
              variant="destructive"
              onClick={() => {
                if (aEliminar && esCreada(aEliminar))
                  eliminarCreada(aEliminar.id)
                else if (aEliminar) setEliminadas((l) => [...l, aEliminar.id])
                setAEliminar(null)
              }}
            >
              Sí, eliminar
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <ConfirmDialog
        open={aOcultar !== null}
        onOpenChange={(v) => !v && setAOcultar(null)}
        titulo={`¿Ocultar «${aOcultar?.nombre ?? ""}»?`}
        texto="Sale de la web hasta que la vuelvas a mostrar. Las visitas y ofertas que se cierren no se recuperan."
        filas={[["Contrato", "Sigue vigente, sin costo"], cierra(aOcultar)]}
        cancelar="Mejor no"
        confirmar="Sí, ocultar"
        onConfirm={() => aOcultar && ocultarPub(aOcultar)}
      />

      <ConfirmDialog
        open={aRetirar !== null}
        onOpenChange={(v) => !v && setARetirar(null)}
        titulo={`¿Retirar «${aRetirar?.nombre ?? ""}»?`}
        texto="La publicación sale de la web y el contrato de corretaje termina. Es gratis mientras no haya una oferta aceptada."
        filas={[["Contrato", "Termina hoy, sin costo"], cierra(aRetirar)]}
        cancelar="Mejor no"
        confirmar="Sí, retirar"
        destructiva
        onConfirm={() => aRetirar && retirarPub(aRetirar)}
      />

      <ConfirmDialog
        open={aRenovar !== null}
        onOpenChange={(v) => !v && setARenovar(null)}
        titulo={`Renovar el contrato de «${aRenovar?.nombre ?? ""}»`}
        texto="Firmas de nuevo con firma digital. La comisión y las demás condiciones no cambian."
        filas={[
          ["Nuevo plazo", "6 meses desde hoy"],
          ["Quién firma", "Todos los propietarios"],
        ]}
        cancelar="Ahora no"
        confirmar="Firmar y renovar"
        onConfirm={() =>
          aRenovar &&
          conIdentidad(() =>
            renovarPub(aRenovar.id, aRenovar.estado === "Vencida")
          )
        }
      />

      <Dialog
        open={conHistorial !== null}
        onOpenChange={(v) => !v && setConHistorial(null)}
      >
        <DialogContent
          title="Historial"
          description={`Qué cambió en «${conHistorial?.nombre ?? ""}», quién y cuándo.`}
        >
          <ul className="flex max-h-72 flex-col overflow-y-auto">
            {(conHistorial ? (datos.historial[conHistorial.id] ?? []) : []).map(
              (c, k) => (
                <li
                  key={k}
                  className="flex flex-col gap-0.5 border-t border-border py-3 first:border-t-0"
                >
                  <b>{c.que}</b>
                  <span className="text-[14px] text-muted-foreground">
                    {c.quien} · {fechaCambio(c.cuando)}
                  </span>
                </li>
              )
            )}
            {conHistorial &&
              !(datos.historial[conHistorial.id] ?? []).length && (
                <li className="py-3 text-muted-foreground">
                  Todavía no hay cambios.
                </li>
              )}
          </ul>
          <DialogFooter>
            <DialogClose render={<Button variant="outline" />}>
              Cerrar
            </DialogClose>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {conFotos && (
        <DialogoFotos
          key={conFotos.id}
          nombre={conFotos.nombre}
          sesion={datos.fotos[conFotos.id]}
          onClose={() => setConFotos(null)}
          onPedir={(s) => pedirFotos(conFotos.id, s)}
          onCancelar={() => cancelarFotos(conFotos.id)}
        />
      )}

      <ComoFunciona
        pasos={[
          tipo === "constructora" ? "Creas tu proyecto" : "Creas tu inmueble",
          "Validamos tus documentos al instante",
          "Firmas el contrato y lo publicamos",
        ]}
      />

      <Reporte items={numeros} />

      <div
        role="search"
        aria-label="Buscar y filtrar inmuebles"
        className="grid gap-3 sm:grid-cols-[minmax(0,1fr)_260px]"
      >
        <div className="relative">
          <Search
            aria-hidden
            className="pointer-events-none absolute top-1/2 left-3 size-5 -translate-y-1/2 text-muted-foreground"
          />
          <Input
            type="search"
            value={q}
            onChange={(e) => {
              setQ(e.target.value)
              setPagina(1)
            }}
            placeholder="Buscar por nombre, ciudad o dirección"
            aria-label="Buscar inmuebles"
            className="pl-10"
          />
        </div>
        <Select
          aria-label="Filtrar por estado"
          value={estado}
          onChange={(e) => {
            setEstado(e.target.value as "" | Estado)
            setPagina(1)
          }}
        >
          <option value="">Todos los estados ({lista.length})</option>
          {estados.map((e) => (
            <option key={e} value={e}>
              {estadoPublicacion[e].texto} (
              {lista.filter((p) => p.estado === e).length})
            </option>
          ))}
        </Select>
      </div>

      {items.length === 0 ? (
        <Card className="items-center gap-2 px-8 py-10 text-center">
          <CircleAlert aria-hidden className="size-8" />
          <b className="text-lg">No encontramos resultados</b>
          <span className="text-muted-foreground">
            Cambia la búsqueda o los filtros para ver más.
          </span>
        </Card>
      ) : (
        <section className="flex flex-col gap-4">
          {visibles.map((p) => (
            <Tarjeta key={p.id} p={p} cambios={cambios} />
          ))}
        </section>
      )}

      <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-3">
        <p className="m-0 text-muted-foreground">
          {items.length === 0
            ? "Sin resultados"
            : `Mostrando ${desde + 1}–${desde + visibles.length} de ${items.length} inmuebles y proyectos`}
        </p>
        <nav
          aria-label="Paginación"
          className="flex flex-wrap justify-end gap-3"
        >
          <Button
            variant="outline"
            size="sm"
            disabled={actual === 1}
            onClick={() => setPagina(actual - 1)}
          >
            ← Anterior
          </Button>
          {Array.from({ length: totalPaginas }, (_, k) => k + 1).map((n) => (
            <Button
              key={n}
              size="sm"
              variant={n === actual ? "default" : "outline"}
              aria-current={n === actual ? "page" : undefined}
              onClick={() => setPagina(n)}
            >
              {n}
            </Button>
          ))}
          <Button
            variant="outline"
            size="sm"
            disabled={actual === totalPaginas}
            onClick={() => setPagina(actual + 1)}
          >
            Siguiente →
          </Button>
        </nav>
      </div>
    </>
  )
}
