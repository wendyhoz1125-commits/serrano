"use client"

import Image from "next/image"
import Link from "next/link"
import { usePathname, useRouter } from "next/navigation"
import {
  Bell,
  ChevronDown,
  CalendarDays,
  CircleHelp,
  House,
  Handshake,
  Landmark,
  LogOut,
  Menu,
  Search,
  ShieldCheck,
  Tag,
  User,
  X,
} from "lucide-react"
import { useEffect, useRef, useState, useSyncExternalStore } from "react"

import { Breadcrumbs } from "@/components/platform/breadcrumbs"
import { ConversationCenter } from "@/components/platform/conversation-center"
import { LanguageMenu } from "@/components/site/language-menu"
import { ThemeToggle } from "@/components/site/theme-toggle"
import { Tip } from "@/components/ui/tooltip"
import { useNoLeidas } from "@/components/platform/notifications"
import { cerrarSesion, useNombre } from "@/lib/session"
import { cn } from "@/lib/utils"

type Item = {
  label: string
  href: string
  icon: React.ComponentType<{ className?: string; "aria-hidden"?: boolean }>
  /** Rutas que también lo marcan como actual. */
  match?: string[]
  /** Cantidad que se muestra junto al nombre (por confirmar). */
  badge?: number
  /** Cómo se lee el número para los lectores de pantalla (por defecto: "por confirmar"). */
  badgeLabel?: string
  /** Solo se marca como actual en esa ruta exacta. */
  exacto?: boolean
  sub?: { label: string; href: string }[]
}

const items: Item[] = [
  { label: "Inicio", href: "/plataforma", icon: House, exacto: true },
  {
    label: "Comprar",
    href: "/plataforma/proyectos",
    icon: Search,
    match: ["/plataforma/ventas", "/plataforma/proyectos"],
    sub: [
      { label: "Proyectos", href: "/plataforma/proyectos" },
      { label: "Inmuebles", href: "/plataforma/ventas" },
    ],
  },
  { label: "Mis ofertas", href: "/plataforma/mis-ofertas", icon: Handshake },
  { label: "Vender", href: "/plataforma/vender", icon: Tag },
  { label: "Agenda", href: "/plataforma/agenda", icon: CalendarDays },
  {
    label: "Créditos",
    href: "/plataforma/creditos",
    icon: Landmark,
    match: ["/plataforma/financiacion", "/plataforma/creditos"],
  },
  { label: "Seguros", href: "/plataforma/proteccion", icon: ShieldCheck },
]

const fijos: Item[] = [
  {
    label: "Notificaciones",
    href: "/plataforma/notificaciones",
    icon: Bell,
    badgeLabel: "nuevas",
  },
  { label: "Mi perfil", href: "/plataforma/perfil", icon: User },
  { label: "Ayuda", href: "/plataforma/ayuda", icon: CircleHelp },
]

function esActual(pathname: string, it: Item) {
  if (it.exacto) return pathname.replace(/\/$/, "") === it.href
  const rutas = it.match ?? [it.href]
  return rutas.some((r) => pathname === r || pathname.startsWith(`${r}/`))
}

function Nav({ cerrado, pathname }: { cerrado: boolean; pathname: string }) {
  const noLeidas = useNoLeidas()
  const link =
    "group/it relative flex min-h-9 items-center gap-3 rounded-lg px-3 text-sm font-medium text-[#e4e7ea] transition-colors hover:bg-white/10 hover:text-white aria-[current=page]:bg-white/15 aria-[current=page]:text-white"

  const una = (it: Item) => {
    const actual = esActual(pathname, it)
    const Icon = it.icon
    const badge = it.href === "/plataforma/notificaciones" ? noLeidas : it.badge
    const enlace = (
      <Link
        key={it.label}
        href={it.href}
        aria-current={actual && !it.sub ? "page" : undefined}
        className={cn(link, cerrado && "justify-center px-0")}
      >
        <Icon aria-hidden className="size-[18px] shrink-0" />
        {!cerrado && <span>{it.label}</span>}
        {badge ? (
          <span
            aria-label={`${badge} ${it.badgeLabel ?? "por confirmar"}`}
            className={cn(
              "ml-auto inline-flex h-6 min-w-6 items-center justify-center rounded-full bg-white px-1.5 text-sm font-bold text-primary",
              cerrado && "absolute -top-0.5 right-1 ml-0 h-[22px] min-w-[22px]"
            )}
          >
            {badge}
          </span>
        ) : null}
      </Link>
    )
    return cerrado ? (
      <Tip key={it.label} label={it.label} side="right">
        {enlace}
      </Tip>
    ) : (
      enlace
    )
  }

  return (
    <nav aria-label="Plataforma" className="flex flex-col gap-1">
      {items.map((it) =>
        it.sub && !cerrado ? (
          <details
            key={it.label}
            open={esActual(pathname, it)}
            className="group/g"
          >
            <summary
              className={cn(
                link,
                "cursor-pointer list-none [&::-webkit-details-marker]:hidden"
              )}
            >
              <it.icon aria-hidden className="size-[18px] shrink-0" />
              <span>{it.label}</span>
              <ChevronDown
                aria-hidden
                className="ml-auto size-4 transition-transform group-open/g:rotate-180"
              />
            </summary>
            <div className="mt-0.5 mb-2 ml-[26px] flex flex-col gap-0.5 border-l border-white/20 pl-3">
              {it.sub.map((s) => (
                <Link
                  key={s.href}
                  href={s.href}
                  aria-current={
                    pathname === s.href || pathname.startsWith(`${s.href}/`)
                      ? "page"
                      : undefined
                  }
                  className="flex min-h-8 items-center rounded-lg px-3 text-sm font-medium text-[#e4e7ea] hover:bg-white/10 hover:text-white aria-[current=page]:bg-white/15 aria-[current=page]:text-white"
                >
                  {s.label}
                </Link>
              ))}
            </div>
          </details>
        ) : (
          una(it)
        )
      )}
      <div role="separator" className="my-3 h-px bg-white/20" />
      {fijos.map(una)}
    </nav>
  )
}

function IrAIniciarSesion({ destino }: { destino: string }) {
  const router = useRouter()
  useEffect(() => {
    router.replace(`/acceso?modo=login&volver=${encodeURIComponent(destino)}`)
  }, [router, destino])
  return null
}

/** Marco de la plataforma: menú lateral cerrado por defecto (se abre al pulsarlo y se cierra al pulsar fuera) y contenido a la derecha. */
export function PlatformShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname()
  const noLeidas = useNoLeidas()
  const router = useRouter()
  const sesion = useNombre()
  const nombre = sesion ? sesion.charAt(0).toUpperCase() + sesion.slice(1) : ""
  /* Hasta que el navegador lea la sesión no se muestra nada: así no parpadea el aviso de iniciar sesión. */
  const listo = useSyncExternalStore(
    () => () => {},
    () => true,
    () => false
  )
  /* El menú nace cerrado en cada página: guarda en qué ruta se abrió y, al cambiar de ruta, vuelve a cerrarse solo. */
  const [abiertoEn, setAbiertoEn] = useState<string | null>(null)
  const cerrado = abiertoEn !== pathname
  const asideRef = useRef<HTMLElement>(null)

  /* Abierto: se cierra al pulsar fuera de él o con Escape. */
  useEffect(() => {
    if (cerrado) return
    const fuera = (e: PointerEvent) => {
      if (!asideRef.current?.contains(e.target as Node)) setAbiertoEn(null)
    }
    const tecla = (e: KeyboardEvent) => {
      if (e.key === "Escape") setAbiertoEn(null)
    }
    document.addEventListener("pointerdown", fuera)
    document.addEventListener("keydown", tecla)
    return () => {
      document.removeEventListener("pointerdown", fuera)
      document.removeEventListener("keydown", tecla)
    }
  }, [cerrado])

  /* Menú de pantallas chicas: igual que el lateral, se cierra solo al cambiar de ruta, con Escape o al tocar la pantalla translúcida. */
  const [movilEn, setMovilEn] = useState<string | null>(null)
  const movilAbierto = movilEn === pathname
  useEffect(() => {
    if (!movilAbierto) return
    const tecla = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMovilEn(null)
    }
    document.addEventListener("keydown", tecla)
    /* Mientras está abierto, la página de atrás no se desplaza. */
    const antes = document.body.style.overflow
    document.body.style.overflow = "hidden"
    return () => {
      document.removeEventListener("keydown", tecla)
      document.body.style.overflow = antes
    }
  }, [movilAbierto])

  if (!listo) return null

  /* Sin sesión se usa el mismo inicio de sesión del sitio y se vuelve a esta página al entrar. */
  if (!nombre) return <IrAIniciarSesion destino={pathname} />

  const iniciales = nombre
    .split(" ")
    .map((p) => p[0])
    .slice(0, 2)
    .join("")
    .toUpperCase()

  return (
    <div className="min-h-screen bg-background lg:flex">
      <ConversationCenter />
      {/* El hueco de 88 px es fijo; al abrirse, el menú se monta sobre el contenido sin empujarlo. */}
      <div className="hidden w-[72px] shrink-0 lg:block">
        <aside
          ref={asideRef}
          onClick={(e) => {
            if (cerrado && !(e.target as Element).closest("a"))
              setAbiertoEn(pathname)
          }}
          /* Con teclado: al llegar con Tab, el menú se abre para ver los nombres. */
          onFocus={(e) => {
            if (cerrado && e.target.matches(":focus-visible"))
              setAbiertoEn(pathname)
          }}
          className={cn(
            "on-dark fixed inset-y-0 left-0 z-40 flex flex-col justify-between bg-[linear-gradient(180deg,#0b0c0d_0%,#1a1c1e_45%,#2a2d30_100%)] px-4 pt-7 pb-6 text-white transition-[width] duration-200",
            cerrado ? "w-[72px] cursor-pointer" : "w-[264px] shadow-2xl"
          )}
        >
          <div className="flex flex-col gap-8">
            <div
              className={cn(
                "flex items-center",
                cerrado ? "flex-col gap-4" : "justify-between pl-1"
              )}
            >
              <Link
                href="/plataforma"
                aria-label="Serrano Inmobiliaria, inicio"
              >
                {cerrado ? (
                  <Image
                    src="/brand/monograma-s.webp"
                    alt="Serrano"
                    width={40}
                    height={40}
                    className="size-10 brightness-0 invert"
                  />
                ) : (
                  <Image
                    src="/brand/logo-serrano-inmobiliaria.png"
                    alt="Serrano Inmobiliaria"
                    width={157}
                    height={60}
                    className="h-12 w-auto brightness-0 invert"
                  />
                )}
              </Link>
            </div>
            <Nav cerrado={cerrado} pathname={pathname} />
          </div>

          <div className={cn("flex flex-col gap-3", cerrado && "items-center")}>
            <div className="flex items-center gap-3">
              <span
                aria-hidden
                className="flex size-10 shrink-0 items-center justify-center rounded-full bg-white font-bold text-primary"
              >
                {iniciales}
              </span>
              {!cerrado && (
                <div className="flex min-w-0 flex-col leading-tight">
                  <b className="truncate">{nombre}</b>
                  <span className="text-sm text-white/70">
                    Cuenta de demostración
                  </span>
                </div>
              )}
            </div>
            <button
              type="button"
              onClick={() => {
                cerrarSesion()
                router.push("/")
              }}
              aria-label="Cerrar sesión"
              className={cn(
                "flex h-9 cursor-pointer items-center justify-center gap-2 rounded-lg border border-white bg-transparent text-sm font-medium hover:bg-white/15",
                cerrado ? "w-10" : "w-full"
              )}
            >
              <LogOut aria-hidden className="size-4" />
              {!cerrado && "Cerrar sesión"}
            </button>
          </div>
        </aside>
      </div>

      <div className="flex min-w-0 flex-1 flex-col">
        {/* Barra superior en pantallas chicas */}
        <header className="on-dark sticky top-0 z-30 flex items-center gap-3 bg-primary px-4 py-3 text-white lg:hidden">
          <Link href="/plataforma" aria-label="Serrano Inmobiliaria, inicio">
            <Image
              src="/brand/logo-serrano-inmobiliaria.png"
              alt="Serrano Inmobiliaria"
              width={157}
              height={60}
              className="h-10 w-auto brightness-0 invert"
            />
          </Link>
          <div className="ml-auto flex items-center">
            <ThemeToggle className="-mr-0.5" />
            <LanguageMenu />
          </div>
          <Link
            href="/plataforma/notificaciones"
            aria-label={
              noLeidas ? `Notificaciones: ${noLeidas} nuevas` : "Notificaciones"
            }
            className="relative flex size-9 items-center justify-center rounded-lg border border-white/40 hover:bg-white/10"
          >
            <Bell aria-hidden className="size-5" />
            {noLeidas > 0 && (
              <i className="absolute -top-2 -right-2 flex size-[22px] items-center justify-center rounded-full bg-white text-[13px] font-bold text-primary not-italic">
                {noLeidas}
              </i>
            )}
          </Link>
          <button
            type="button"
            aria-label="Abrir el menú"
            aria-expanded={movilAbierto}
            aria-controls="menu-movil"
            onClick={() => setMovilEn(pathname)}
            className="flex size-9 cursor-pointer items-center justify-center rounded-lg border border-white/40"
          >
            <Menu aria-hidden className="size-5" />
          </button>
        </header>

        {/* Menú de pantallas chicas: entra de derecha a izquierda sobre una pantalla translúcida y hace scroll si no cabe. */}
        <div
          className={cn(
            "fixed inset-0 z-50 lg:hidden",
            !movilAbierto && "pointer-events-none"
          )}
        >
          <div
            aria-hidden
            onClick={() => setMovilEn(null)}
            className={cn(
              "absolute inset-0 bg-black/55 transition-opacity duration-300",
              movilAbierto ? "opacity-100" : "opacity-0"
            )}
          />
          <aside
            id="menu-movil"
            aria-label="Menú"
            inert={!movilAbierto}
            className={cn(
              "on-dark absolute inset-y-0 right-0 flex h-dvh w-[min(320px,86vw)] flex-col bg-[linear-gradient(180deg,#0b0c0d_0%,#1a1c1e_45%,#2a2d30_100%)] text-white shadow-2xl transition-transform duration-300 ease-[var(--ease-enter)]",
              movilAbierto ? "translate-x-0" : "translate-x-full"
            )}
          >
            <div className="flex shrink-0 items-center justify-between px-4 py-3">
              <Image
                src="/brand/logo-serrano-inmobiliaria.png"
                alt="Serrano Inmobiliaria"
                width={157}
                height={60}
                className="h-10 w-auto brightness-0 invert"
              />
              <button
                type="button"
                aria-label="Cerrar el menú"
                onClick={() => setMovilEn(null)}
                className="flex size-9 cursor-pointer items-center justify-center rounded-lg border border-white/40 hover:bg-white/10"
              >
                <X aria-hidden className="size-5" />
              </button>
            </div>
            <div
              onClick={(e) => {
                if ((e.target as Element).closest("a")) setMovilEn(null)
              }}
              className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-4 pb-4"
            >
              <Nav cerrado={false} pathname={pathname} />
            </div>
            <div className="flex shrink-0 flex-col gap-3 border-t border-white/15 px-4 py-4">
              <div className="flex items-center gap-3">
                <span
                  aria-hidden
                  className="flex size-10 shrink-0 items-center justify-center rounded-full bg-white font-bold text-primary"
                >
                  {iniciales}
                </span>
                <div className="flex min-w-0 flex-col leading-tight">
                  <b className="truncate">{nombre}</b>
                  <span className="text-sm text-white/70">
                    Cuenta de demostración
                  </span>
                </div>
              </div>
              <button
                type="button"
                onClick={() => {
                  cerrarSesion()
                  router.push("/")
                }}
                className="flex h-9 w-full cursor-pointer items-center justify-center gap-2 rounded-lg border border-white bg-transparent text-sm font-medium hover:bg-white/15"
              >
                <LogOut aria-hidden className="size-4" />
                Cerrar sesión
              </button>
            </div>
          </aside>
        </div>
        <div className="stagger mx-auto flex w-full max-w-[1200px] flex-col gap-6 px-5 pt-6 pb-8 md:px-10 md:py-10 lg:pt-5">
          {/* Migas de pan a la izquierda; idioma y tema a la derecha, en la misma línea */}
          <div className="-mb-2 flex min-h-8 items-center justify-between gap-4 max-lg:not-has-[nav]:hidden">
            <div className="min-w-0 flex-1">
              <Breadcrumbs />
            </div>
            <div className="hidden shrink-0 items-center lg:flex">
              <ThemeToggle className="-mr-0.5" />
              <LanguageMenu />
            </div>
          </div>
          {children}
        </div>
      </div>
    </div>
  )
}
