"use client"

import Link from "@/components/site/link"
import { ContactAdvisorButton } from "@/components/platform/contact-advisor-button"
import { FileText, Headset, Tag } from "lucide-react"
import { useEffect, useRef } from "react"

import { AutoCloseMenus } from "@/components/site/auto-close-menus"
import {
  CalcularRecibes,
  PRECIO_BASE,
} from "@/components/platform/calcular-recibes"
import { useOpcionesPublicar } from "@/components/platform/publicar-menu"
import { COMISIONES, gastosVendedor } from "@/lib/gastos"
import { PreparaInmuebles } from "@/components/platform/prepara-inmuebles"
import { Menu } from "@/components/platform/home-new"
import { Photo } from "@/components/photo"
import { Badge } from "@/components/ui/badge"
import { buttonVariants } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { formatCOP } from "@/lib/format"
import { EtapasPublicacionLinea } from "@/components/platform/etapas-publicacion"
import { porResponder } from "@/lib/avance"
import { etapaPublicacion, textoPublicacion } from "@/lib/etapas"
import { estadoPublicacion } from "@/lib/ofertas"
import {
  rutaPub,
  terminarValidacion,
  usePublicacion,
  usePublicaciones,
} from "@/lib/publicaciones"
import { useNombre, useTipoCliente } from "@/lib/session"
import { cn } from "@/lib/utils"

/** Cuenta desde 0 hasta el valor al entrar (una sola vez; con "reducir movimiento" se queda en el valor final). */
function Contar({ valor, retraso = 600 }: { valor: number; retraso?: number }) {
  const ref = useRef<HTMLElement>(null)
  useEffect(() => {
    const el = ref.current
    if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches)
      return
    const formato = (n: number) => Math.round(n).toLocaleString("es-CO")
    el.textContent = "0"
    let raf = 0
    const t0 = performance.now() + retraso
    const paso = (ahora: number) => {
      const p = Math.min(1, Math.max(0, (ahora - t0) / 1100))
      el.textContent = formato(valor * (1 - Math.pow(1 - p, 3)))
      if (p < 1) raf = requestAnimationFrame(paso)
    }
    raf = requestAnimationFrame(paso)
    return () => cancelAnimationFrame(raf)
  }, [valor, retraso])
  return <span ref={ref}>{valor.toLocaleString("es-CO")}</span>
}

/* Las dos publicaciones que muestra el inicio: la que recibe ofertas y la más
   reciente que va en camino (la última creada o, si no hay, la de ejemplo). */
const EJEMPLOS = {
  propietario: ["casa-terrazas-de-ruitoque", "apartamento-el-prado"],
  constructora: ["reserva-de-piedecuesta", "mirador-de-floridablanca"],
}

const vistas = [14, 18, 22, 16, 28, 34, 30, 26, 38, 44, 40, 36, 48, 54]

function Atencion({
  icono,
  titulo,
  texto,
  accion,
  href,
}: {
  icono: React.ReactNode
  titulo: string
  texto: string
  accion: string
  href: string
}) {
  return (
    <div className="flex flex-wrap items-center gap-4 border-t border-border py-3.5 first:border-t-0">
      <span
        className="pop-in flex size-11 shrink-0 items-center justify-center rounded-full bg-accent"
        style={{ animationDelay: "350ms" }}
      >
        {icono}
      </span>
      <div className="flex min-w-0 flex-1 basis-56 flex-col">
        <b>{titulo}</b>
        <span className="text-muted-foreground">{texto}</span>
      </div>
      <Link href={href} className={cn(buttonVariants(), "max-sm:w-full")}>
        {accion}
      </Link>
    </div>
  )
}

function Siguiente({
  etiqueta,
  titulo,
  texto,
  accion,
  href,
  principal,
}: {
  etiqueta: string
  titulo: string
  texto: string
  accion: string
  href: string
  principal?: boolean
}) {
  return (
    <div className="mt-auto flex flex-wrap items-center gap-4 rounded-xl bg-accent px-5 py-4">
      <div className="flex min-w-0 flex-1 basis-48 flex-col">
        <small className="text-muted-foreground">{etiqueta}</small>
        <b>{titulo}</b>
        <span className="text-muted-foreground">{texto}</span>
      </div>
      <Link
        href={href}
        className={cn(
          buttonVariants({ variant: principal ? "default" : "outline" }),
          "max-sm:w-full"
        )}
      >
        {accion}
      </Link>
    </div>
  )
}

/** Inicio de una persona que ya publicó inmuebles (lámina Plataforma · Inicio · Vendedor). */
export function HomeVendedor() {
  const nombre = useNombre()
  const primero = nombre ? nombre.charAt(0).toUpperCase() + nombre.slice(1) : ""
  const max = Math.max(...vistas)
  const publicar = useOpcionesPublicar()
  const tipo = useTipoCliente()
  const [conOfertas, enCaminoId] = EJEMPLOS[tipo]
  const constructora = tipo === "constructora"
  const que = constructora ? "proyecto" : "inmueble"
  const comision = COMISIONES[tipo].urbano
  const gastos = gastosVendedor(comision).total

  /* Lo que se envió antes de salir de la página ya terminó de validarse. */
  useEffect(terminarValidacion, [])
  const lista = usePublicaciones()
  const publicada = lista.find((p) => p.id === conOfertas)!
  const enCamino =
    lista.find((p) => p.id.startsWith("creada-")) ??
    lista.find((p) => p.id === enCaminoId)!
  const pendientes = porResponder(publicada)
  const masAlta = Math.max(0, ...pendientes.map((o) => o.monto))
  /* En un proyecto se aceptan varias a la vez, una por unidad. */
  const aceptada = constructora
    ? undefined
    : publicada.ofertas.find((o) => o.respuesta === "aceptada")
  const hrefOfertas = `/plataforma/vender/ofertas/${publicada.id}`
  const etapa = etapaPublicacion(enCamino.estado)
  const porFirmar = enCamino.estado === "Firma de contrato"
  const yaFirmo = usePublicacion(enCamino.id).creada?.firmaste
  const siguiente =
    enCamino.estado === "En validación"
      ? {
          titulo: `Estamos validando tu ${que}`,
          texto:
            "Es automático y suele tardar unos minutos. Al terminar, firmas el contrato y queda publicado.",
        }
      : porFirmar
        ? {
            titulo: yaFirmo
              ? "Faltan las firmas de los demás dueños"
              : "Firma el contrato",
            texto: yaFirmo
              ? "Ya les enviamos el contrato. Se publica cuando firmen todos."
              : "Pasó la validación. Con tu firma queda publicado.",
          }
        : etapa === 5
          ? { titulo: "Ya está en la web", texto: enCamino.texto }
          : { titulo: "Termina tu publicación", texto: enCamino.texto }

  return (
    <>
      <AutoCloseMenus />

      <header className="on-dark relative flex min-h-[200px] flex-nowrap items-center justify-between gap-6 rounded-[18px] bg-[linear-gradient(120deg,#0b0c0d_0%,#1a1c1e_45%,#3c4044_100%)] px-5 py-6 text-white lg:min-h-[240px] lg:px-11 lg:py-9">
        <div className="banner-in relative z-[1] flex max-w-[62%] min-w-0 flex-col gap-3 lg:max-w-[640px]">
          <h1 className="truncate text-[26px] leading-[1.1] text-white lg:text-[34px]">
            Hola{primero ? `, ${primero}` : ""}
          </h1>
          <p className="truncate text-[17px] text-[#e4e7ea]">
            Así van tus ventas.
          </p>
          <Menu etiqueta="Publicar" opciones={publicar} />
        </div>
        <svg
          aria-hidden
          width="380"
          height="230"
          viewBox="0 0 380 230"
          fill="none"
          stroke="#FFFFFF"
          strokeOpacity=".38"
          strokeWidth="2.4"
          strokeLinecap="round"
          strokeLinejoin="round"
          className="draw-svg absolute right-3 bottom-0 h-auto max-h-[calc(100%-8px)] w-auto max-w-[55%] rounded-br-[18px] opacity-95 lg:right-14 lg:max-w-none"
        >
          <path pathLength={1} d="M20 214h340" />
          <path pathLength={1} d="M96 214V108l94-70 94 70v106" />
          <path pathLength={1} d="M80 112L190 28l110 84" />
          <rect pathLength={1} x="164" y="146" width="52" height="68" rx="4" />
          <rect pathLength={1} x="116" y="124" width="34" height="34" rx="3" />
          <rect pathLength={1} x="230" y="124" width="34" height="34" rx="3" />
          <path pathLength={1} d="M316 214v-52" />
          <circle pathLength={1} cx="316" cy="136" r="30" />
          <path pathLength={1} d="M52 214v-34" />
          <circle pathLength={1} cx="52" cy="160" r="20" />
          <circle pathLength={1} cx="330" cy="40" r="16" strokeOpacity=".25" />
          <path pathLength={1} d="M60 60h46M72 76h26" strokeOpacity=".25" />
        </svg>
      </header>

      <Card aria-label="Requiere tu atención" className="gap-1">
        <h2 className="text-xl">Requiere tu atención</h2>
        {porFirmar && !yaFirmo && (
          <Atencion
            icono={<FileText aria-hidden className="size-6" />}
            titulo="Firma el contrato para publicar"
            texto={`${enCamino.nombre} · ${enCamino.ciudad.split(",")[0]}`}
            accion="Firmar"
            href={rutaPub("contrato", enCamino.id)}
          />
        )}
        {pendientes.length > 0 && (
          <Atencion
            icono={<Tag aria-hidden className="size-6" />}
            titulo={`Recibiste una oferta por ${formatCOP(masAlta)}`}
            texto={`${publicada.nombre} · ${publicada.ciudad.split(",")[0]}`}
            accion="Ver oferta"
            href={hrefOfertas}
          />
        )}
        {pendientes.length === 0 && (!porFirmar || yaFirmo) && (
          <p className="text-muted-foreground">
            Estás al día. Te avisamos cuando algo te necesite.
          </p>
        )}
      </Card>

      <section className="flex flex-col gap-4">
        <h2 className="text-[24px]">Tus {que}s</h2>
        <div className="grid grid-cols-1 gap-5 xl:grid-cols-2">
          <Card className="gap-4 p-6">
            <div className="flex items-start justify-between gap-3">
              <div className="flex min-w-0 items-center gap-4">
                <div className="relative size-[84px] shrink-0 overflow-hidden rounded-xl">
                  <Photo tone={publicada.tone} label={publicada.nombre} />
                </div>
                <div className="min-w-0">
                  <h3 className="text-[19px]">Venta: {publicada.nombre}</h3>
                  <span className="text-muted-foreground">
                    {publicada.ciudad} ·{" "}
                    <span className="whitespace-nowrap">
                      {publicada.precioDesde && "Desde "}
                      {formatCOP(publicada.precio)}
                    </span>
                  </span>
                </div>
              </div>
              <Badge variant="success">Publicado</Badge>
            </div>
            <div className="flex flex-col gap-1.5">
              <div className="flex flex-wrap items-baseline justify-between gap-x-3">
                <b>Vistas del aviso</b>
                <span className="text-[14px] text-muted-foreground">
                  Últimos 14 días · en aumento
                </span>
              </div>
              <div
                role="img"
                aria-label="Vistas del aviso en los últimos 14 días, en aumento"
                className="flex h-[76px] items-end gap-1.5"
              >
                {vistas.map((v, i) => (
                  <i
                    key={i}
                    className={cn(
                      "bar-grow flex-1 rounded bg-[#CDD2D7]",
                      i === vistas.length - 1 && "bg-primary"
                    )}
                    style={
                      {
                        height: `${(v / max) * 100}%`,
                        "--i": i,
                      } as React.CSSProperties
                    }
                  />
                ))}
              </div>
            </div>
            <div className="grid grid-cols-3 gap-3 text-[14px] text-muted-foreground">
              {[
                [publicada.vistas ?? 0, "Vistas del aviso"],
                [publicada.visitas ?? 0, "Visitas agendadas"],
                [publicada.ofertas.length, "Ofertas recibidas"],
              ].map(([n, l]) => (
                <div key={l} className="flex flex-col">
                  <b className="text-[22px] text-foreground">
                    <Contar valor={n as number} />
                  </b>
                  {l as string}
                </div>
              ))}
            </div>
            <Siguiente
              etiqueta="Siguiente paso"
              titulo={
                aceptada
                  ? `Espera el apartado de ${aceptada.comprador}`
                  : pendientes.length > 1
                    ? `Responde las ${pendientes.length} ofertas vigentes`
                    : pendientes.length === 1
                      ? "Responde la oferta vigente"
                      : "No tienes ofertas por responder"
              }
              texto={
                aceptada
                  ? `Aceptaste ${formatCOP(aceptada.monto)}. Tiene 3 días hábiles para pagar el 1 %.`
                  : pendientes.length > 1
                    ? `La más alta es por ${formatCOP(masAlta)}.`
                    : pendientes.length === 1
                      ? `Es por ${formatCOP(masAlta)}.`
                      : "Te avisamos cuando te respondan o llegue otra."
              }
              accion="Ver ofertas"
              href={hrefOfertas}
              principal={pendientes.length > 0}
            />
          </Card>

          <Card className="gap-4 p-6">
            <div className="flex items-start justify-between gap-3">
              <div className="flex min-w-0 items-center gap-4">
                <div className="relative size-[84px] shrink-0 overflow-hidden rounded-xl">
                  <Photo tone={enCamino.tone} label={enCamino.nombre} />
                </div>
                <div className="min-w-0">
                  <h3 className="text-[19px]">Venta: {enCamino.nombre}</h3>
                  <span className="text-muted-foreground">
                    {enCamino.ciudad}
                  </span>
                </div>
              </div>
              <Badge variant={estadoPublicacion[enCamino.estado].variante}>
                {estadoPublicacion[enCamino.estado].texto}
              </Badge>
            </div>
            <EtapasPublicacionLinea actual={etapa} />
            <b>{textoPublicacion(enCamino.estado) || "Publicado"}</b>
            <Siguiente
              etiqueta="Siguiente paso"
              titulo={siguiente.titulo}
              texto={siguiente.texto}
              accion={porFirmar && !yaFirmo ? "Firmar" : "Ver el estado"}
              href={rutaPub(
                porFirmar && !yaFirmo ? "contrato" : "estado",
                enCamino.id
              )}
              principal={porFirmar && !yaFirmo}
            />
          </Card>
        </div>
      </section>

      <section className="flex flex-col gap-4">
        <h2 className="text-[24px]">Herramientas</h2>
        <div className="grid gap-5 lg:grid-cols-3">
          <Card className="gap-3">
            <h3 className="text-2xl">¿Cuánto recibirías?</h3>
            <p className="text-muted-foreground">
              Descuenta comisión con IVA, retención y la mitad de los gastos
              notariales al precio de venta.
            </p>
            <b className="text-[28px]">
              {`$ ${Math.round((PRECIO_BASE * (1 - gastos)) / 1_000_000).toLocaleString("es-CO")} M`}{" "}
              <span className="text-base text-muted-foreground">aprox.</span>
            </b>
            <div aria-hidden className="flex h-3 overflow-hidden rounded-md">
              <i
                className="bg-primary"
                style={{ width: `${100 - gastos * 100}%` }}
              />
              <i
                className="bg-[#CDD2D7]"
                style={{ width: `${gastos * 100}%` }}
              />
            </div>
            <div className="flex flex-wrap gap-x-5 gap-y-1 text-[14px]">
              <span className="flex items-center gap-2">
                <u className="size-2.5 rounded-sm bg-primary no-underline" />
                Recibes{" "}
                {(100 - gastos * 100).toLocaleString("es-CO", {
                  maximumFractionDigits: 2,
                })}{" "}
                %
              </span>
              <span className="flex items-center gap-2">
                <u className="size-2.5 rounded-sm bg-[#CDD2D7] no-underline" />
                Gastos{" "}
                {(gastos * 100).toLocaleString("es-CO", {
                  maximumFractionDigits: 2,
                })}{" "}
                %
              </span>
            </div>
            <CalcularRecibes />
          </Card>

          <PreparaInmuebles constructora={constructora} />

          <Card className="gap-4">
            <h3 className="text-2xl">Tu asesor Serrano</h3>
            <div className="flex items-start gap-3.5">
              <span className="flex size-14 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground">
                <Headset aria-hidden className="size-6" />
              </span>
              <div className="flex flex-col">
                <b>Un asesor te acompaña</b>
                <span className="text-muted-foreground">
                  Te escribirá cuando agendes tu primera visita o publiques tu{" "}
                  {que}.
                </span>
              </div>
            </div>
            <ContactAdvisorButton className="mt-auto w-full" />
          </Card>
        </div>
      </section>
    </>
  )
}
