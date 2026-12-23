"use client"

import { X } from "lucide-react"
import { usePathname, useRouter, useSearchParams } from "next/navigation"
import { Suspense, useEffect, useRef, useState } from "react"

import { AccessForm, type ModoAcceso } from "@/components/site/access-form"
import {
  claveDeRuta,
  type EstadoClave,
  RecuperarClave,
  textosClave,
} from "@/components/site/recuperar-clave"
import {
  pasoDe,
  textosPaso,
  VerificacionCuenta,
} from "@/components/site/verificacion-cuenta"
import { Dialog, DialogClose, DialogContent } from "@/components/ui/dialog"
import { Tip } from "@/components/ui/tooltip"
import {
  type Cuenta,
  cuentaDeSesion,
  identidadVigente,
} from "@/lib/identidad"
import { guardarNombre } from "@/lib/session"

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

const EVENTO_IDENTIDAD = "serrano:identidad"

/**
 * Publicar, ofertar y firmar exigen la identidad vigente: si lo está, sigue de una vez;
 * si no, la pide en una ventana sobre la pantalla (sin perder lo que se lleva) y después sigue.
 */
export function conIdentidad(accion: () => void) {
  const cuenta = cuentaDeSesion()
  if (!cuenta) return abrirAcceso("login", window.location.pathname)
  if (identidadVigente(cuenta)) return accion()
  window.dispatchEvent(
    new CustomEvent(EVENTO_IDENTIDAD, { detail: { cuenta, accion } })
  )
}

const ACCESO = /^\/acceso\/?(?:[?#]|$)/

/** Un enlace de la propia ventana (cambiar de paso) no olvida a dónde iba la persona. */
const enVentana = (a: Element) => !!a.closest("[data-slot=dialog-content]")

/** Solo rutas del propio sitio: nada de otras direcciones. */
function rutaSegura(v: string | null) {
  return v && v.startsWith("/") && !v.startsWith("//") ? v : null
}

/**
 * Inicio de sesión, registro y recuperar la contraseña en una ventana modal sobre la página actual (no en una vista aparte).
 * Cualquier enlace a `/acceso…` o `/recuperar…` abre la ventana en vez de navegar; `/?acceso=login|registro` y `/?recuperar=…` también la abren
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
  const [cuenta, setCuenta] = useState<Cuenta | null>(null)
  const [clave, setClave] = useState<EstadoClave | null>(null)
  const router = useRouter()
  /* Lo que la persona estaba haciendo cuando se le pidió validar la identidad. */
  const [accion, setAccion] = useState<(() => void) | null>(null)
  let texto = cuenta ? textosPaso[pasoDe(cuenta)] : textos[modo]
  if (clave) texto = textosClave[clave.paso]
  if (accion && cuenta && pasoDe(cuenta) === "identidad")
    texto = {
      title: "Valida tu identidad",
      description:
        "La necesitamos para publicar, ofertar y firmar. No pierdes lo que llevas.",
    }

  /* Al cerrar se olvida el paso; la cuenta pendiente se retoma al iniciar sesión. */
  function cambiar(v: boolean) {
    setAbierto(v)
    if (!v) {
      setCuenta(null)
      setClave(null)
      setAccion(null)
    }
  }

  function activar(c: Cuenta) {
    cambiar(false)
    if (accion) return accion()
    guardarNombre(c.nombre.split(" ")[0], c.tipo, c.correo)
    router.push(volver ?? "/plataforma?nuevo")
  }

  const rutaAnterior = useRef(pathname)
  useEffect(() => {
    if (rutaAnterior.current === pathname) return
    rutaAnterior.current = pathname
    setAbierto(false)
  }, [pathname])

  /* Cualquier enlace a /acceso o /recuperar abre la ventana. */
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
      const paso = claveDeRuta(href)
      if (!paso && !ACCESO.test(href)) return
      e.preventDefault()
      e.stopPropagation()
      setClave(paso)
      if (paso) setCuenta(null)
      setAbierto(true)
      /* Al recuperar la clave se conserva a dónde iba la persona. */
      if (paso) return
      const q = new URLSearchParams(href.split("?")[1] ?? "")
      setModo(q.get("modo") === "login" ? "login" : "registro")
      if (!enVentana(a)) setVolver(rutaSegura(q.get("volver")))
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
      setClave(null)
      setAbierto(true)
    }
    window.addEventListener(EVENTO_ACCESO, alAbrir)
    return () => window.removeEventListener(EVENTO_ACCESO, alAbrir)
  }, [])

  useEffect(() => {
    function alPedirIdentidad(e: Event) {
      const d = (e as CustomEvent<{ cuenta: Cuenta; accion: () => void }>).detail
      setCuenta(d.cuenta)
      setAccion(() => d.accion)
      setAbierto(true)
    }
    window.addEventListener(EVENTO_IDENTIDAD, alPedirIdentidad)
    return () => window.removeEventListener(EVENTO_IDENTIDAD, alPedirIdentidad)
  }, [])

  /* /?acceso=login|registro (y &volver=…) o /?recuperar=/recuperar… abre la ventana y limpia la dirección. */
  const acceso = params.get("acceso")
  const destino = params.get("volver")
  const recuperar = params.get("recuperar")
  useEffect(() => {
    const paso = claveDeRuta(recuperar ?? "")
    if (!paso && acceso !== "login" && acceso !== "registro") return
    // eslint-disable-next-line react-hooks/set-state-in-effect -- abre la ventana al llegar con ?acceso= o ?recuperar=
    setModo(acceso === "registro" ? "registro" : "login")
    setClave(paso)
    setVolver(rutaSegura(destino))
    setAbierto(true)
    const q = new URLSearchParams(window.location.search)
    q.delete("acceso")
    q.delete("volver")
    q.delete("recuperar")
    const resto = q.toString()
    window.history.replaceState(
      null,
      "",
      pathname + (resto ? `?${resto}` : "") + window.location.hash
    )
  }, [acceso, destino, recuperar, pathname])

  return (
    <Dialog open={abierto} onOpenChange={cambiar}>
      <DialogContent
        title={texto.title}
        description={texto.description}
        className="max-h-[calc(100dvh-32px)] max-w-[560px] gap-5 overflow-y-auto p-6 sm:p-8 [&>h2]:pr-8"
      >
        {cuenta ? (
          <VerificacionCuenta
            cuenta={cuenta}
            onCuenta={setCuenta}
            onActiva={activar}
            onCerrar={() => cambiar(false)}
          />
        ) : clave ? (
          <RecuperarClave estado={clave} onEstado={setClave} />
        ) : (
          <AccessForm
            modo={modo}
            onModo={setModo}
            volver={volver}
            onListo={() => cambiar(false)}
            onVerificar={setCuenta}
          />
        )}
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
