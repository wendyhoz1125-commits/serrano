"use client"

import { Dialog as DialogPrimitive } from "@base-ui/react/dialog"
import { ChevronDown, CircleHelp, Route } from "lucide-react"
import Link from "next/link"
import { usePathname, useRouter } from "next/navigation"
import { useEffect, useRef, useState } from "react"

import { ArteCasa } from "@/components/platform/arte-casa"
import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import {
  marcarRecorrido,
  pasosRecorrido,
  recorridoVisto,
  seccionesRecorrido,
} from "@/lib/recorrido"
import { useCorreo, useNombre, useTipoCliente } from "@/lib/session"
import { cn } from "@/lib/utils"

/** «Ayuda», junto a idioma y moneda: vuelve a abrir el recorrido o lleva al Centro de ayuda. */
export function AyudaMenu({ onRecorrido }: { onRecorrido: () => void }) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        data-recorrido="ayuda"
        aria-label="Ayuda"
        className="flex h-8 cursor-pointer items-center gap-1.5 rounded-lg px-2.5 text-sm font-medium transition-colors outline-none hover:bg-muted hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/50 aria-expanded:bg-muted on-dark:text-white on-dark:hover:bg-white/15 on-dark:hover:text-white on-dark:aria-expanded:bg-white/15"
      >
        <CircleHelp aria-hidden className="size-4" />
        <span className="hidden lg:inline">Ayuda</span>
        <ChevronDown aria-hidden className="hidden size-3.5 lg:block" />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-56">
        <DropdownMenuItem
          onClick={onRecorrido}
          className="min-h-8 cursor-pointer gap-2 px-2"
        >
          <Route aria-hidden className="size-4" />
          Ver el recorrido
        </DropdownMenuItem>
        <DropdownMenuItem
          render={<Link href="/plataforma/ayuda" />}
          className="min-h-8 cursor-pointer gap-2 px-2"
        >
          <CircleHelp aria-hidden className="size-4" />
          Centro de ayuda
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

type Caja = { x: number; y: number; w: number; h: number }

/** Dónde está en pantalla lo que se explica; en pantallas chicas, el botón del menú. */
function medir(donde: string): Caja | null {
  const visibles = (d: string) =>
    [...document.querySelectorAll(`[data-recorrido="${d}"]`)]
      .map((e) => e.getBoundingClientRect())
      .filter((r) => r.width > 0 && r.left >= 0 && r.right <= innerWidth + 1)
  const ancha = matchMedia("(min-width: 1024px)").matches
  const a = visibles(donde === "ayuda" || ancha ? donde : "menu")[0]
  if (!a) return null
  /* Notificaciones y Mi perfil se explican juntas. */
  const b =
    ancha && donde === "Notificaciones" ? visibles("Mi perfil")[0] : undefined
  return {
    x: a.left,
    y: a.top,
    w: a.width,
    h: (b?.bottom ?? a.bottom) - a.top,
  }
}

const ANCHO = 360

/**
 * Recorrido guiado: bienvenida la primera vez que se entra al inicio y ocho pasos que abren cada sección.
 * `paso`: null, cerrado; 1 a 8, el paso que se muestra.
 */
export function Recorrido({
  paso,
  onPaso,
}: {
  paso: number | null
  onPaso: (p: number | null) => void
}) {
  const pathname = usePathname().replace(/\/$/, "")
  const router = useRouter()
  const nombre = useNombre()
  const correo = useCorreo()
  const cuenta = correo || nombre
  const pasos = pasosRecorrido(useTipoCliente())
  const primero = nombre.charAt(0).toUpperCase() + nombre.slice(1)

  const [cerrada, setCerrada] = useState(false)
  const bienvenida =
    paso === null &&
    !cerrada &&
    pathname === "/plataforma" &&
    !recorridoVisto(cuenta)

  /* Al salir se vuelve a la pantalla desde donde se abrió. */
  const origen = useRef<string | null>(null)
  const navega = useRef(true)
  const siguiente = useRef<HTMLButtonElement>(null)
  const [caja, setCaja] = useState<Caja | null>(null)
  const actual = paso === null ? null : pasos[paso - 1]
  const donde = actual?.donde
  const href = actual?.href

  useEffect(() => {
    if (!href) return
    if (origen.current === null) {
      const aqui = location.pathname.replace(/\/$/, "")
      origen.current = aqui + location.search
      navega.current = seccionesRecorrido.includes(aqui)
    }
    if (navega.current) router.push(href)
    else window.scrollTo(0, 0)
  }, [href, router])

  /* El menú se abre y la pantalla cambia mientras se avanza: se vuelve a medir hasta que quede quieto. */
  useEffect(() => {
    if (!donde) return
    const leer = () =>
      setCaja((antes) => {
        const n = medir(donde)
        return JSON.stringify(n) === JSON.stringify(antes) ? antes : n
      })
    const primera = requestAnimationFrame(leer)
    const cada = setInterval(leer, 150)
    window.addEventListener("resize", leer)
    return () => {
      cancelAnimationFrame(primera)
      clearInterval(cada)
      window.removeEventListener("resize", leer)
    }
  }, [donde])

  function visto() {
    marcarRecorrido(cuenta)
    setCerrada(true)
  }

  function salir() {
    visto()
    onPaso(null)
    setCaja(null)
    if (navega.current && origen.current) router.push(origen.current)
    origen.current = null
  }

  const arriba = donde === "ayuda"
  const ultimo = paso === pasos.length

  return (
    <>
      <DialogPrimitive.Root
        open={bienvenida}
        onOpenChange={(a) => !a && visto()}
        disablePointerDismissal
      >
        <DialogPrimitive.Portal>
          <DialogPrimitive.Backdrop className="fixed inset-0 z-[60] bg-primary/60 transition-opacity duration-200 data-[ending-style]:opacity-0 data-[starting-style]:opacity-0" />
          <DialogPrimitive.Popup
            initialFocus={siguiente}
            className="fixed top-1/2 left-1/2 z-[70] flex max-h-[calc(100dvh-32px)] w-[calc(100%-32px)] max-w-[480px] -translate-x-1/2 -translate-y-1/2 flex-col overflow-y-auto rounded-xl bg-background shadow-[0_24px_60px_rgb(26_28_30/0.3)] transition-[opacity,transform] duration-200 outline-none data-[ending-style]:opacity-0 data-[starting-style]:scale-95 data-[starting-style]:opacity-0 max-lg:top-auto max-lg:bottom-4 max-lg:translate-y-0"
          >
            <div className="flex shrink-0 justify-center bg-[linear-gradient(120deg,#0b0c0d_0%,#1a1c1e_45%,#3c4044_100%)] px-5 pt-5">
              <ArteCasa className="h-40 w-auto" />
            </div>
            <div className="flex flex-col gap-3 p-6">
              <DialogPrimitive.Title className="font-heading text-[24px] leading-tight font-semibold">
                Conoce tu plataforma, {primero}
              </DialogPrimitive.Title>
              <DialogPrimitive.Description className="m-0">
                En {pasos.length} pasos cortos te mostramos dónde comprar,
                vender y seguir todo lo tuyo.
              </DialogPrimitive.Description>
              <p className="text-muted-foreground">
                Si lo saltas, puedes verlo después desde «Ayuda», arriba a la
                derecha.
              </p>
              <div className="mt-1 flex justify-end gap-2">
                <Button
                  className="max-sm:w-auto"
                  variant="ghost"
                  onClick={visto}
                >
                  Saltar
                </Button>
                <Button
                  className="max-sm:w-auto"
                  ref={siguiente}
                  onClick={() => {
                    visto()
                    onPaso(1)
                  }}
                >
                  Empezar recorrido
                </Button>
              </div>
            </div>
          </DialogPrimitive.Popup>
        </DialogPrimitive.Portal>
      </DialogPrimitive.Root>

      <DialogPrimitive.Root
        open={actual !== null}
        onOpenChange={(a) => !a && salir()}
        disablePointerDismissal
      >
        <DialogPrimitive.Portal>
          {/* Sin medida todavía, velo completo; con ella, el velo es la sombra del hueco. */}
          <DialogPrimitive.Backdrop
            className={cn("fixed inset-0 z-[60]", !caja && "bg-primary/60")}
          />
          {caja && (
            <div
              aria-hidden
              className="pointer-events-none fixed z-[60] rounded-lg shadow-[0_0_0_3px_#fff,0_0_0_9999px_rgb(26_28_30/0.6)]"
              style={{
                left: caja.x,
                top: caja.y,
                width: caja.w,
                height: caja.h,
              }}
            />
          )}
          <DialogPrimitive.Popup
            className="fixed z-[70] flex flex-col gap-3 rounded-xl bg-background p-5 shadow-[0_24px_60px_rgb(26_28_30/0.3)] outline-none max-lg:inset-x-4 max-lg:bottom-4 max-lg:mx-auto max-lg:max-w-[480px] lg:top-(--rec-y) lg:left-(--rec-x) lg:w-[360px]"
            style={
              {
                "--rec-x": caja
                  ? arriba
                    ? `min(${caja.x + caja.w / 2 - ANCHO / 2}px, calc(100vw - ${ANCHO + 16}px))`
                    : `${caja.x + caja.w + 24}px`
                  : "296px",
                "--rec-y": caja
                  ? arriba
                    ? `${caja.y + caja.h + 20}px`
                    : `clamp(16px, ${caja.y - 14}px, calc(100dvh - 270px))`
                  : "96px",
              } as React.CSSProperties
            }
          >
            <span className="text-sm text-muted-foreground" aria-live="polite">
              Paso {paso} de {pasos.length}
            </span>
            <div
              aria-hidden
              className="h-1 overflow-hidden rounded-full bg-border"
            >
              <div
                className="h-full rounded-full bg-primary"
                style={{ width: `${((paso ?? 0) / pasos.length) * 100}%` }}
              />
            </div>
            <DialogPrimitive.Title className="font-heading text-2xl leading-tight font-semibold">
              {actual?.titulo}
            </DialogPrimitive.Title>
            <DialogPrimitive.Description className="m-0">
              {actual?.texto}
              {paso === 1 && (
                <span className="lg:hidden">
                  {" "}
                  Todas las secciones están en el menú de arriba.
                </span>
              )}
            </DialogPrimitive.Description>
            <div className="mt-1 flex items-center gap-2">
              {!ultimo && (
                <Button
                  className="max-sm:w-auto"
                  variant="ghost"
                  onClick={salir}
                >
                  Saltar
                </Button>
              )}
              <span className="flex-1" />
              {paso !== null && paso > 1 && (
                <Button
                  className="max-sm:w-auto"
                  variant="outline"
                  onClick={() => onPaso(paso - 1)}
                >
                  Atrás
                </Button>
              )}
              <Button
                className="max-sm:w-auto"
                autoFocus
                onClick={() =>
                  ultimo || paso === null ? salir() : onPaso(paso + 1)
                }
              >
                {ultimo ? "Terminar" : "Siguiente"}
              </Button>
            </div>
          </DialogPrimitive.Popup>
        </DialogPrimitive.Portal>
      </DialogPrimitive.Root>
    </>
  )
}
