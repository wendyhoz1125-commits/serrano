"use client"

import {
  ArrowLeft,
  MessageCircle,
  MessagesSquare,
  Search,
  SendHorizontal,
  SquarePen,
  X,
} from "lucide-react"
import { useEffect, useRef, useState } from "react"

import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Separator } from "@/components/ui/separator"
import { Textarea } from "@/components/ui/textarea"
import { Tip } from "@/components/ui/tooltip"
import {
  cerrarConversacion,
  crearConsultaNueva,
  enviarMensaje,
  reabrirConversacion,
  reasignarConversacion,
  marcarLeida,
  totalNoLeidos,
  useConversaciones,
  type Contacto,
  type Conversacion,
} from "@/lib/conversaciones"
import { prepararSonido, sonar } from "@/lib/sonido"
import { cn } from "@/lib/utils"

/* Centro de conversaciones de la plataforma: el botón flotante abre una bandeja tipo mensajería
   para hablar con los asesores de Serrano. */

function iniciales(nombre: string) {
  return nombre
    .split(" ")
    .map((p) => p[0])
    .slice(0, 2)
    .join("")
    .toUpperCase()
}

function Persona({
  c,
  size = "default",
}: {
  c: Contacto
  size?: "default" | "lg"
}) {
  return (
    <Avatar size={size}>
      <AvatarFallback
        className={cn(
          "text-[13px] font-semibold",
          "bg-primary text-primary-foreground"
        )}
      >
        {iniciales(c.nombre)}
      </AvatarFallback>
    </Avatar>
  )
}

export function ConversationCenter() {
  const lista = useConversaciones()
  const total = totalNoLeidos(lista)
  const [abierto, setAbierto] = useState(false)
  const [activaId, setActivaId] = useState<string | null>(null)
  const [buscar, setBuscar] = useState("")
  const [texto, setTexto] = useState("")
  const [calificando, setCalificando] = useState(false)
  const panel = useRef<HTMLDivElement>(null)
  const boton = useRef<HTMLButtonElement>(null)
  const fin = useRef<HTMLDivElement>(null)
  const campo = useRef<HTMLTextAreaElement>(null)
  const anterior = useRef(-1)

  const activa = lista.find((c) => c.id === activaId) ?? null

  // Suena cuando llega un mensaje nuevo (no en la primera carga).
  useEffect(() => {
    if (anterior.current >= 0 && total > anterior.current) sonar()
    anterior.current = total
  }, [total])

  // Los botones «Contactar con un asesor» de la plataforma abren el centro con una conversación nueva.
  useEffect(() => {
    const abrir = (e: Event) => {
      const detalle = (e as CustomEvent<{ detalle?: string }>).detail?.detalle
      prepararSonido()
      const id = crearConsultaNueva(detalle ?? "Consulta nueva")
      setActivaId(id)
      setBuscar("")
      setAbierto(true)
      setTimeout(() => campo.current?.focus(), 80)
    }
    window.addEventListener("serrano:chat-abrir", abrir)
    return () => window.removeEventListener("serrano:chat-abrir", abrir)
  }, [])

  // La conversación que se está viendo se marca como leída.
  useEffect(() => {
    if (abierto && activa && activa.noLeidos > 0) marcarLeida(activa.id)
  }, [abierto, activa])

  useEffect(() => {
    fin.current?.scrollIntoView({ block: "end" })
  }, [activa?.mensajes.length, activaId, abierto])

  // Un clic fuera del centro lo cierra; las conversaciones no se pierden.
  useEffect(() => {
    if (!abierto) return
    const fuera = (e: PointerEvent) => {
      const t = e.target as Node
      if (panel.current?.contains(t) || boton.current?.contains(t)) return
      setAbierto(false)
    }
    const tecla = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setAbierto(false)
        boton.current?.focus()
      }
    }
    document.addEventListener("pointerdown", fuera)
    document.addEventListener("keydown", tecla)
    return () => {
      document.removeEventListener("pointerdown", fuera)
      document.removeEventListener("keydown", tecla)
    }
  }, [abierto])

  /** Nueva conversación por la línea principal; desde ahí se remite al asesor encargado. */
  function nuevaConversacion() {
    abrirConversacion(crearConsultaNueva("Línea principal"))
  }

  function abrirConversacion(id: string) {
    setActivaId(id)
    setTimeout(() => campo.current?.focus(), 50)
  }

  function enviar(e?: React.FormEvent) {
    e?.preventDefault()
    const t = texto.trim()
    if (!t || !activa) return
    setTexto("")
    enviarMensaje(activa.id, t)
  }

  const visibles = lista.filter((c) =>
    (c.contacto.nombre + " " + c.contacto.detalle)
      .toLowerCase()
      .includes(buscar.trim().toLowerCase())
  )

  const ultimo = (c: Conversacion) => c.mensajes[c.mensajes.length - 1]

  return (
    <>
      {abierto && (
        <Card
          ref={panel}
          role="dialog"
          aria-label="Centro de conversaciones"
          className="step-in fixed inset-x-0 bottom-0 z-50 h-[92dvh] grid-rows-1 gap-0 overflow-hidden rounded-none p-0 shadow-[0_16px_48px_rgb(26_28_30/0.22)] md:inset-x-auto md:right-6 md:bottom-24 md:grid md:h-[620px] md:max-h-[calc(100dvh-8rem)] md:w-[800px] md:grid-cols-[290px_minmax(0,1fr)] md:rounded-xl"
        >
          {/* Lista de conversaciones */}
          <div
            className={cn(
              "flex min-h-0 flex-col border-border md:border-r",
              activaId && "max-md:hidden",
              "max-md:h-full"
            )}
          >
            <header className="flex items-center gap-2 px-4 py-3">
              <b className="flex-1 font-heading text-xl">Conversaciones</b>
              <Tip label="Nueva conversación" side="bottom">
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  aria-label="Nueva conversación"
                  onClick={nuevaConversacion}
                >
                  <SquarePen aria-hidden className="size-5" />
                </Button>
              </Tip>
              <Tip label="Cerrar las conversaciones" side="bottom">
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  aria-label="Cerrar las conversaciones"
                  className="md:hidden"
                  onClick={() => setAbierto(false)}
                >
                  <X aria-hidden className="size-5" />
                </Button>
              </Tip>
            </header>

            {
              <>
                <div className="flex flex-col gap-2 px-4 pb-3">
                  <div className="relative">
                    <Search
                      aria-hidden
                      className="pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-muted-foreground"
                    />
                    <Input
                      type="search"
                      value={buscar}
                      onChange={(e) => setBuscar(e.target.value)}
                      placeholder="Buscar conversación"
                      aria-label="Buscar conversación"
                      className="pl-8"
                    />
                  </div>
                </div>
                <Separator />
                <ScrollArea className="min-h-0 flex-1">
                  <ul className="flex flex-col p-2">
                    {visibles.map((c) => {
                      const u = ultimo(c)
                      return (
                        <li key={c.id}>
                          <button
                            type="button"
                            aria-current={
                              activaId === c.id ? "true" : undefined
                            }
                            onClick={() => abrirConversacion(c.id)}
                            className={cn(
                              "flex w-full cursor-pointer items-center gap-3 rounded-lg px-2 py-2.5 text-left transition-colors outline-none hover:bg-muted focus-visible:ring-3 focus-visible:ring-ring/50",
                              activaId === c.id && "bg-muted"
                            )}
                          >
                            <Persona c={c.contacto} />
                            <span className="flex min-w-0 flex-1 flex-col">
                              <span className="flex items-baseline justify-between gap-2">
                                <b className="truncate">{c.contacto.nombre}</b>
                                {u && (
                                  <span className="shrink-0 text-xs text-muted-foreground">
                                    {u.hora}
                                  </span>
                                )}
                              </span>
                              <span className="flex items-center justify-between gap-2">
                                <span
                                  className={cn(
                                    "truncate text-sm text-muted-foreground",
                                    c.noLeidos > 0 &&
                                      "font-semibold text-foreground"
                                  )}
                                >
                                  {u
                                    ? (u.de === "yo" ? "Tú: " : "") + u.texto
                                    : "Sin mensajes todavía"}
                                </span>
                                {c.noLeidos > 0 && (
                                  <span
                                    aria-label={`${c.noLeidos} sin leer`}
                                    className="flex h-5 min-w-5 shrink-0 items-center justify-center rounded-full bg-primary px-1 text-xs font-bold text-primary-foreground"
                                  >
                                    {c.noLeidos}
                                  </span>
                                )}
                              </span>
                            </span>
                          </button>
                        </li>
                      )
                    })}
                    {visibles.length === 0 && (
                      <li className="px-3 py-8 text-center text-sm text-muted-foreground">
                        No hay conversaciones aquí. Inicia una con el botón de
                        arriba.
                      </li>
                    )}
                  </ul>
                </ScrollArea>
              </>
            }
          </div>

          {/* Conversación abierta */}
          <div
            className={cn(
              "flex min-h-0 flex-col max-md:h-full",
              !activaId && "max-md:hidden"
            )}
          >
            {activa ? (
              <>
                <header className="flex items-center gap-3 px-4 py-3">
                  <Tip label="Volver a las conversaciones" side="bottom">
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      aria-label="Volver a las conversaciones"
                      className="-ml-2 md:hidden"
                      onClick={() => setActivaId(null)}
                    >
                      <ArrowLeft aria-hidden className="size-5" />
                    </Button>
                  </Tip>
                  <Persona c={activa.contacto} size="lg" />
                  <div className="flex min-w-0 flex-1 flex-col">
                    <b className="truncate font-heading text-lg leading-tight">
                      {activa.contacto.nombre}
                    </b>
                    <span className="truncate text-sm text-muted-foreground">
                      {activa.cerrada ? "Cerrada" : activa.contacto.detalle}
                    </span>
                  </div>
                  {!activa.cerrada && activa.mensajes.length > 0 && (
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => setCalificando(true)}
                    >
                      Cerrar
                    </Button>
                  )}
                  <Tip label="Cerrar las conversaciones" side="bottom">
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      aria-label="Cerrar las conversaciones"
                      onClick={() => {
                        setAbierto(false)
                        boton.current?.focus()
                      }}
                    >
                      <X aria-hidden className="size-5" />
                    </Button>
                  </Tip>
                </header>
                <Separator />
                <ScrollArea className="min-h-0 flex-1 bg-muted/40">
                  <div
                    role="log"
                    aria-live="polite"
                    aria-label={`Mensajes con ${activa.contacto.nombre}`}
                    className="flex flex-col gap-2 p-4"
                  >
                    {activa.mensajes.length === 0 && (
                      <p className="py-10 text-center text-sm text-muted-foreground">
                        Escríbele a {activa.contacto.nombre.split(" ")[0]} para
                        empezar la conversación.
                      </p>
                    )}
                    {activa.mensajes.map((m, i) => (
                      <div
                        key={i}
                        className={cn(
                          "flex max-w-[82%] flex-col gap-0.5",
                          m.de === "yo"
                            ? "items-end self-end"
                            : "items-start self-start"
                        )}
                      >
                        <p
                          className={cn(
                            "rounded-xl px-3 py-2 text-[15px] leading-snug break-words whitespace-pre-wrap",
                            m.de === "yo"
                              ? "rounded-br-sm bg-primary text-primary-foreground"
                              : "rounded-bl-sm bg-card text-foreground ring-1 ring-foreground/10"
                          )}
                        >
                          {m.texto}
                        </p>
                        <span className="px-1 text-xs text-muted-foreground">
                          {m.hora}
                        </span>
                      </div>
                    ))}
                    <div ref={fin} />
                  </div>
                </ScrollArea>
                <Separator />
                {activa.cerrada ? (
                  <div className="flex flex-col gap-2 p-3 text-sm">
                    <span>
                      {activa.cerrada.auto
                        ? "Se cerró sola: pasaron 5 días sin mensajes."
                        : "Cerraste esta conversación."}
                      {activa.cerrada.calificacion
                        ? ` Calificaste la atención con ${activa.cerrada.calificacion} de 5.`
                        : ""}
                    </span>
                    <Button
                      type="button"
                      variant="outline"
                      className="w-fit"
                      onClick={() => reabrirConversacion(activa.id)}
                    >
                      Reabrir la conversación
                    </Button>
                  </div>
                ) : calificando ? (
                  <div className="flex flex-col gap-2 p-3 text-sm">
                    <b>¿Cómo te atendimos? (opcional)</b>
                    <div
                      className="flex flex-wrap gap-2"
                      role="group"
                      aria-label="Calificación de 1 a 5"
                    >
                      {[1, 2, 3, 4, 5].map((n) => (
                        <Button
                          key={n}
                          type="button"
                          variant="outline"
                          size="sm"
                          onClick={() => {
                            cerrarConversacion(activa.id, n)
                            setCalificando(false)
                          }}
                        >
                          {n}
                        </Button>
                      ))}
                    </div>
                    <div className="flex gap-2">
                      <Button
                        type="button"
                        size="sm"
                        onClick={() => {
                          cerrarConversacion(activa.id)
                          setCalificando(false)
                        }}
                      >
                        Cerrar sin calificar
                      </Button>
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        onClick={() => setCalificando(false)}
                      >
                        Seguir conversando
                      </Button>
                    </div>
                  </div>
                ) : (
                  <>
                    {activa.mensajes.length > 0 &&
                      activa.mensajes[activa.mensajes.length - 1].de === "yo" &&
                      !activa.contacto.id.startsWith("a-consulta") && (
                        <div className="flex flex-col gap-1 px-3 pt-2 text-sm text-muted-foreground">
                          <span>
                            Tu asesor te responde en máximo 2 días hábiles.
                          </span>
                          <button
                            type="button"
                            className="w-fit cursor-pointer text-left underline"
                            onClick={() => reasignarConversacion(activa.id)}
                          >
                            Demostración: simular que no respondió en 2 días
                            hábiles
                          </button>
                        </div>
                      )}
                    <form
                      onSubmit={enviar}
                      className="flex items-end gap-2 p-3"
                    >
                      <label htmlFor="conv-mensaje" className="sr-only">
                        Escribe un mensaje
                      </label>
                      <Textarea
                        id="conv-mensaje"
                        ref={campo}
                        rows={1}
                        value={texto}
                        onChange={(e) => setTexto(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === "Enter" && !e.shiftKey) {
                            e.preventDefault()
                            enviar()
                          }
                        }}
                        placeholder="Escribe un mensaje"
                        className="max-h-28 min-h-8 flex-1 resize-none py-1.5"
                      />
                      <Tip label="Enviar mensaje" side="top">
                        <Button
                          type="submit"
                          size="icon"
                          aria-label="Enviar mensaje"
                          disabled={!texto.trim()}
                          className="max-sm:w-8"
                        >
                          <SendHorizontal aria-hidden className="size-4" />
                        </Button>
                      </Tip>
                    </form>
                    <button
                      type="button"
                      className="w-fit cursor-pointer px-3 pb-2 text-left text-sm text-muted-foreground underline"
                      onClick={() =>
                        cerrarConversacion(activa.id, undefined, true)
                      }
                    >
                      Demostración: simular 5 días sin mensajes
                    </button>
                  </>
                )}
              </>
            ) : (
              <div className="flex flex-1 flex-col items-center justify-center gap-3 p-8 text-center">
                <span className="flex size-14 items-center justify-center rounded-full bg-muted text-muted-foreground">
                  <MessagesSquare aria-hidden className="size-7" />
                </span>
                <b className="font-heading text-xl">Tus conversaciones</b>
                <p className="max-w-[280px] text-muted-foreground">
                  Elige una conversación de la lista o inicia una nueva: te
                  atendemos por la línea principal y te remitimos con tu asesor
                  encargado.
                </p>
                <Button type="button" onClick={nuevaConversacion}>
                  Nueva conversación
                </Button>
              </div>
            )}
          </div>
        </Card>
      )}

      <Tip
        label={abierto ? "Cerrar las conversaciones" : "Conversaciones"}
        side="left"
      >
        <button
          ref={boton}
          type="button"
          data-recorrido="conversaciones"
          aria-expanded={abierto}
          aria-label={
            abierto
              ? "Cerrar las conversaciones"
              : total
                ? `Conversaciones, ${total} mensaje${total > 1 ? "s" : ""} sin leer`
                : "Conversaciones"
          }
          onClick={() => {
            prepararSonido()
            setAbierto((v) => !v)
          }}
          className={cn(
            "icon-turn fixed right-4 bottom-4 z-50 flex size-14 cursor-pointer items-center justify-center rounded-full bg-primary font-semibold text-primary-foreground shadow-[0_8px_24px_rgb(26_28_30/0.3)] transition-[transform,background-color] duration-200 outline-none hover:bg-primary/85 focus-visible:ring-3 focus-visible:ring-ring/50 active:translate-y-px sm:right-6 sm:bottom-6",
            abierto && "max-md:hidden"
          )}
        >
          {abierto ? (
            <X aria-hidden className="size-6" />
          ) : (
            <MessageCircle aria-hidden className="size-6" />
          )}
          {!abierto && total > 0 && (
            <i
              aria-hidden
              className="pop-in absolute -top-1.5 -right-1.5 flex size-6 items-center justify-center rounded-full border-2 border-primary bg-background text-xs font-bold text-foreground not-italic"
            >
              {total > 9 ? "9+" : total}
            </i>
          )}
        </button>
      </Tip>
    </>
  )
}
