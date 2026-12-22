"use client"

import Link from "@/components/site/link"
import { ContactAdvisorButton } from "@/components/platform/contact-advisor-button"
import { ComprasProyecto } from "@/components/platform/compras-proyecto"
import { GraficaOfertas } from "@/components/platform/grafica-ofertas"
import { useOpcionesPublicar } from "@/components/platform/publicar-menu"
import {
  Calculator,
  ChevronDown,
  Headset,
  Landmark,
  CircleHelp,
  ShieldCheck,
} from "lucide-react"

import { AutoCloseMenus } from "@/components/site/auto-close-menus"
import { buttonVariants } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { useNombre } from "@/lib/session"
import { cn } from "@/lib/utils"

type Opcion = { titulo: string; href: string }

/** Botón con menú: elige entre dos opciones (buscar o publicar). Con una sola, va directo. */
export function Menu({
  etiqueta,
  opciones,
}: {
  etiqueta: string
  opciones: Opcion[]
}) {
  if (opciones.length === 1)
    return (
      <Link
        href={opciones[0].href}
        className={cn(buttonVariants({ size: "lg" }), "mt-auto w-fit")}
      >
        {opciones[0].titulo}
      </Link>
    )
  return (
    <details data-autoclose className="relative mt-auto w-fit">
      <summary
        aria-haspopup="menu"
        className={cn(
          buttonVariants({ size: "lg" }),
          "list-none [&::-webkit-details-marker]:hidden"
        )}
      >
        {etiqueta}
        <ChevronDown aria-hidden />
      </summary>
      <div
        role="menu"
        className="absolute top-full left-0 z-20 mt-2 flex w-[260px] flex-col rounded-lg bg-popover p-1 text-popover-foreground shadow-md ring-1 ring-foreground/10"
      >
        {opciones.map((o) => (
          <Link
            key={o.href + o.titulo}
            href={o.href}
            role="menuitem"
            className="flex items-center rounded-md px-2 py-1.5 text-sm hover:bg-accent"
          >
            <span className="text-foreground">{o.titulo}</span>
          </Link>
        ))}
      </div>
    </details>
  )
}

/** Ilustraciones de las tarjetas de elección (las mismas del diseño, lámina 18). */
const arteComprar = (
  <svg
    aria-hidden
    width="100%"
    height="150"
    viewBox="0 0 420 150"
    fill="none"
    stroke="#1A1C1E"
    strokeWidth="2.4"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <path d="M20 132h380" strokeOpacity=".35" />
    <path d="M110 132V74l70-50 70 50v58" />
    <path d="M96 80l84-60 84 60" />
    <rect x="160" y="96" width="40" height="36" rx="3" />
    <rect x="126" y="86" width="22" height="22" rx="2" strokeOpacity=".6" />
    <circle cx="296" cy="70" r="30" fill="#FFFFFF" />
    <path d="M318 92l30 30" strokeWidth="6" />
    <circle cx="296" cy="70" r="14" strokeOpacity=".35" />
  </svg>
)

const arteVender = (
  <svg
    aria-hidden
    width="100%"
    height="150"
    viewBox="0 0 420 150"
    fill="none"
    stroke="#1A1C1E"
    strokeWidth="2.4"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <path d="M20 132h380" strokeOpacity=".35" />
    <path d="M96 132V74l70-50 70 50v58" />
    <path d="M82 80l84-60 84 60" />
    <rect x="146" y="96" width="40" height="36" rx="3" />
    <path d="M300 30h60l34 34-52 52-42-42z" fill="#FFFFFF" />
    <circle cx="342" cy="52" r="5" />
    <path d="M286 124c24-8 40-26 52-46" strokeOpacity=".35" />
    <rect
      x="262"
      y="100"
      width="64"
      height="30"
      rx="6"
      fill="#1A1C1E"
      stroke="none"
    />
    <text
      x="294"
      y="121"
      textAnchor="middle"
      fontSize="15"
      fontWeight="700"
      fill="#FFFFFF"
      stroke="none"
      fontFamily="Inter, Arial, sans-serif"
    >
      $ ✓
    </text>
  </svg>
)

function Eleccion({
  arte,
  titulo,
  puntos,
  children,
}: {
  arte: React.ReactNode
  titulo: string
  puntos: string[]
  children: React.ReactNode
}) {
  return (
    <article className="flex flex-col rounded-xl border border-border bg-card shadow-[0_10px_30px_rgba(26,28,30,0.07)]">
      {/* Ilustración a todo el ancho de la tarjeta, sobre un degradado gris suave. */}
      <div className="flex w-full items-end justify-center rounded-t-[10px] bg-[linear-gradient(135deg,#f4f5f6,#e3e6e9)] px-6 pt-[18px]">
        {arte}
      </div>
      <div className="flex flex-1 flex-col gap-4 px-8 pt-6 pb-8">
        <h3 className="text-[24px]">{titulo}</h3>
        <ul className="flex flex-col gap-2">
          {puntos.map((p) => (
            <li key={p} className="flex gap-2.5">
              <span aria-hidden className="font-bold text-success">
                ✓
              </span>
              {p}
            </li>
          ))}
        </ul>
        {children}
      </div>
    </article>
  )
}

/** Inicio de una persona nueva: ¿quiere comprar o vender? (lámina 18 · Plataforma · Inicio · Persona nueva) */
export function HomeNew({ conOfertas }: { conOfertas?: boolean }) {
  const publicar = useOpcionesPublicar()
  const nombre = useNombre()
  const primero = nombre ? nombre.charAt(0).toUpperCase() + nombre.slice(1) : ""

  return (
    <>
      <AutoCloseMenus />

      {/* Medidas del diseño (lámina 18): alto mínimo 210 px, relleno 36 × 44 px, radio 18 px y la ilustración de la casa a la derecha. */}
      <header className="on-dark relative flex min-h-[200px] flex-nowrap items-center justify-between gap-6 rounded-[18px] bg-[linear-gradient(120deg,#0b0c0d_0%,#1a1c1e_45%,#3c4044_100%)] px-5 py-6 text-white lg:min-h-[240px] lg:px-11 lg:py-9">
        <div className="banner-in relative z-[1] flex max-w-[62%] min-w-0 flex-col gap-3 lg:max-w-[640px]">
          <h1 className="truncate text-[26px] leading-[1.1] text-white lg:text-[34px]">
            Te damos la bienvenida{primero ? `, ${primero}` : ""}
          </h1>
          <p className="truncate text-[17px] text-[#e4e7ea]">
            {conOfertas
              ? "Así van tus ofertas."
              : "Tu cuenta está lista. ¿Qué quieres hacer primero?"}
          </p>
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

      {conOfertas && (
        <>
          <GraficaOfertas />
          <ComprasProyecto />
        </>
      )}

      <div className="grid gap-6 md:grid-cols-2">
        <Eleccion
          arte={arteComprar}
          titulo="Quiero comprar"
          puntos={[
            "Busca inmuebles nuevos, usados y proyectos",
            "Agenda visitas y haz tu oferta",
            "Solicita tu crédito y tu seguro en línea",
          ]}
        >
          <Menu
            etiqueta="Buscar"
            opciones={[
              {
                titulo: "Buscar usados",
                href: "/ventas",
              },
              {
                titulo: "Buscar proyectos",
                href: "/proyectos",
              },
            ]}
          />
        </Eleccion>
        <Eleccion
          arte={arteVender}
          titulo="Quiero vender"
          puntos={[
            "Registra los datos de tu inmueble",
            "Sube las fotos de tu inmueble",
            "Recibe y responde ofertas desde aquí",
          ]}
        >
          <Menu etiqueta="Publicar" opciones={publicar} />
        </Eleccion>
      </div>

      <section className="flex flex-col gap-4">
        <div>
          <h2 className="text-[24px]">Puedes hacer las dos cosas</h2>
          <p className="mt-1 text-lg text-muted-foreground">
            Con la misma cuenta compras y vendes. Elige lo que necesites cuando
            quieras.
          </p>
        </div>
        <div className="grid gap-5 lg:grid-cols-3">
          <Card className="gap-3">
            <h3 className="text-2xl">Herramientas</h3>
            <ul className="flex flex-col">
              {[
                [Landmark, "Simular mi crédito", "/financiacion"],
                [ShieldCheck, "Cotizar un seguro", "/plataforma/proteccion"],
                [CircleHelp, "Centro de ayuda", "/ayuda"],
              ].map(([Icon, t, href]) => {
                const I = Icon as typeof Landmark
                return (
                  <li
                    key={t as string}
                    className="border-t border-border first:border-t-0"
                  >
                    <Link
                      href={href as string}
                      className="flex items-center gap-3 py-3 font-semibold hover:underline"
                    >
                      <I aria-hidden className="size-5" />
                      <span className="flex-1">{t as string}</span>
                      <span aria-hidden>→</span>
                    </Link>
                  </li>
                )
              })}
            </ul>
          </Card>
          <Card className="gap-4">
            <h3 className="text-2xl">Calcula antes de decidir</h3>
            <div className="flex items-start gap-3.5">
              <span className="flex size-14 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground">
                <Calculator aria-hidden className="size-6" />
              </span>
              <div className="flex flex-col">
                <b>Mira los números primero</b>
                <span className="text-muted-foreground">
                  Cuánto pagarías al mes por un crédito, o cuánto recibirías al
                  vender.
                </span>
              </div>
            </div>
            <Link
              href="/financiacion"
              className={cn(
                buttonVariants({ variant: "outline" }),
                "mt-auto w-full"
              )}
            >
              Simular mi crédito
            </Link>
          </Card>
          <Card className="gap-4">
            <h3 className="text-2xl">Tu asesor Serrano</h3>
            <div className="flex items-start gap-3.5">
              <span className="flex size-14 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground">
                <Headset aria-hidden className="size-6" />
              </span>
              <div className="flex flex-col">
                <b>Un asesor te acompaña</b>
                <span className="text-muted-foreground">
                  Te escribirá cuando agendes tu primera visita o publiques tu
                  inmueble.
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
