"use client"

import { useSyncExternalStore } from "react"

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
  } catch {}
  window.dispatchEvent(new Event("serrano:sesion"))
}
