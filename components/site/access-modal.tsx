"use client"

import { X } from "lucide-react"
import { usePathname, useSearchParams } from "next/navigation"
import { Suspense, useEffect, useRef, useState } from "react"

import { AccessForm, type ModoAcceso } from "@/components/site/access-form"
import { Dialog, DialogClose, DialogContent } from "@/components/ui/dialog"
import { Tip } from "@/components/ui/tooltip"

const textos = {
  login: {
    title: "Entra a tu cuenta",
    description:
      "Tus visitas, ofertas, créditos y seguros te esperan en un solo lugar.",
  },
  registro: {
    title: "Crea tu cuenta",
    description:
      "No hay formularios sueltos: desde tu sesión haces cada paso, a tu ritmo.",
  },
}

const EVENTO_ACCESO = "serrano:acceso"

/** Abre la ventana de acceso desde cualquier parte del sitio (por ejemplo, al pulsar el corazón de favoritos sin sesión). */
export function abrirAcceso(modo: ModoAcceso = "login", volver?: string) {
  window.dispatchEvent(
    new CustomEvent(EVENTO_ACCESO, { detail: { modo, volver: volver ?? null } })
  )
}

const ACCESO = /^\/acceso\/?(?:[?#]|$)/

/** Solo rutas del propio sitio: nada de otras direcciones. */
function rutaSegura(v: string | null) {
  return v && v.startsWith("/") && !v.startsWith("//") ? v : null
}

/**
 * Inicio de sesión y registro en una ventana modal sobre la página actual (no en una vista aparte).
 * Cualquier enlace a `/acceso…` abre la ventana en vez de navegar; `/?acceso=login|registro` también la abre
 * (así funcionan los enlaces de los correos y la redirección de la plataforma sin sesión).
 */
export function AccessModal() {
  return (
    <Suspense>
      <Modal />
    </Suspense>
  )
}

function Modal() {
  const pathname = usePathname()
  const params = useSearchParams()
  const [abierto, setAbierto] = useState(false)
  const [modo, setModo] = useState<ModoAcceso>("login")
  const [volver, setVolver] = useState<string | null>(null)

  const rutaAnterior = useRef(pathname)
  useEffect(() => {
    if (rutaAnterior.current === pathname) return
    rutaAnterior.current = pathname
    setAbierto(false)
  }, [pathname])

  /* Cualquier enlace a /acceso abre la ventana. */
  useEffect(() => {
    function alPulsar(e: MouseEvent) {
      if (
        e.defaultPrevented ||
        e.button !== 0 ||
        e.metaKey ||
        e.ctrlKey ||
        e.shiftKey ||
        e.altKey
      )
        return
      const a = (e.target as Element | null)?.closest?.("a[href]")
      if (!a || a.getAttribute("target") === "_blank") return
      const href = a.getAttribute("href") ?? ""
      if (!ACCESO.test(href)) return
      e.preventDefault()
      e.stopPropagation()
      const q = new URLSearchParams(href.split("?")[1] ?? "")
      setModo(q.get("modo") === "login" ? "login" : "registro")
      setVolver(rutaSegura(q.get("volver")))
      setAbierto(true)
    }
    document.addEventListener("click", alPulsar, true)
    return () => document.removeEventListener("click", alPulsar, true)
  }, [])

  useEffect(() => {
    function alAbrir(e: Event) {
      const d = (e as CustomEvent<{ modo: ModoAcceso; volver: string | null }>)
        .detail
      setModo(d.modo)
      setVolver(rutaSegura(d.volver))
      setAbierto(true)
    }
    window.addEventListener(EVENTO_ACCESO, alAbrir)
    return () => window.removeEventListener(EVENTO_ACCESO, alAbrir)
  }, [])

  /* /?acceso=login|registro (y &volver=…) abre la ventana y limpia la dirección. */
  const acceso = params.get("acceso")
  const destino = params.get("volver")
  useEffect(() => {
    if (acceso !== "login" && acceso !== "registro") return
    // eslint-disable-next-line react-hooks/set-state-in-effect -- abre la ventana al llegar con ?acceso=
    setModo(acceso)
    setVolver(rutaSegura(destino))
    setAbierto(true)
    const q = new URLSearchParams(window.location.search)
    q.delete("acceso")
    q.delete("volver")
    const resto = q.toString()
    window.history.replaceState(
      null,
      "",
      pathname + (resto ? `?${resto}` : "") + window.location.hash
    )
  }, [acceso, destino, pathname])

  /* Al cambiar de página (por ejemplo "Olvidé mi contraseña"), la ventana se cierra. */

  return (
    <Dialog open={abierto} onOpenChange={setAbierto}>
      <DialogContent
        title={textos[modo].title}
        description={textos[modo].description}
        className="max-h-[calc(100dvh-32px)] max-w-[560px] gap-5 overflow-y-auto p-6 sm:p-8"
      >
        <AccessForm
          modo={modo}
          onModo={setModo}
          volver={volver}
          onListo={() => setAbierto(false)}
        />
        {/* Al final del orden de tabulación: así el foco inicial no cae en el botón (que abriría su tooltip y Escape lo cerraría primero). */}
        <Tip label="Cerrar">
          <DialogClose
            aria-label="Cerrar"
            className="absolute top-3 right-3 flex size-11 cursor-pointer items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
          >
            <X aria-hidden className="size-5" />
          </DialogClose>
        </Tip>
      </DialogContent>
    </Dialog>
  )
}
