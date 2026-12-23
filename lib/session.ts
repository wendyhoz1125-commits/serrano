"use client"

import { useSyncExternalStore } from "react"

import { CLAVE_VISITAS } from "@/lib/agenda"
import { CLAVE_LEIDAS } from "@/lib/notificaciones"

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

export type TipoCliente = "propietario" | "constructora"
const KEY_TIPO = "serrano:tipo-cliente"

function leerTipo(): TipoCliente {
  try {
    /* "inmobiliaria": nombre anterior de este tipo de cuenta. */
    return ["constructora", "inmobiliaria"].includes(
      localStorage.getItem(KEY_TIPO) ?? ""
    )
      ? "constructora"
      : "propietario"
  } catch {
    return "propietario"
  }
}

/** Tipo de cuenta elegido al registrarse (define la comisión de venta). */
export function useTipoCliente() {
  return useSyncExternalStore(subscribe, leerTipo, () => "propietario" as const)
}

const KEY_CORREO = "serrano:correo"

function leerCorreo() {
  try {
    return localStorage.getItem(KEY_CORREO) ?? ""
  } catch {
    return ""
  }
}

export const useCorreo = () => useSyncExternalStore(subscribe, leerCorreo, () => "")

export function leerSesion() {
  return { nombre: read(), tipo: leerTipo(), correo: leerCorreo() }
}

export function guardarNombre(
  nombre: string,
  tipo?: TipoCliente,
  correo?: string
) {
  try {
    if (correo) localStorage.setItem(KEY_CORREO, correo)
    if (tipo) localStorage.setItem(KEY_TIPO, tipo)
    localStorage.setItem(KEY, nombre)
  } catch {}
  window.dispatchEvent(new Event("serrano:sesion"))
}

export function cerrarSesion() {
  try {
    localStorage.removeItem(KEY)
    localStorage.removeItem(KEY_TIPO)
    localStorage.removeItem(KEY_CORREO)
    /* Las visitas pedidas llevan datos personales: no quedan para la siguiente cuenta. */
    localStorage.removeItem(CLAVE_VISITAS)
    /* Demostración: al volver a entrar, las notificaciones de ejemplo llegan otra vez sin leer. */
    localStorage.removeItem(CLAVE_LEIDAS)
  } catch {}
  window.dispatchEvent(new Event("serrano:sesion"))
}
