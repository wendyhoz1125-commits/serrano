"use client"

import Link from "next/link"
import { Heart } from "lucide-react"
import { useState, useSyncExternalStore } from "react"

import { useEnPlataforma } from "@/components/site/link"
import { buttonVariants } from "@/components/ui/button"
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogFooter,
} from "@/components/ui/dialog"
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
  const [pedir, setPedir] = useState(false)
  const marcado = guardados.split(",").includes(id)

  return (
    <>
      <button
        type="button"
        aria-pressed={marcado}
        aria-label={`Añadir ${nombre} a favoritos`}
        onClick={() => (sesion || enPlataforma ? alternar(id) : setPedir(true))}
        className="absolute top-3 right-3 z-30 flex size-11 cursor-pointer items-center justify-center rounded-full bg-white text-[#1a1c1e] shadow-md transition-transform duration-150 hover:scale-105 active:scale-95"
      >
        <Heart
          aria-hidden
          className={cn("size-5", marcado && "fill-current")}
        />
      </button>
      <Dialog open={pedir} onOpenChange={setPedir}>
        <DialogContent
          title="Inicia sesión para guardar favoritos"
          description="Con tu cuenta guardas inmuebles y proyectos y los consultas cuando quieras."
        >
          <p className="m-0">
            ¿Aún no tienes cuenta?{" "}
            <Link href="/acceso" className="font-semibold underline">
              Crear cuenta
            </Link>
          </p>
          <DialogFooter>
            <DialogClose
              className={cn(
                buttonVariants({ variant: "outline" }),
                "cursor-pointer"
              )}
            >
              Ahora no
            </DialogClose>
            <Link href="/acceso?modo=login" className={buttonVariants()}>
              Iniciar sesión
            </Link>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  )
}
