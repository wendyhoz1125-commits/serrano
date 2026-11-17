"use client"

import { Fragment, useSyncExternalStore } from "react"

import { fijarMoneda, leerMoneda, type Moneda } from "@/lib/moneda"

function subscribe(cb: () => void) {
  window.addEventListener("storage", cb)
  window.addEventListener("serrano:moneda", cb)
  return () => {
    window.removeEventListener("storage", cb)
    window.removeEventListener("serrano:moneda", cb)
  }
}

/** Al cambiar la moneda, la página se vuelve a pintar para que todos los precios usen la nueva. */
export function MonedaProvider({ children }: { children: React.ReactNode }) {
  const moneda = useSyncExternalStore(subscribe, leerMoneda, () => "COP" as Moneda)
  fijarMoneda(moneda)
  return <Fragment key={moneda}>{children}</Fragment>
}
