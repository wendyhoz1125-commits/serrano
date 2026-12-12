"use client"

import { useSyncExternalStore } from "react"

import { CLAVE_VISITAS } from "@/lib/agenda"

/* Sesión de demostración: solo guarda el nombre en este navegador.
   Se reemplaza por autenticación real cuando exista el servidor. */
const KEY = "serrano:nombre"

function read() {
  try {
    return localStorage.getItem(KEY) ?? ""
  } catch {
    return ""
  }
}

function subscribe(cb: () => void) {
  window.addEventListener("storage", cb)
  window.addEventListener("serrano:sesion", cb)
  return () => {
    window.removeEventListener("storage", cb)
    window.removeEventListener("serrano:sesion", cb)
  }
}

export function useNombre() {
  return useSyncExternalStore(subscribe, read, () => "")
}

export function guardarNombre(nombre: string) {
  try {
    localStorage.setItem(KEY, nombre)
  } catch {}
  window.dispatchEvent(new Event("serrano:sesion"))
}

export function cerrarSesion() {
  try {
    localStorage.removeItem(KEY)
    /* Las visitas pedidas llevan datos personales: no quedan para la siguiente cuenta. */
    localStorage.removeItem(CLAVE_VISITAS)
  } catch {}
  window.dispatchEvent(new Event("serrano:sesion"))
}
