import { publicaciones } from "@/lib/ofertas"

/* Reglas de las ofertas (flujo 5). Demostración: se guardan en este navegador. */

/** Máximo de contraofertas por cada parte. */
export const MAX_CONTRAOFERTAS = 3

/** Inmuebles con el apartado (1 %) ya pagado: no reciben ofertas. */
const APARTADO_PAGADO = ["casa-conjunto-canaveral"]

const CLAVE_MIAS = "serrano:ofertas-mias"
const CLAVE_AVISAR = "serrano:avisar-libera"

const leer = (k: string): string[] => {
  try {
    return JSON.parse(localStorage.getItem(k) ?? "[]") as string[]
  } catch {
    return []
  }
}
const sumar = (k: string, id: string) => {
  try {
    const l = leer(k)
    if (!l.includes(id)) localStorage.setItem(k, JSON.stringify([...l, id]))
  } catch {}
}

export type Bloqueo = "propio" | "apartado" | "abierta" | null

/** ¿Puede ofertar? El dueño no oferta por lo suyo, el apartado pagado cierra el inmueble y solo cabe una oferta abierta por persona. */
export function bloqueoOferta(inmuebleId: string): Bloqueo {
  if (publicaciones.some((p) => p.id === inmuebleId)) return "propio"
  if (APARTADO_PAGADO.includes(inmuebleId)) return "apartado"
  if (leer(CLAVE_MIAS).includes(inmuebleId)) return "abierta"
  return null
}

export const guardarOfertaMia = (id: string) => sumar(CLAVE_MIAS, id)
export const avisarSiSeLibera = (id: string) => sumar(CLAVE_AVISAR, id)
export const quiereAvisoLibera = (id: string) => leer(CLAVE_AVISAR).includes(id)
