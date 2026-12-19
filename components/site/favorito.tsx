"use client"

import { Heart } from "lucide-react"
import { useSyncExternalStore } from "react"

import { abrirAcceso } from "@/components/site/access-modal"
import { useEnPlataforma } from "@/components/site/link"
import { useNombre } from "@/lib/session"
import { cn } from "@/lib/utils"

/* Favoritos de demostración: se guardan en este navegador hasta que exista el servidor. */
const KEY = "serrano:favoritos"
const EVENTO = "serrano:favoritos"

function leer() {
  try {
    return localStorage.getItem(KEY) ?? ""
  } catch {
    return ""
  }
}

function suscribir(cb: () => void) {
  window.addEventListener("storage", cb)
  window.addEventListener(EVENTO, cb)
  return () => {
    window.removeEventListener("storage", cb)
    window.removeEventListener(EVENTO, cb)
  }
}

function alternar(id: string) {
  const ids = leer().split(",").filter(Boolean)
  const nuevos = ids.includes(id) ? ids.filter((x) => x !== id) : [...ids, id]
  try {
    localStorage.setItem(KEY, nuevos.join(","))
  } catch {}
  window.dispatchEvent(new Event(EVENTO))
}

/** Corazón sobre la foto de una tarjeta. Sin sesión invita a iniciarla. */
export function Favorito({ id, nombre }: { id: string; nombre: string }) {
  const guardados = useSyncExternalStore(suscribir, leer, () => "")
  const sesion = useNombre()
  const enPlataforma = useEnPlataforma()
  const marcado = guardados.split(",").includes(id)

  return (
    <>
      <button
        type="button"
        aria-pressed={marcado}
        aria-label={`Añadir ${nombre} a favoritos`}
        onClick={() =>
          sesion || enPlataforma ? alternar(id) : abrirAcceso("login")
        }
        className="absolute top-3 right-3 z-30 flex size-11 cursor-pointer items-center justify-center rounded-full bg-white text-[#1a1c1e] shadow-md transition-transform duration-150 hover:scale-105 active:scale-95"
      >
        <Heart
          aria-hidden
          className={cn("size-5", marcado && "fill-current")}
        />
      </button>
    </>
  )
}
