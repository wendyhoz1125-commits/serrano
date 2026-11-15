"use client"

import { Headset, Info, LogOut, MessageCircle, SendHorizontal, UserRound, X } from "lucide-react"
import { useEffect, useRef, useState, useSyncExternalStore } from "react"

import Link from "@/components/site/link"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Button, buttonVariants } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Separator } from "@/components/ui/separator"
import { Textarea } from "@/components/ui/textarea"
import { Tip } from "@/components/ui/tooltip"
import { prepararSonido, sonar } from "@/lib/sonido"
import { useNombre } from "@/lib/session"
import { cn } from "@/lib/utils"

/* Chat para contactar con un asesor (demostración: todavía no hay servidor de mensajes).
   - Visitante sin sesión: guion básico (nombre, correo, celular, autorización de tratamiento de datos y
     "¿en qué podemos ayudarte?"). La conversación vive solo en esta pantalla y se le invita a iniciar
     sesión o registrarse para guardarla y continuarla.
   - Con sesión (plataforma): ya tenemos sus datos, va directo a "¿en qué podemos ayudarte?" y la
     conversación se guarda en este navegador (`serrano:chat`). */

type Mensaje = { de: "yo" | "asesor"; texto: string }
type Paso = "nombre" | "correo" | "celular" | "datos" | "ayuda"

const KEY = "serrano:chat"
const vacia: Mensaje[] = []
let cache: { raw: string; lista: Mensaje[] } = { raw: "", lista: vacia }

function leer(): Mensaje[] {
  try {
    const raw = localStorage.getItem(KEY) ?? ""
    if (raw !== cache.raw) {
      cache = { raw, lista: raw ? (JSON.parse(raw) as Mensaje[]) : vacia }
    }
    return cache.lista
  } catch {
    return vacia
  }
}

function subscribe(cb: () => void) {
  window.addEventListener("storage", cb)
  window.addEventListener("serrano:chat", cb)
  return () => {
    window.removeEventListener("storage", cb)
    window.removeEventListener("serrano:chat", cb)
  }
}

function guardar(lista: Mensaje[]) {
  try {
    localStorage.setItem(KEY, JSON.stringify(lista))
  } catch {}
  window.dispatchEvent(new Event("serrano:chat"))
}

const atajos = ["Quiero comprar", "Quiero vender", "Dudas sobre financiación"]

const campoPorPaso: Record<
  Paso,
  { placeholder: string; inputMode?: "text" | "email" | "tel" }
> = {
  nombre: { placeholder: "Escribe tu nombre", inputMode: "text" },
  correo: { placeholder: "tucorreo@ejemplo.com", inputMode: "email" },
  celular: { placeholder: "300 000 0000", inputMode: "tel" },
  datos: { placeholder: "Acepta la política para continuar" },
  ayuda: { placeholder: "Escribe tu pregunta", inputMode: "text" },
}

export function ChatWidget({ sesion = false }: { sesion?: boolean }) {
  const nombreSesion = useNombre()
  const [abierto, setAbierto] = useState(false)
  const [texto, setTexto] = useState("")
  const [local, setLocal] = useState<Mensaje[]>([])
  const [paso, setPaso] = useState<Paso>(sesion ? "ayuda" : "nombre")
  const [nombre, setNombre] = useState("")
  const [acepto, setAcepto] = useState<"si" | "no" | "">("")
  const [atendido, setAtendido] = useState(false)
  const [confirmando, setConfirmando] = useState(false)
  const generacion = useRef(0)
  const guardados = useSyncExternalStore(subscribe, leer, () => vacia)
  const mensajes = sesion ? guardados : local
  const fin = useRef<HTMLDivElement>(null)
  const campo = useRef<HTMLTextAreaElement>(null)
  const boton = useRef<HTMLButtonElement>(null)
  const panel = useRef<HTMLDivElement>(null)
  const abiertoRef = useRef(false)
  const [noLeidos, setNoLeidos] = useState(0)

  const bienvenida: Mensaje = {
    de: "asesor",
    texto: sesion
      ? `Hola${nombreSesion ? `, ${nombreSesion}` : ""}. Soy del equipo de Serrano. ¿En qué podemos ayudarte?`
      : "Hola, soy del equipo de Serrano. Para que un asesor pueda atenderte, cuéntame primero: ¿cómo te llamas?",
  }

  function agregar(nuevos: Mensaje[]) {
    if (sesion) guardar([...leer(), ...nuevos])
    else setLocal((l) => [...l, ...nuevos])
  }

  /** Respuesta del asesor con una pequeña pausa, como en una conversación real. */
  function responder(texto: string, siguiente?: Paso) {
    const g = generacion.current
    setTimeout(() => {
      if (g !== generacion.current) return // la conversación ya se finalizó
      agregar([{ de: "asesor", texto }])
      if (siguiente) setPaso(siguiente)
      sonar()
      if (!abiertoRef.current) setNoLeidos((n) => n + 1)
    }, 600)
  }

  function enviar(e?: React.FormEvent, directo?: string) {
    e?.preventDefault()
    const t = (directo ?? texto).trim()
    if (!t || paso === "datos") return
    setTexto("")
    agregar([{ de: "yo", texto: t }])

    if (paso === "nombre") {
      if (t.length < 2) {
        responder("¿Me repites tu nombre, por favor?")
        return
      }
      const primero = t.split(" ")[0]
      setNombre(primero)
      responder(`Mucho gusto, ${primero}. ¿Cuál es tu correo electrónico?`, "correo")
    } else if (paso === "correo") {
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(t)) {
        responder("Ese correo no parece válido. ¿Puedes revisarlo?")
        return
      }
      responder("Gracias. ¿Y tu número de celular?", "celular")
    } else if (paso === "celular") {
      const digitos = t.replace(/[\s()+-]/g, "")
      if (!/^\d{7,15}$/.test(digitos)) {
        responder("Ese número no parece válido. Escríbelo solo con números, por ejemplo 300 000 0000.")
        return
      }
      responder(
        "Gracias. Antes de continuar necesito tu autorización para tratar tus datos personales.",
        "datos"
      )
    } else if (!atendido) {
      setAtendido(true)
      responder(
        sesion
          ? "Recibimos tu consulta. Un asesor te responde en esta conversación y la verás también en tu cuenta."
          : "Recibimos tu consulta. Un asesor te responde en esta conversación."
      )
    }
  }

  function continuarConsentimiento() {
    if (acepto === "si") {
      agregar([{ de: "yo", texto: "Acepto la política de tratamiento de datos" }])
      responder(`Listo${nombre ? `, ${nombre}` : ""}. ¿En qué podemos ayudarte?`, "ayuda")
      setPaso("ayuda")
    } else if (acepto === "no") {
      agregar([{ de: "yo", texto: "No acepto la política de tratamiento de datos" }])
      responder(
        "Para poder continuar necesitamos que aceptes la política de tratamiento de datos. Si la aceptas, seguimos con tu consulta."
      )
      setAcepto("")
    }
  }

  /** Finaliza la conversación: se borra todo y la próxima empieza desde el saludo. */
  function finalizar() {
    generacion.current += 1
    if (sesion) guardar([])
    setLocal([])
    setPaso(sesion ? "ayuda" : "nombre")
    setNombre("")
    setAcepto("")
    setAtendido(false)
    setTexto("")
    setConfirmando(false)
    campo.current?.focus()
  }

  function cerrar(devolverFoco = true) {
    setAbierto(false)
    if (devolverFoco) boton.current?.focus()
  }

  function abrir() {
    prepararSonido()
    setNoLeidos(0)
    setAbierto(true)
  }

  useEffect(() => {
    abiertoRef.current = abierto
  }, [abierto])

  // Un clic fuera del chat lo cierra; la conversación no se pierde (solo se oculta).
  useEffect(() => {
    if (!abierto) return
    const fuera = (e: PointerEvent) => {
      const t = e.target as Node
      if (panel.current?.contains(t) || boton.current?.contains(t)) return
      cerrar(false)
    }
    document.addEventListener("pointerdown", fuera)
    return () => document.removeEventListener("pointerdown", fuera)
  }, [abierto])

  useEffect(() => {
    if (abierto && paso !== "datos") campo.current?.focus()
  }, [abierto, paso])

  useEffect(() => {
    fin.current?.scrollIntoView({ block: "end" })
  }, [mensajes.length, abierto, paso])

  useEffect(() => {
    if (!abierto) return
    const tecla = (e: KeyboardEvent) => {
      if (e.key === "Escape") cerrar()
    }
    document.addEventListener("keydown", tecla)
    return () => document.removeEventListener("keydown", tecla)
  }, [abierto])

  const mostrarAtajos = paso === "ayuda" && !atendido
  const config = campoPorPaso[paso]

  return (
    <>
      {abierto && (
        <Card
          ref={panel}
          role="dialog"
          aria-label="Contactar con un asesor"
          className="step-in fixed inset-x-0 bottom-0 z-50 h-[85dvh] gap-0 rounded-none p-0 shadow-[0_16px_48px_rgb(26_28_30/0.22)] sm:inset-x-auto sm:right-6 sm:bottom-24 sm:h-[560px] sm:max-h-[calc(100dvh-8rem)] sm:w-[390px] sm:rounded-xl"
        >
          <header className="flex items-center gap-3 px-4 py-3">
            <Avatar size="lg">
              <AvatarFallback className="bg-primary text-primary-foreground">
                <Headset aria-hidden className="size-5" />
              </AvatarFallback>
            </Avatar>
            <div className="flex min-w-0 flex-1 flex-col">
              <b className="font-heading text-lg leading-tight">
                Contactar con un asesor
              </b>
              <span className="text-sm text-muted-foreground">
                Te respondemos por este chat
              </span>
            </div>
            <Tip label="Finalizar la conversación" side="bottom"><Button
              type="button"
              variant="ghost"
              size="icon"
              aria-label="Finalizar la conversación"
              aria-expanded={confirmando}
              onClick={() => setConfirmando((v) => !v)}
            >
              <LogOut aria-hidden className="size-5" />
            </Button></Tip>
            <Tip label="Cerrar el chat" side="bottom"><Button
              type="button"
              variant="ghost"
              size="icon"
              aria-label="Cerrar el chat"
              className="-ml-2"
              onClick={() => cerrar()}
            >
              <X aria-hidden className="size-5" />
            </Button></Tip>
          </header>
          <Separator />

          <ScrollArea className="min-h-0 flex-1">
            <div
              role="log"
              aria-live="polite"
              aria-label="Mensajes"
              className="flex flex-col gap-4 p-4"
            >
              {[bienvenida, ...mensajes].map((m, i) => (
                <div
                  key={i}
                  className={cn(
                    "flex max-w-[88%] items-end gap-2",
                    m.de === "yo" ? "flex-row-reverse self-end" : "self-start"
                  )}
                >
                  {m.de === "asesor" && (
                    <Avatar size="sm">
                      <AvatarFallback className="bg-muted text-muted-foreground">
                        <UserRound aria-hidden className="size-3.5" />
                      </AvatarFallback>
                    </Avatar>
                  )}
                  <p
                    className={cn(
                      "rounded-xl px-3 py-2 text-[15px] leading-snug break-words whitespace-pre-wrap",
                      m.de === "yo"
                        ? "rounded-br-sm bg-primary text-primary-foreground"
                        : "rounded-bl-sm bg-muted text-foreground"
                    )}
                  >
                    {m.texto}
                  </p>
                </div>
              ))}
              {mostrarAtajos && (
                <div className="flex flex-wrap gap-2 pl-8">
                  {atajos.map((t) => (
                    <Button
                      key={t}
                      type="button"
                      variant="outline"
                      size="sm"
                      className="max-sm:w-auto"
                      onClick={() => enviar(undefined, t)}
                    >
                      {t}
                    </Button>
                  ))}
                </div>
              )}
              <div ref={fin} />
            </div>
          </ScrollArea>

          {paso === "datos" && (
            <div className="mx-4 mb-3 flex flex-col gap-3 rounded-lg border border-border bg-muted p-3 text-sm">
              <RadioGroup
                value={acepto}
                onValueChange={(v) => setAcepto(v as "si" | "no")}
                aria-label="Autorización de tratamiento de datos"
                className="gap-2.5"
              >
                <label className="flex cursor-pointer items-start gap-2.5">
                  <RadioGroupItem value="si" className="mt-0.5" />
                  <span>
                    Acepto la{" "}
                    <a
                      href="/politica-de-datos/"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="font-semibold underline"
                    >
                      política de tratamiento de datos
                    </a>
                  </span>
                </label>
                <label className="flex cursor-pointer items-start gap-2.5">
                  <RadioGroupItem value="no" className="mt-0.5" />
                  <span>No acepto</span>
                </label>
              </RadioGroup>
              <Button
                type="button"
                disabled={!acepto}
                onClick={continuarConsentimiento}
                className="max-sm:w-full"
              >
                Continuar
              </Button>
            </div>
          )}

          {!sesion && paso !== "datos" && (
            <div
              role="note"
              className="mx-4 mb-3 flex gap-2.5 rounded-lg border-l-4 border-primary bg-accent px-3 py-2.5 text-sm"
            >
              <Info aria-hidden className="mt-0.5 size-4 shrink-0" />
              <div className="flex flex-col gap-2">
                <p className="text-foreground">
                  <b>Para guardar y continuar esta conversación,</b> inicia
                  sesión o regístrate. Si cierras esta ventana sin hacerlo, no
                  se guarda.
                </p>
                <div className="flex gap-3">
                  <Link
                    href="/acceso?modo=login"
                    target="_blank"
                    rel="noopener noreferrer"
                    className={cn(buttonVariants({ variant: "outline" }), "flex-1 bg-background max-sm:w-auto")}
                  >
                    Iniciar sesión
                  </Link>
                  <Link
                    href="/acceso"
                    target="_blank"
                    rel="noopener noreferrer"
                    className={cn(buttonVariants(), "flex-1 max-sm:w-auto")}
                  >
                    Crear cuenta
                  </Link>
                </div>
              </div>
            </div>
          )}

          {confirmando && (
            <div
              role="alertdialog"
              aria-label="Finalizar la conversación"
              className="mx-4 mb-3 flex flex-col gap-2.5 rounded-lg border border-border bg-muted p-3 text-sm"
            >
              <p className="text-foreground">
                <b>¿Finalizar esta conversación?</b>{" "}
                {sesion
                  ? "Se borra el historial y podrás empezar otra."
                  : "Se borra lo escrito y podrás empezar una nueva desde cero."}
              </p>
              <div className="flex gap-3">
                <Button
                  type="button"
                  variant="outline"
                  className="flex-1 bg-background max-sm:w-auto"
                  onClick={() => setConfirmando(false)}
                >
                  Seguir aquí
                </Button>
                <Button type="button" className="flex-1 max-sm:w-auto" onClick={finalizar}>
                  Finalizar
                </Button>
              </div>
            </div>
          )}

          <Separator />
          <form onSubmit={enviar} className="p-3">
            <div className="flex items-end gap-2">
              <label htmlFor="chat-mensaje" className="sr-only">
                Escribe tu respuesta
              </label>
              <Textarea
                id="chat-mensaje"
                ref={campo}
                rows={1}
                value={texto}
                disabled={paso === "datos"}
                inputMode={config.inputMode}
                autoComplete={
                  paso === "nombre" ? "name" : paso === "correo" ? "email" : paso === "celular" ? "tel" : "off"
                }
                onChange={(e) => setTexto(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && !e.shiftKey) {
                    e.preventDefault()
                    enviar()
                  }
                }}
                placeholder={config.placeholder}
                className="max-h-28 min-h-8 flex-1 resize-none py-1.5"
              />
              <Tip label="Enviar mensaje" side="top"><Button
                type="submit"
                size="icon"
                aria-label="Enviar mensaje"
                disabled={!texto.trim() || paso === "datos"}
                className="max-sm:w-8"
              >
                <SendHorizontal aria-hidden className="size-4" />
              </Button></Tip>
            </div>
          </form>
        </Card>
      )}

      <Tip label={abierto ? "Cerrar el chat" : "Contactar con un asesor"} side="left"><button
        ref={boton}
        type="button"
        aria-expanded={abierto}
        aria-label={
          abierto
            ? "Cerrar el chat"
            : noLeidos
              ? `Contactar con un asesor, ${noLeidos} mensaje${noLeidos > 1 ? "s" : ""} nuevo${noLeidos > 1 ? "s" : ""}`
              : "Contactar con un asesor"
        }
        onClick={() => (abierto ? cerrar() : abrir())}
        className={cn(
          "icon-turn fixed right-4 bottom-4 z-50 flex size-14 cursor-pointer items-center justify-center rounded-full bg-primary font-semibold text-primary-foreground shadow-[0_8px_24px_rgb(26_28_30/0.3)] transition-[transform,background-color] duration-200 outline-none hover:bg-primary/85 focus-visible:ring-3 focus-visible:ring-ring/50 active:translate-y-px sm:right-6 sm:bottom-6",
          abierto && "max-sm:hidden"
        )}
      >
        {abierto ? (
          <X aria-hidden className="size-6" />
        ) : (
          <MessageCircle aria-hidden className="size-6" />
        )}
        {!abierto && noLeidos > 0 && (
          <i
            aria-hidden
            className="pop-in absolute -top-1.5 -right-1.5 flex size-6 items-center justify-center rounded-full border-2 border-primary bg-background text-xs font-bold text-foreground not-italic"
          >
            {noLeidos > 9 ? "9+" : noLeidos}
          </i>
        )}
      </button></Tip>
    </>
  )
}
